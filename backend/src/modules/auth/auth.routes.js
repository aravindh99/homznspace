import express from "express";
import { login } from "./auth.controller.js";
import { getUsers, createUser, updateUser, deleteUser, toggleUserStatus } from "./user.controller.js";
import { protect } from "../../shared/middlewares/auth.js";
import { restrictTo } from "../../shared/middlewares/role.js";

const router = express.Router();

// Auth routes
router.post("/login", login);

// User management routes (admin only)
router.use(protect); // All routes below require authentication

router.route("/users")
  .get(restrictTo('super_admin'), getUsers);

router.post("/register", restrictTo('super_admin'), createUser);

router.route("/users/:id")
  .put(restrictTo('super_admin'), updateUser)
  .delete(restrictTo('super_admin'), deleteUser);

router.patch("/users/:id/toggle-status", restrictTo('super_admin'), toggleUserStatus);

export default router;
