import jwt from "jsonwebtoken";
import { Op, Sequelize } from "sequelize";
import asyncHandler from "../../shared/asyncHandler.js";
import AppError from "../../shared/appError.js";
import User from "../users/user.model.js";

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  // Find user by email or username
  const user = await User.findOne({
    where: {
      [Op.or]: [
        Sequelize.where(Sequelize.fn('lower', Sequelize.col('email')), Sequelize.fn('lower', email)),
        Sequelize.where(Sequelize.fn('lower', Sequelize.col('username')), Sequelize.fn('lower', email))
      ]
    }
  });

  if (!user) {
    throw new AppError("User not found", 401);
  }

  if (!user.is_active) {
    throw new AppError("User account disabled", 403);
  }

  console.log('Password check:', { provided: password, stored: user.password, match: password === user.password });

  if (password !== user.password) {
    throw new AppError("Password is incorrect", 401);
  }

  const token = jwt.sign(
    {
      id: user.id,
      role: user.role,
    },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );

  // Return user data without password
  const userData = {
    id: user.id,
    username: user.username,
    email: user.email,
    name: user.name,
    role: user.role,
    is_active: user.is_active,
    first_login: user.first_login
  };

  res.json({
    success: true,
    data: {
      token,
      user: userData
    }
  });
});
