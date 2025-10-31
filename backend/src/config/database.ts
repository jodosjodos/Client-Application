import "reflect-metadata";
import { DataSource } from "typeorm";
import dotenv from "dotenv";
import winston from "winston";

// Load environment variables
dotenv.config();

// Create logger
const logger = winston.createLogger({
  level: "info",
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.printf(({ timestamp, level, message }) => {
      return `${timestamp} ${level}: ${message}`;
    })
  ),
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({ filename: "logs/database.log" }),
  ],
});

// TypeORM DataSource configuration
export const AppDataSource = new DataSource({
  type: "postgres",
  host: process.env.DB_HOST || "localhost",
  port: parseInt(process.env.DB_PORT || "5432"),
  username: process.env.DB_USERNAME || "postgres",
  password: process.env.DB_PASSWORD || "postgres",
  database: process.env.DB_NAME || "credit_jambo_client",
  synchronize: process.env.NODE_ENV === "development", // Auto-sync in dev only
  logging: process.env.NODE_ENV === "development",
  entities: ["src/modules/**/*.entity.ts"],
  migrations: ["src/migrations/**/*.ts"],
  subscribers: ["src/subscribers/**/*.ts"],
  maxQueryExecutionTime: 1000, // Log slow queries
  ssl: process.env.DB_SSL === "true" ? { rejectUnauthorized: false } : false,
});

// Connect to PostgreSQL
export const connectDB = async (): Promise<void> => {
  try {
    await AppDataSource.initialize();
    logger.info("PostgreSQL connected successfully via TypeORM");
  } catch (error) {
    logger.error(`Database connection error: ${error}`);
    process.exit(1);
  }
};

// Close connection when Node process ends
process.on("SIGINT", async () => {
  if (AppDataSource.isInitialized) {
    await AppDataSource.destroy();
    logger.info("Database connection closed due to app termination");
  }
  process.exit(0);
});

export default AppDataSource;
