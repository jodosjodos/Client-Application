# Credit Jambo - Client Backend

A secure and scalable fintech backend API for Credit Jambo's client application, built with Node.js, TypeScript, Express, and TypeORM.

## 🚀 Features

- **Authentication & Authorization**: JWT-based authentication with role-based access control
- **User Management**: Complete user profile management with device tracking
- **Savings Module**: Deposit, withdrawal, and balance inquiry functionality
- **Credit Module**: Credit request, approval, disbursement, and repayment workflows
- **Notifications**: In-app notification system with email queue support
- **Dashboard Analytics**: Real-time analytics and system metrics
- **Security**: Password hashing, JWT tokens, input validation, and error handling
- **Database**: PostgreSQL with TypeORM for robust data management
- **API Documentation**: Comprehensive Swagger/OpenAPI documentation

## 📋 Prerequisites

- Node.js (v16 or higher)
- PostgreSQL (v13 or higher)
- npm or yarn package manager

## 🛠️ Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd client-app/backend
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Configure environment variables**

   ```bash
   cp .env.example .env
   # Edit .env with your database credentials and JWT secrets
   ```

4. **Set up PostgreSQL database**

   ```bash
   # Create database
   createdb credit_jambo_client

   # Or using psql
   psql -U postgres
   CREATE DATABASE credit_jambo_client;
   \q
   ```

5. **Run database migrations**

   ```bash
   npm run migration:run
   ```

6. **Seed database (optional)**
   ```bash
   npm run seed
   ```

## 🎮 Running the Application

### Development Mode

```bash
npm run dev
```

### Production Mode

```bash
npm run build
npm start
```

The server will start on `http://localhost:5000`

API Documentation available at: `http://localhost:5000/api-docs`

## 📁 Project Structure

```
src/
├── common/              # Shared utilities and exceptions
│   └── exceptions.ts
├── config/              # Configuration files
│   └── database.ts      # TypeORM configuration
├── middleware/          # Express middleware
│   ├── auth.middleware.ts
│   └── error.middleware.ts
├── modules/             # Feature modules
│   ├── auth/           # Authentication
│   ├── users/          # User management
│   ├── savings/        # Savings accounts
│   ├── credit/         # Credit management
│   ├── notifications/  # Notification system
│   └── dashboard/      # Analytics dashboard
├── migrations/          # Database migrations
├── utils/              # Utility functions
└── main.ts             # Application entry point
```

## 🔐 Environment Variables

Create a `.env` file in the root directory:

```env
# Server
NODE_ENV=development
PORT=5000

# Database
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=your_password
DB_NAME=credit_jambo_client
DB_SSL=false

# JWT
JWT_SECRET=your-secret-key
JWT_REFRESH_SECRET=your-refresh-secret
JWT_EXPIRES_IN=1h
JWT_REFRESH_EXPIRES_IN=7d

# CORS
CORS_ORIGIN=http://localhost:3000
```

## 📡 API Endpoints

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `POST /api/auth/refresh-token` - Refresh access token
- `GET /api/auth/me` - Get current user

### Users

- `GET /api/users` - Get all users (admin)
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user
- `POST /api/users/:id/devices` - Add device
- `PUT /api/users/:id/devices/:deviceId/approve` - Approve device (admin)

### Savings

- `POST /api/savings/account` - Create savings account
- `GET /api/savings/account` - Get user's account
- `POST /api/savings/deposit` - Make deposit
- `POST /api/savings/withdraw` - Make withdrawal
- `GET /api/savings/balance/:accountId` - Get balance
- `GET /api/savings/transactions/:accountId` - Get transaction history

### Credit

- `POST /api/credit/request` - Request credit
- `GET /api/credit/my-requests` - Get user's credit requests
- `GET /api/credit/request/:id` - Get credit request details
- `POST /api/credit/repay` - Make repayment
- `GET /api/credit/outstanding/:id` - Get outstanding balance
- `GET /api/credit/repayments/:id` - Get repayment history

### Credit (Admin)

- `GET /api/credit/admin/all` - Get all credit requests
- `POST /api/credit/admin/approve` - Approve credit request
- `POST /api/credit/admin/reject` - Reject credit request
- `POST /api/credit/admin/disburse` - Disburse approved credit

### Notifications

- `GET /api/notifications` - Get user's notifications
- `GET /api/notifications/unread` - Get unread notifications
- `GET /api/notifications/unread/count` - Get unread count
- `PUT /api/notifications/:id/read` - Mark as read
- `PUT /api/notifications/read-all` - Mark all as read
- `DELETE /api/notifications/:id` - Delete notification

### Dashboard

- `GET /api/dashboard` - Get user dashboard
- `GET /api/dashboard/admin` - Get admin dashboard (admin)
- `GET /api/dashboard/analytics/transactions` - Transaction analytics
- `GET /api/dashboard/analytics/credit` - Credit analytics (admin)

## 🧪 Testing

```bash
# Run tests
npm test

# Run tests in watch mode
npm run test:watch

# Generate coverage report
npm run test:coverage
```

## 🔒 Security Features

- Password hashing with bcrypt
- JWT-based authentication
- Role-based authorization
- Input validation and sanitization
- Device tracking and approval
- SQL injection prevention (TypeORM)
- XSS protection
- Rate limiting (recommended for production)

## 🏗️ Database Schema

### Users

- User profiles with authentication
- Device tracking and approval
- Role-based access control

### Savings

- Savings accounts
- Transactions (deposit, withdrawal, transfer)
- Balance tracking

### Credit

- Credit requests
- Credit scoring
- Repayment tracking

### Notifications

- In-app notifications
- Email queue support

## 🚀 Deployment

### Using Docker

```bash
docker build -t credit-jambo-backend .
docker run -p 5000:5000 credit-jambo-backend
```

### Manual Deployment

1. Build the application: `npm run build`
2. Set environment variables for production
3. Run migrations: `npm run migration:run`
4. Start the server: `npm start`

## 📝 License

ISC

## 👥 Authors

Credit Jambo Ltd

## 📞 Contact

- Email: hello@creditjambo.com
- Website: www.creditjambo.com
- Phone: +250 788 268 451

## 🎨 Brand Colors

- Primary Green: `#01c156`
- Secondary Green: `#00da90`
- Black: `#000000`
- White: `#fffefe`
