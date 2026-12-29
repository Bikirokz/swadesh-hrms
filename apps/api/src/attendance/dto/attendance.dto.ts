import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { AttendanceStatus } from '@prisma/client';
import {
  IsBoolean,
  IsDateString,
  IsEnum,
  IsIn,
  IsLatitude,
  IsLongitude,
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

export class PunchDto {
  @ApiProperty({ type: Number, example: 22.5726 })
  @IsNumber()
  @IsLatitude()
  lat: number;

  @ApiProperty({ type: Number, example: 88.3639 })
  @IsNumber()
  @IsLongitude()
  lng: number;

  @ApiProperty({ type: Number, example: 15 })
  @IsNumber()
  @Min(0)
  @Max(100000)
  accuracy_m: number;

  @ApiProperty({ type: String, example: '2026-12-22T09:30:00.000Z' })
  @IsDateString()
  captured_at: string;

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsString()
  @MaxLength(128)
  device_id?: string;

  @ApiProperty({ type: Boolean, example: false })
  @IsBoolean()
  is_mock: boolean;

  @ApiPropertyOptional({ type: String, enum: ['APP', 'WEB'], default: 'APP' })
  @IsOptional()
  @IsIn(['APP', 'WEB'])
  source?: 'APP' | 'WEB';

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsString()
  @MaxLength(4096)
  play_integrity_token?: string;
}

export class AttendanceRangeQueryDto {
  @ApiProperty({ type: String, example: '2026-12-01' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'from must be YYYY-MM-DD' })
  from: string;

  @ApiProperty({ type: String, example: '2026-12-31' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'to must be YYYY-MM-DD' })
  to: string;
}

export class AttendanceMonthQueryDto {
  @ApiProperty({ type: String, example: '2026-12' })
  @Matches(/^\d{4}-(0[1-9]|1[0-2])$/, { message: 'month must be YYYY-MM' })
  month: string;
}

export class TeamAttendanceQueryDto {
  @ApiPropertyOptional({ type: String, example: '2026-12-22' })
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'date must be YYYY-MM-DD' })
  date?: string;

  @ApiPropertyOptional({ type: String, example: '2026-12-01' })
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'from must be YYYY-MM-DD' })
  from?: string;

  @ApiPropertyOptional({ type: String, example: '2026-12-22' })
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'to must be YYYY-MM-DD' })
  to?: string;

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsUUID()
  department_id?: string;

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsUUID()
  user_id?: string;

  @ApiPropertyOptional({ type: String, enum: AttendanceStatus })
  @IsOptional()
  @IsEnum(AttendanceStatus)
  status?: AttendanceStatus;
}

export class CorrectAttendanceDto {
  @ApiPropertyOptional({ type: String, nullable: true })
  @IsOptional()
  @IsDateString()
  check_in_at?: string | null;

  @ApiPropertyOptional({ type: String, nullable: true })
  @IsOptional()
  @IsDateString()
  check_out_at?: string | null;

  @ApiPropertyOptional({ type: String, enum: AttendanceStatus })
  @IsOptional()
  @IsEnum(AttendanceStatus)
  status?: AttendanceStatus;

  @ApiProperty({ type: String, example: 'Missed check-out verified by manager' })
  @IsString()
  @MinLength(5)
  @MaxLength(500)
  reason: string;
}

export class AttendanceRecordDto {
  @ApiProperty({ type: String })
  id: string;

  @ApiProperty({ type: String })
  userId: string;

  @ApiPropertyOptional({ type: String })
  employeeCode?: string;

  @ApiPropertyOptional({ type: String })
  employeeName?: string;

  @ApiPropertyOptional({ type: String, nullable: true })
  departmentName?: string | null;

  @ApiProperty({ type: String, example: '2026-12-22' })
  date: string;

  @ApiPropertyOptional({ type: String, nullable: true })
  checkInAt: string | null;

  @ApiPropertyOptional({ type: String, nullable: true })
  checkInLocationName: string | null;

  @ApiPropertyOptional({ type: Number, nullable: true })
  checkInDistanceM: number | null;

  @ApiPropertyOptional({ type: String, nullable: true })
  checkOutAt: string | null;

  @ApiPropertyOptional({ type: String, nullable: true })
  checkOutLocationName: string | null;

  @ApiPropertyOptional({ type: Number, nullable: true })
  checkOutDistanceM: number | null;

  @ApiProperty({ type: String, enum: AttendanceStatus })
  status: AttendanceStatus;

  @ApiProperty({ type: Number })
  workedMinutes: number;

  @ApiProperty({ type: Boolean })
  missedCheckOut: boolean;

  @ApiProperty({ type: Boolean })
  workedOnNonWorkingDay: boolean;

  @ApiProperty({ type: Boolean })
  isMockLocationFlag: boolean;

  @ApiProperty({ type: String })
  source: string;
}

export class AttendanceSummaryDto {
  @ApiProperty({ type: String })
  month: string;

  @ApiProperty({ type: String })
  asOf: string;

  @ApiProperty({ type: Number })
  present: number;

  @ApiProperty({ type: Number })
  halfDay: number;

  @ApiProperty({ type: Number })
  absent: number;

  @ApiProperty({ type: Number })
  leave: number;

  @ApiProperty({ type: Number })
  weekoff: number;

  @ApiProperty({ type: Number })
  holiday: number;

  @ApiProperty({ type: Number })
  missedCheckOut: number;

  @ApiProperty({ type: Number })
  workedOnNonWorkingDay: number;

  @ApiProperty({ type: Number })
  totalWorkedMinutes: number;

  @ApiProperty({ type: Number })
  totalWorkedHours: number;

  @ApiProperty({ type: Number })
  attendancePct: number;
}
