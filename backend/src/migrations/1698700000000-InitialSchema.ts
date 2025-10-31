import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialSchema1698700000000 implements MigrationInterface {
  name = "InitialSchema1698700000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create users table
    await queryRunner.query(`
      CREATE TABLE "users" (
        "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        "firstName" varchar(100) NOT NULL,
        "lastName" varchar(100) NOT NULL,
        "email" varchar(255) UNIQUE NOT NULL,
        "password" varchar(255) NOT NULL,
        "phoneNumber" varchar(20) NOT NULL,
        "role" varchar(10) DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
        "isActive" boolean DEFAULT true,
        "lastLogin" timestamp,
        "devices" jsonb DEFAULT '[]',
        "createdAt" timestamp DEFAULT NOW(),
        "updatedAt" timestamp DEFAULT NOW()
      )
    `);

    // Create savings_accounts table
    await queryRunner.query(`
      CREATE TABLE "savings_accounts" (
        "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        "userId" uuid NOT NULL,
        "accountNumber" varchar(50) UNIQUE NOT NULL,
        "balance" decimal(15,2) DEFAULT 0,
        "currency" varchar(3) DEFAULT 'RWF',
        "isActive" boolean DEFAULT true,
        "createdAt" timestamp DEFAULT NOW(),
        "updatedAt" timestamp DEFAULT NOW(),
        FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE
      )
    `);

    // Create transactions table
    await queryRunner.query(`
      CREATE TABLE "transactions" (
        "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        "accountId" uuid NOT NULL,
        "userId" uuid NOT NULL,
        "type" varchar(20) CHECK (type IN ('deposit', 'withdrawal', 'transfer')),
        "amount" decimal(15,2) NOT NULL,
        "description" text NOT NULL,
        "reference" varchar(100) UNIQUE NOT NULL,
        "status" varchar(20) DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
        "createdAt" timestamp DEFAULT NOW(),
        "updatedAt" timestamp DEFAULT NOW(),
        FOREIGN KEY ("accountId") REFERENCES "savings_accounts"("id") ON DELETE CASCADE,
        FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE
      )
    `);

    // Create credit_requests table
    await queryRunner.query(`
      CREATE TABLE "credit_requests" (
        "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        "userId" uuid NOT NULL,
        "requestedAmount" decimal(15,2) NOT NULL,
        "approvedAmount" decimal(15,2),
        "purpose" varchar(500) NOT NULL,
        "repaymentPeriodMonths" int DEFAULT 6,
        "status" varchar(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'disbursed', 'completed', 'defaulted')),
        "interestRate" decimal(5,2) DEFAULT 15.0,
        "creditScore" int,
        "rejectionReason" text,
        "approvedBy" uuid,
        "approvedAt" timestamp,
        "disbursedAt" timestamp,
        "createdAt" timestamp DEFAULT NOW(),
        "updatedAt" timestamp DEFAULT NOW(),
        FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE
      )
    `);

    // Create credit_repayments table
    await queryRunner.query(`
      CREATE TABLE "credit_repayments" (
        "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        "creditRequestId" uuid NOT NULL,
        "userId" uuid NOT NULL,
        "amount" decimal(15,2) NOT NULL,
        "reference" varchar(100) UNIQUE NOT NULL,
        "status" varchar(20) DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed')),
        "notes" text,
        "createdAt" timestamp DEFAULT NOW(),
        "updatedAt" timestamp DEFAULT NOW(),
        FOREIGN KEY ("creditRequestId") REFERENCES "credit_requests"("id") ON DELETE CASCADE,
        FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE
      )
    `);

    // Create notifications table
    await queryRunner.query(`
      CREATE TABLE "notifications" (
        "id" uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
        "userId" uuid NOT NULL,
        "title" varchar(100) NOT NULL,
        "message" text NOT NULL,
        "type" varchar(20) DEFAULT 'info' CHECK (type IN ('info', 'success', 'warning', 'error')),
        "category" varchar(50),
        "metadata" jsonb,
        "isRead" boolean DEFAULT false,
        "readAt" timestamp,
        "createdAt" timestamp DEFAULT NOW(),
        "updatedAt" timestamp DEFAULT NOW(),
        FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE
      )
    `);

    // Create indexes for better performance
    await queryRunner.query(
      `CREATE INDEX "idx_users_email" ON "users"("email")`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_savings_userId" ON "savings_accounts"("userId")`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_transactions_userId" ON "transactions"("userId")`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_transactions_accountId" ON "transactions"("accountId")`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_credit_userId" ON "credit_requests"("userId")`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_credit_status" ON "credit_requests"("status")`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_notifications_userId" ON "notifications"("userId")`
    );
    await queryRunner.query(
      `CREATE INDEX "idx_notifications_isRead" ON "notifications"("isRead")`
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop tables in reverse order
    await queryRunner.query(`DROP TABLE IF EXISTS "notifications"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "credit_repayments"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "credit_requests"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "transactions"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "savings_accounts"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "users"`);
  }
}
