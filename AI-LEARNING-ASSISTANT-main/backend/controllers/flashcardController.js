import Flashcard from '../models/Flashcard.js';

// @desc Get flashcards for a specific document
// @route GET /api/flashcards/document/:documentId
// @access Private
export const getFlashcardsByDocument = async (req, res, next) => {
  try {
    const flashcardDoc = await Flashcard.findOne({
      userId: req.user._id,
      documentId: req.params.documentId
    });

    if (!flashcardDoc) {
      return res.status(200).json({
        success: true,
        flashcards: null
      });
    }

    res.status(200).json({
      success: true,
      flashcards: flashcardDoc
    });
  } catch (error) {
    next(error);
  }
};

// @desc Toggle star status of a flashcard
// @route PUT /api/flashcards/:id/star
// @access Private
export const starFlashcard = async (req, res, next) => {
  try {
    const cardId = req.params.id;

    // Find the flashcard document that contains this card
    const flashcardDoc = await Flashcard.findOne({
      userId: req.user._id,
      'cards._id': cardId
    });

    if (!flashcardDoc) {
      return res.status(404).json({ success: false, message: 'Flashcard not found or unauthorized.' });
    }

    // Toggle the star on the subdocument
    const card = flashcardDoc.cards.id(cardId);
    if (!card) {
      return res.status(404).json({ success: false, message: 'Card not found in deck.' });
    }

    card.isStarred = !card.isStarred;
    await flashcardDoc.save();

    res.status(200).json({
      success: true,
      message: 'Card starred state toggled.',
      card
    });
  } catch (error) {
    next(error);
  }
};

// @desc Record card review (updating review statistics and self-rated difficulty)
// @route PUT /api/flashcards/:id/review
// @access Private
export const reviewFlashcard = async (req, res, next) => {
  try {
    const cardId = req.params.id;
    const { difficulty } = req.body; // 'easy', 'medium', 'hard'

    if (difficulty && !['easy', 'medium', 'hard'].includes(difficulty)) {
      return res.status(400).json({ success: false, message: 'Invalid difficulty rating.' });
    }

    const flashcardDoc = await Flashcard.findOne({
      userId: req.user._id,
      'cards._id': cardId
    });

    if (!flashcardDoc) {
      return res.status(404).json({ success: false, message: 'Flashcard not found or unauthorized.' });
    }

    const card = flashcardDoc.cards.id(cardId);
    if (!card) {
      return res.status(404).json({ success: false, message: 'Card not found in deck.' });
    }

    card.reviewCount += 1;
    card.lastReviewed = Date.now();
    if (difficulty) {
      card.difficulty = difficulty;
    }

    await flashcardDoc.save();

    res.status(200).json({
      success: true,
      message: 'Card review stats updated.',
      card
    });
  } catch (error) {
    next(error);
  }
};
