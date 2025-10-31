import { Router, Request, Response } from "express";
import dashboardService from "./dashboard.service";
import { authenticate, authorize } from "../../middleware/auth.middleware";

const router = Router();

/**
 * @swagger
 * /api/dashboard:
 *   get:
 *     summary: Get user dashboard
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard data retrieved
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get("/", authenticate, async (req: Request, res: Response) => {
  try {
    const userId = req.user!.userId;
    const dashboard = await dashboardService.getUserDashboard(userId);

    res.status(200).json(dashboard);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * @swagger
 * /api/dashboard/admin:
 *   get:
 *     summary: Get admin dashboard (admin only)
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Admin dashboard data retrieved
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       500:
 *         description: Server error
 */
router.get(
  "/admin",
  [authenticate, authorize(["admin"])],
  async (req: Request, res: Response) => {
    try {
      const dashboard = await dashboardService.getAdminDashboard();

      res.status(200).json(dashboard);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  }
);

/**
 * @swagger
 * /api/dashboard/analytics/transactions:
 *   get:
 *     summary: Get transaction analytics
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Transaction analytics retrieved
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */
router.get(
  "/analytics/transactions",
  authenticate,
  async (req: Request, res: Response) => {
    try {
      const userId = req.user!.role === "admin" ? undefined : req.user!.userId;
      const analytics = await dashboardService.getTransactionAnalytics(userId);

      res.status(200).json({ analytics });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  }
);

/**
 * @swagger
 * /api/dashboard/analytics/credit:
 *   get:
 *     summary: Get credit analytics (admin only)
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Credit analytics retrieved
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       500:
 *         description: Server error
 */
router.get(
  "/analytics/credit",
  [authenticate, authorize(["admin"])],
  async (req: Request, res: Response) => {
    try {
      const analytics = await dashboardService.getCreditAnalytics();

      res.status(200).json({ analytics });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  }
);

export default router;
