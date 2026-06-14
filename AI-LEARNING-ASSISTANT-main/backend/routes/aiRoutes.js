import express from 'express';
import {
  chatWithDocumentController,
  generateSummaryController,
  generateFlashcardsController,
  generateQuizController
} from '../controllers/aiController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect); // Protect all AI routes

router.post('/chat', chatWithDocumentController);
router.post('/generate-summary', generateSummaryController);
router.post('/generate-flashcards', generateFlashcardsController);
router.post('/generate-quiz', generateQuizController);

export default router;
