// API utility functions for making authenticated requests

// Smart API base URL detection
const getApiBaseUrl = () => {
  // Check if we're in the browser
  if (typeof window !== 'undefined') {
    // We're in the browser - check the current hostname
    const hostname = window.location.hostname;
    
    // If running on localhost, use local backend
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
      return 'http://127.0.0.1:8000';
    }
  }
  
  // Server-side or production - use environment variable or production fallback
  return process.env.NEXT_PUBLIC_API_BASE_URL || 'https://pmp-course-backend.onrender.com';
};

const API_BASE_URL = getApiBaseUrl();

// Dynamic function to get API base URL (use this in components)
export const getApiBaseUrlDynamic = () => {
  // Check if we're in the browser
  if (typeof window !== 'undefined') {
    // We're in the browser - check the current hostname
    const hostname = window.location.hostname;
    
    // If running on localhost, use local backend
    if (hostname === 'localhost' || hostname === '127.0.0.1') {
      return 'http://127.0.0.1:8000';
    }
  }
  
  // Server-side or production - use environment variable or production fallback
  return process.env.NEXT_PUBLIC_API_BASE_URL || 'https://pmp-course-backend.onrender.com';
};

// Log the API base URL being used (only in development)
if (process.env.NODE_ENV === 'development') {
  console.log('🌐 API Base URL:', API_BASE_URL);
  console.log('🔍 Environment:', process.env.NODE_ENV);
  console.log('🏠 Frontend Hostname:', typeof window !== 'undefined' ? window.location.hostname : 'server-side');
  console.log('🔗 Full Frontend URL:', typeof window !== 'undefined' ? window.location.href : 'server-side');
}

// Helper function to get JWT token from cookies
const getToken = () => {
  if (typeof window === 'undefined') return null;
  const match = document.cookie.match(/(?:^|; )token=([^;]*)/);
  const token = match ? decodeURIComponent(match[1]) : null;
  console.log('Getting token from cookies:', token ? 'Token found' : 'No token found');
  console.log('All cookies:', document.cookie);
  return token;
};

// Helper function to make authenticated API requests
const apiRequest = async (endpoint, options = {}) => {
  const token = getToken();
  if (!token) {
    throw new Error('No authentication token found');
  }

  // Get the API base URL dynamically
  const baseUrl = getApiBaseUrlDynamic();
  const url = `${baseUrl}${endpoint}`;
  
  const config = {
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  try {
    const response = await fetch(url, config);
    const data = await response.json();

    if (!response.ok) {
      // Handle milestone lock errors specifically
      if (response.status === 403 && data.detail?.error_code === 'MILESTONE_LOCKED') {
        throw new Error(`MILESTONE_LOCKED: ${data.detail.message}`, { 
          cause: { 
            errorCode: 'MILESTONE_LOCKED',
            unlockRequirements: data.detail.unlock_requirements 
          } 
        });
      }
      
      throw new Error(data.detail?.message || `API request failed: ${response.status}`);
    }

    return data;
  } catch (error) {
    throw error;
  }
};

// Helper function to check if an error is a milestone lock error
export const isMilestoneLockedError = (error) => {
  return error.message?.startsWith('MILESTONE_LOCKED:') || 
         error.cause?.errorCode === 'MILESTONE_LOCKED';
};

// Helper function to extract unlock requirements from error
export const getUnlockRequirements = (error) => {
  return error.cause?.unlockRequirements || null;
};

// Authentication API functions
export const authAPI = {
  // Signup with user details (FormData for file uploads)
  // Backend expects: first_name, last_name, email, password, phone (optional), profilePic (optional)
  signup: async (userData) => {
    const body = new FormData();
    body.append("first_name", userData.first_name);
    body.append("last_name", userData.last_name);
    body.append("email", userData.email);
    body.append("password", userData.password);
    if (userData.phone) body.append("phone", userData.phone);
    if (userData.profilePic) body.append("profilePic", userData.profilePic);

    const response = await fetch(`${API_BASE_URL}/auth/signup`, {
      method: 'POST',
      body,
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.detail || 'Signup failed');
    }

    return data;
  },

  // Login with email and password (JSON format - recommended)
  login: async (email, password) => {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.detail || 'Login failed');
    }

    return data;
  },

  // Login with FormData (alternative format)
  loginWithFormData: async (email, password) => {
    const formData = new FormData();
    formData.append('email', email);
    formData.append('password', password);

    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      body: formData,
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.detail || 'Login failed');
    }

    return data;
  },

  // Logout current session
  logout: async () => {
    return apiRequest('/auth/logout', {
      method: 'POST',
    });
  },

  // Check session status
  checkSessionStatus: async () => {
    return apiRequest('/auth/session-status');
  },

  // Force logout other sessions
  forceLogoutOthers: async () => {
    return apiRequest('/auth/force-logout-others', {
      method: 'POST',
    });
  },
};

// Profile API functions
export const profileAPI = {
  // Get user profile information
  getProfile: async () => {
    return apiRequest('/auth/profile');
  },

  // Update user profile
  updateProfile: async (profileData) => {
    const body = new FormData();
    body.append("first_name", profileData.first_name);
    body.append("last_name", profileData.last_name);
    body.append("email", profileData.email);
    if (profileData.phone) body.append("phone", profileData.phone);
    if (profileData.profile_picture) body.append("profile_picture", profileData.profile_picture);

    return apiRequest('/auth/profile/update', {
      method: 'POST',
      body,
    });
  },

  // Remove profile picture
  removeProfilePicture: async () => {
    return apiRequest('/auth/profile/remove-picture', {
      method: 'POST',
    });
  },

  // Get user's test submissions
  getUserSubmissions: () => apiRequest('/profile/submissions'),
  
  // Get detailed submission with questions
  getSubmissionDetails: (submissionId) => apiRequest(`/profile/submissions/${submissionId}/details`),
  
  // Get submissions for a specific milestone
  getMilestoneSubmissions: (milestoneId) => apiRequest(`/profile/milestones/${milestoneId}/submissions`),
};

// Quiz API functions
export const quizAPI = {
  // Get questions by milestone (using the correct endpoint)
  getQuestionsByMilestone: async (milestoneId, limit = 50) => {
    const queryParams = new URLSearchParams({ limit: limit.toString() });
    const endpoint = `/quiz/milestone/${milestoneId}/questions?${queryParams.toString()}`;
    return apiRequest(endpoint);
  },

  // Get all questions for a specific milestone (using test-questions endpoint)
  getAllQuestionsByMilestone: async (milestoneId) => {
    const endpoint = `/quiz/test-questions/${milestoneId}`;
    return apiRequest(endpoint);
  },

  // Get all milestones
  getMilestones: async () => {
    return apiRequest('/quiz/milestones');
  },

  // Get milestone unlock status for current user
  getMilestoneUnlockStatus: async () => {
    return apiRequest('/quiz/milestone-unlock-status');
  },

  // Get next unlockable milestone information
  getNextUnlockableMilestone: async () => {
    return apiRequest('/quiz/next-unlockable-milestone');
  },

  // Submit quiz session (updated format)
  submitSession: async (payload) => {
    return apiRequest('/quiz/submit-session', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  },

  // Submit single answer (practice mode)
  submitAnswer: async (questionId, selectedAnswer, questionType = "single_choice") => {
    return apiRequest('/quiz/submit', {
      method: 'POST',
      body: JSON.stringify({
        question_id: questionId,
        selected_answer: selectedAnswer,
        question_type: questionType
      })
    });
  },

  // Submit multiple answers (practice mode)
  submitBatch: async (answers) => {
    return apiRequest('/quiz/submit-batch', {
      method: 'POST',
      body: JSON.stringify(answers)
    });
  },

  // Get question with answer (for review)
  getQuestionWithAnswer: async (questionId) => {
    return apiRequest(`/quiz/question/${questionId}/answer`);
  },

  // Get milestone answers (for review)
  getMilestoneAnswers: async (milestoneId) => {
    return apiRequest(`/quiz/milestone-answers/${milestoneId}`);
  },

  // Get random question from milestone
  getRandomQuestionFromMilestone: async (milestoneId) => {
    return apiRequest(`/quiz/random-question/${milestoneId}`);
  },

  // Get random question from any accessible milestone
  getRandomQuestion: async () => {
    return apiRequest('/quiz/random-question');
  },

  // Get questions with filters
  getQuestions: async (limit = 50, milestoneId = null, random = false) => {
    const queryParams = new URLSearchParams();
    if (limit) queryParams.append('limit', limit.toString());
    if (milestoneId) queryParams.append('milestone_id', milestoneId.toString());
    if (random) queryParams.append('random', random.toString());
    
    const endpoint = `/quiz/questions${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    return apiRequest(endpoint);
  },

  // Get question types info
  getQuestionTypes: async () => {
    return apiRequest('/quiz/question-types');
  },

  // Debug endpoint
  debug: async () => {
    return apiRequest('/quiz/debug');
  }
};

// Dashboard API functions
export const dashboardAPI = {
  // Get dashboard overview (new consolidated endpoint)
  getOverview: () => apiRequest('/dashboard/overview'),
  
  // Get dashboard summary
  getSummary: () => apiRequest('/dashboard/summary'),
  
  // Get accuracy data (new enhanced endpoint)
  getAccuracy: () => apiRequest('/dashboard/accuracy'),
  
  // Get completion data
  getCompletion: () => apiRequest('/dashboard/completion'),
  
  // Get all milestones progress (using the correct endpoint)
  getAllMilestonesProgress: () => apiRequest('/dashboard/progress-overview'),
  
  // Get milestones data (new enhanced endpoint)
  getMilestones: () => apiRequest('/dashboard/milestones'),
  
  // Get enhanced progress data (new endpoint)
  getEnhancedProgress: () => apiRequest('/dashboard/enhanced-progress'),
  
  // Get current progress for a specific milestone
  getCurrentProgress: (milestoneId) => apiRequest(`/dashboard/current-progress/${milestoneId}`),
  
  // Get progress history for a specific milestone
  getProgressHistory: (milestoneId) => apiRequest(`/dashboard/progress-history/${milestoneId}`),
  
  // Get milestone summary for a specific milestone
  getMilestoneSummary: (milestoneId) => apiRequest(`/dashboard/milestone/${milestoneId}/progress`),
  
  // Get current milestone data
  getCurrentMilestone: () => apiRequest('/dashboard/current-milestone'),
  
  // Get questions per week data
  getQuestionsPerWeek: () => apiRequest('/dashboard/questions-per-week'),
  
  // Get learning path
  getLearningPath: () => apiRequest('/dashboard/learning-path'),
  
  // Get performance metrics
  getPerformanceMetrics: () => apiRequest('/dashboard/performance-metrics')
};

// Badge System API functions
export const badgeAPI = {
  // Get badge progress for current user
  getProgress: async () => {
    return apiRequest('/badges/progress');
  },

  // Get all available badges
  getAll: async () => {
    return apiRequest('/badges/all');
  },

  // Check badge eligibility
  getEligibility: async () => {
    return apiRequest('/badges/eligibility');
  },

  // Award a badge to user
  award: async (badgeId) => {
    return apiRequest(`/badges/award/${badgeId}`, {
      method: 'POST'
    });
  },
};

// Analytics System API functions
export const analyticsAPI = {
  // Get comprehensive analytics
  getComprehensive: async () => {
    return apiRequest('/analytics/comprehensive');
  },

  // Get user overview
  getOverview: async () => {
    return apiRequest('/analytics/overview');
  },

  // Get learning patterns
  getLearningPatterns: async () => {
    return apiRequest('/analytics/learning-patterns');
  },

  // Get social features
  getSocialFeatures: async () => {
    return apiRequest('/analytics/social-features');
  },

  // Get leaderboard
  getLeaderboard: async () => {
    return apiRequest('/analytics/leaderboard');
  },
};

// Learning Recommendations API functions
export const learningAPI = {
  // Get comprehensive learning recommendations
  getRecommendations: async () => {
    return apiRequest('/learning/recommendations');
  },

  // Get personalized questions
  getPersonalizedQuestions: async () => {
    return apiRequest('/learning/personalized-questions');
  },

  // Get study plan
  getStudyPlan: async () => {
    return apiRequest('/learning/study-plan');
  },

  // Get practice sessions
  getPracticeSessions: async () => {
    return apiRequest('/learning/practice-sessions');
  },

  // Get weakest areas
  getWeakestAreas: async () => {
    return apiRequest('/learning/weakest-areas');
  },

  // Get completion estimate
  getCompletionEstimate: async () => {
    return apiRequest('/learning/completion-estimate');
  },
};

// Gamification System API functions
export const gamificationAPI = {
  // Get gamification status
  getStatus: async () => {
    return apiRequest('/gamification/status');
  },

  // Get user level
  getLevel: async () => {
    return apiRequest('/gamification/level');
  },

  // Get daily challenges
  getDailyChallenges: async () => {
    return apiRequest('/gamification/daily-challenges');
  },

  // Get user's unlocked achievements
  getAchievements: async () => {
    return apiRequest('/gamification/achievements');
  },

  // Get all available achievements
  getAllAchievements: async () => {
    return apiRequest('/gamification/achievements/all');
  },

  // Check specific achievement progress
  checkAchievementProgress: async (achievementId) => {
    return apiRequest(`/gamification/achievements/check/${achievementId}`);
  },

  // Award experience points
  awardExperience: async (points, reason) => {
    const queryParams = new URLSearchParams({
      points: points.toString(),
      reason: reason
    });
    return apiRequest(`/gamification/award-experience?${queryParams.toString()}`, {
      method: 'POST'
    });
  },

  // Get gamification leaderboard
  getLeaderboard: async () => {
    return apiRequest('/gamification/leaderboard');
  },
}; 