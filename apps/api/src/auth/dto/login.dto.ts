import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsNotEmpty, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class LoginDto {
  @ApiProperty({ type: String, example: 'ADMIN001' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(32)
  employee_code: string;

  @ApiProperty({ type: String, example: 'ChangeMe123!' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(128)
  password: string;

  @ApiPropertyOptional({ type: String, enum: ['web', 'mobile'], default: 'mobile' })
  @IsOptional()
  @IsIn(['web', 'mobile'])
  client?: 'web' | 'mobile';

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsString()
  @MaxLength(128)
  device_id?: string;
}

export class LoginUserDto {
  @ApiProperty({ type: String })
  id: string;

  @ApiProperty({ type: String })
  employeeCode: string;

  @ApiProperty({ type: String })
  name: string;

  @ApiProperty({ type: String })
  role: string;
}

export class LoginResponseDto {
  @ApiProperty({ type: String })
  accessToken: string;

  @ApiProperty({ type: String, example: 'Bearer' })
  tokenType: string;

  @ApiProperty({ type: Number, example: 900 })
  expiresIn: number;

  @ApiPropertyOptional({ type: String, description: 'Returned for mobile clients only' })
  refreshToken?: string;

  @ApiPropertyOptional({ type: String, description: 'Returned for web clients (double-submit CSRF)' })
  csrfToken?: string;

  @ApiProperty({ type: Boolean })
  mustChangePassword: boolean;

  @ApiProperty({ type: Boolean })
  locationConsentRequired: boolean;

  @ApiProperty({ type: () => LoginUserDto })
  user: LoginUserDto;
}

export class RefreshDto {
  @ApiPropertyOptional({ type: String, description: 'Required for mobile clients when refresh cookie is not used' })
  @IsOptional()
  @IsString()
  refresh_token?: string;

  @ApiPropertyOptional({ type: String, enum: ['web', 'mobile'] })
  @IsOptional()
  @IsIn(['web', 'mobile'])
  client?: 'web' | 'mobile';
}

export class LogoutDto {
  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsString()
  refresh_token?: string;
}

export class ChangePasswordDto {
  @ApiProperty({ type: String })
  @IsString()
  @IsNotEmpty()
  old_password: string;

  @ApiProperty({ type: String })
  @IsString()
  @MinLength(8)
  @MaxLength(128)
  new_password: string;
}

export class ForgotPasswordDto {
  @ApiProperty({ type: String, example: 'EMP001' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(32)
  employee_code: string;
}

export class VerifyOtpDto {
  @ApiProperty({ type: String, example: 'EMP001' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(32)
  employee_code: string;

  @ApiProperty({ type: String, example: '123456' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(6)
  otp: string;
}

export class ResetPasswordDto {
  @ApiProperty({ type: String })
  @IsString()
  @IsNotEmpty()
  reset_token: string;

  @ApiProperty({ type: String })
  @IsString()
  @MinLength(8)
  @MaxLength(128)
  new_password: string;
}

export class MessageResponseDto {
  @ApiProperty({ type: String })
  message: string;
}

export class VerifyOtpResponseDto {
  @ApiProperty({ type: String })
  resetToken: string;
}

export class LocationConsentResponseDto {
  @ApiProperty({ type: String })
  locationConsentAt: string;
}
