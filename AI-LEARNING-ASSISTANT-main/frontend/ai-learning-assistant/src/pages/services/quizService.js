import axiosInstance from '../../utils/axiosInstance';
import { API_PATHS } from '../../utils/apiPaths';

const getQuizzes = async () => {
  try {
    const response = await axiosInstance.get(API_PATHS.QUIZ.GET_ALL);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to fetch quizzes' };
  }
};

const getQuizById = async (id) => {
  try {
    const response = await axiosInstance.get(API_PATHS.QUIZ.GET_ONE(id));
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to fetch quiz details' };
  }
};

const submitQuiz = async (id, answers) => {
  try {
    const response = await axiosInstance.post(API_PATHS.QUIZ.SUBMIT(id), { answers });
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to submit quiz' };
  }
};

const getQuizzesByDocument = async (documentId) => {
  try {
    const response = await axiosInstance.get(API_PATHS.QUIZ.GET_BY_DOC(documentId));
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to fetch quizzes for document' };
  }
};

const quizService = {
  getQuizzes,
  getQuizById,
  submitQuiz,
  getQuizzesByDocument,
};

export default quizService;
