import "reflect-metadata";
import express, { Express } from "express";
import cors from "cors";
import morgan from "morgan";
import dotenv from "dotenv";
import swaggerJsDoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";
import helmet from "helmet";
import { connectDB } from "./config/database";
import {
  apiLimiter,
  authLimiter,
  financialLimiter,
} from "./middleware/rate-limit.middleware";

// Load environment variables
dotenv.config();

// Import routes
import userRoutes from "./modules/users/users.controller";
import authRoutes from "./modules/auth/auth.controller";
import savingsRoutes from "./modules/savings/savings.controller";
import creditRoutes from "./modules/credit/credit.controller";
import notificationRoutes from "./modules/notifications/notification.controller";
import dashboardRoutes from "./modules/dashboard/dashboard.controller";
import { errorHandler, notFoundHandler } from "./middleware/error.middleware";

// Initialize Express app
const app: Express = express();
const PORT = process.env.PORT || 5000;

// Security Middleware
app.use(helmet()); // Security headers
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

// Apply rate limiting
app.use("/api", apiLimiter); // General API rate limit

// Swagger configuration
const swaggerOptions = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Credit Jambo Client API",
      version: "1.0.0",
      description: "API documentation for Credit Jambo Client Application",
      contact: {
        name: "Credit Jambo Ltd",
        email: "hello@creditjambo.com",
        url: "www.creditjambo.com",
      },
    },
    servers: [
      {
        url: `http://localhost:${PORT}`,
        description: "Development server",
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
    },
  },
  apis: ["./src/modules/**/*.ts"],
};

const swaggerDocs = swaggerJsDoc(swaggerOptions);
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocs));

// Routes
app.get("/", (req, res) => {
  res.json({ message: "Welcome to Credit Jambo Client API" });
});

// Health check endpoint (no rate limit)
app.get("/health", (req, res) => {
  res.json({ status: "healthy", timestamp: new Date().toISOString() });
});

// Apply routes with specific rate limiters
app.use("/api/auth", authLimiter, authRoutes); // Strict limit for auth
app.use("/api/users", userRoutes);
app.use("/api/savings", financialLimiter, savingsRoutes); // Limit financial operations
app.use("/api/credit", financialLimiter, creditRoutes); // Limit credit operations
app.use("/api/notifications", notificationRoutes);
app.use("/api/dashboard", dashboardRoutes);

// 404 handler
app.use(notFoundHandler);

// Error handling middleware
app.use(errorHandler);

// Connect to database and start server
connectDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      console.log(
        `API Documentation available at http://localhost:${PORT}/api-docs`
      );
    });
  })
  .catch((err) => {
    console.error("Failed to connect to database:", err);
    process.exit(1);
  });

export default app;
