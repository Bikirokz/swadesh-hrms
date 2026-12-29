import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Inject,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { CurrentUser, Public } from '../common/auth/decorators.js';
import type { AuthUser } from '../common/auth/auth-user.interface.js';
import { AuthRateLimitGuard, RateLimit } from '../common/guards/rate-limit.guard.js';
import { getCorrelationId, getRequestIp } from '../common/crypto/crypto.util.js';
import { AppConfigService } from '../config/app-config.service.js';
import {
  AuthService,
  CSRF_COOKIE_NAME,
  REFRESH_COOKIE_NAME,
} from './auth.service.js';
import {
  ChangePasswordDto,
  ForgotPasswordDto,
  LocationConsentResponseDto,
  LoginDto,
  LoginResponseDto,
  LogoutDto,
  MessageResponseDto,
  RefreshDto,
  ResetPasswordDto,
  VerifyOtpDto,
  VerifyOtpResponseDto,
} from './dto/login.dto.js';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    @Inject(AuthService) private readonly authService: AuthService,
    @Inject(AppConfigService) private readonly config: AppConfigService,
  ) {}

  private isWebRequest(req: Request, client?: string): boolean {
    if (client === 'web') return true;
    const header = req.headers['x-client-type'];
    return typeof header === 'string' && header.toLowerCase() === 'web';
  }

  private setAuthCookies(
    req: Request,
    res: Response,
    rawRefreshToken: string,
    csrfToken: string,
  ): void {
    const secure = this.config.nodeEnv === 'production' || req.secure;
    const maxAge = this.config.jwt.refreshTtlDays * 24 * 60 * 60 * 1000;
    res.cookie(REFRESH_COOKIE_NAME, rawRefreshToken, {
      httpOnly: true,
      sameSite: 'strict',
      secure,
      path: '/api/v1/auth',
      maxAge,
    });
    res.cookie(CSRF_COOKIE_NAME, csrfToken, {
      httpOnly: false,
      sameSite: 'strict',
      secure,
      path: '/',
      maxAge,
    });
  }

  private clearAuthCookies(req: Request, res: Response): void {
    const secure = this.config.nodeEnv === 'production' || req.secure;
    res.clearCookie(REFRESH_COOKIE_NAME, {
      httpOnly: true,
      sameSite: 'strict',
      secure,
      path: '/api/v1/auth',
    });
    res.clearCookie(CSRF_COOKIE_NAME, {
      httpOnly: false,
      sameSite: 'strict',
      secure,
      path: '/',
    });
  }

  private meta(req: Request, isWeb: boolean) {
    return {
      correlationId: getCorrelationId(req),
      ip: getRequestIp(req),
      device: req.headers['user-agent'] ?? null,
      isWeb,
    };
  }

  @Post('login')
  @Public()
  @UseGuards(AuthRateLimitGuard)
  @RateLimit({ keyPrefix: 'login', ipMax: 30, codeMax: 15, windowSeconds: 60 })
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Authenticate with employee code and password' })
  @ApiBody({ type: LoginDto })
  @ApiOkResponse({ type: LoginResponseDto })
  @ApiUnauthorizedResponse({ description: 'Invalid employee code or password' })
  async login(
    @Body() dto: LoginDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<LoginResponseDto> {
    const isWeb = this.isWebRequest(req, dto.client);
    const result = await this.authService.login(dto, this.meta(req, isWeb));
    if (isWeb && result.csrfToken) {
      this.setAuthCookies(req, res, result.rawRefreshToken, result.csrfToken);
    }
    return result.body;
  }

  @Post('refresh')
  @Public()
  @UseGuards(AuthRateLimitGuard)
  @RateLimit({ keyPrefix: 'refresh', ipMax: 60, windowSeconds: 60 })
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Rotate refresh token and issue a new access token' })
  @ApiBody({ type: RefreshDto })
  @ApiOkResponse({ type: LoginResponseDto })
  async refresh(
    @Body() dto: RefreshDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<LoginResponseDto> {
    const cookieToken = req.cookies?.[REFRESH_COOKIE_NAME] as string | undefined;
    const csrfCookie = req.cookies?.[CSRF_COOKIE_NAME] as string | undefined;
    const csrfHeader = req.headers['x-csrf-token'] as string | undefined;
    const isWeb = Boolean(cookieToken) || this.isWebRequest(req, dto?.client);
    const rawToken = cookieToken ?? dto?.refresh_token;

    try {
      const result = await this.authService.refresh(rawToken, {
        ...this.meta(req, isWeb),
        cookiePresent: Boolean(cookieToken),
        csrfCookie,
        csrfHeader,
      });
      if (isWeb && result.csrfToken) {
        this.setAuthCookies(req, res, result.rawRefreshToken, result.csrfToken);
      }
      return result.body;
    } catch (err) {
      if (cookieToken) {
        this.clearAuthCookies(req, res);
      }
      throw err;
    }
  }

  @Post('logout')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Revoke refresh token family and clear session cookies' })
  @ApiBody({ type: LogoutDto })
  @ApiOkResponse({ type: MessageResponseDto })
  async logout(
    @Body() dto: LogoutDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<MessageResponseDto> {
    const cookieToken = req.cookies?.[REFRESH_COOKIE_NAME] as string | undefined;
    const csrfCookie = req.cookies?.[CSRF_COOKIE_NAME] as string | undefined;
    const csrfHeader = req.headers['x-csrf-token'] as string | undefined;
    const isWeb = Boolean(cookieToken) || this.isWebRequest(req);
    const rawToken = cookieToken ?? dto?.refresh_token;

    const result = await this.authService.logout(rawToken, null, {
      ...this.meta(req, isWeb),
      cookiePresent: Boolean(cookieToken),
      csrfCookie,
      csrfHeader,
    });
    if (isWeb) {
      this.clearAuthCookies(req, res);
    }
    return result;
  }

  @Post('change-password')
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Change password for authenticated user' })
  @ApiBody({ type: ChangePasswordDto })
  @ApiOkResponse({ type: MessageResponseDto })
  async changePassword(
    @Body() dto: ChangePasswordDto,
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<MessageResponseDto> {
    const result = await this.authService.changePassword(
      user.id,
      dto,
      this.meta(req, this.isWebRequest(req)),
    );
    this.clearAuthCookies(req, res);
    return result;
  }

  @Post('forgot-password')
  @Public()
  @UseGuards(AuthRateLimitGuard)
  @RateLimit({ keyPrefix: 'forgot', ipMax: 10, codeMax: 3, windowSeconds: 300 })
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Request password reset OTP (generic response)' })
  @ApiBody({ type: ForgotPasswordDto })
  @ApiOkResponse({ type: MessageResponseDto })
  async forgotPassword(
    @Body() dto: ForgotPasswordDto,
    @Req() req: Request,
  ): Promise<MessageResponseDto> {
    return this.authService.forgotPassword(
      dto,
      this.meta(req, this.isWebRequest(req)),
    );
  }

  @Post('verify-otp')
  @Public()
  @UseGuards(AuthRateLimitGuard)
  @RateLimit({ keyPrefix: 'verify-otp', ipMax: 20, codeMax: 10, windowSeconds: 300 })
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Verify password reset OTP (max 3 attempts)' })
  @ApiBody({ type: VerifyOtpDto })
  @ApiOkResponse({ type: VerifyOtpResponseDto })
  async verifyOtp(@Body() dto: VerifyOtpDto): Promise<VerifyOtpResponseDto> {
    return this.authService.verifyOtp(dto);
  }

  @Post('reset-password')
  @Public()
  @UseGuards(AuthRateLimitGuard)
  @RateLimit({ keyPrefix: 'reset-password', ipMax: 10, windowSeconds: 300 })
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Complete password reset using verified reset token' })
  @ApiBody({ type: ResetPasswordDto })
  @ApiOkResponse({ type: MessageResponseDto })
  async resetPassword(
    @Body() dto: ResetPasswordDto,
    @Req() req: Request,
  ): Promise<MessageResponseDto> {
    return this.authService.resetPassword(
      dto,
      this.meta(req, this.isWebRequest(req)),
    );
  }

  @Post('accept-location-consent')
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Record foreground location collection consent' })
  @ApiOkResponse({ type: LocationConsentResponseDto })
  async acceptLocationConsent(
    @CurrentUser() user: AuthUser,
    @Req() req: Request,
  ): Promise<LocationConsentResponseDto> {
    return this.authService.acceptLocationConsent(
      user.id,
      this.meta(req, this.isWebRequest(req)),
    );
  }
}
