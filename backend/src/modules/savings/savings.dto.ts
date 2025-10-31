import {
  IsString,
  IsNumber,
  IsEnum,
  IsOptional,
  Min,
  IsNotEmpty,
  IsBoolean,
} from "class-validator";

// DTOs for Savings Account

export class CreateSavingsAccountDto {
  @IsString()
  userId: string;

  @IsOptional()
  @IsString()
  accountNumber?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  balance?: number;

  @IsOptional()
  @IsEnum(["RWF", "USD", "EUR"])
  currency?: string;
}

export class UpdateSavingsAccountDto {
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsEnum(["RWF", "USD", "EUR"])
  currency?: string;
}

export class SavingsAccountResponseDto {
  id: string;
  userId: string;
  accountNumber: string;
  balance: number;
  currency: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// DTOs for Transactions

export class CreateTransactionDto {
  @IsString()
  accountId: string;

  @IsString()
  userId: string;

  @IsEnum(["deposit", "withdrawal", "transfer"])
  type: "deposit" | "withdrawal" | "transfer";

  @IsNumber()
  @Min(0)
  amount: number;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsOptional()
  @IsString()
  reference?: string;

  @IsOptional()
  @IsEnum(["pending", "completed", "failed"])
  status?: "pending" | "completed" | "failed";
}

export class UpdateTransactionDto {
  @IsEnum(["pending", "completed", "failed"])
  status: "pending" | "completed" | "failed";
}

export class TransactionResponseDto {
  id: string;
  accountId: string;
  userId: string;
  type: "deposit" | "withdrawal" | "transfer";
  amount: number;
  description: string;
  reference: string;
  status: "pending" | "completed" | "failed";
  createdAt: Date;
  updatedAt: Date;
}

// DTOs for Deposit and Withdrawal

export class DepositDto {
  @IsString()
  accountId: string;

  @IsNumber()
  @Min(0)
  amount: number;

  @IsString()
  @IsNotEmpty()
  description: string;
}

export class WithdrawalDto {
  @IsString()
  accountId: string;

  @IsNumber()
  @Min(0)
  amount: number;

  @IsString()
  @IsNotEmpty()
  description: string;
}

export class TransferDto {
  @IsString()
  fromAccountId: string;

  @IsString()
  toAccountId: string;

  @IsNumber()
  @Min(0)
  amount: number;

  @IsString()
  @IsNotEmpty()
  description: string;
}

// DTOs for Balance Inquiry

export class BalanceInquiryResponseDto {
  accountId: string;
  accountNumber: string;
  balance: number;
  currency: string;
  lastTransaction?: {
    type: string;
    amount: number;
    date: Date;
  };
}
