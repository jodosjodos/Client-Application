import { Router, Request, Response } from "express";
import { body, param, validationResult } from "express-validator";
import userRepository from "./users.repository";
import { UpdateUserDto, AddDeviceDto, ApproveDeviceDto } from "./users.dto";
import { authenticate, authorize } from "../../middleware/auth.middleware";

const router = Router();

/**
 * @swagger
 * /api/users:
 *   get:
 *     summary: Get all users (admin only)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of users
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       500:
 *         description: Server error
 */
router.get(
  "/",
  [authenticate, authorize(["admin"])],
  async (req: Request, res: Response) => {
    try {
      const users = await userRepository.findAll();
      res.status(200).json({ users });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  }
);

/**
 * @swagger
 * /api/users/{id}:
 *   get:
 *     summary: Get user by ID
 *     tags: [Users]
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
 *         description: User details
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       404:
 *         description: User not found
 *       500:
 *         description: Server error
 */
router.get(
  "/:id",
  [authenticate, param("id").isUUID().withMessage("Invalid user ID")],
  async (req: Request, res: Response) => {
    try {
      // Validate request
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { id } = req.params;

      // Check if user is requesting their own data or is an admin
      if (req.user?.userId !== id && req.user?.role !== "admin") {
        return res.status(403).json({ message: "Access denied" });
      }

      const user = await userRepository.findById(id);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      res.status(200).json({ user });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  }
);

/**
 * @swagger
 * /api/users/{id}:
 *   put:
 *     summary: Update user
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateUserDto'
 *     responses:
 *       200:
 *         description: User updated successfully
 *       400:
 *         description: Invalid input data
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       404:
 *         description: User not found
 *       500:
 *         description: Server error
 */
router.put(
  "/:id",
  [
    authenticate,
    param("id").isUUID().withMessage("Invalid user ID"),
    body("firstName").optional().isString().isLength({ min: 2 }),
    body("lastName").optional().isString().isLength({ min: 2 }),
    body("email").optional().isEmail(),
    body("phoneNumber").optional().isString(),
    body("password").optional().isString().isLength({ min: 6 }),
    body("isActive").optional().isBoolean(),
  ],
  async (req: Request, res: Response) => {
    try {
      // Validate request
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { id } = req.params;
      const updateData: UpdateUserDto = req.body;

      // Check if user is updating their own data or is an admin
      if (req.user?.userId !== id && req.user?.role !== "admin") {
        return res.status(403).json({ message: "Access denied" });
      }

      // Only admin can update isActive
      if (updateData.isActive !== undefined && req.user?.role !== "admin") {
        delete updateData.isActive;
      }

      const updatedUser = await userRepository.update(id, updateData);
      if (!updatedUser) {
        return res.status(404).json({ message: "User not found" });
      }

      res.status(200).json({
        message: "User updated successfully",
        user: updatedUser,
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  }
);

/**
 * @swagger
 * /api/users/{id}/devices:
 *   post:
 *     summary: Add a device to user
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AddDeviceDto'
 *     responses:
 *       200:
 *         description: Device added successfully
 *       400:
 *         description: Invalid input data
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       404:
 *         description: User not found
 *       500:
 *         description: Server error
 */
router.post(
  "/:id/devices",
  [
    authenticate,
    param("id").isUUID().withMessage("Invalid user ID"),
    body("deviceId").isString(),
    body("deviceName").isString(),
  ],
  async (req: Request, res: Response) => {
    try {
      // Validate request
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { id } = req.params;
      const deviceData: AddDeviceDto = req.body;

      // Check if user is adding a device to their own account or is an admin
      if (req.user?.userId !== id && req.user?.role !== "admin") {
        return res.status(403).json({ message: "Access denied" });
      }

      const updatedUser = await userRepository.addDevice(id, deviceData);
      if (!updatedUser) {
        return res.status(404).json({ message: "User not found" });
      }

      res.status(200).json({
        message: "Device added successfully",
        user: updatedUser,
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  }
);

/**
 * @swagger
 * /api/users/{id}/devices/{deviceId}/approve:
 *   put:
 *     summary: Approve or reject a device (admin only)
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *       - in: path
 *         name: deviceId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - isApproved
 *             properties:
 *               isApproved:
 *                 type: boolean
 *     responses:
 *       200:
 *         description: Device approval status updated
 *       400:
 *         description: Invalid input data
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden
 *       404:
 *         description: User or device not found
 *       500:
 *         description: Server error
 */
router.put(
  "/:id/devices/:deviceId/approve",
  [
    authenticate,
    authorize(["admin"]),
    param("id").isUUID().withMessage("Invalid user ID"),
    param("deviceId").isString(),
    body("isApproved").isBoolean(),
  ],
  async (req: Request, res: Response) => {
    try {
      // Validate request
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { id, deviceId } = req.params;
      const { isApproved } = req.body;

      const deviceData: ApproveDeviceDto = {
        deviceId,
        isApproved,
      };

      const updatedUser = await userRepository.approveDevice(id, deviceData);
      if (!updatedUser) {
        return res.status(404).json({ message: "User or device not found" });
      }

      res.status(200).json({
        message: `Device ${isApproved ? "approved" : "rejected"} successfully`,
        user: updatedUser,
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  }
);

export default router;
