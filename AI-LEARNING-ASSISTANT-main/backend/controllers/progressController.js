import Quiz from '../models/Quiz.js';
import Document from '../models/Document.js';
import Flashcard from '../models/Flashcard.js';
import User from '../models/User.js';

// @desc Get statistics summary for the logged-in user
// @route GET /api/progress/stats
// @access Private
export const getUserStats = async (req, res, next) => {
  try {
    const userId = req.user._id;

    // 1. Total Documents uploaded
    const documentCount = await Document.countDocuments({ userId });

    // 2. Completed Quizzes
    const completedQuizzes = await Quiz.find({ userId, completedAt: { $ne: null } });
    const quizzesCount = completedQuizzes.length;

    // 3. Average Quiz Score percentage
    let averageScorePercent = 0;
    if (quizzesCount > 0) {
      let totalQuestions = 0;
      let totalCorrect = 0;
      completedQuizzes.forEach(quiz => {
        totalQuestions += quiz.totalQuestions || 0;
        totalCorrect += quiz.score || 0;
      });
      averageScorePercent = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;
    }

    // 4. Flashcard details (total cards generated & total card reviews)
    const flashcardDecks = await Flashcard.find({ userId });
    let totalCards = 0;
    let totalReviews = 0;
    let starredCount = 0;

    flashcardDecks.forEach(deck => {
      totalCards += deck.cards.length;
      deck.cards.forEach(card => {
        totalReviews += card.reviewCount || 0;
        if (card.isStarred) starredCount++;
      });
    });

    res.status(200).json({
      success: true,
      stats: {
        documentCount,
        quizzesCount,
        averageScorePercent,
        totalCards,
        totalReviews,
        starredCount
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc Get user leaderboard rankings based on total points
// @route GET /api/progress/leaderboard
// @access Private
export const getLeaderboard = async (req, res, next) => {
  try {
    // Aggregate completed quizzes by userId
    const quizStats = await Quiz.aggregate([
      { $match: { completedAt: { $ne: null } } },
      { $group: {
          _id: '$userId',
          totalScore: { $sum: '$score' },
          totalQuestions: { $sum: '$totalQuestions' },
          quizzesTaken: { $sum: 1 }
        }
      },
      { $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user'
        }
      },
      { $unwind: '$user' },
      { $project: {
          _id: 1,
          totalScore: 1,
          totalQuestions: 1,
          quizzesTaken: 1,
          username: '$user.username',
          profileImage: '$user.profileImage',
          email: '$user.email'
        }
      },
      { $sort: { totalScore: -1, quizzesTaken: -1 } }
    ]);

    // Format rankings and highlight current user rank
    const activeUserIdStr = req.user._id.toString();
    let currentUserRank = -1;

    const rankedUsers = quizStats.map((item, index) => {
      const isCurrentUser = item._id.toString() === activeUserIdStr;
      if (isCurrentUser) {
        currentUserRank = index + 1;
      }
      return {
        rank: index + 1,
        userId: item._id,
        username: item.username,
        profileImage: item.profileImage,
        totalScore: item.totalScore,
        totalQuestions: item.totalQuestions,
        quizzesTaken: item.quizzesTaken,
        isCurrentUser
      };
    });

    // If current user is not in the rankings list (hasn't completed any quizzes yet),
    // we can retrieve their profile and append them with 0 scores at the bottom.
    if (currentUserRank === -1) {
      const allRankingsCount = rankedUsers.length;
      rankedUsers.push({
        rank: allRankingsCount + 1,
        userId: req.user._id,
        username: req.user.username,
        profileImage: req.user.profileImage,
        totalScore: 0,
        totalQuestions: 0,
        quizzesTaken: 0,
        isCurrentUser: true
      });
      currentUserRank = allRankingsCount + 1;
    }

    res.status(200).json({
      success: true,
      leaderboard: rankedUsers,
      currentUserRank
    });
  } catch (error) {
    next(error);
  }
};
