import Document from '../models/Document.js';
import ChatHistory from '../models/ChatHistory.js';
import Quiz from '../models/Quiz.js';
import Flashcard from '../models/Flashcard.js';
import * as geminiService from '../utils/geminiService.js';

// @desc Chat with a document
// @route POST /api/ai/chat
// @access Private
export const chatWithDocumentController = async (req, res, next) => {
  try {
    const { documentId, message } = req.body;

    if (!documentId || !message) {
      return res.status(400).json({ success: false, message: 'Please provide documentId and message.' });
    }

    const document = await Document.findOne({ _id: documentId, userId: req.user._id });
    if (!document) {
      return res.status(404).json({ success: false, message: 'Document not found or unauthorized.' });
    }

    // Find or create chat history for this document and user
    let chatHistory = await ChatHistory.findOne({ userId: req.user._id, documentId });
    if (!chatHistory) {
      chatHistory = await ChatHistory.create({
        userId: req.user._id,
        documentId,
        messages: []
      });
    }

    // Call Gemini with the chat history, document text, and the new message
    const responseText = await geminiService.chatWithDocument(
      chatHistory.messages,
      document.extractedText,
      message
    );

    // Save messages to history
    chatHistory.messages.push({ role: 'user', content: message });
    chatHistory.messages.push({ role: 'assistant', content: responseText });
    await chatHistory.save();

    res.status(200).json({
      success: true,
      reply: responseText,
      history: chatHistory.messages
    });
  } catch (error) {
    next(error);
  }
};

// @desc Generate summary for a document
// @route POST /api/ai/generate-summary
// @access Private
export const generateSummaryController = async (req, res, next) => {
  try {
    const { documentId } = req.body;

    if (!documentId) {
      return res.status(400).json({ success: false, message: 'Please provide documentId.' });
    }

    const document = await Document.findOne({ _id: documentId, userId: req.user._id });
    if (!document) {
      return res.status(404).json({ success: false, message: 'Document not found or unauthorized.' });
    }

    // If summary already exists, return it instead of regenerating (to save API cost and time)
    if (document.summary) {
      return res.status(200).json({
        success: true,
        summary: document.summary
      });
    }

    const summaryText = await geminiService.generateSummary(document.extractedText);
    document.summary = summaryText;
    await document.save();

    res.status(200).json({
      success: true,
      summary: summaryText
    });
  } catch (error) {
    next(error);
  }
};

// @desc Generate flashcards for a document
// @route POST /api/ai/generate-flashcards
// @access Private
export const generateFlashcardsController = async (req, res, next) => {
  try {
    const { documentId } = req.body;

    if (!documentId) {
      return res.status(400).json({ success: false, message: 'Please provide documentId.' });
    }

    const document = await Document.findOne({ _id: documentId, userId: req.user._id });
    if (!document) {
      return res.status(404).json({ success: false, message: 'Document not found or unauthorized.' });
    }

    // If flashcards already exist for this document, return them
    let flashcardDoc = await Flashcard.findOne({ userId: req.user._id, documentId });
    if (flashcardDoc) {
      return res.status(200).json({
        success: true,
        flashcards: flashcardDoc
      });
    }

    const cards = await geminiService.generateFlashcards(document.extractedText);

    // Save cards to DB
    flashcardDoc = await Flashcard.create({
      userId: req.user._id,
      documentId,
      cards
    });

    res.status(201).json({
      success: true,
      flashcards: flashcardDoc
    });
  } catch (error) {
    next(error);
  }
};

// @desc Generate a quiz for a document
// @route POST /api/ai/generate-quiz
// @access Private
export const generateQuizController = async (req, res, next) => {
  try {
    const { documentId, numQuestions } = req.body;

    if (!documentId) {
      return res.status(400).json({ success: false, message: 'Please provide documentId.' });
    }

    const document = await Document.findOne({ _id: documentId, userId: req.user._id });
    if (!document) {
      return res.status(404).json({ success: false, message: 'Document not found or unauthorized.' });
    }

    console.log(`[Quiz Generation] Extracted Text - Type: ${typeof document.extractedText}, Length: ${document.extractedText ? document.extractedText.length : 0}`);

    const quizData = await geminiService.generateQuizObj(document.extractedText, numQuestions || 10);

    // Create quiz document in DB
    const quiz = await Quiz.create({
      userId: req.user._id,
      documentId,
      title: quizData.title || `${document.title} Quiz`,
      questions: quizData.questions,
      totalQuestions: quizData.questions.length,
      score: 0,
      userAnswers: []
    });

    res.status(201).json({
      success: true,
      quiz
    });
  } catch (error) {
    next(error);
  }
};
