export const API_PATHS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    GET_PROFILE: '/auth/profile',
    UPDATE_PROFILE: '/auth/profile',
    CHANGE_PASSWORD: '/auth/change-password',
  },
  DOCUMENTS: {
    UPLOAD: '/documents',
    GET_ALL: '/documents',
    GET_ONE: (id) => `/documents/${id}`,
    DELETE: (id) => `/documents/${id}`,
  },
  AI: {
    CHAT: '/ai/chat',
    GENERATE_SUMMARY: '/ai/generate-summary',
    GENERATE_FLASHCARD: '/ai/generate-flashcards',
    GENERATE_QUIZ: '/ai/generate-quiz',
  },
  QUIZ: {
    GET_ALL: '/quizzes',
    GET_ONE: (id) => `/quizzes/${id}`,
    SUBMIT: (id) => `/quizzes/${id}/submit`,
    GET_BY_DOC: (docId) => `/quizzes/document/${docId}`,
  },
  FLASHCARDS: {
    GET_BY_DOC: (docId) => `/flashcards/document/${docId}`,
    STAR: (id) => `/flashcards/${id}/star`,
    REVIEW: (id) => `/flashcards/${id}/review`,
  },
  PROGRESS: {
    STATS: '/progress/stats',
    LEADERBOARD: '/progress/leaderboard',
  },
};
