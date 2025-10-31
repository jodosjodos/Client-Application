import { Router, Request, Response } from "express";
import { body, param, validationResult } from "express-validator";
import creditService from "./credit.service";
import { CreateCreditRequestDto } from "./credit.dto";
import { authenticate, authorize } from "../../middleware/auth.middleware";

const router = Router();

/**
 * @swagger
 * /api/credit/request:
 *   post:
 *     summary: Request credit
 *     tags: [Credit]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateCreditRequestDto'
 *     responses:
 *       201:
 *         description: Credit request created successfully
 *       400:
 *         description: Invalid input data
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.post(
  "/request",
  [
    authenticate,
    body("requestedAmount").isFloat({ gt: 1000 }),
    body("purpose").isString().notEmpty(),
    body("repaymentPeriodMonths").optional().isInt({ min: 1, max: 60 }),
  ],
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const userId = req.user!.userId;
      const requestData: CreateCreditRequestDto = {
        userId,
        ...req.body,
      };

      const creditRequest = await creditService.requestCredit(requestData);

      res.status(201).json({
        message: "Credit request submitted successfully",
        creditRequest,
      });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }
);

/**
 * @swagger
 * /api/credit/my-requests:
 *   get:
 *     summary: Get user's credit requests
 *     tags: [Credit]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Credit requests retrieved
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get(
  "/my-requests",
  authenticate,
  async (req: Request, res: Response) => {
    try {
      const userId = req.user!.userId;
      const requests = await creditService.getUserCreditRequests(userId);

      res.status(200).json({ requests });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  }
);

/**
 * @swagger
 * /api/credit/request/{id}:
 *   get:
 *     summary: Get credit request details
 *     tags: [Credit]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Credit request details
 *       404:
 *         description: Credit request not found
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get(
  "/request/:id",
  [authenticate, param("id").isUUID()],
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { id } = req.params;
      const creditRequest = await creditService.getCreditRequest(id);

      if (!creditRequest) {
        return res.status(404).json({ message: "Credit request not found" });
      }

      // Check if user owns this request or is admin
      if (
        creditRequest.userId !== req.user!.userId &&
        req.user!.role !== "admin"
      ) {
        return res.status(403).json({ message: "Access denied" });
      }

      res.status(200).json({ creditRequest });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  }
);

/**
 * @swagger
 * /api/credit/repay:
 *   post:
 *     summary: Make credit repayment
 *     tags: [Credit]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - creditRequestId
 *               - amount
 *             properties:
 *               creditRequestId:
 *                 type: string
 *               amount:
 *                 type: number
 *               notes:
 *                 type: string
 *     responses:
 *       200:
 *         description: Repayment successful
 *       400:
 *         description: Invalid input data
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Credit request not found
 *       500:
 *         description: Server error
 */
router.post(
  "/repay",
  [
    authenticate,
    body("creditRequestId").isUUID(),
    body("amount").isFloat({ gt: 0 }),
    body("notes").optional().isString(),
  ],
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const userId = req.user!.userId;
      const { creditRequestId, amount, notes } = req.body;

      const result = await creditService.makeRepayment(
        creditRequestId,
        userId,
        amount,
        notes
      );

      res.status(200).json({
        message: "Repayment successful",
        ...result,
      });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }
);

/**
 * @swagger
 * /api/credit/outstanding/{id}:
 *   get:
 *     summary: Get outstanding balance for credit request
 *     tags: [Credit]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Outstanding balance details
 *       404:
 *         description: Credit request not found
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get(
  "/outstanding/:id",
  [authenticate, param("id").isUUID()],
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { id } = req.params;
      const balance = await creditService.getOutstandingBalance(id);

      res.status(200).json(balance);
    } catch (error: any) {
      res.status(404).json({ message: error.message });
    }
  }
);

/**
 * @swagger
 * /api/credit/repayments/{id}:
 *   get:
 *     summary: Get repayment history
 *     tags: [Credit]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Repayment history retrieved
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get(
  "/repayments/:id",
  [authenticate, param("id").isUUID()],
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { id } = req.params;
      const repayments = await creditService.getRepaymentHistory(id);

      res.status(200).json({ repayments });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  }
);

// Admin-only routes

/**
 * @swagger
 * /api/credit/admin/all:
 *   get:
 *     summary: Get all credit requests (admin only)
 *     tags: [Credit]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: All credit requests
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       500:
 *         description: Server error
 */
router.get(
  "/admin/all",
  [authenticate, authorize(["admin"])],
  async (req: Request, res: Response) => {
    try {
      const requests = await creditService.getAllCreditRequests();
      res.status(200).json({ requests });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  }
);

/**
 * @swagger
 * /api/credit/admin/approve:
 *   post:
 *     summary: Approve credit request (admin only)
 *     tags: [Credit]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ApproveCreditDto'
 *     responses:
 *       200:
 *         description: Credit request approved
 *       400:
 *         description: Invalid input data
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Credit request not found
 *       500:
 *         description: Server error
 */
router.post(
  "/admin/approve",
  [
    authenticate,
    authorize(["admin"]),
    body("creditRequestId").isUUID(),
    body("approvedAmount").isFloat({ gt: 0 }),
    body("interestRate").optional().isFloat({ min: 0, max: 100 }),
    body("creditScore").optional().isInt({ min: 0, max: 1000 }),
  ],
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const approvedBy = req.user!.userId;
      const creditRequest = await creditService.approveCredit(
        req.body,
        approvedBy
      );

      res.status(200).json({
        message: "Credit request approved successfully",
        creditRequest,
      });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }
);

/**
 * @swagger
 * /api/credit/admin/reject:
 *   post:
 *     summary: Reject credit request (admin only)
 *     tags: [Credit]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RejectCreditDto'
 *     responses:
 *       200:
 *         description: Credit request rejected
 *       400:
 *         description: Invalid input data
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Credit request not found
 *       500:
 *         description: Server error
 */
router.post(
  "/admin/reject",
  [
    authenticate,
    authorize(["admin"]),
    body("creditRequestId").isUUID(),
    body("rejectionReason").isString().notEmpty(),
  ],
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const creditRequest = await creditService.rejectCredit(req.body);

      res.status(200).json({
        message: "Credit request rejected",
        creditRequest,
      });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }
);

/**
 * @swagger
 * /api/credit/admin/disburse:
 *   post:
 *     summary: Disburse approved credit (admin only)
 *     tags: [Credit]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - creditRequestId
 *             properties:
 *               creditRequestId:
 *                 type: string
 *     responses:
 *       200:
 *         description: Credit disbursed successfully
 *       400:
 *         description: Invalid input data
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       404:
 *         description: Credit request not found
 *       500:
 *         description: Server error
 */
router.post(
  "/admin/disburse",
  [authenticate, authorize(["admin"]), body("creditRequestId").isUUID()],
  async (req: Request, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const creditRequest = await creditService.disburseCredit(req.body);

      res.status(200).json({
        message: "Credit disbursed successfully",
        creditRequest,
      });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  }
);

export default router;
