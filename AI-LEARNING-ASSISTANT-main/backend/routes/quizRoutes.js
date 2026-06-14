import express from 'express';
import {
  getQuizzes,
  getQuizById,
  submitQuiz,
  getQuizzesByDocument
} from '../controllers/quizController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect); // Protect all quiz routes

router.get('/', getQuizzes);
router.get('/:id', getQuizById);
router.post('/:id/submit', submitQuiz);
router.get('/document/:documentId', getQuizzesByDocument);

export default router;
