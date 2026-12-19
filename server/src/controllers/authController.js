import { asyncHandler } from '../utils/asyncHandler.js';
import * as authService from '../services/authService.js';

export const register = asyncHandler(async (req, res) => {
  const data = await authService.registerRecruiter(req.body);
  res.status(201).json({
    success: true,
    message: 'Account created successfully.',
    data,
  });
});

export const login = asyncHandler(async (req, res) => {
  const data = await authService.loginRecruiter(req.body);
  res.status(200).json({
    success: true,
    message: 'Logged in successfully.',
    data,
  });
});

export const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      user: req.user.toJSON(),
    },
  });
});
