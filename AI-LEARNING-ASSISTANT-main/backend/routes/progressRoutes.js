import express from 'express';
import {
  getUserStats,
  getLeaderboard
} from '../controllers/progressController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect); // Protect all progress routes

router.get('/stats', getUserStats);
router.get('/leaderboard', getLeaderboard);

export default router;
