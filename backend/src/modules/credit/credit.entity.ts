import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  OneToMany,
} from "typeorm";
import { User } from "../users/users.entity";

@Entity("credit_requests")
export class CreditRequest {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ type: "uuid" })
  userId: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: "userId" })
  user: User;

  @Column({ type: "decimal", precision: 15, scale: 2 })
  requestedAmount: number;

  @Column({ type: "decimal", precision: 15, scale: 2, nullable: true })
  approvedAmount: number | null;

  @Column({ type: "varchar", length: 500 })
  purpose: string;

  @Column({ type: "int", default: 6 })
  repaymentPeriodMonths: number;

  @Column({
    type: "enum",
    enum: [
      "pending",
      "approved",
      "rejected",
      "disbursed",
      "completed",
      "defaulted",
    ],
    default: "pending",
  })
  status:
    | "pending"
    | "approved"
    | "rejected"
    | "disbursed"
    | "completed"
    | "defaulted";

  @Column({ type: "decimal", precision: 5, scale: 2, default: 15.0 })
  interestRate: number;

  @Column({ type: "int", nullable: true })
  creditScore: number | null;

  @Column({ type: "text", nullable: true })
  rejectionReason: string | null;

  @Column({ type: "uuid", nullable: true })
  approvedBy: string | null;

  @Column({ type: "timestamp", nullable: true })
  approvedAt: Date | null;

  @Column({ type: "timestamp", nullable: true })
  disbursedAt: Date | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => CreditRepayment, (repayment) => repayment.creditRequest)
  repayments: CreditRepayment[];
}

@Entity("credit_repayments")
export class CreditRepayment {
  @PrimaryGeneratedColumn("uuid")
  id: string;

  @Column({ type: "uuid" })
  creditRequestId: string;

  @ManyToOne(() => CreditRequest, (request) => request.repayments)
  @JoinColumn({ name: "creditRequestId" })
  creditRequest: CreditRequest;

  @Column({ type: "uuid" })
  userId: string;

  @ManyToOne(() => User)
  @JoinColumn({ name: "userId" })
  user: User;

  @Column({ type: "decimal", precision: 15, scale: 2 })
  amount: number;

  @Column({ type: "varchar", length: 100, unique: true })
  reference: string;

  @Column({
    type: "enum",
    enum: ["pending", "completed", "failed"],
    default: "pending",
  })
  status: "pending" | "completed" | "failed";

  @Column({ type: "text", nullable: true })
  notes: string | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
