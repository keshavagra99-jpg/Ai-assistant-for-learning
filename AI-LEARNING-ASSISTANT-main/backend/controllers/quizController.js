import Quiz from '../models/Quiz.js';

// @desc Get all quizzes for active user
// @route GET /api/quizzes
// @access Private
export const getQuizzes = async (req, res, next) => {
  try {
    const quizzes = await Quiz.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: quizzes.length,
      quizzes
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get quiz by ID
// @route GET /api/quizzes/:id
// @access Private
export const getQuizById = async (req, res, next) => {
  try {
    const quiz = await Quiz.findOne({ _id: req.params.id, userId: req.user._id });

    if (!quiz) {
      return res.status(404).json({ success: false, message: 'Quiz not found or unauthorized.' });
    }

    res.status(200).json({
      success: true,
      quiz
    });
  } catch (error) {
    next(error);
  }
};

// @desc Submit quiz answers and score
// @route POST /api/quizzes/:id/submit
// @access Private
export const submitQuiz = async (req, res, next) => {
  try {
    const { answers } = req.body; // Array of { questionIndex, selectedAnswer }

    if (!answers || !Array.isArray(answers)) {
      return res.status(400).json({ success: false, message: 'Please provide answers array.' });
    }

    const quiz = await Quiz.findOne({ _id: req.params.id, userId: req.user._id });
    if (!quiz) {
      return res.status(404).json({ success: false, message: 'Quiz not found or unauthorized.' });
    }

    let score = 0;
    const userAnswers = [];

    // Score user answers based on correct options
    quiz.questions.forEach((question, index) => {
      const userAnswerObj = answers.find(a => a.questionIndex === index);
      const selectedAnswer = userAnswerObj ? userAnswerObj.selectedAnswer : '';
      const isCorrect = selectedAnswer.trim().toLowerCase() === question.correctAnswer.trim().toLowerCase();

      if (isCorrect) {
        score++;
      }

      userAnswers.push({
        questionIndex: index,
        selectedAnswer,
        isCorrect,
        answeredAt: Date.now()
      });
    });

    quiz.score = score;
    quiz.userAnswers = userAnswers;
    quiz.completedAt = Date.now();
    await quiz.save();

    res.status(200).json({
      success: true,
      message: 'Quiz submitted successfully.',
      quiz
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get quizzes by document ID
// @route GET /api/quizzes/document/:documentId
// @access Private
export const getQuizzesByDocument = async (req, res, next) => {
  try {
    const quizzes = await Quiz.find({
      userId: req.user._id,
      documentId: req.params.documentId
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: quizzes.length,
      quizzes
    });
  } catch (error) {
    next(error);
  }
};
