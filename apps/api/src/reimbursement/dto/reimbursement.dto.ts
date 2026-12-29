import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { REIMBURSEMENT_CATEGORIES } from '@hrms/shared';
import { ReimbursementStatus } from '@prisma/client';
import {
  ArrayMinSize,
  IsArray,
  IsDateString,
  IsEnum,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class CreateReimbursementDto {
  @ApiProperty({ type: String, example: '2026-12-01' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'from_date must be YYYY-MM-DD' })
  from_date: string;

  @ApiProperty({ type: String, example: '2026-12-15' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'to_date must be YYYY-MM-DD' })
  to_date: string;
}

export class AddReimbursementItemDto {
  @ApiProperty({ type: String, example: '2026-12-05' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'expense_date must be YYYY-MM-DD' })
  expense_date: string;

  @ApiProperty({ type: String, enum: REIMBURSEMENT_CATEGORIES })
  @IsIn([...REIMBURSEMENT_CATEGORIES])
  category: (typeof REIMBURSEMENT_CATEGORIES)[number];

  @ApiProperty({ type: String, example: 'Client visit cab fare' })
  @IsString()
  @MinLength(2)
  @MaxLength(300)
  description: string;

  @ApiProperty({ type: Number, example: 125000, description: 'Integer paise' })
  @IsInt()
  @Min(1)
  original_amount: number;

  @ApiProperty({ type: String })
  @IsUUID()
  bill_file_id: string;
}

export class UpdateApprovedAmountDto {
  @ApiProperty({ type: Number, example: 100000, description: 'Integer paise' })
  @IsInt()
  @Min(0)
  approved_amount: number;

  @ApiPropertyOptional({ type: String, example: 'Partial bill eligible under policy' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  approval_remark?: string;
}

export class MarkPaidDto {
  @ApiProperty({ type: String, example: 'UTR-20261222-001' })
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  payment_ref: string;

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsDateString()
  paid_at?: string;
}

export class MarkPaidBulkDto {
  @ApiProperty({ type: [String] })
  @IsArray()
  @ArrayMinSize(1)
  @IsUUID('all', { each: true })
  claim_ids: string[];

  @ApiProperty({ type: String, example: 'BATCH-20261222-01' })
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  payment_ref: string;

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsDateString()
  paid_at?: string;
}

export class ListReimbursementsQueryDto {
  @ApiPropertyOptional({ type: String, enum: ['mine', 'team', 'all'], default: 'mine' })
  @IsOptional()
  @IsIn(['mine', 'team', 'all'])
  scope?: 'mine' | 'team' | 'all';

  @ApiPropertyOptional({ type: String, enum: ReimbursementStatus })
  @IsOptional()
  @IsEnum(ReimbursementStatus)
  status?: ReimbursementStatus;

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsUUID()
  user_id?: string;

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsUUID()
  department_id?: string;

  @ApiPropertyOptional({ type: String, enum: ['manual', 'payroll', 'unpaid'] })
  @IsOptional()
  @IsIn(['manual', 'payroll', 'unpaid'])
  payment_route?: 'manual' | 'payroll' | 'unpaid';
}
