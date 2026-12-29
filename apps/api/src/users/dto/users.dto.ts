import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Role, UserStatus, WeekDay } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsDateString,
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateUserDto {
  @ApiProperty({ type: String, example: 'EMP001' })
  @IsString()
  @Matches(/^[A-Za-z0-9][A-Za-z0-9_-]{2,19}$/, {
    message: 'employee_code must be 3-20 alphanumeric, underscore, or hyphen characters',
  })
  employee_code: string;

  @ApiProperty({ type: String, example: 'Asha Sharma' })
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  name: string;

  @ApiPropertyOptional({ type: String, example: 'asha@company.in' })
  @IsOptional()
  @IsEmail()
  email?: string | null;

  @ApiPropertyOptional({ type: String, example: '+919876543210' })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  phone?: string | null;

  @ApiProperty({ type: String, enum: Role })
  @IsEnum(Role)
  role: Role;

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsUUID()
  manager_id?: string | null;

  @ApiProperty({ type: String })
  @IsUUID()
  department_id: string;

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  designation?: string | null;

  @ApiProperty({ type: String })
  @IsUUID()
  primary_location_id: string;

  @ApiProperty({ type: String, example: '2026-01-15' })
  @IsDateString()
  date_of_joining: string;

  @ApiPropertyOptional({ type: String, example: '2026-12-31' })
  @IsOptional()
  @IsDateString()
  date_of_exit?: string | null;

  @ApiPropertyOptional({ type: String, enum: WeekDay })
  @IsOptional()
  @IsEnum(WeekDay)
  default_weekly_off_day?: WeekDay | null;

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  emergency_contact_name?: string | null;

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  emergency_contact_phone?: string | null;

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsString()
  @MaxLength(60)
  emergency_contact_relation?: string | null;

  @ApiPropertyOptional({ type: Boolean, default: false })
  @IsOptional()
  @IsBoolean()
  send_credentials?: boolean;
}

/**
 * Intentionally excludes `status` and `employee_code` per Section 6.1 & 9.
 * ValidationPipe forbidNonWhitelisted rejects attempts to mutate status here.
 */
export class UpdateUserDto {
  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  name?: string;

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsEmail()
  email?: string | null;

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  phone?: string | null;

  @ApiPropertyOptional({ type: String, enum: Role })
  @IsOptional()
  @IsEnum(Role)
  role?: Role;

  @ApiPropertyOptional({ type: String, nullable: true })
  @IsOptional()
  @IsUUID()
  manager_id?: string | null;

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsUUID()
  department_id?: string;

  @ApiPropertyOptional({ type: String, nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  designation?: string | null;

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsUUID()
  primary_location_id?: string;

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsDateString()
  date_of_joining?: string;

  @ApiPropertyOptional({ type: String, nullable: true })
  @IsOptional()
  @IsDateString()
  date_of_exit?: string | null;

  @ApiPropertyOptional({ type: String, nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(250)
  exit_reason?: string | null;

  @ApiPropertyOptional({ type: String, enum: WeekDay, nullable: true })
  @IsOptional()
  @IsEnum(WeekDay)
  default_weekly_off_day?: WeekDay | null;

  @ApiPropertyOptional({ type: String, nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  emergency_contact_name?: string | null;

  @ApiPropertyOptional({ type: String, nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  emergency_contact_phone?: string | null;

  @ApiPropertyOptional({ type: String, nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(60)
  emergency_contact_relation?: string | null;
}

export class DeactivateUserDto {
  @ApiPropertyOptional({ type: String, example: '2026-12-31' })
  @IsOptional()
  @IsDateString()
  date_of_exit?: string;

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsString()
  @MaxLength(250)
  exit_reason?: string;
}

export class AdminResetPasswordDto {
  @ApiPropertyOptional({ type: Boolean, default: false })
  @IsOptional()
  @IsBoolean()
  send_credentials?: boolean;
}

/**
 * Strictly emergency-contact fields only. ValidationPipe forbids email/phone/others.
 */
export class UpdateEmergencyContactDto {
  @ApiPropertyOptional({ type: String, nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  emergency_contact_name?: string | null;

  @ApiPropertyOptional({ type: String, nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(20)
  emergency_contact_phone?: string | null;

  @ApiPropertyOptional({ type: String, nullable: true })
  @IsOptional()
  @IsString()
  @MaxLength(60)
  emergency_contact_relation?: string | null;
}

export class UpdateDeviceTokenDto {
  @ApiProperty({ type: String })
  @IsString()
  @IsNotEmpty()
  @MaxLength(512)
  fcm_device_token: string;
}

export class UpdateBankDetailsDto {
  @ApiProperty({ type: String, example: '123456789012' })
  @IsString()
  @Matches(/^[0-9]{6,22}$/, {
    message: 'bank_account_no must be 6-22 digits',
  })
  bank_account_no: string;

  @ApiProperty({ type: String, example: 'HDFC0001234' })
  @IsString()
  @Matches(/^[A-Z]{4}0[A-Z0-9]{6}$/, {
    message: 'bank_ifsc must match IFSC format (e.g. HDFC0001234)',
  })
  bank_ifsc: string;

  @ApiProperty({ type: String, example: 'Asha Sharma' })
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  bank_account_name: string;
}

export class ListUsersQueryDto {
  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsString()
  q?: string;

  @ApiPropertyOptional({ type: String, enum: UserStatus })
  @IsOptional()
  @IsEnum(UserStatus)
  status?: UserStatus;

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsUUID()
  department_id?: string;

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsUUID()
  manager_id?: string;

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsUUID()
  location_id?: string;

  @ApiPropertyOptional({ type: Number, default: 1 })
  @IsOptional()
  @Type(() => Number)
  page?: number;

  @ApiPropertyOptional({ type: Number, default: 25 })
  @IsOptional()
  @Type(() => Number)
  page_size?: number;
}

export class UpdateUserLocationsDto {
  @ApiProperty({ type: [String], example: ['00000000-0000-0000-0000-000000000000'] })
  @IsArray()
  @IsUUID('all', { each: true })
  location_ids: string[];
}
