import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { WeekoffStatus } from '@prisma/client';
import {
  IsEnum,
  IsIn,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateWeekoffRequestDto {
  @ApiProperty({ type: String, example: '2026-12-26' })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'weekoff_date must be YYYY-MM-DD' })
  weekoff_date: string;

  @ApiProperty({ type: String, example: 'Need Saturday off for family travel' })
  @IsString()
  @MinLength(3)
  @MaxLength(500)
  reason: string;
}

export class RevokeWeekoffDto {
  @ApiProperty({ type: String, example: 'Schedule changed; restoring baseline Sunday off' })
  @IsString()
  @MinLength(3)
  @MaxLength(500)
  reason: string;
}

export class ListWeekoffQueryDto {
  @ApiPropertyOptional({ type: String, enum: ['mine', 'all'], default: 'mine' })
  @IsOptional()
  @IsIn(['mine', 'all'])
  scope?: 'mine' | 'all';

  @ApiPropertyOptional({ type: String, enum: WeekoffStatus })
  @IsOptional()
  @IsEnum(WeekoffStatus)
  status?: WeekoffStatus;

  @ApiPropertyOptional({ type: String, example: '2026-12-01' })
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'from must be YYYY-MM-DD' })
  from?: string;

  @ApiPropertyOptional({ type: String, example: '2026-12-31' })
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: 'to must be YYYY-MM-DD' })
  to?: string;

  @ApiPropertyOptional({ type: String })
  @IsOptional()
  @IsUUID()
  user_id?: string;
}
