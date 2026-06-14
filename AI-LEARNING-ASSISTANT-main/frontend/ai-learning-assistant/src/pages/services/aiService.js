import axiosInstance from "../../utils/axiosInstance";
import { API_PATHS } from "../../utils/apiPaths";

const generateFlashcard = async (documentId, options) => {
    try {
        const response = await axiosInstance.post(API_PATHS.AI.GENERATE_FLASHCARD, {
            documentId,
           ...options,
        });
        return response.data;
    } catch (error) {
        throw error.response?.data || { message: 'Failed to generate flashcard' };
    }
};

const generateQuiz = async (documentId, options) => {
    try {
        const response = await axiosInstance.post(API_PATHS.AI.GENERATE_QUIZ, {
            documentId,
            ...options,
        });
        return response.data;
    } catch (error) {
        throw error.response?.data || { message: 'Failed to generate quiz' };
    }
};

const genereateSummary = async (documentId) => {
    try {
        const response = await axiosInstance.post(API_PATHS.AI.GENERATE_SUMMARY, {
            documentId 
        });
        return response.data;
    } catch (error) {
        throw error.response?.data || { message: 'Failed to generate summary' };
    }
};

const chatWithDocument = async (documentId, message) => {
    try {
        const response = await axiosInstance.post(API_PATHS.AI.CHAT, {
            documentId,
            message
        });
        return response.data;
    } catch (error) {
        throw error.response?.data || { message: 'Chat assistant error' };
    }
};

const aiService = {
    generateFlashcard,
    generateQuiz,
    genereateSummary,
    chatWithDocument
};

export default aiService;
