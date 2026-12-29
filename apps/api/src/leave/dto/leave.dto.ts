import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AccrualFrequency, HalfDaySession } from '@prisma/client';
import {
  IsBoolean,
  IsEnum,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class CreateLeaveTypeDto {
  @ApiProperty({ type: String, example: 'CL' })
  @IsString()
  @MinLength(1)
  @MaxLength(16)
  @Matches(/^[A-Za-z0-9_-]+$/)
  code: string;

  @ApiProperty({ type: String, example: 'Casual Leave' })
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  name: string;

  @ApiProperty({ type: Number, example: 12 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(365)
  annual_quota: number;

  @ApiProperty({ type: String, enum: AccrualFrequency })
  @IsEnum(AccrualFrequency)
  accrual_frequency: AccrualFrequency;

  @ApiProperty({ type: Boolean, default: true })
  @IsBoolean()
  is_paid: boolean;

  @ApiProperty({ type: Boolean, default: true })
  @IsBoolean()
  is_quota_limited: boolean;

  @ApiPropertyOptional({ type: Number, default: 0 })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(365)
  carry_forward_max?: number;

  @ApiPropertyOptional({ type: Boolean, default: true })
  @IsOptional()
  @IsBoolean()
  allow_half_day?: boolean;

  @ApiPropertyOptional({ type: Number, nullable: true, example: 2 })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(365)
  requires_attachment_after_days?: number | null;
}

export class UpdateLeaveTypeDto {
  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(80)
  name?: string;

  @ApiPropertyOptional({ type: Number })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(365)
  annual_quota?: number;

  @ApiPropertyOptional({ type: String, enum: AccrualFrequency })
  @IsOptional()
  @IsEnum(AccrualFrequency)
  accrual_frequency?: AccrualFrequency;

  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @IsBoolean()
  is_paid?: boolean;

  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @IsBoolean()
  is_quota_limited?: boolean;

  @ApiPropertyOptional({ type: Number })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(365)
  carry_forward_max?: number;

  @ApiPropertyOptional({ type: Boolean })
  @IsOptional()
  @IsBoolean()
  allow_half_day?: boolean;

  @ApiPropertyOptional({ type: Number, nullable: true })
  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(365)
  requires_attachment_after_days?: number | null;
}

export class AdjustLeaveBalanceDto {
  @ApiProperty({ type: String })
  @IsUUID()
  user_id: string;

  @ApiProperty({ type: String })
  @IsUUID()
  leave_type_id: string;

  @ApiProperty({ type: Number, example: 2026 })
  @IsInt()
  @Min(2000)
  @Max(2100)
  year: number;

  @ApiProperty({ type: Number, example: 2 })
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(-365)
  @Max(365)
  delta: number;

  @ApiProperty({ type: String, example: 'Manual opening adjustment' })
  @IsString()
  @MinLength(3)
  @MaxLength(500)
  reason: string;
}

export class CreateLeaveRequestDto {
  @ApiProperty({ type: String })
  @IsUUID()
  leave_type_id: string;

  @ApiProperty({ type: String, example: '2026-12-30' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'from_date must be YYYY-MM-DD' })
  from_date: string;

  @ApiProperty({ type: String, example: '2027-01-02' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'to_date must be YYYY-MM-DD' })
  to_date: string;

  @ApiPropertyOptional({ type: Boolean, default: false })
  @IsOptional()
  @IsBoolean()
  is_half_day?: boolean;

  @ApiPropertyOptional({ type: String, enum: HalfDaySession, nullable: true })
  @IsOptional()
  @IsEnum(HalfDaySession)
  half_day_session?: HalfDaySession | null;

  @ApiProperty({ type: String, example: 'Family function' })
  @IsString()
  @MinLength(2)
  @MaxLength(500)
  reason: string;

  @ApiPropertyOptional({ type: String, nullable: true })
  @IsOptional()
  @IsUUID()
  attachment_file_id?: string | null;
}

export class RevokeLeaveDto {
  @ApiProperty({ type: String, example: 'Employee cancelled travel plans' })
  @IsString()
  @MinLength(3)
  @MaxLength(500)
  reason: string;
}

export class LeaveCalendarQueryDto {
  @ApiProperty({ type: String, example: '2026-12-01' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'from must be YYYY-MM-DD' })
  from: string;

  @ApiProperty({ type: String, example: '2026-12-31' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'to must be YYYY-MM-DD' })
  to: string;

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsUUID()
  department_id?: string;

  @ApiPropertyOptional({ type: String, enum: ['json', 'csv', 'xlsx'], default: 'json' })
  @IsOptional()
  @IsIn(['json', 'csv', 'xlsx'])
  format?: 'json' | 'csv' | 'xlsx';
}
