import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { PayrollAdjustmentKind } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsEnum,
  IsIn,
  IsInt,
  IsISO8601,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';

export class AllowanceItemDto {
  @ApiProperty({ type: String, example: 'Special Allowance' })
  @IsString()
  @MinLength(1)
  @MaxLength(80)
  name: string;

  @ApiProperty({ type: Number, example: 500000, description: 'Monthly amount in integer paise' })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  amount_paise: number;
}

export class DeductionItemDto {
  @ApiProperty({ type: String, example: 'Loan Recovery' })
  @IsString()
  @MinLength(1)
  @MaxLength(80)
  name: string;

  @ApiProperty({ type: Number, example: 50000, description: 'Amount in integer paise' })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  amount_paise: number;
}

export class CreateSalaryStructureDto {
  @ApiProperty({ type: String, format: 'uuid' })
  @IsUUID()
  user_id: string;

  @ApiProperty({ type: String, example: '2026-04-01' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'effective_from must be YYYY-MM-DD' })
  effective_from: string;

  @ApiProperty({ type: Number, example: 3000000, description: 'Basic monthly pay in paise' })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  basic: number;

  @ApiProperty({ type: Number, example: 1500000, description: 'HRA monthly pay in paise' })
  @Type(() => Number)
  @IsInt()
  @Min(0)
  hra: number;

  @ApiPropertyOptional({ type: [AllowanceItemDto], default: [] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(30)
  @ValidateNested({ each: true })
  @Type(() => AllowanceItemDto)
  other_allowances?: AllowanceItemDto[];

  @ApiPropertyOptional({ type: Boolean, default: false })
  @IsOptional()
  @IsBoolean()
  pf_applicable?: boolean;

  @ApiPropertyOptional({ type: Boolean, default: false })
  @IsOptional()
  @IsBoolean()
  esi_applicable?: boolean;

  @ApiPropertyOptional({ type: Boolean, default: false })
  @IsOptional()
  @IsBoolean()
  pt_applicable?: boolean;

  @ApiPropertyOptional({ type: Number, default: 0, description: 'HR-entered monthly PF in paise' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  pf_monthly?: number;

  @ApiPropertyOptional({ type: Number, default: 0, description: 'HR-entered monthly ESI in paise' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  esi_monthly?: number;

  @ApiPropertyOptional({ type: Number, default: 0, description: 'HR-entered monthly PT in paise' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  pt_monthly?: number;

  @ApiPropertyOptional({ type: Number, default: 0, description: 'HR-entered monthly TDS in paise' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  tds_monthly?: number;
}

export class ListSalaryStructuresQueryDto {
  @ApiPropertyOptional({ type: String, format: 'uuid' })
  @IsOptional()
  @IsUUID()
  user_id?: string;

  @ApiPropertyOptional({ type: Number, default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({ type: Number, default: 50 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;
}

export class CreatePayrollRunDto {
  @ApiProperty({ type: Number, example: 4 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(12)
  month: number;

  @ApiProperty({ type: Number, example: 2026 })
  @Type(() => Number)
  @IsInt()
  @Min(2000)
  @Max(2100)
  year: number;
}

export class ListPayrollRunsQueryDto {
  @ApiPropertyOptional({ type: Number })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(2000)
  @Max(2100)
  year?: number;

  @ApiPropertyOptional({ type: Number, default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({ type: Number, default: 24 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;
}

export class UpdatePayrollItemDto {
  @ApiPropertyOptional({ type: Number, description: 'PF deduction in paise' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  pf_paise?: number;

  @ApiPropertyOptional({ type: Number, description: 'ESI deduction in paise' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  esi_paise?: number;

  @ApiPropertyOptional({ type: Number, description: 'PT deduction in paise' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  pt_paise?: number;

  @ApiPropertyOptional({ type: Number, description: 'TDS deduction in paise' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  tds_paise?: number;

  @ApiPropertyOptional({ type: [DeductionItemDto] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @ValidateNested({ each: true })
  @Type(() => DeductionItemDto)
  other_deductions?: DeductionItemDto[];

  @ApiProperty({ type: String, example: 'Updated TDS per declaration' })
  @IsString()
  @MinLength(1)
  @MaxLength(500)
  reason: string;
}

export class CreatePayrollAdjustmentDto {
  @ApiProperty({ type: String, format: 'uuid' })
  @IsUUID()
  user_id: string;

  @ApiPropertyOptional({ type: String, format: 'uuid', description: 'Locked source run for post-lock carry-forward' })
  @IsOptional()
  @IsUUID()
  source_run_id?: string;

  @ApiPropertyOptional({ type: String, format: 'uuid', description: 'Target DRAFT run' })
  @IsOptional()
  @IsUUID()
  target_run_id?: string;

  @ApiProperty({ enum: PayrollAdjustmentKind })
  @IsEnum(PayrollAdjustmentKind)
  kind: PayrollAdjustmentKind;

  @ApiPropertyOptional({
    type: Number,
    description: 'Signed amount in paise (positive) for EARNING/DEDUCTION. Ignored/forbidden for PAID_DAYS.',
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  amount?: number;

  @ApiPropertyOptional({
    type: String,
    example: '1.00',
    description: 'Signed day fraction (max 2 decimals, non-zero) required for PAID_DAYS',
  })
  @IsOptional()
  @Matches(/^[+-]?\d+(\.\d{1,2})?$/, {
    message: 'paid_days_delta must be a signed decimal with at most 2 decimal places',
  })
  paid_days_delta?: string;

  @ApiProperty({ type: String, example: 'Missed punch corrected after April lock' })
  @IsString()
  @MinLength(1)
  @MaxLength(500)
  reason: string;
}

export class UpdatePayrollAdjustmentDto {
  @ApiPropertyOptional({
    type: String,
    example: '1.00',
    description: 'Signed day fraction (max 2 decimals, non-zero) for PAID_DAYS',
  })
  @IsOptional()
  @Matches(/^[+-]?\d+(\.\d{1,2})?$/, {
    message: 'paid_days_delta must be a signed decimal with at most 2 decimal places',
  })
  paid_days_delta?: string;

  @ApiPropertyOptional({ type: Number, description: 'Amount in paise for EARNING/DEDUCTION' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  amount?: number;

  @ApiPropertyOptional({ type: String, format: 'uuid' })
  @IsOptional()
  @IsUUID()
  target_run_id?: string;

  @ApiProperty({ type: String, example: 'Resolved post-lock placeholder marker' })
  @IsString()
  @MinLength(1)
  @MaxLength(500)
  reason: string;
}

export class DeletePayrollAdjustmentDto {
  @ApiProperty({ type: String, example: 'Correction kept PRESENT -> PRESENT, zero paid-day impact' })
  @IsString()
  @MinLength(1)
  @MaxLength(500)
  reason: string;
}

export class ListPayrollAdjustmentsQueryDto {
  @ApiPropertyOptional({ type: String, format: 'uuid' })
  @IsOptional()
  @IsUUID()
  user_id?: string;

  @ApiPropertyOptional({ type: String, format: 'uuid' })
  @IsOptional()
  @IsUUID()
  source_run_id?: string;

  @ApiPropertyOptional({ type: String, format: 'uuid' })
  @IsOptional()
  @IsUUID()
  target_run_id?: string;

  @ApiPropertyOptional({ type: String, enum: ['true', 'false'] })
  @IsOptional()
  @IsIn(['true', 'false'])
  unapplied?: string;
}

export class LockPayrollRunDto {
  @ApiPropertyOptional({ type: String, example: 'Verified negative net / pending items manually' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  lock_override_reason?: string;
}

export class GeneratePayoutSheetDto {
  @ApiPropertyOptional({ type: String, default: 'csv' })
  @IsOptional()
  @IsString()
  @MaxLength(40)
  format?: string;

  @ApiPropertyOptional({ type: String, enum: ['NEFT', 'IMPS'], default: 'NEFT' })
  @IsOptional()
  @IsIn(['NEFT', 'IMPS'])
  payment_mode?: 'NEFT' | 'IMPS';
}

export class MarkPayrollPaidDto {
  @ApiPropertyOptional({ type: [String], description: 'Optional subset of payroll_item IDs; omit to mark all eligible UNPAID items' })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(5000)
  @IsUUID('4', { each: true })
  item_ids?: string[];

  @ApiPropertyOptional({ type: String, example: 'UTR202612290001' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  utr?: string;

  @ApiPropertyOptional({ type: String, example: '2026-12-29T10:00:00.000Z' })
  @IsOptional()
  @IsISO8601()
  paid_at?: string;
}
