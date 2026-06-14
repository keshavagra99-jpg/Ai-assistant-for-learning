import axiosInstance from '../../utils/axiosInstance';
import { API_PATHS } from '../../utils/apiPaths';

const getFlashcardsByDocument = async (documentId) => {
  try {
    const response = await axiosInstance.get(API_PATHS.FLASHCARDS.GET_BY_DOC(documentId));
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to fetch flashcards' };
  }
};

const starFlashcard = async (cardId) => {
  try {
    const response = await axiosInstance.put(API_PATHS.FLASHCARDS.STAR(cardId));
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to star flashcard' };
  }
};

const reviewFlashcard = async (cardId, difficulty) => {
  try {
    const response = await axiosInstance.put(API_PATHS.FLASHCARDS.REVIEW(cardId), { difficulty });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to submit card review' };
  }
};

const flashcardService = {
  getFlashcardsByDocument,
  starFlashcard,
  reviewFlashcard,
};

export default flashcardService;
