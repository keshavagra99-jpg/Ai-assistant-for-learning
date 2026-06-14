import express from 'express';
import {
  getFlashcardsByDocument,
  starFlashcard,
  reviewFlashcard
} from '../controllers/flashcardController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect); // Protect all flashcard routes

router.get('/document/:documentId', getFlashcardsByDocument);
router.put('/:id/star', starFlashcard);
router.put('/:id/review', reviewFlashcard);

export default router;
