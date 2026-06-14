import axiosInstance from '../../utils/axiosInstance';
import { API_PATHS } from '../../utils/apiPaths';

const getUserStats = async () => {
  try {
    const response = await axiosInstance.get(API_PATHS.PROGRESS.STATS);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to fetch statistics' };
  }
};

const getLeaderboard = async () => {
  try {
    const response = await axiosInstance.get(API_PATHS.PROGRESS.LEADERBOARD);
    return response.data;
  } catch (error) {
    throw error.response?.data || { message: 'Failed to fetch leaderboard' };
  }
};

const progressService = {
  getUserStats,
  getLeaderboard,
};

export default progressService;
