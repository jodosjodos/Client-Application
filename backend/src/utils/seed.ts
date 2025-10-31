import "reflect-metadata";
import { AppDataSource } from "../config/database";
import { User } from "../modules/users/users.entity";
import { SavingsAccount } from "../modules/savings/savings.entity";
import { Notification } from "../modules/notifications/notification.entity";
import bcrypt from "bcryptjs";

async function seed() {
  try {
    console.log("🌱 Starting database seeding...");

    // Initialize database connection
    await AppDataSource.initialize();
    console.log("✅ Database connected");

    // Clear existing data
    console.log("🗑️  Clearing existing data...");
    await AppDataSource.getRepository(Notification).delete({});
    await AppDataSource.getRepository(SavingsAccount).delete({});
    await AppDataSource.getRepository(User).delete({});

    const userRepo = AppDataSource.getRepository(User);
    const savingsRepo = AppDataSource.getRepository(SavingsAccount);
    const notificationRepo = AppDataSource.getRepository(Notification);

    // Create admin user
    console.log("👤 Creating admin user...");
    const hashedAdminPassword = await bcrypt.hash("Admin@123", 10);
    const admin = userRepo.create({
      firstName: "Admin",
      lastName: "User",
      email: "admin@creditjambo.com",
      password: hashedAdminPassword,
      phoneNumber: "+250788268451",
      role: "admin",
      isActive: true,
      devices: [],
    });
    await userRepo.save(admin);
    console.log("✅ Admin user created: admin@creditjambo.com / Admin@123");

    // Create customer users
    console.log("👥 Creating customer users...");
    const customers = [
      {
        firstName: "John",
        lastName: "Doe",
        email: "john.doe@example.com",
        password: await bcrypt.hash("Customer@123", 10),
        phoneNumber: "+250788111111",
        role: "customer" as const,
      },
      {
        firstName: "Jane",
        lastName: "Smith",
        email: "jane.smith@example.com",
        password: await bcrypt.hash("Customer@123", 10),
        phoneNumber: "+250788222222",
        role: "customer" as const,
      },
      {
        firstName: "Bob",
        lastName: "Johnson",
        email: "bob.johnson@example.com",
        password: await bcrypt.hash("Customer@123", 10),
        phoneNumber: "+250788333333",
        role: "customer" as const,
      },
    ];

    const createdCustomers = [];
    for (const customerData of customers) {
      const customer = userRepo.create({
        ...customerData,
        isActive: true,
        devices: [],
      });
      const savedCustomer = await userRepo.save(customer);
      createdCustomers.push(savedCustomer);
      console.log(`✅ Customer created: ${customerData.email} / Customer@123`);
    }

    // Create savings accounts for customers
    console.log("💰 Creating savings accounts...");
    for (const customer of createdCustomers) {
      const accountNumber = `SAV${Date.now()}${Math.floor(
        Math.random() * 1000
      )}`;
      const balance = Math.floor(Math.random() * 500000) + 50000; // Random balance between 50k and 550k

      const savingsAccount = savingsRepo.create({
        userId: customer.id,
        accountNumber,
        balance,
        currency: "RWF",
        isActive: true,
      });
      await savingsRepo.save(savingsAccount);
      console.log(
        `✅ Savings account created for ${customer.email}: ${accountNumber} (Balance: ${balance} RWF)`
      );

      // Create welcome notification
      const notification = notificationRepo.create({
        userId: customer.id,
        title: "Welcome to Credit Jambo!",
        message: `Hello ${customer.firstName}! Your savings account ${accountNumber} has been created successfully. Start managing your finances today.`,
        type: "success",
        category: "welcome",
        isRead: false,
      });
      await notificationRepo.save(notification);
    }

    console.log("");
    console.log("✨ Database seeding completed successfully!");
    console.log("");
    console.log("📋 Seeded Data Summary:");
    console.log("  - 1 Admin user");
    console.log("  - 3 Customer users");
    console.log("  - 3 Savings accounts");
    console.log("  - 3 Welcome notifications");
    console.log("");
    console.log("🔐 Login Credentials:");
    console.log("  Admin: admin@creditjambo.com / Admin@123");
    console.log("  Customer 1: john.doe@example.com / Customer@123");
    console.log("  Customer 2: jane.smith@example.com / Customer@123");
    console.log("  Customer 3: bob.johnson@example.com / Customer@123");
    console.log("");

    await AppDataSource.destroy();
    process.exit(0);
  } catch (error) {
    console.error("❌ Error during seeding:", error);
    process.exit(1);
  }
}

// Run seed
seed();
