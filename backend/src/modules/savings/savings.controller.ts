import { Router, Request, Response } from "express";
import { body, param, validationResult } from "express-validator";
import savingsService from "./savings.service";
import { DepositDto, WithdrawalDto } from "./savings.dto";
import { authenticate } from "../../middleware/auth.middleware";

const router = Router();

/**
 * @swagger
 * /api/savings/account:
 *   post:
 *     summary: Create a savings account
 *     tags: [Savings]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               currency:
 *                 type: string
 *                 enum: [RWF, USD, EUR]
 *                 default: RWF
 *     responses:
 *       201:
 *         description: Account created successfully
 *       400:
 *         description: Invalid input or user already has account
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.post(
  "/account",
  [authenticate, body("currency").optional().isIn(["RWF", "USD", "EUR"])],
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const userId = req.user!.userId;
      const { currency } = req.body;

      const account = await savingsService.createSavingsAccount(
        userId,
        currency
      );

      res.status(201).json({
        message: "Savings account created successfully",
        account,
      });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }
);

/**
 * @swagger
 * /api/savings/account:
 *   get:
 *     summary: Get user's savings account
 *     tags: [Savings]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Account details retrieved
 *       404:
 *         description: Account not found
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get("/account", authenticate, async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const account = await savingsService.getAccountByUserId(userId);

    if (!account) {
      return res.status(404).json({ message: "No savings account found" });
    }

    res.status(200).json({ account });
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * @swagger
 * /api/savings/deposit:
 *   post:
 *     summary: Deposit money into savings account
 *     tags: [Savings]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/DepositDto'
 *     responses:
 *       200:
 *         description: Deposit successful
 *       400:
 *         description: Invalid input data
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Account not found
 *       500:
 *         description: Server error
 */
router.post(
  "/deposit",
  [
    authenticate,
    body("accountId").isUUID(),
    body("amount").isFloat({ gt: 0 }),
    body("description").isString().notEmpty(),
  ],
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const depositData: DepositDto = req.body;
      const result = await savingsService.deposit(depositData);

      res.status(200).json({
        message: "Deposit successful",
        ...result,
      });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }
);

/**
 * @swagger
 * /api/savings/withdraw:
 *   post:
 *     summary: Withdraw money from savings account
 *     tags: [Savings]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/WithdrawalDto'
 *     responses:
 *       200:
 *         description: Withdrawal successful
 *       400:
 *         description: Invalid input or insufficient balance
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Account not found
 *       500:
 *         description: Server error
 */
router.post(
  "/withdraw",
  [
    authenticate,
    body("accountId").isUUID(),
    body("amount").isFloat({ gt: 0 }),
    body("description").isString().notEmpty(),
  ],
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const withdrawalData: WithdrawalDto = req.body;
      const result = await savingsService.withdraw(withdrawalData);

      res.status(200).json({
        message: "Withdrawal successful",
        ...result,
      });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }
);

/**
 * @swagger
 * /api/savings/balance/{accountId}:
 *   get:
 *     summary: Get account balance
 *     tags: [Savings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: accountId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Balance inquiry successful
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Account not found
 *       500:
 *         description: Server error
 */
router.get(
  "/balance/:accountId",
  [authenticate, param("accountId").isUUID()],
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { accountId } = req.params;
      const balance = await savingsService.getBalance(accountId);

      res.status(200).json(balance);
    } catch (error: any) {
      res.status(404).json({ message: error.message });
    }
  }
);

/**
 * @swagger
 * /api/savings/transactions/{accountId}:
 *   get:
 *     summary: Get transaction history
 *     tags: [Savings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: accountId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Transaction history retrieved
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get(
  "/transactions/:accountId",
  [authenticate, param("accountId").isUUID()],
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { accountId } = req.params;
      const transactions = await savingsService.getTransactionHistory(
        accountId
      );

      res.status(200).json({ transactions });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  }
);

export default router;
