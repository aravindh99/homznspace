import { Op } from "sequelize";
import asyncHandler from "../../shared/asyncHandler.js";
import AppError from "../../shared/appError.js";
import User from "../users/user.model.js";

// Get all users (admin only)
export const getUsers = asyncHandler(async (req, res) => {
  const users = await User.findAll({
    attributes: { exclude: ['password'] },
    order: [['created_at', 'DESC']]
  });

  res.json({
    success: true,
    data: users
  });
});

// Create new user (admin only)
export const createUser = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;

  // Check if user already exists
  const existingUser = await User.findOne({
    where: {
      [Op.or]: [
        { email: email },
        { username: email }
      ]
    }
  });

  if (existingUser) {
    throw new AppError("User with this email already exists", 400);
  }

  // Create username from email
  const username = email.split('@')[0];

  const user = await User.create({
    username,
    email,
    password,
    name,
    role: role || 'salesperson',
    is_active: true,
    first_login: true
  });

  // Return user without password
  const userData = await User.findByPk(user.id, {
    attributes: { exclude: ['password'] }
  });

  res.status(201).json({
    success: true,
    data: userData
  });
});

// Update user (admin only)
export const updateUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { name, email, password, role } = req.body;

  const user = await User.findByPk(id);
  if (!user) {
    throw new AppError("User not found", 404);
  }

  // Check if email is being changed and if it already exists
  if (email && email !== user.email) {
    const existingUser = await User.findOne({
      where: {
        [Op.and]: [
          { id: { [Op.ne]: id } },
          {
            [Op.or]: [
              { email: email },
              { username: email }
            ]
          }
        ]
      }
    });

    if (existingUser) {
      throw new AppError("User with this email already exists", 400);
    }
  }

  const updateData = {};
  if (name) {
    updateData.name = name;
  }
  if (email) {
    updateData.email = email;
    updateData.username = email.split('@')[0];
  }
  if (password) {
    updateData.password = password;
  }
  if (role) {
    updateData.role = role;
  }

  await user.update(updateData);

  // Return updated user without password
  const updatedUser = await User.findByPk(id, {
    attributes: { exclude: ['password'] }
  });

  res.json({
    success: true,
    data: updatedUser
  });
});

// Delete user (admin only)
export const deleteUser = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const user = await User.findByPk(id);
  if (!user) {
    throw new AppError("User not found", 404);
  }

  // Don't allow deleting super admin
  if (user.role === 'super_admin') {
    throw new AppError("Cannot delete super admin", 403);
  }

  await user.destroy();

  res.json({
    success: true,
    message: "User deleted successfully"
  });
});

// Toggle user status (admin only)
export const toggleUserStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const user = await User.findByPk(id);
  if (!user) {
    throw new AppError("User not found", 404);
  }

  // Don't allow deactivating super admin
  if (user.role === 'super_admin' && user.is_active) {
    throw new AppError("Cannot deactivate super admin", 403);
  }

  await user.update({ is_active: !user.is_active });

  // Return updated user without password
  const updatedUser = await User.findByPk(id, {
    attributes: { exclude: ['password'] }
  });

  res.json({
    success: true,
    data: updatedUser
  });
});