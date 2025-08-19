"use client";
import React, { useState, useEffect, useRef, Suspense, useCallback } from "react";
import Link from "next/link";
import { LogOut, User as UserIcon, ArrowLeft, Play, Pause as PauseIcon, Loader2, XCircle, CheckCircle, AlertTriangle } from "lucide-react";
import { useAuth } from "../../hooks/useAuth";
import { quizAPI } from "../../utils/api";
import { useRouter, useSearchParams } from "next/navigation";
import { MilestoneLockError } from "../../components/MilestoneLockError";
import { isMilestoneLockedError, getUnlockRequirements } from "../../utils/api";

// Main Quiz Component
const QuizPage = () => {
  const { logout } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const milestoneId = searchParams?.get("milestone_id");

  // State
  const [questions, setQuestions] = useState([]);
  const [milestones, setMilestones] = useState([]);
  const [selectedMilestone, setSelectedMilestone] = useState(null);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState({});
  const [showPause, setShowPause] = useState(false);
  const [paused, setPaused] = useState(false);
  const [resumeBanner, setResumeBanner] = useState(false);
  const [timer, setTimer] = useState(0);
  const [intervalId, setIntervalId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState({ message: "", type: "success" });
  const [quizStarted, setQuizStarted] = useState(false);
  const [quizStartTime, setQuizStartTime] = useState(null);
  const [totalPausedTime, setTotalPausedTime] = useState(0);
  const [pauseStartTime, setPauseStartTime] = useState(null);
  const [milestoneLocked, setMilestoneLocked] = useState(false);
  const [unlockRequirements, setUnlockRequirements] = useState(null);
  const [sessionId, setSessionId] = useState(null);
  const [studyMode, setStudyMode] = useState(false);
  const [questionsWithAnswers, setQuestionsWithAnswers] = useState([]);
  const [showAnswers, setShowAnswers] = useState(false);
  const [randomQuestion, setRandomQuestion] = useState(null);
  const [practicingRandom, setPracticingRandom] = useState(false);

  // Simplified initialization - check if we have the required params
  const isReady = Boolean(searchParams && milestoneId);

  // Debug logging
  console.log('🔍 Quiz page initialization:', {
    searchParams: searchParams ? 'present' : 'missing',
    milestoneId,
    isReady,
    pathname: window.location.pathname
  });

  // Initialize session ID when milestone changes
  useEffect(() => {
    if (milestoneId) {
      const newSessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      setSessionId(newSessionId);
      console.log('🔑 Session ID initialized:', newSessionId);
    }
  }, [milestoneId]);

  // Fetch milestones for display name
  useEffect(() => {
    if (!isReady) return;
    
    async function fetchMilestones() {
      try {
        const data = await quizAPI.getMilestones();
        setMilestones(data.milestones || []);
      } catch (err) {
        console.error('Error fetching milestones:', err);
      }
    }
    fetchMilestones();
  }, [isReady]);

  // Load questions for the selected milestone
  useEffect(() => {
    if (!isReady) {
      if (searchParams && !milestoneId) {
        router.replace("/milestones");
      }
      return;
    }
    
    async function loadQuestions() {
      setLoading(true);
      setError("");
      try {
        // First check if milestone is unlocked
        const unlockStatus = await quizAPI.getMilestoneUnlockStatus();
        const milestone = unlockStatus.milestones.find(m => m.milestone_id === parseInt(milestoneId));
        
        if (!milestone || !milestone.is_unlocked) {
          setMilestoneLocked(true);
          setUnlockRequirements({
            previous_milestone_id: milestone?.previous_milestone_id,
            previous_milestone_name: milestone?.previous_milestone_name,
            current_score: milestone?.user_score || 0,
            required_score: milestone?.required_score_to_unlock || 75,
            score_deficit: (milestone?.required_score_to_unlock || 75) - (milestone?.user_score || 0)
          });
          setLoading(false);
          return;
        }
        
        // Load questions if milestone is unlocked
        const data = await quizAPI.getAllQuestionsByMilestone(milestoneId);
        console.log('📚 Quiz data received:', data);
        
        if (data && data.questions && Array.isArray(data.questions)) {
          setQuestions(data.questions);
          // Initialize answers object with empty arrays for each question
          const initialAnswers = {};
          data.questions.forEach(question => {
            initialAnswers[question.question_id] = [];
          });
          setAnswers(initialAnswers);
          setCurrent(0);
          setTimer(data.questions.length * 45); // 45 seconds per question
          setQuizStarted(true);
          setQuizStartTime(Date.now());
        } else {
          throw new Error("Invalid response format - questions array not found");
        }
      } catch (err) {
        if (isMilestoneLockedError(err)) {
          setMilestoneLocked(true);
          setUnlockRequirements(getUnlockRequirements(err));
          setError(""); // Clear generic error since we're showing lock error
        } else {
          setError("Failed to load questions: " + err.message);
          setToast({ message: "Failed to load questions: " + err.message, type: "error" });
        }
      } finally {
        setLoading(false);
      }
    }
    loadQuestions();
  }, [milestoneId, router, isReady, sessionId]);

  // Load questions with answers for study mode
  const loadQuestionsWithAnswers = async () => {
    try {
      setLoading(true);
      const data = await quizAPI.getMilestoneAnswers(milestoneId);
      console.log('📚 Study mode data received:', data);
      
      if (data && data.questions && Array.isArray(data.questions)) {
        setQuestionsWithAnswers(data.questions);
        setShowAnswers(false); // Start with answers hidden
      } else {
        throw new Error("Invalid response format - questions array not found");
      }
    } catch (err) {
      console.error('❌ Error loading questions with answers:', err);
      setError("Failed to load study questions: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Toggle study mode
  const toggleStudyMode = () => {
    if (studyMode) {
      // Switch back to quiz mode
      setStudyMode(false);
      setShowAnswers(false);
      setQuestionsWithAnswers([]);
      setRandomQuestion(null);
      setPracticingRandom(false);
    } else {
      // Switch to study mode
      setStudyMode(true);
      loadQuestionsWithAnswers();
    }
  };

  // Get random question for practice
  const getRandomQuestion = async () => {
    try {
      setPracticingRandom(true);
      const data = await quizAPI.getRandomQuestion();
      console.log('🎲 Random question received:', data);
      
      if (data && data.question) {
        setRandomQuestion(data.question);
        setShowAnswers(false);
      } else {
        throw new Error("Invalid response format - question not found");
      }
    } catch (err) {
      console.error('❌ Error getting random question:', err);
      setToast({ message: "Failed to get random question: " + err.message, type: "error" });
    } finally {
      setPracticingRandom(false);
    }
  };

  // Set selected milestone when milestoneId changes
  useEffect(() => {
    if (milestoneId) {
      setSelectedMilestone(milestoneId);
    }
  }, [milestoneId, searchParams]);

  // Timer logic
  useEffect(() => {
    if (!quizStarted || paused) return;
    if (timer <= 0) {
      // Auto-submit when timer reaches 0
      const autoSubmit = async () => {
        const answeredCount = Object.keys(answers).filter(questionId => 
          answers[questionId] && answers[questionId].length > 0
        ).length;
        const totalQuestions = questions.length;

        try {
          // Calculate duration (excluding paused time)
          const totalTime = quizStartTime ? Date.now() - quizStartTime : 0;
          const activeTime = totalTime - totalPausedTime;
          const duration_seconds = Math.round(activeTime / 1000);
          
          // Format answers for backend format - each answer needs its own timestamp and duration
          const formattedAnswers = Object.entries(answers).map(([questionId, selectedOptions], index) => {
            // Calculate individual answer timing (simplified - you can enhance this with actual answer timing)
            const baseTime = quizStartTime || Date.now();
            const answerDelay = index * 1000; // 1 second between answers (simplified)
            const answeredAt = new Date(baseTime + answerDelay).toISOString();
            
            return {
              question_id: parseInt(questionId),
              selected_option: selectedOptions.map(optIdx => String.fromCharCode(65 + optIdx)),
              answered_at: answeredAt,
              duration_seconds: 0 // Individual answer duration (can be enhanced with actual timing)
            };
          }).filter(answer => answer.selected_option.length > 0);

          // Prepare submission payload matching backend format exactly
          const payload = {
            session_id: sessionId || `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            milestone_id: parseInt(milestoneId),
            started_at: new Date(quizStartTime).toISOString(),
            completed_at: new Date().toISOString(),
            answers: formattedAnswers,
            total_duration_seconds: duration_seconds,
            paused_time_seconds: Math.round(totalPausedTime / 1000)
          };

          // Debug logging
          console.log("🚀 Auto-submitting quiz with payload:", payload);
          console.log("📝 Formatted answers:", formattedAnswers);
          console.log("⏱️ Duration:", duration_seconds, "seconds");
          console.log("⏸️ Paused time:", Math.round(totalPausedTime / 1000), "seconds");

          // Submit quiz session
          const result = await quizAPI.submitSession(payload);
          
          // Clear localStorage
          localStorage.removeItem(`quiz_start_${milestoneId}`);
          localStorage.removeItem(`quiz_paused_${milestoneId}`);
          localStorage.removeItem(`quiz_session_${milestoneId}`);

          // Handle backend response format
          const scorePercentage = result.score_percentage || 0;
          const correctAnswers = result.correct_answers || 0;
          const totalQuestionsResponse = result.total_questions || questions.length;
          const badgeEarned = result.badges_awarded?.length > 0 ? 
            `Badge ${result.badges_awarded.join(', ')}` : 'None';
          const nextUnlocked = result.milestone_progress?.next_milestone_available || false;
          const sessionId = result.session_id || payload.session_id;

          // Log enhanced response data
          console.log("🎯 Enhanced quiz response:", {
            score: scorePercentage,
            correctAnswers,
            totalQuestions: totalQuestionsResponse,
            badges: result.badges_awarded,
            progressData: result.progress_data,
            milestoneProgress: result.milestone_progress
          });

          // Redirect to results page with data
          router.push(`/quiz/results?` + new URLSearchParams({
            milestone_id: milestoneId,
            percentage: scorePercentage,
            answered: answeredCount,
            total: totalQuestionsResponse,
            correct: correctAnswers,
            duration: duration_seconds,
            session_id: sessionId,
            badge: badgeEarned,
            next_unlocked: nextUnlocked ? 'true' : 'false'
          }).toString());

        } catch (err) {
          console.error('Auto-submit error:', err);
          setError("Failed to submit quiz: " + err.message);
        }
      };
      
      autoSubmit();
      return;
    }
    
    const id = setInterval(() => setTimer((t) => t - 1), 1000);
    setIntervalId(id);
    return () => clearInterval(id);
  }, [paused, timer, quizStarted, answers, questions, quizStartTime, totalPausedTime, sessionId, milestoneId, router]);

  // Resume banner logic
  useEffect(() => {
    if (window.location.hash === "#resume") setResumeBanner(true);
  }, []);

  // Cleanup effect - handle component unmount
  useEffect(() => {
    return () => {
      // If component unmounts while paused, calculate the paused time
      if (paused && pauseStartTime && milestoneId) {
        const pausedDuration = Date.now() - pauseStartTime;
        const newTotalPausedTime = totalPausedTime + pausedDuration;
        localStorage.setItem(`quiz_paused_${milestoneId}`, newTotalPausedTime.toString());
      }
    };
  }, [paused, pauseStartTime, totalPausedTime, milestoneId]);

  // Handle answer selection
  const handleAnswerSelect = (questionId, optionIndex, isMultipleChoice = false) => {
    setAnswers(prev => {
      const currentAnswers = prev[questionId] || [];
      let newAnswers;
      
      if (isMultipleChoice) {
        // Toggle selection for multiple choice
        if (currentAnswers.includes(optionIndex)) {
          newAnswers = currentAnswers.filter(idx => idx !== optionIndex);
        } else {
          newAnswers = [...currentAnswers, optionIndex];
        }
      } else {
        // Single choice - replace selection
        newAnswers = [optionIndex];
      }
      
      return {
        ...prev,
        [questionId]: newAnswers
      };
    });
  };

  // Submit individual answer for immediate feedback (optional)
  const submitIndividualAnswer = async (questionId, selectedOptions) => {
    try {
      const currentQuestion = questions.find(q => q.question_id === questionId);
      if (!currentQuestion) return;
      
      const selectedAnswer = selectedOptions.map(optIdx => String.fromCharCode(65 + optIdx));
      const isMultipleChoice = currentQuestion.question_type === 'multiple_choice';
      
      const payload = {
        question_id: questionId,
        selected_answer: isMultipleChoice ? selectedAnswer : selectedAnswer[0],
        question_type: currentQuestion.question_type
      };
      
      console.log('📝 Submitting individual answer:', payload);
      const result = await quizAPI.submitAnswer(questionId, payload.selected_answer, currentQuestion.question_type);
      
      console.log('✅ Individual answer result:', result);
      
      // You can show immediate feedback here if desired
      if (result.is_correct) {
        setToast({ message: "Correct!", type: "success" });
      } else {
        setToast({ message: "Incorrect. Try again!", type: "error" });
      }
      
    } catch (error) {
      console.error('❌ Error submitting individual answer:', error);
    }
  };

  const isOptionSelected = (optionIndex) => {
    const currentQuestion = questions[current];
    const questionId = currentQuestion.question_id;
    const currentAnswers = answers[questionId] || [];
    return currentAnswers.includes(optionIndex);
  };

  const canSelectMore = () => {
    const currentQuestion = questions[current];
    const questionId = currentQuestion.question_id;
    const currentAnswers = answers[questionId] || [];
    return currentAnswers.length < currentQuestion.max_selections;
  };

  const handleNext = () => setCurrent((c) => Math.min(c + 1, questions.length - 1));
  const handlePrev = () => setCurrent((c) => Math.max(c - 1, 0));

  // Check if current question has an answer selected
  const hasCurrentAnswer = () => {
    const currentQuestion = questions[current];
    if (!currentQuestion) return false;
    const questionId = currentQuestion.question_id;
    const currentAnswers = answers[questionId] || [];
    return currentAnswers.length > 0;
  };

  // Check if we can proceed to next question
  const canProceedToNext = () => {
    return hasCurrentAnswer() && current < questions.length - 1;
  };

  // Check if we can go to previous question
  const canGoToPrevious = () => {
    return current > 0;
  };

  const handlePause = () => {
    setShowPause(true);
    clearInterval(intervalId);
  };

  const handleConfirmPause = () => {
    setPaused(true);
    setShowPause(false);
    setPauseStartTime(Date.now());
  };

  const handleResume = () => {
    setPaused(false);
    setResumeBanner(false);
    
    // Calculate paused time and add to total
    if (pauseStartTime) {
      const pausedDuration = Date.now() - pauseStartTime;
      const newTotalPausedTime = totalPausedTime + pausedDuration;
      setTotalPausedTime(newTotalPausedTime);
      
      // Update localStorage
      if (milestoneId) {
        localStorage.setItem(`quiz_paused_${milestoneId}`, newTotalPausedTime.toString());
      }
      
      setPauseStartTime(null);
    }
  };

  const handleSubmit = useCallback(async () => {
    const answeredCount = Object.keys(answers).filter(questionId => 
      answers[questionId] && answers[questionId].length > 0
    ).length;
    const totalQuestions = questions.length;

    if (answeredCount < totalQuestions) {
      const confirmSubmit = window.confirm(
        `You have answered ${answeredCount} out of ${totalQuestions} questions. Are you sure you want to submit?`
      );
      if (!confirmSubmit) return;
    }

    try {
      // Calculate duration (excluding paused time)
      const totalTime = quizStartTime ? Date.now() - quizStartTime : 0;
      const activeTime = totalTime - totalPausedTime;
      const duration_seconds = Math.round(activeTime / 1000);
      
      // Format answers for backend format - each answer needs its own timestamp and duration
      const formattedAnswers = Object.entries(answers).map(([questionId, selectedOptions], index) => {
        // Calculate individual answer timing (simplified - you can enhance this with actual answer timing)
        const baseTime = quizStartTime || Date.now();
        const answerDelay = index * 1000; // 1 second between answers (simplified)
        const answeredAt = new Date(baseTime + answerDelay).toISOString();
        
        return {
          question_id: parseInt(questionId),
          selected_option: selectedOptions.map(optIdx => String.fromCharCode(65 + optIdx)),
          answered_at: answeredAt,
          duration_seconds: 0 // Individual answer duration (can be enhanced with actual timing)
        };
      }).filter(answer => answer.selected_option.length > 0);

      // Prepare submission payload matching backend format exactly
      const payload = {
        session_id: sessionId || `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        milestone_id: parseInt(milestoneId),
        started_at: new Date(quizStartTime).toISOString(),
        completed_at: new Date().toISOString(),
        answers: formattedAnswers,
        total_duration_seconds: duration_seconds,
        paused_time_seconds: Math.round(totalPausedTime / 1000)
      };

      // Validate payload before submission
      if (!payload.session_id) {
        throw new Error("Session ID is required");
      }
      if (!payload.milestone_id || isNaN(payload.milestone_id)) {
        throw new Error("Valid milestone ID is required");
      }
      if (!payload.started_at) {
        throw new Error("Start time is required");
      }
      if (!payload.completed_at) {
        throw new Error("Completion time is required");
      }
      if (!Array.isArray(payload.answers) || payload.answers.length === 0) {
        throw new Error("At least one answer is required");
      }
      if (typeof payload.total_duration_seconds !== 'number' || payload.total_duration_seconds < 0) {
        throw new Error("Valid duration is required");
      }
      if (typeof payload.paused_time_seconds !== 'number' || payload.paused_time_seconds < 0) {
        throw new Error("Valid paused time is required");
      }

      // Debug logging
      console.log("🚀 Submitting quiz with payload:", payload);
      console.log("📝 Formatted answers:", formattedAnswers);
      console.log("⏱️ Duration:", duration_seconds, "seconds");
      console.log("⏸️ Paused time:", Math.round(totalPausedTime / 1000), "seconds");

      // Submit quiz session - send just the answers array
      const result = await quizAPI.submitSession(payload);
      
      console.log("✅ Quiz submission successful:", result);
      
      // Clear localStorage
      localStorage.removeItem(`quiz_start_${milestoneId}`);
      localStorage.removeItem(`quiz_paused_${milestoneId}`);
      localStorage.removeItem(`quiz_session_${milestoneId}`);

      // Handle backend response format (updated for new API)
      const scorePercentage = result.score_percentage || 0;
      const correctAnswers = result.correct_answers || 0;
      const totalQuestionsResponse = result.total_questions || questions.length;
      const badgeEarned = result.badge_earned?.badge_names?.length > 0 ? 
        `Badge ${result.badge_earned.badge_names.join(', ')}` : 'None';
      const nextUnlocked = result.milestone_progress?.next_milestone_unlocked || false;
      const finalSessionId = result.session_id || payload.session_id;

      // Log enhanced response data
      console.log("🎯 Enhanced quiz response:", {
        score: scorePercentage,
        correctAnswers,
        totalQuestions: totalQuestionsResponse,
        badges: result.badge_earned?.badge_names,
        progressData: result.milestone_progress,
        performanceInsights: result.performance_insights,
        achievements: result.achievements
      });

      // Redirect to results page with data
      router.push(`/quiz/results?` + new URLSearchParams({
        milestone_id: milestoneId,
        percentage: scorePercentage,
        answered: answeredCount,
        total: totalQuestionsResponse,
        correct: correctAnswers,
        duration: duration_seconds,
        session_id: finalSessionId,
        badge: badgeEarned,
        next_unlocked: nextUnlocked ? 'true' : 'false'
      }).toString());
      
    } catch (err) {
      console.error('❌ Quiz submission error:', err);
      console.error('❌ Error details:', {
        message: err.message,
        status: err.status,
        response: err.response
      });
      
      // Handle specific backend error responses
      let errorMessage = "Failed to submit quiz.";
      
      if (err.message && err.message.includes('MILESTONE_LOCKED')) {
        errorMessage = "Milestone is locked. Complete previous milestone first.";
        setMilestoneLocked(true);
        // Extract unlock requirements if available
        try {
          const errorDetail = JSON.parse(err.message.split('MILESTONE_LOCKED: ')[1]);
          if (errorDetail.unlockRequirements) {
            setUnlockRequirements(errorDetail.unlockRequirements);
          }
        } catch (parseError) {
          console.warn('Could not parse unlock requirements:', parseError);
        }
      } else if (err.message && err.message.includes('Question not found')) {
        errorMessage = "Question not found. Please refresh and try again.";
      } else if (err.message && err.message.includes('Missing required session data')) {
        errorMessage = "Session data is incomplete. Please try again.";
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
      setToast({ message: errorMessage, type: "error" });
    }
  }, [answers, questions, quizStartTime, totalPausedTime, sessionId, milestoneId, router]);

  const handleLogout = async () => {
    await logout();
  };

  // Timer display
  const minutes = Math.floor(timer / 60);
  const seconds = timer % 60;
  const timerDisplay = `${minutes}:${seconds.toString().padStart(2, "0")}`;

  // Quiz interface
  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 text-black dark:text-white flex flex-col items-center py-8 px-4">
      <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: "", type: "success" })} />
      {/* Header */}
      <header className="w-full max-w-2xl flex items-center justify-between mb-8">
        <div className="flex gap-2">
          <Link href="/dashboard" className="flex items-center gap-1 px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-400" tabIndex={0} aria-label="Back to Dashboard">
            <ArrowLeft className="w-4 h-4" /> Dashboard
          </Link>
          <button
            onClick={() => router.replace("/milestones")}
            className="flex items-center gap-1 px-4 py-2 rounded bg-gray-600 text-white hover:bg-gray-700 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-400"
            aria-label="Back to Milestone Selection"
          >
            <ArrowLeft className="w-4 h-4" /> Milestone Selection
          </button>
        </div>
        <div className="flex gap-2">
          <Link href="/profile" className="flex items-center gap-1 px-4 py-2 rounded bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-400" tabIndex={0} aria-label="Profile">
            <UserIcon className="w-4 h-4" /> Profile
          </Link>
          
          {/* Study Mode Toggle */}
          <button
            onClick={toggleStudyMode}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              studyMode 
                ? 'bg-purple-600 text-white hover:bg-purple-700' 
                : 'bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-400'
            }`}
          >
            {studyMode ? 'Quiz Mode' : 'Study Mode'}
          </button>
          
          <button
            className="flex items-center gap-1 px-4 py-2 rounded bg-black dark:bg-white dark:text-black text-white hover:bg-gray-700 dark:hover:bg-gray-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-400"
            onClick={handleLogout}
            tabIndex={0}
            aria-label="Logout"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </header>
      {/* Resume Banner */}
      {resumeBanner && (
        <div className="w-full max-w-2xl mb-4 bg-yellow-100 dark:bg-yellow-900 text-yellow-900 dark:text-yellow-100 rounded p-4 flex items-center justify-between">
          <span>Resuming your paused quiz session.</span>
          <button className="ml-4 px-4 py-2 rounded bg-yellow-600 text-white font-semibold hover:bg-yellow-700" onClick={handleResume} aria-label="Resume Quiz">Resume</button>
        </div>
      )}
      {loading ? (
        <div className="flex flex-col items-center justify-center min-h-[60vh]">
          <Loader2 className="w-12 h-12 animate-spin text-blue-600 mb-4" />
          <span className="text-lg font-semibold">
            {!isReady ? 'Initializing quiz...' : 'Loading questions...'}
          </span>
          {!isReady && (
            <div className="mt-2 text-sm text-gray-600 dark:text-gray-400">
              Setting up your quiz session...
            </div>
          )}
        </div>
      ) : error ? (
        <div className="flex flex-col items-center justify-center min-h-[60vh]">
          <div className="text-center max-w-md">
            <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-red-600 dark:text-red-400 mb-2">
              Error Loading Quiz
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">{error}</p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => window.location.reload()}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Retry
              </button>
              <button
                onClick={() => router.replace("/milestones")}
                className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-blue-700"
              >
                Back to Milestones
              </button>
            </div>
          </div>
        </div>
      ) : milestoneLocked ? (
        <div className="flex flex-col items-center justify-center min-h-[60vh] px-4">
          <MilestoneLockError 
            unlockRequirements={unlockRequirements}
            onBackToMilestones={() => router.replace("/milestones")}
          />
        </div>
      ) : questions.length === 0 ? (
        <div className="text-center">
          <p className="text-lg">No questions available for this milestone.</p>
          <button
            onClick={() => router.replace("/milestones")}
            className="mt-4 px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Back to Milestone Selection
          </button>
        </div>
      ) : (
        <>
          {/* Progress Tracker & Timer */}
          <div className="w-full max-w-2xl flex items-center justify-between mb-4">
            <div className="flex flex-col">
              <div className="text-lg font-semibold">Question {current + 1} of {questions.length}</div>
              {selectedMilestone && (
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  {milestones.find(m => m.milestone_id?.toString() === selectedMilestone?.toString())?.name || 'Selected Milestone'}
                </div>
              )}
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm">Time Left:</span>
              <span className={`font-mono text-lg ${timer <= 60 ? 'text-red-600 dark:text-red-400' : ''}`} aria-label="Timer">{timerDisplay}</span>
            </div>
          </div>
          {/* Question Viewer */}
          <div className="w-full max-w-2xl bg-white dark:bg-gray-800 rounded-lg shadow p-6 mb-6 border dark:border-gray-700">
            <div className="mb-4">
              <div className="text-md font-semibold mb-2">{questions[current]?.question_text}</div>
              <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                <span className="capitalize">{questions[current]?.question_type?.replace('_', ' ')}</span>
                {questions[current]?.question_type === 'multiple_choice' && (
                  <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 text-xs rounded-full">
                    Max {questions[current]?.max_selections} selections
                  </span>
                )}
              </div>
            </div>
            
            <div className="flex flex-col gap-3">
              {questions[current]?.options?.map((opt, idx) => {
                const currentQuestion = questions[current];
                const questionId = currentQuestion.question_id;
                const currentAnswers = answers[questionId] || [];
                const isSelected = currentAnswers.includes(idx);
                const canSelect = currentQuestion.question_type === 'single_choice' || 
                                currentAnswers.length < currentQuestion.max_selections || 
                                isSelected;
                
                return (
                  <label 
                    key={opt} 
                    className={`flex items-center gap-3 cursor-pointer p-3 rounded-lg border transition-all duration-200 ${
                      isSelected 
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' 
                        : 'border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500'
                    } ${!canSelect && !isSelected ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <input
                      type={currentQuestion.question_type === 'multiple_choice' ? 'checkbox' : 'radio'}
                      name={`question-${questionId}`}
                      checked={isSelected}
                      onChange={() => handleAnswerSelect(questionId, idx, currentQuestion.question_type === 'multiple_choice')}
                      disabled={!canSelect && !isSelected}
                      className="accent-blue-600 w-4 h-4"
                      aria-label={`Option ${String.fromCharCode(65 + idx)}`}
                    />
                    <span className="flex-1">{opt}</span>
                    {currentQuestion.question_type === 'multiple_choice' && (
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {String.fromCharCode(65 + idx)}
                      </span>
                    )}
                  </label>
                );
              })}
            </div>
            
            {/* Selection Counter for Multiple Choice */}
            {questions[current]?.question_type === 'multiple_choice' && (
              <div className="mt-3 text-sm text-gray-600 dark:text-gray-400">
                Selected: {(answers[questions[current]?.question_id] || []).length} / {questions[current]?.max_selections}
              </div>
            )}
            
            {/* Answer Required Message */}
            {!hasCurrentAnswer() && (
              <div className="mt-3 text-sm text-orange-600 dark:text-orange-400 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" />
                Please select an answer to continue
              </div>
            )}
          </div>
          {/* Navigation Buttons */}
          <div className="w-full max-w-2xl flex flex-wrap gap-4 justify-between items-center mb-4">
            <button
              className={`px-6 py-2 rounded font-semibold focus:outline-none focus:ring-2 focus:ring-blue-400 ${
                canGoToPrevious()
                  ? 'bg-gray-200 dark:bg-gray-700 text-black dark:text-white hover:bg-gray-300 dark:hover:bg-gray-600'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-500 cursor-not-allowed'
              }`}
              onClick={handlePrev}
              disabled={!canGoToPrevious()}
              aria-label="Previous Question"
            >
              Previous
            </button>
            <div className="flex gap-2">
              {paused ? (
                <button
                  className="px-6 py-2 rounded bg-blue-600 text-white font-semibold hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400 flex items-center gap-2"
                  onClick={() => { setPaused(false); setShowPause(false); }}
                  aria-label="Resume Quiz"
                >
                  <Play className="w-5 h-5" /> Resume
                </button>
              ) : (
                <button
                  className="px-6 py-2 rounded bg-yellow-500 text-white font-semibold hover:bg-yellow-600 focus:outline-none focus:ring-2 focus:ring-yellow-400 flex items-center gap-2"
                  onClick={handlePause}
                  aria-label="Pause Quiz"
                >
                  <PauseIcon className="w-5 h-5" /> Pause
                </button>
              )}
              {current < questions.length - 1 && (
                <button
                  className={`px-6 py-2 rounded font-semibold focus:outline-none focus:ring-2 ${
                    canProceedToNext()
                      ? 'bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-400'
                      : 'bg-gray-300 dark:bg-gray-600 text-gray-500 dark:text-gray-400 cursor-not-allowed'
                  }`}
                  onClick={handleNext}
                  disabled={!canProceedToNext()}
                  aria-label="Next Question"
                >
                  Next
                </button>
              )}
            </div>
            <button
              className="px-6 py-2 rounded bg-green-600 text-white font-semibold hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-400"
              onClick={handleSubmit}
              aria-label="Submit Quiz"
            >
              Submit
            </button>
          </div>
        </>
      )}
      
      {/* Study Mode Interface */}
      {studyMode && questionsWithAnswers.length > 0 && (
        <div className="w-full max-w-4xl">
          <div className="mb-6 text-center">
            <h2 className="text-2xl font-bold mb-2">Study Mode - {milestones.find(m => m.milestone_id === parseInt(milestoneId))?.name || `Milestone ${milestoneId}`}</h2>
            <p className="text-gray-600 dark:text-gray-400">
              Review questions and answers to improve your understanding
            </p>
            
            {/* Study Mode Actions */}
            <div className="flex gap-3 justify-center mt-4">
              <button
                onClick={() => setShowAnswers(!showAnswers)}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                {showAnswers ? 'Hide Answers' : 'Show Answers'}
              </button>
              
              <button
                onClick={getRandomQuestion}
                disabled={practicingRandom}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
              >
                {practicingRandom ? 'Loading...' : 'Practice Random Question'}
              </button>
            </div>
          </div>
          
          <div className="space-y-6">
            {questionsWithAnswers.map((question, index) => (
              <div key={question.question_id} className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-lg font-semibold">Question {index + 1}</h3>
                    <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 text-xs rounded-full">
                      {question.question_type === 'multiple_choice' ? 'Multiple Choice' : 'Single Choice'}
                    </span>
                  </div>
                  <p className="text-gray-900 dark:text-white">{question.question_text}</p>
                </div>
                
                <div className="space-y-2 mb-4">
                  {question.options.map((option, optIdx) => {
                    const isCorrect = question.correct_answer.includes(String.fromCharCode(65 + optIdx));
                    return (
                      <div
                        key={optIdx}
                        className={`p-3 rounded-lg border ${
                          isCorrect 
                            ? 'border-green-500 bg-green-50 dark:bg-green-900/20' 
                            : 'border-gray-200 dark:border-gray-600'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span className={`w-6 h-6 rounded-full flex items-center justify-center text-sm font-medium ${
                            isCorrect 
                              ? 'bg-green-500 text-white' 
                              : 'bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300'
                          }`}>
                            {String.fromCharCode(65 + optIdx)}
                          </span>
                          <span className={`flex-1 ${
                            isCorrect 
                              ? 'text-green-800 dark:text-green-200 font-medium' 
                              : 'text-gray-700 dark:text-gray-300'
                          }`}>
                            {option}
                          </span>
                          {isCorrect && (
                            <CheckCircle className="w-5 h-5 text-green-500" />
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
                
                {showAnswers && (
                  <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                    <h4 className="font-semibold text-blue-800 dark:text-blue-200 mb-2">Correct Answer(s):</h4>
                    <p className="text-blue-700 dark:text-blue-300">
                      {question.correct_answer.join(', ')}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
          
          {/* Random Question Practice */}
          {randomQuestion && (
            <div className="mt-8 bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-semibold">Practice Question</h3>
                  <span className="px-2 py-1 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 text-xs rounded-full">
                    Random from Milestone {randomQuestion.milestone_id}
                  </span>
                </div>
                <p className="text-gray-900 dark:text-white">{randomQuestion.question_text}</p>
              </div>
              
              <div className="space-y-2 mb-4">
                {randomQuestion.options.map((option, optIdx) => (
                  <div
                    key={optIdx}
                    className="p-3 rounded-lg border border-gray-200 dark:border-gray-600 hover:border-gray-300 dark:hover:border-gray-500"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-6 h-6 rounded-full bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300 flex items-center justify-center text-sm font-medium">
                        {String.fromCharCode(65 + optIdx)}
                      </span>
                      <span className="flex-1 text-gray-700 dark:text-gray-300">
                        {option}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="text-center">
                <button
                  onClick={() => setRandomQuestion(null)}
                  className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                >
                  Close Practice Question
                </button>
              </div>
            </div>
          )}
        </div>
      )}
      {/* Pause Modal */}
      {showPause && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white dark:bg-gray-900 rounded-lg shadow-lg p-8 w-full max-w-sm relative animate-fade-in flex flex-col items-center">
            <div className="text-lg font-bold mb-4">{paused ? "Quiz Paused" : "Pause Quiz?"}</div>
            <div className="mb-6 text-center text-gray-700 dark:text-gray-300">
              {paused ? "Your quiz is paused. Click Resume to continue." : "Your progress will be saved. You can resume later."}
            </div>
            <div className="flex gap-4">
              {paused ? (
                <button
                  className="px-6 py-2 rounded bg-blue-600 text-white font-semibold hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400"
                  onClick={() => { setPaused(false); setShowPause(false); }}
                  aria-label="Resume Quiz"
                >
                  Resume
                </button>
              ) : (
                <>
                  <button
                    className="px-6 py-2 rounded bg-gray-200 dark:bg-gray-700 text-black dark:text-white font-semibold hover:bg-gray-200 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-400"
                    onClick={() => setShowPause(false)}
                    aria-label="Cancel Pause"
                  >
                    Cancel
                  </button>
                  <button
                    className="px-6 py-2 rounded bg-yellow-500 text-white font-semibold hover:bg-yellow-600 focus:outline-none focus:ring-2 focus:ring-yellow-400"
                    onClick={handleConfirmPause}
                    aria-label="Confirm Pause"
                  >
                    Pause
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Toast component
const Toast = ({ message, type, onClose }) => {
  if (!message) return null;
  return (
    <div className={`fixed top-4 left-1/2 transform -translate-x-1/2 z-50 px-4 py-2 rounded shadow-lg flex items-center gap-2 text-white ${type === 'success' ? 'bg-green-600' : 'bg-red-600'}`} role="alert">
      {type === 'success' ? <CheckCircle className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
      <span>{message}</span>
      <button onClick={onClose} className="ml-2 text-white hover:text-gray-200 focus:outline-none">&times;</button>
    </div>
  );
};

// Main page component with Suspense boundary
const QuizPageWrapper = () => {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-white dark:bg-gray-900 text-black dark:text-white flex flex-col items-center justify-center">
        <div className="text-lg">Loading quiz...</div>
        <div className="text-sm text-gray-600 dark:text-gray-400 mt-2">
          Please wait while we prepare your quiz...
        </div>
      </div>
    }>
      <ErrorBoundary>
        <QuizPage />
      </ErrorBoundary>
    </Suspense>
  );
};

// Error Boundary Component
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Quiz Error Boundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-white dark:bg-gray-900 text-black dark:text-white flex flex-col items-center justify-center p-4">
          <div className="text-center max-w-md">
            <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-red-600 dark:text-red-400 mb-2">
              Quiz Error
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Something went wrong while loading the quiz. Please try again.
            </p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => window.location.reload()}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Reload Page
              </button>
              <button
                onClick={() => window.location.href = '/milestones'}
                className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
              >
                Back to Milestones
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default QuizPageWrapper; 