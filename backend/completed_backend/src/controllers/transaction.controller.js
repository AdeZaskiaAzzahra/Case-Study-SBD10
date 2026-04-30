const redisClient = require('../config/redis');
const TransactionService = require('../services/transaction.service');

class TransactionController {
  static async createTransaction(req, res, next) {
    try {
      const user_id = parseInt(req.user.id || req.user.userId);
const { item_id, quantity, description } = req.body;
      const transaction = await TransactionService.createTransaction({ 
        user_id, item_id, quantity, description 
      });

      const streamId = await redisClient.xAdd(
        "transaction-logs",
        "*",
        {
          user_id: user_id.toString(),
          item_id: item_id.toString(),
          quantity: quantity.toString(),
          description: description || ""
        }
      );

      console.log("Stream ID:", streamId);
      console.log("REQ.USER:", req.user);

      res.status(201).json({
        success: true,
        message: 'Transaction created successfully',
        payload: transaction,
      });
    } catch (error) {
      next(error);
    }
  }

  // HISTORY
  static async getUserTransactions(req, res, next) {
    try {
      const userId = req.user.userId;

      const transactions = await TransactionService.getUserTransactions(userId);

      res.status(200).json({
        success: true,
        message: 'Transactions retrieved successfully',
        payload: transactions,
      });
    } catch (error) {
      next(error);
    }
  }

  static async getTransactionById(req, res, next) {
    try {
      const { id } = req.params;
      const transaction = await TransactionService.getTransactionById(id);
      res.status(200).json({
        success: true,
        message: 'Transaction retrieved successfully',
        payload: transaction,
      });
    } catch (error) {
      next(error);
    }
  }

  static async payTransaction(req, res, next) {
    try {
      const { id } = req.params;
      const userId = req.user.userId;
      const result = await TransactionService.payTransaction(id, userId);
      res.status(200).json({
        success: true,
        message: 'Payment successful',
        payload: {
          transaction_id: result.transactionId,
          new_balance: result.newBalance,
          status: 'paid',
        },
      });
    } catch (error) {
      next(error);
    }
  }

  static async deleteTransaction(req, res, next) {
    try {
      const { id } = req.params;
      await TransactionService.deleteTransaction(id);
      res.status(200).json({
        success: true,
        message: 'Transaction deleted successfully',
        payload: null,
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = TransactionController;