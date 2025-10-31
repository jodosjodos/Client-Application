import {
  IsString,
  IsNumber,
  IsEnum,
  IsOptional,
  Min,
  Max,
  IsNotEmpty,
  IsInt,
} from "class-validator";

// DTOs for Credit Request

export class CreateCreditRequestDto {
  @IsString()
  userId: string;

  @IsNumber()
  @Min(1000)
  requestedAmount: number;

  @IsString()
  @IsNotEmpty()
  purpose: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(60)
  repaymentPeriodMonths?: number;
}

export class UpdateCreditRequestDto {
  @IsOptional()
  @IsNumber()
  approvedAmount?: number;

  @IsOptional()
  @IsEnum([
    "pending",
    "approved",
    "rejected",
    "disbursed",
    "completed",
    "defaulted",
  ])
  status?:
    | "pending"
    | "approved"
    | "rejected"
    | "disbursed"
    | "completed"
    | "defaulted";

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  interestRate?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(1000)
  creditScore?: number;

  @IsOptional()
  @IsString()
  rejectionReason?: string;
}

export class ApproveCreditDto {
  @IsString()
  creditRequestId: string;

  @IsNumber()
  @Min(0)
  approvedAmount: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  interestRate?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(1000)
  creditScore?: number;
}

export class RejectCreditDto {
  @IsString()
  creditRequestId: string;

  @IsString()
  @IsNotEmpty()
  rejectionReason: string;
}

export class DisburseCreditDto {
  @IsString()
  creditRequestId: string;
}

// DTOs for Credit Repayment

export class CreateRepaymentDto {
  @IsString()
  creditRequestId: string;

  @IsString()
  userId: string;

  @IsNumber()
  @Min(0)
  amount: number;

  @IsOptional()
  @IsString()
  notes?: string;
}

export class CreditRequestResponseDto {
  id: string;
  userId: string;
  requestedAmount: number;
  approvedAmount: number | null;
  purpose: string;
  repaymentPeriodMonths: number;
  status: string;
  interestRate: number;
  creditScore: number | null;
  rejectionReason: string | null;
  approvedBy: string | null;
  approvedAt: Date | null;
  disbursedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export class RepaymentResponseDto {
  id: string;
  creditRequestId: string;
  userId: string;
  amount: number;
  reference: string;
  status: string;
  notes: string | null;
  createdAt: Date;
  updatedAt: Date;
}
