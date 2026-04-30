const redisClient = require('../config/redis');
const UserService = require('../services/user.service');
const { AppError } = require('../middleware/errorHandler');

class UserController {
  static async register(req, res, next) {
    try {
      const { name, username, email, phone, password } = req.body;
      const user = await UserService.register({ name, username, email, phone, password });
      res.status(201).json({
        success: true,
        message: 'User registered successfully',
        payload: user,
      });
    } catch (error) {
      next(error);
    }
  }

  static async login(req, res, next) {
    try {
      const { email, password } = req.body;
      const { token, user } = await UserService.login(email, password);

      res.status(200).json({
        success: true,
        message: 'Login successful',
        payload: {
          token,
          user
        },
      });
    } catch (error) {
      next(error);
    }
  }

  static async updateProfile(req, res, next) {
    try {
      const { id, name, username, email, phone, password, balance } = req.body;

      const updatedUser = await UserService.updateProfile(id, { 
        name, username, email, phone, password, balance 
      });

      // CACHE INVALIDATION
      if (email) {
        const cacheKey = `user:${email}`;
        await redisClient.del(cacheKey);
        console.log("Cache deleted:", cacheKey);
      }

      res.status(200).json({
        success: true,
        message: 'User updated successfully',
        payload: updatedUser,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getTransactionHistory(req, res, next) {
    try {
      const userId = req.user.userId;
      const history = await UserService.getTransactionHistory(userId);
      res.status(200).json({
        success: true,
        message: 'Transaction history retrieved',
        payload: history,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getTotalSpent(req, res, next) {
    try {
      const userId = req.user.userId;
      const totalSpent = await UserService.getTotalSpent(userId);
      res.status(200).json({
        success: true,
        message: 'Total spent retrieved',
        payload: { total_spent: totalSpent },
      });
    } catch (error) {
      next(error);
    }
  }

  // CACHE GET USER BY EMAIL
  static async getUserByEmail(req, res, next) {
    try {
      const { email } = req.params;
      const cacheKey = `user:${email}`;

      // 1. cek Redis
      const cached = await redisClient.get(cacheKey);

      if (cached) {
        console.log("Cache HIT");
        return res.status(200).json({
          success: true,
          source: "redis",
          payload: JSON.parse(cached),
        });
      }

      console.log("Cache MISS");

      // 2. ambil dari database
      const user = await UserService.getUserByEmail(email);

      if (!user) {
        throw new AppError("User not found", 404);
      }

      // 3. simpan ke Redis (60 detik)
      await redisClient.setEx(cacheKey, 60, JSON.stringify(user));

      return res.status(200).json({
        success: true,
        source: "postgres",
        payload: user,
      });

    } catch (error) {
      next(error);
    }
  }
}

module.exports = UserController;