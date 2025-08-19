"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { 
  BarChart3, 
  Target, 
  Award, 
  Activity, 
  UserIcon, 
  LogOut,
  Loader2,
  TrendingUp,
  Clock,
  CheckCircle,
  XCircle,
  Calendar,
  BookOpen,
  Zap,
  ArrowRight,
  Trophy,
  Info,
  Lock
} from "lucide-react";
import { dashboardAPI } from "../../utils/api";
import { useAuth } from "../../hooks/useAuth";
import { MilestoneUnlockStatus } from "../../components/MilestoneUnlockStatus";
import { BadgeDisplay } from "../../components/BadgeDisplay";
import { AnalyticsDisplay } from "../../components/AnalyticsDisplay";
import { LearningRecommendations } from "../../components/LearningRecommendations";
import { GamificationDisplay } from "../../components/GamificationDisplay";
import { AchievementDisplay } from "../../components/AchievementDisplay";
import { MilestoneProgressDetail } from "../../components/MilestoneProgressDetail";

const DashboardPage = () => {
  const { logout } = useAuth();
  const [activeTab, setActiveTab] = useState("overview");
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showDebug, setShowDebug] = useState(false);
  const [selectedMilestoneDetail, setSelectedMilestoneDetail] = useState(null);
  const [accuracyPage, setAccuracyPage] = useState(1);

  // Get the best available data for display
  const getDisplayData = (data) => {
    if (!data) return { questions: 0, correct: 0, accuracy: 0 };
    
    // Use the new overview data structure
    if (data.summary_metrics) {
      const questions = data.summary_metrics.total_questions_attempted || 0;
      const correct = data.summary_metrics.total_correct_answers || 0;
      const accuracy = data.summary_metrics.overall_accuracy || 0;
      
      console.log('🔍 getDisplayData - Using overview data:', {
        source: 'overview',
        questions,
        correct,
        accuracy
      });
      
      return { questions, correct, accuracy };
    }
    
    // Fallback to old data structure if needed
    if (data.accuracy_data?.accuracy_data && data.accuracy_data.accuracy_data.length > 0) {
      const allMilestones = data.accuracy_data.accuracy_data;
      
      const questions = allMilestones.reduce((total, milestone) => {
        return total + (milestone.questions_attempted || 0);
      }, 0);
      
      const correct = allMilestones.reduce((total, milestone) => {
        return total + (milestone.correct_answers || 0);
      }, 0);
      
      const accuracy = data.accuracy_data.overall_accuracy || 0;
      
      console.log('🔍 getDisplayData - Fallback to accuracy_data:', {
        source: 'accuracy_data',
        questions,
        correct,
        accuracy
      });
      
      return { questions, correct, accuracy };
    }
    
    // Final fallback
    return { questions: 0, correct: 0, accuracy: 0 };
  };

  // Get study time from duration_seconds in accuracy data
  const getStudyTime = (data) => {
    // Use the new overview data structure if available
    if (data.summary_metrics?.total_study_time_hours !== undefined) {
      console.log('🔍 getStudyTime - Using overview data:', data.summary_metrics.total_study_time_hours);
      return data.summary_metrics.total_study_time_hours;
    }
    
    // Fallback to old accuracy_data calculation
    if (!data?.accuracy_data?.accuracy_data || data.accuracy_data.accuracy_data.length === 0) {
      return 0;
    }
    
    // Sum up duration_seconds from all milestones
    const totalSeconds = data.accuracy_data.accuracy_data.reduce((total, milestone) => {
      return total + (milestone.duration_seconds || 0);
    }, 0);
    
    // Convert seconds to hours
    const totalHours = totalSeconds / 3600;
    
    console.log('🔍 getStudyTime - Fallback calculation:', {
      totalSeconds,
      totalHours,
      milestones: data.accuracy_data.accuracy_data.map(m => ({
        id: m.milestone_id,
        duration: m.duration_seconds,
        name: m.milestone_name
      }))
    });
    
    return totalHours;
  };

  // Calculate overall progress based on milestone completion and current position
  const getOverallProgress = (data) => {
    // Use the new overview data structure if available
    if (data.overall_progress?.percentage !== undefined) {
      // Fix the progress calculation since the API shows 0% but we have 2 completed milestones
      if (data.overall_progress.percentage === 0 && data.summary_metrics?.completed_milestones) {
        const completedMilestones = data.summary_metrics.completed_milestones;
        const totalMilestones = data.summary_metrics.total_milestones;
        const calculatedProgress = (completedMilestones / totalMilestones) * 100;
        
        console.log('🔍 getOverallProgress - Fixed calculation:', {
          apiProgress: data.overall_progress.percentage,
          completedMilestones,
          totalMilestones,
          calculatedProgress
        });
        
        return calculatedProgress;
      }
      
      console.log('🔍 getOverallProgress - Using overview data:', data.overall_progress.percentage);
      return data.overall_progress.percentage;
    }
    
    // Fallback to old current_milestone_data calculation
    if (data?.current_milestone_data?.overall_progress !== undefined) {
      console.log('🔍 getOverallProgress - Using current_milestone_data:', data.current_milestone_data.overall_progress);
      return data.current_milestone_data.overall_progress;
    }
    
    // Final fallback calculation
    if (data.summary_metrics?.completed_milestones && data.summary_metrics?.total_milestones) {
      const completedMilestones = data.summary_metrics.completed_milestones;
      const totalMilestones = data.summary_metrics.total_milestones;
      const progress = (completedMilestones / totalMilestones) * 100;
      
      console.log('🔍 getOverallProgress - Final fallback calculation:', {
        completedMilestones,
        totalMilestones,
        calculatedProgress: progress
      });
      
      return progress;
    }
    
    return 0;
  };

  useEffect(() => {
    async function fetchDashboardData() {
      setLoading(true);
      setError(null);
      try {
        // Log the current environment and API configuration
        console.log('🚀 Dashboard: Starting data fetch...');
        console.log('🌐 Current API Base URL:', typeof window !== 'undefined' ? 
          (window.location.hostname === 'localhost' ? 'http://127.0.0.1:8000' : 'Production') : 'Server-side');
        
        // Test local backend connectivity if running locally
        if (typeof window !== 'undefined' && window.location.hostname === 'localhost') {
          try {
            console.log('🔍 Testing local backend connectivity...');
            const testResponse = await fetch('http://127.0.0.1:8000/health', {
              method: 'GET',
              headers: { 'Content-Type': 'application/json' }
            });
            console.log('✅ Local backend is accessible:', testResponse.status);
          } catch (testErr) {
            console.warn('⚠️ Local backend connectivity test failed:', testErr.message);
            console.log('💡 Make sure your backend is running at http://127.0.0.1:8000');
          }
        }
        
        // Fetch overview, accuracy, milestones, and enhanced progress data from the new endpoints
        const [overviewData, accuracyData, milestonesData, enhancedProgressData] = await Promise.all([
          dashboardAPI.getOverview(),
          dashboardAPI.getAccuracy(),
          dashboardAPI.getMilestones(),
          dashboardAPI.getEnhancedProgress()
        ]);
        
        // Log the raw data from all endpoints
        console.log('🔍 Raw Overview Data:', overviewData);
        console.log('🔍 Raw Accuracy Data:', accuracyData);
        console.log('🔍 Raw Milestones Data:', milestonesData);
        console.log('🔍 Raw Enhanced Progress Data:', enhancedProgressData);
        
        // Use the new data structure
        const combinedData = {
          overview: overviewData,
          summary_metrics: overviewData.summary_metrics,
          current_milestone: overviewData.current_milestone,
          overall_progress: overviewData.overall_progress,
          recent_activity: overviewData.recent_activity,
          quick_stats: overviewData.quick_stats,
          accuracy_data: accuracyData,
          milestones_data: milestonesData,
          enhanced_progress: enhancedProgressData
        };
        
        console.log('✅ Dashboard: Data received successfully');
        console.log('📊 Overview data:', combinedData.overview);
        console.log('🎯 Summary metrics:', combinedData.summary_metrics);
        console.log('📈 Overall progress:', combinedData.overall_progress);
        console.log('🎯 Accuracy data:', combinedData.accuracy_data);
        console.log('🏆 Milestones data:', combinedData.milestones_data);
        console.log('📊 Enhanced Progress data:', combinedData.enhanced_progress);
        
        // Debug the data structure
        console.log('🔍 Data Structure:', {
          summary_metrics: combinedData.summary_metrics,
          current_milestone: combinedData.current_milestone,
          overall_progress: combinedData.overall_progress,
          recent_activity: combinedData.recent_activity,
          quick_stats: combinedData.quick_stats,
          accuracy_data: combinedData.accuracy_data,
          milestones_data: combinedData.milestones_data,
          enhanced_progress: combinedData.enhanced_progress
        });
        
        setDashboardData(combinedData);
      } catch (err) {
        console.error('❌ Dashboard: Error fetching data:', err);
        setError("Failed to load dashboard data: " + err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchDashboardData();
  }, []);

  // Reset pagination when switching tabs or when data changes
  useEffect(() => {
    setAccuracyPage(1);
  }, [activeTab, dashboardData]);

  // Event listener for milestone detail navigation
  useEffect(() => {
    const handleMilestoneDetails = (event) => {
      const { milestoneId } = event.detail;
      setSelectedMilestoneDetail(milestoneId);
      setActiveTab('milestone_progress');
    };

    window.addEventListener('viewMilestoneDetails', handleMilestoneDetails);
    
    return () => {
      window.removeEventListener('viewMilestoneDetails', handleMilestoneDetails);
    };
  }, []);

  const handleLogout = async () => {
    await logout();
  };

  const formatDuration = (hours) => {
    const wholeHours = Math.floor(hours);
    const minutes = Math.round((hours - wholeHours) * 60);
    return `${wholeHours}h ${minutes}m`;
  };

  const getProgressColor = (percentage) => {
    if (percentage >= 80) return "text-green-600";
    if (percentage >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  const getProgressBarColor = (percentage) => {
    if (percentage >= 80) return "bg-green-500";
    if (percentage >= 60) return "bg-yellow-500";
    return "bg-red-500";
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white dark:bg-gray-900 text-black dark:text-white flex flex-col items-center justify-center">
        <Loader2 className="w-12 h-12 animate-spin text-blue-600 mb-4" />
        <div className="text-lg font-semibold">Loading your dashboard...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-white dark:bg-gray-900 text-black dark:text-white flex flex-col items-center justify-center">
        <div className="text-red-600 text-center">
          <div className="text-lg font-semibold mb-2">Error Loading Dashboard</div>
          <div className="text-sm">{error}</div>
          <button 
            onClick={() => window.location.reload()} 
            className="mt-4 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 text-black dark:text-white">
      {/* Header */}
      <header className="w-full bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <h1 className="text-2xl font-bold text-blue-600">PMPTrackr Dashboard</h1>
          <div className="flex gap-2">
            <Link href="/question-history" className="flex items-center gap-1 px-4 py-2 rounded bg-blue-100 dark:bg-blue-900/20 hover:bg-blue-200 dark:hover:bg-blue-900/40 text-blue-700 dark:text-blue-300 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-400" tabIndex={0} aria-label="Question History">
              <BookOpen className="w-4 h-4" /> Question History
            </Link>
            <Link href="/profile" className="flex items-center gap-1 px-4 py-2 rounded bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-400" tabIndex={0} aria-label="Profile">
              <UserIcon className="w-4 h-4" /> Profile
            </Link>
            <button
              className="flex items-center gap-1 px-4 py-2 rounded bg-black dark:bg-white dark:text-black text-white hover:bg-gray-700 dark:hover:bg-gray-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-400"
              onClick={handleLogout}
              tabIndex={0}
              aria-label="Logout"
            >
              <LogOut className="w-4 h-4" /> Logout
            </button>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 rounded-lg p-1 mb-6 overflow-x-auto scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600 scrollbar-track-transparent">
          {[
            { id: "overview", label: "Overview", icon: BarChart3, locked: false },
            { id: "accuracy", label: "Accuracy", icon: Target, locked: false },
            { id: "milestones", label: "Milestones", icon: Award, locked: false },
            { id: "enhanced_progress", label: "Enhanced Progress", icon: TrendingUp, locked: false },
            { id: "milestone_progress", label: "Milestone Details", icon: BarChart3, locked: true },
            { id: "activity", label: "Activity", icon: Activity, locked: true },
            { id: "badges", label: "Badges", icon: Trophy, locked: true },
            { id: "analytics", label: "Analytics", icon: TrendingUp, locked: true },
            { id: "learning", label: "Learning", icon: BookOpen, locked: true },
            { id: "gamification", label: "Gamification", icon: Zap, locked: true },
            { id: "achievements", label: "Achievements", icon: Trophy, locked: true }
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => !tab.locked && setActiveTab(tab.id)}
                disabled={tab.locked}
                className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? "bg-white dark:bg-gray-700 text-blue-600 shadow-sm"
                    : tab.locked
                    ? "text-gray-400 dark:text-gray-500 cursor-not-allowed opacity-60"
                    : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
                {tab.locked && <Lock className="w-3 h-3 ml-1" />}
              </button>
            );
          })}
        </div>

        {/* Content based on active tab */}
        {!dashboardData ? (
          <div className="text-center py-12">
            <div className="text-gray-500 dark:text-gray-400">
              <p className="text-lg mb-2">No dashboard data available</p>
              <p className="text-sm">Start taking quizzes to see your progress here</p>
              <Link href="/milestones" className="inline-block mt-4 px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
                Start Quiz
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Overview Tab */}
            {activeTab === "overview" && dashboardData && (
              <div className="space-y-6">
                {/* Key Metrics Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Questions</p>
                        <p className="text-2xl font-bold">{getDisplayData(dashboardData).questions}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Questions answered across all milestones</p>
                      </div>
                      <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-full">
                        <BookOpen className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                      </div>
                    </div>
                  </div>

                  <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Correct Answers</p>
                        <p className="text-2xl font-bold">{getDisplayData(dashboardData).correct}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Total correct responses</p>
                      </div>
                      <div className="p-3 bg-green-100 dark:bg-green-900 rounded-full">
                        <CheckCircle className="w-6 h-6 text-green-600 dark:text-green-400" />
                      </div>
                    </div>
                  </div>

                  <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Overall Accuracy</p>
                        <p className={`text-2xl font-bold ${getProgressColor(getDisplayData(dashboardData).accuracy)}`}>
                          {getDisplayData(dashboardData).accuracy.toFixed(2)}%
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Correct answers ÷ Total questions</p>
                      </div>
                      <div className="p-3 bg-yellow-100 dark:bg-yellow-900 rounded-full">
                        <Target className="w-6 h-6 text-yellow-600 dark:text-yellow-400" />
                      </div>
                    </div>
                  </div>

                  <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Study Time</p>
                        <p className="text-2xl font-bold">{formatDuration(getStudyTime(dashboardData))}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Total time spent on quizzes</p>
                      </div>
                      <div className="p-3 bg-purple-100 dark:bg-purple-900 rounded-full">
                        <Clock className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Additional Metrics Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Milestones Completed</p>
                        <p className="text-2xl font-bold">{dashboardData.summary_metrics?.completed_milestones || 0}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">of {dashboardData.summary_metrics?.total_milestones || 0} total</p>
                      </div>
                      <div className="p-3 bg-green-100 dark:bg-green-900 rounded-full">
                        <Award className="w-6 h-6 text-green-600 dark:text-green-400" />
                      </div>
                    </div>
                  </div>

                  <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Current Streak</p>
                        <p className="text-2xl font-bold">{dashboardData.summary_metrics?.current_streak_days || 0} days</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">Keep it going!</p>
                      </div>
                      <div className="p-3 bg-orange-100 dark:bg-orange-900 rounded-full">
                        <TrendingUp className="w-6 h-6 text-orange-600 dark:text-orange-400" />
                      </div>
                    </div>
                  </div>

                  <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Weekly Accuracy</p>
                        <p className="text-2xl font-bold">{dashboardData.quick_stats?.weekly_accuracy?.toFixed(1) || 0}%</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">This week's performance</p>
                      </div>
                      <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-full">
                        <BarChart3 className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Current Milestone Progress */}
                {dashboardData.current_milestone && (
                  <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="text-xl font-semibold">Current Milestone</h2>
                      <Link href="/milestones" className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                        View All Milestones <ArrowRight className="w-4 h-4 inline ml-1" />
                      </Link>
                    </div>
                    
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="font-semibold text-lg">{dashboardData.current_milestone.milestone_name || 'No milestone selected'}</h3>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            Milestone {dashboardData.current_milestone.milestone_id || 'N/A'} of {dashboardData.summary_metrics?.total_milestones || 'N/A'}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-gray-600 dark:text-gray-400">Estimated completion</p>
                          <p className="font-semibold">{dashboardData.current_milestone.estimated_completion_days || 0} days</p>
                        </div>
                      </div>
                      
                      <div>
                        <div className="flex justify-between text-sm mb-2">
                          <span>Milestone Progress</span>
                          <span>{(dashboardData.current_milestone.progress_percentage || 0).toFixed(1)}%</span>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full ${getProgressBarColor(dashboardData.current_milestone.progress_percentage || 0)}`}
                            style={{ width: `${dashboardData.current_milestone.progress_percentage || 0}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Overall Progress */}
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-semibold">Overall Course Progress</h2>
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      {dashboardData.summary_metrics?.completed_milestones || 0} of {dashboardData.summary_metrics?.total_milestones || 0} milestones
                    </span>
                  </div>
                  
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span>Overall Progress</span>
                        <span>{getOverallProgress(dashboardData).toFixed(1)}%</span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full ${getProgressBarColor(getOverallProgress(dashboardData))}`}
                          style={{ width: `${getOverallProgress(dashboardData)}%` }}
                        ></div>
                      </div>
                    </div>
                    
                    {/* Debug info for development */}
                    {process.env.NODE_ENV === 'development' && (
                      <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                        <div>API Progress: {dashboardData.overall_progress?.percentage || 0}%</div>
                        <div>Calculated Progress: {getOverallProgress(dashboardData).toFixed(1)}%</div>
                        <div>Completed: {dashboardData.summary_metrics?.completed_milestones || 0} / {dashboardData.summary_metrics?.total_milestones || 0}</div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Progress Explanation Note */}
                <div className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                  <div className="flex items-start">
                    <div className="p-2 bg-gray-100 dark:bg-gray-700 rounded-full mr-3">
                      <BookOpen className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      <p className="font-medium mb-1">Understanding Your Progress</p>
                      <p>Your overall progress represents your journey through the {dashboardData.summary_metrics?.total_milestones || 5} milestones. You've completed {dashboardData.summary_metrics?.completed_milestones || 0} milestones with {getOverallProgress(dashboardData).toFixed(1)}% overall completion. Each milestone requires a minimum score to unlock the next one.</p>
                    </div>
                  </div>
                </div>

                {/* Recent Activity */}
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
                  <h3 className="text-lg font-semibold mb-4">Recent Activity</h3>
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Last Quiz</span>
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            {dashboardData.recent_activity?.last_quiz_date ? 
                              new Date(dashboardData.recent_activity.last_quiz_date).toLocaleDateString() : 'N/A'
                            }
                          </span>
                        </div>
                        <p className="text-sm text-gray-900 dark:text-white">
                          Milestone {dashboardData.recent_activity?.last_milestone_attempted || 'N/A'}
                        </p>
                      </div>
                      
                      <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Today's Progress</span>
                          <span className="text-xs text-gray-500 dark:text-gray-400">Today</span>
                        </div>
                        <p className="text-sm text-gray-900 dark:text-white">
                          {dashboardData.recent_activity?.questions_answered_today || 0} questions • {dashboardData.recent_activity?.accuracy_today || 0}% accuracy
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Milestone Breakdown Summary */}
                {dashboardData.accuracy_data?.accuracy_data && dashboardData.accuracy_data.accuracy_data.length > 0 && (
                  <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
                    <h3 className="text-lg font-semibold mb-4">Milestone Breakdown</h3>
                    <div className="space-y-3">
                      {dashboardData.accuracy_data.accuracy_data.map((milestone) => (
                        <div key={milestone.milestone_id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                          <div className="flex-1">
                            <div className="font-medium text-gray-900 dark:text-white">
                              {milestone.milestone_name || `Milestone ${milestone.milestone_id}`}
                            </div>
                            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                milestone.status === 'completed' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                                milestone.status === 'in_progress' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' :
                                'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
                              }`}>
                                {milestone.status?.replace('_', ' ') || 'Unknown'}
                              </span>
                              <span>• {milestone.number_of_attempts || 0} attempts</span>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="grid grid-cols-4 gap-3 text-sm">
                              <div className="text-center">
                                <div className="font-semibold text-blue-600 dark:text-blue-400">
                                  {milestone.questions_attempted || 0}
                                </div>
                                <div className="text-blue-700 dark:text-blue-300">Attempted</div>
                              </div>
                              <div className="text-center">
                                <div className="font-semibold text-green-600 dark:text-green-400">
                                  {milestone.correct_answers || 0}
                                </div>
                                <div className="text-green-700 dark:text-green-300">Correct</div>
                              </div>
                              <div className="text-center">
                                <div className="font-semibold text-purple-600 dark:text-purple-400">
                                  {milestone.total_milestone_questions || 0}
                                </div>
                                <div className="text-purple-700 dark:text-purple-300">Total Questions</div>
                              </div>
                              <div className="text-center">
                                <div className="font-semibold text-orange-600 dark:text-orange-400">
                                  {(milestone.accuracy_percentage || 0).toFixed(2)}%
                                </div>
                                <div className="text-orange-700 dark:text-orange-400">Accuracy</div>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                      <div className="border-t pt-3">
                        <div className="flex items-center justify-between">
                          <div className="font-semibold text-gray-900 dark:text-white">Total Across All Milestones</div>
                          <div className="grid grid-cols-3 gap-4 text-sm">
                            <div className="text-center">
                              <div className="font-semibold text-blue-600 dark:text-blue-400">
                                {getDisplayData(dashboardData).questions}
                              </div>
                              <div className="text-blue-700 dark:text-blue-300">Total Attempted</div>
                            </div>
                            <div className="text-center">
                              <div className="font-semibold text-green-600 dark:text-green-400">
                                {getDisplayData(dashboardData).correct}
                              </div>
                              <div className="text-green-700 dark:text-green-300">Total Correct</div>
                            </div>
                            <div className="text-center">
                              <div className="font-semibold text-purple-600 dark:text-purple-400">
                                {getDisplayData(dashboardData).accuracy.toFixed(2)}%
                              </div>
                              <div className="text-purple-700 dark:text-purple-300">Overall Accuracy</div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Completion Data Summary */}
                {dashboardData.completion_data && dashboardData.completion_data.length > 0 && (
                  <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
                    <h3 className="text-lg font-semibold mb-4">Completion Progress</h3>
                    <div className="space-y-3">
                      {dashboardData.completion_data.map((milestone) => (
                        <div key={milestone.milestone_id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                          <div className="flex-1">
                            <div className="font-medium text-gray-900 dark:text-white">
                              {milestone.milestone_name || `Milestone ${milestone.milestone_id}`}
                            </div>
                            <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                milestone.status === 'completed' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                                milestone.status === 'in_progress' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' :
                                'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
                              }`}>
                                {milestone.status?.replace('_', ' ') || 'Unknown'}
                              </span>
                              <span>• {milestone.days_spent || 0} days</span>
                              {milestone.is_overdue && (
                                <span className="px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200">
                                  Overdue
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="grid grid-cols-2 gap-4 text-sm">
                              <div className="text-center">
                                <div className="font-semibold text-blue-600 dark:text-blue-400">
                                  {milestone.questions_attempted || 0}/{milestone.total_questions || 0}
                                </div>
                                <div className="text-blue-700 dark:text-blue-300">Questions</div>
                              </div>
                              <div className="text-center">
                                <div className="font-semibold text-green-600 dark:text-green-400">
                                  {(milestone.progress_percentage || 0).toFixed(1)}%
                                </div>
                                <div className="text-green-700 dark:text-green-300">Progress</div>
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Quick Actions */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Link href="/milestones" className="bg-blue-600 hover:bg-blue-700 text-white rounded-lg p-6 transition-colors">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-lg font-semibold mb-2">Take a Quiz</h3>
                        <p className="text-blue-100">Continue your learning journey</p>
                      </div>
                      <ArrowRight className="w-6 h-6" />
                    </div>
                  </Link>

                  <Link href="/profile" className="bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg p-6 transition-colors">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-lg font-semibold mb-2">View Profile</h3>
                        <p className="text-gray-600 dark:text-gray-400">Update your information</p>
                      </div>
                      <ArrowRight className="w-6 h-6" />
                    </div>
                  </Link>
                </div>
              </div>
            )}

            {/* Accuracy Tab */}
            {activeTab === "accuracy" && dashboardData?.accuracy_data && (
              <div className="space-y-6">
                {/* Overall Accuracy Summary */}
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-semibold">Overall Accuracy Summary</h2>
                    <Link 
                      href="/question-history" 
                      className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      <BookOpen className="w-4 h-4" />
                      View Question History
                    </Link>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                      <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                        {dashboardData.accuracy_data.overall_accuracy?.toFixed(2) || 0}%
                      </div>
                      <div className="text-blue-700 dark:text-blue-300">Overall Accuracy</div>
                    </div>
                    <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                      <div className="text-3xl font-bold text-green-600 dark:text-green-400">
                        {dashboardData.accuracy_data.performance_insights?.consistency_score || 0}/10
                      </div>
                      <div className="text-green-700 dark:text-green-300">Consistency Score</div>
                    </div>
                    <div className="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                      <div className="text-3xl font-bold text-purple-600 dark:text-purple-400 capitalize">
                        {dashboardData.accuracy_data.performance_insights?.learning_curve || 'N/A'}
                      </div>
                      <div className="text-purple-700 dark:text-purple-300">Learning Curve</div>
                    </div>
                  </div>
                </div>

                {/* Milestone Accuracy Details */}
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-semibold">Accuracy by Milestone</h2>
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      Showing {(() => {
                        const activeMilestones = dashboardData.accuracy_data.milestone_accuracy?.filter(item => 
                          item.status === 'completed' || item.status === 'in_progress'
                        ) || [];
                        return `${activeMilestones.length} active milestones`;
                      })()}
                    </div>
                  </div>
                  
                  {/* Filter Note */}
                  <div className="mb-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-700">
                    <div className="flex items-center gap-2 text-sm text-blue-700 dark:text-blue-300">
                      <Info className="w-4 h-4" />
                      <span>
                        Showing {(() => {
                          const activeMilestones = dashboardData.accuracy_data.milestone_accuracy?.filter(item => 
                            item.status === 'completed' || item.status === 'in_progress'
                          ) || [];
                          const totalMilestones = dashboardData.accuracy_data.milestone_accuracy?.length || 0;
                          const hiddenMilestones = totalMilestones - activeMilestones.length;
                          return `${activeMilestones.length} active milestones${hiddenMilestones > 0 ? ` (${hiddenMilestones} locked milestones hidden)` : ''}`;
                        })()}. Only milestones with activity are shown as they contribute to overall accuracy.
                      </span>
                    </div>
                  </div>
                  
                  {/* Pagination Controls */}
                  {(() => {
                    const activeMilestones = dashboardData.accuracy_data.milestone_accuracy?.filter(item => 
                      item.status === 'completed' || item.status === 'in_progress'
                    ) || [];
                    const totalPages = Math.ceil(activeMilestones.length / 3); // Show 3 milestones per page
                    
                    if (totalPages <= 1) return null;
                    
                    return (
                      <div className="flex items-center justify-between mb-4">
                        <div className="text-sm text-gray-600 dark:text-gray-400">
                          Page {accuracyPage} of {totalPages}
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setAccuracyPage(prev => Math.max(1, prev - 1))}
                            disabled={accuracyPage === 1}
                            className="px-3 py-1 text-sm bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded hover:bg-gray-200 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            Previous
                          </button>
                          <button
                            onClick={() => setAccuracyPage(prev => Math.min(totalPages, prev + 1))}
                            disabled={accuracyPage === totalPages}
                            className="px-3 py-1 text-sm bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded hover:bg-gray-200 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            Next
                          </button>
                        </div>
                      </div>
                    );
                  })()}
                  
                  <div className="space-y-4">
                    {(() => {
                      const activeMilestones = dashboardData.accuracy_data.milestone_accuracy?.filter(item => 
                        item.status === 'completed' || item.status === 'in_progress'
                      ) || [];
                      
                      if (activeMilestones.length === 0) {
                        return (
                          <div className="text-center py-8 text-gray-500">
                            No active milestones found
                          </div>
                        );
                      }
                      
                      // Paginate the results
                      const startIndex = (accuracyPage - 1) * 3;
                      const endIndex = startIndex + 3;
                      const paginatedMilestones = activeMilestones.slice(startIndex, endIndex);
                      
                      return paginatedMilestones.map((item) => (
                        <div key={item.milestone_id} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                              <div className="text-lg font-medium text-gray-900 dark:text-white">
                                {item.milestone_name || `Milestone ${item.milestone_id}`}
                              </div>
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                item.status === 'completed' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                                item.status === 'in_progress' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' :
                                'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
                              }`}>
                                {item.status?.replace('_', ' ') || 'Unknown'}
                              </span>
                            </div>
                            
                            {/* Enhanced accuracy details */}
                            <div className="grid grid-cols-4 gap-3 text-sm">
                              <div className="text-center p-2 bg-blue-50 dark:bg-blue-900/20 rounded">
                                <div className="font-semibold text-blue-600 dark:text-blue-400">
                                  {item.questions_attempted || 0}
                                </div>
                                <div className="text-blue-700 dark:text-blue-300">Attempted</div>
                              </div>
                              <div className="text-center p-2 bg-green-50 dark:bg-green-900/20 rounded">
                                <div className="font-semibold text-green-600 dark:text-green-400">
                                  {item.correct_answers || 0}
                                </div>
                                <div className="text-green-700 dark:text-green-300">Correct</div>
                              </div>
                              <div className="text-center p-2 bg-purple-50 dark:bg-purple-900/20 rounded">
                                <div className="font-semibold text-purple-600 dark:text-purple-400">
                                  {item.total_questions || 0}
                                </div>
                                <div className="text-purple-700 dark:text-purple-300">Total</div>
                              </div>
                              <div className="text-center p-2 bg-orange-50 dark:bg-orange-900/20 rounded">
                                <div className="font-semibold text-orange-600 dark:text-orange-400">
                                  {item.best_score?.toFixed(2) || 0}%
                                </div>
                                <div className="text-orange-700 dark:text-orange-400">Best Score</div>
                              </div>
                            </div>
                            
                            {/* Performance insights */}
                            <div className="mt-3 flex items-center gap-4 text-xs">
                              <div className="flex items-center gap-1">
                                <span className="text-gray-600 dark:text-gray-400">Trend:</span>
                                <span className={`font-medium ${
                                  item.improvement_trend === 'improving' ? 'text-green-600 dark:text-green-400' :
                                  item.improvement_trend === 'declining' ? 'text-red-600 dark:text-red-400' :
                                  'text-gray-600 dark:text-gray-400'
                                }`}>
                                  {item.improvement_trend || 'stable'}
                                </span>
                              </div>
                              <div className="flex items-center gap-1">
                                <span className="text-gray-600 dark:text-gray-400">Attempts:</span>
                                <span className="font-medium">{item.attempts_count || 0}</span>
                              </div>
                              {item.last_attempted && (
                                <div className="flex items-center gap-1">
                                  <span className="text-gray-600 dark:text-gray-400">Last:</span>
                                  <span className="font-medium">
                                    {new Date(item.last_attempted).toLocaleDateString()}
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                          
                          <div className="text-right ml-4">
                            <p className={`text-2xl font-bold ${getProgressColor(item.accuracy_percentage || 0)}`}>
                              {(item.accuracy_percentage || 0).toFixed(2)}%
                            </p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">Current Accuracy</p>
                          </div>
                        </div>
                      ));
                    })()}
                  </div>
                </div>

                {/* Performance Insights */}
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
                  <h2 className="text-xl font-semibold mb-4">Performance Insights</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                        <div className="text-sm text-green-700 dark:text-green-300 mb-1">Best Performing Milestone</div>
                        <div className="font-semibold text-green-800 dark:text-green-200">
                          Milestone {dashboardData.accuracy_data.performance_insights?.best_performing_milestone || 'N/A'}
                        </div>
                      </div>
                      <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                        <div className="text-sm text-blue-700 dark:text-blue-300 mb-1">Most Improved</div>
                        <div className="font-semibold text-blue-800 dark:text-blue-200">
                          Milestone {dashboardData.accuracy_data.performance_insights?.most_improved_milestone || 'N/A'}
                        </div>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                        <div className="text-sm text-yellow-700 dark:text-yellow-300 mb-1">Needs Attention</div>
                        <div className="font-semibold text-yellow-800 dark:text-yellow-200">
                          Milestone {dashboardData.accuracy_data.performance_insights?.worst_performing_milestone || 'N/A'}
                        </div>
                      </div>
                      <div className="p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                        <div className="text-sm text-purple-700 dark:text-purple-300 mb-1">Learning Pattern</div>
                        <div className="font-semibold text-purple-800 dark:text-purple-200 capitalize">
                          {dashboardData.accuracy_data.performance_insights?.learning_curve || 'N/A'}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Accuracy Trends */}
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
                  <h2 className="text-xl font-semibold mb-4">Accuracy Trends</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h3 className="text-lg font-medium mb-3">Weekly Trends</h3>
                      <div className="space-y-2">
                        {dashboardData.accuracy_data.accuracy_trends?.weekly?.map((week, index) => (
                          <div key={index} className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-700 rounded">
                            <span className="text-sm text-gray-600 dark:text-gray-400">
                              Week of {new Date(week.week_start).toLocaleDateString()}
                            </span>
                            <div className="text-right">
                              <div className="font-semibold">{week.accuracy?.toFixed(1) || 0}%</div>
                              <div className="text-xs text-gray-500 dark:text-gray-400">
                                {week.questions_attempted || 0} questions
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div>
                      <h3 className="text-lg font-medium mb-3">Monthly Trends</h3>
                      <div className="space-y-2">
                        {dashboardData.accuracy_data.accuracy_trends?.monthly?.map((month, index) => (
                          <div key={index} className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-700 rounded">
                            <span className="text-sm text-gray-600 dark:text-gray-400">
                              {month.month}
                            </span>
                            <div className="text-right">
                              <div className="font-semibold">{month.accuracy?.toFixed(1) || 0}%</div>
                              <div className="text-xs text-gray-500 dark:text-gray-400">
                                {month.questions_attempted || 0} questions
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Milestone Details Tab - Coming Soon */}
            {activeTab === "milestone_progress" && (
              <div className="space-y-6">
                <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-12 text-center">
                  <div className="p-4 bg-blue-100 dark:bg-blue-800 rounded-full w-20 h-20 mx-auto mb-6 flex items-center justify-center">
                    <BarChart3 className="w-10 h-10 text-blue-600 dark:text-blue-400" />
                  </div>
                  <h2 className="text-3xl font-bold text-blue-800 dark:text-blue-200 mb-4">
                    Milestone Details
                  </h2>
                  <p className="text-lg text-blue-700 dark:text-blue-300 mb-6 max-w-2xl mx-auto">
                    Detailed milestone progress tracking with session history, performance analytics, and learning insights.
                  </p>
                  <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-100 dark:bg-blue-800 text-blue-800 dark:text-blue-200 rounded-full text-sm font-medium">
                    <Lock className="w-4 h-4" />
                    Coming Soon
                  </div>
                </div>
              </div>
            )}

            {/* Enhanced Progress Tab */}
            {activeTab === "enhanced_progress" && dashboardData?.all_milestones_progress && (
              <div className="space-y-6">
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
                  <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-blue-600" />
                    Enhanced Milestone Progress
                  </h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-6">
                    Detailed progress tracking for each milestone with rich analytics and performance metrics.
                  </p>
                  
                  <div className="grid gap-6">
                    {dashboardData.all_milestones_progress.map((milestone) => (
                      <div key={milestone.milestone_id} className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
                        <div className="flex items-start justify-between mb-4">
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                              {milestone.milestone_name}
                            </h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                              Milestone {milestone.milestone_id}
                            </p>
                          </div>
                          <div className="text-right">
                            <div className={`text-2xl font-bold ${
                              milestone.progress_percentage >= 80 ? 'text-green-600' :
                              milestone.progress_percentage >= 60 ? 'text-yellow-600' : 'text-red-600'
                            }`}>
                              {milestone.progress_percentage.toFixed(1)}%
                            </div>
                            <div className="text-sm text-gray-500 dark:text-gray-400">Progress</div>
                          </div>
                        </div>
                        
                        {/* Progress Bar */}
                        <div className="mb-4">
                          <div className="flex justify-between text-sm mb-2">
                            <span className="text-gray-600 dark:text-gray-400">Completion</span>
                            <span className="text-gray-900 dark:text-white">
                              {milestone.answered_questions} / {milestone.total_questions} questions
                            </span>
                          </div>
                          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                            <div 
                              className={`h-3 rounded-full transition-all duration-300 ${
                                milestone.progress_percentage >= 80 ? 'bg-green-500' :
                                milestone.progress_percentage >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                              }`}
                              style={{ width: `${milestone.progress_percentage}%` }}
                            ></div>
                          </div>
                        </div>
                        
                        {/* Detailed Metrics */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div className="text-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                            <div className="text-lg font-semibold text-blue-600 dark:text-blue-400">
                              {milestone.total_questions}
                            </div>
                            <div className="text-blue-700 dark:text-blue-300">Total Questions</div>
                          </div>
                          <div className="text-center p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                            <div className="text-lg font-semibold text-green-600 dark:text-green-400">
                              {milestone.answered_questions}
                            </div>
                            <div className="text-green-700 dark:text-green-300">Answered</div>
                          </div>
                          <div className="text-center p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                            <div className="text-lg font-semibold text-purple-600 dark:text-purple-400">
                              {milestone.duration_seconds ? formatDuration(milestone.duration_seconds / 3600) : 'N/A'}
                            </div>
                            <div className="text-purple-700 dark:text-purple-300">Study Time</div>
                          </div>
                          <div className="text-center p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                            <div className="text-lg font-semibold text-orange-600 dark:text-orange-400">
                              {milestone.last_updated ? new Date(milestone.last_updated).toLocaleDateString() : 'N/A'}
                            </div>
                            <div className="text-orange-700 dark:text-orange-300">Last Updated</div>
                          </div>
                        </div>
                        
                        {/* Action Buttons */}
                        <div className="mt-4 flex gap-2">
                          <button
                            onClick={() => {
                              // Navigate to milestone-specific progress view
                              setSelectedMilestoneDetail(milestone.milestone_id);
                              setActiveTab('milestone_progress');
                            }}
                            className="px-4 py-2 bg-blue-600 text-white text-sm rounded hover:bg-blue-700 transition-colors"
                          >
                            View Details
                          </button>
                          {milestone.progress_percentage < 100 && (
                            <button
                              onClick={() => {
                                // Navigate to quiz for this milestone
                                window.location.href = `/milestones?milestone_id=${milestone.milestone_id}`;
                              }}
                              className="px-4 py-2 bg-green-600 text-white text-sm rounded hover:bg-green-700 transition-colors"
                            >
                              Continue Quiz
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Milestones Tab */}
            {activeTab === "milestones" && dashboardData?.milestones_data && (
              <div className="space-y-6">
                {/* Milestone System Overview */}
                <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="p-3 bg-blue-100 dark:bg-blue-800 rounded-full">
                        <Award className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                      </div>
                      <div>
                        <h3 className="text-xl font-semibold text-blue-800 dark:text-blue-200">
                          Milestone System Overview
                        </h3>
                        <p className="text-blue-700 dark:text-blue-300">Track your progress through the PMP course</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                        {dashboardData.milestones_data.milestone_system?.unlocked_milestones || 0}/{dashboardData.milestones_data.milestone_system?.total_milestones || 0}
                      </div>
                      <div className="text-sm text-blue-700 dark:text-blue-300">Milestones Unlocked</div>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="text-center p-3 bg-white dark:bg-gray-800 rounded-lg border border-blue-200 dark:border-blue-700">
                      <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                        {dashboardData.milestones_data.milestone_system?.completed_milestones || 0}
                      </div>
                      <div className="text-sm text-green-700 dark:text-green-300">Completed</div>
                    </div>
                    <div className="text-center p-3 bg-white dark:bg-gray-800 rounded-lg border border-blue-200 dark:border-blue-700">
                      <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                        {dashboardData.milestones_data.milestone_system?.unlocked_milestones - (dashboardData.milestones_data.milestone_system?.completed_milestones || 0) || 0}
                      </div>
                      <div className="text-sm text-blue-700 dark:text-blue-300">In Progress</div>
                    </div>
                    <div className="text-center p-3 bg-white dark:bg-gray-800 rounded-lg border border-blue-200 dark:border-blue-700">
                      <div className="text-2xl font-bold text-gray-600 dark:text-gray-400">
                        {dashboardData.milestones_data.milestone_system?.locked_milestones || 0}
                      </div>
                      <div className="text-sm text-gray-700 dark:text-gray-300">Locked</div>
                    </div>
                    <div className="text-center p-3 bg-white dark:bg-gray-800 rounded-lg border border-blue-200 dark:border-blue-700">
                      <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                        {dashboardData.milestones_data.milestone_system?.total_milestones || 0}
                      </div>
                      <div className="text-sm text-purple-700 dark:text-purple-300">Total</div>
                    </div>
                  </div>
                </div>

                {/* Individual Milestones */}
                <div className="space-y-4">
                  {dashboardData.milestones_data.milestones?.map((milestone) => (
                    <div key={milestone.milestone_id} className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
                              {milestone.milestone_name}
                            </h3>
                            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                              milestone.status === 'completed' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                              milestone.status === 'in_progress' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' :
                              'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
                            }`}>
                              {milestone.status?.replace('_', ' ') || 'Unknown'}
                            </span>
                          </div>
                          
                          <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                            Milestone {milestone.milestone_id} of {dashboardData.milestones_data.milestone_system?.total_milestones || 5}
                          </p>
                        </div>
                        
                        <div className="text-right">
                          <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                            {milestone.progress.percentage?.toFixed(1) || 0}%
                          </div>
                          <div className="text-sm text-blue-700 dark:text-blue-300">Progress</div>
                        </div>
                      </div>
                      
                      {/* Progress Details */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                        <div className="text-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                          <div className="text-lg font-semibold text-blue-600 dark:text-blue-400">
                            {milestone.progress.questions_attempted || 0}
                          </div>
                          <div className="text-sm text-blue-700 dark:text-blue-300">Attempted</div>
                        </div>
                        <div className="text-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                          <div className="text-lg font-semibold text-green-600 dark:text-green-400">
                            {milestone.progress.correct_answers || 0}
                          </div>
                          <div className="text-sm text-green-700 dark:text-green-300">Correct</div>
                        </div>
                        <div className="text-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                          <div className="text-lg font-semibold text-purple-600 dark:text-purple-400">
                            {milestone.progress.total_questions || 0}
                          </div>
                          <div className="text-sm text-purple-700 dark:text-purple-300">Total</div>
                        </div>
                        <div className="text-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                          <div className="text-lg font-semibold text-orange-600 dark:text-orange-400">
                            {milestone.completion.attempts_count || 0}
                          </div>
                          <div className="text-sm text-orange-700 dark:text-orange-300">Attempts</div>
                        </div>
                      </div>
                      
                      {/* Unlock Requirements & Status */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                          <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Unlock Requirements</h4>
                          <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                              <span className="text-gray-600 dark:text-gray-400">Required Score:</span>
                              <span className="font-medium">{Math.round(milestone.unlock_requirements.required_score) || 0}%</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600 dark:text-gray-400">Current Best:</span>
                              <span className={`font-medium ${
                                milestone.unlock_requirements.current_best_score ? 
                                  (milestone.unlock_requirements.current_best_score >= (milestone.unlock_requirements.required_score || 0) ? 
                                    'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400') : 
                                  'text-gray-600 dark:text-gray-400'
                              }`}>
                                {milestone.unlock_requirements.current_best_score?.toFixed(1) || 'N/A'}%
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600 dark:text-gray-400">Status:</span>
                              <span className={`font-medium ${
                                milestone.unlock_requirements.unlocked ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                              }`}>
                                {milestone.unlock_requirements.unlocked ? 'Unlocked' : 'Locked'}
                              </span>
                            </div>
                            {milestone.unlock_requirements.unlock_date && (
                              <div className="flex justify-between">
                                <span className="text-gray-600 dark:text-gray-400">Unlocked:</span>
                                <span className="font-medium">
                                  {new Date(milestone.unlock_requirements.unlock_date).toLocaleDateString()}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                        
                        <div className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                          <h4 className="font-semibold text-gray-900 dark:text-white mb-2">Completion Details</h4>
                          <div className="space-y-2 text-sm">
                            {milestone.status === 'completed' ? (
                              <>
                                <div className="flex justify-between">
                                  <span className="text-gray-600 dark:text-gray-400">Final Score:</span>
                                  <span className="font-medium text-green-600 dark:text-green-400">
                                    {milestone.completion.final_score?.toFixed(1) || 0}%
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-gray-600 dark:text-gray-400">Completed:</span>
                                  <span className="font-medium">
                                    {new Date(milestone.completion.completed_date).toLocaleDateString()}
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-gray-600 dark:text-gray-400">Days Spent:</span>
                                  <span className="font-medium">{milestone.completion.days_spent || 0}</span>
                                </div>
                              </>
                            ) : (
                              <>
                                <div className="flex justify-between">
                                  <span className="text-gray-600 dark:text-gray-400">Current Best:</span>
                                  <span className="font-medium">
                                    {milestone.completion.current_best_score?.toFixed(1) || 0}%
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-gray-600 dark:text-gray-400">Estimated Days:</span>
                                  <span className="font-medium">{milestone.completion.estimated_completion_days || 0}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-gray-600 dark:text-gray-400">Days Spent:</span>
                                  <span className="font-medium">{milestone.completion.days_spent || 0}</span>
                                </div>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      {/* Current Milestone Unlock Status */}
                      <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-700">
                        <h4 className="font-semibold text-blue-800 dark:text-blue-200 mb-2">Current Milestone Unlock Status</h4>
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm text-blue-700 dark:text-blue-300">
                              This milestone requires a score of {Math.round(milestone.unlock_requirements.required_score) || 0}%
                            </p>
                            <p className="text-xs text-blue-600 dark:text-blue-400">
                              Current best: {milestone.unlock_requirements.current_best_score?.toFixed(1) || 0}%
                            </p>
                            {milestone.unlock_requirements.prerequisite_milestone && (
                              <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">
                                Prerequisite: Milestone {milestone.unlock_requirements.prerequisite_milestone}
                              </p>
                            )}
                          </div>
                          <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                            milestone.unlock_requirements.unlocked ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                          }`}>
                            {milestone.unlock_requirements.unlocked ? 'Unlocked' : 'Locked'}
                          </div>
                        </div>
                      </div>
                      

                    </div>
                  ))}
                </div>
                
                {/* Unlock Progress Summary */}
                {dashboardData.milestones_data.unlock_progress && (
                  <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
                    <h3 className="text-lg font-semibold mb-4">Unlock Progress</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                        <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                          {dashboardData.milestones_data.unlock_progress.next_unlockable_milestone || 'N/A'}
                        </div>
                        <div className="text-blue-700 dark:text-blue-300">Next Unlockable</div>
                      </div>
                      <div className="text-center p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                        <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
                          {dashboardData.milestones_data.unlock_progress.requirements_met ? 'Yes' : 'No'}
                        </div>
                        <div className="text-yellow-700 dark:text-yellow-300">Requirements Met</div>
                      </div>
                      <div className="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                        <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                          {dashboardData.milestones_data.unlock_progress.estimated_unlock_date ? 
                            new Date(dashboardData.milestones_data.unlock_progress.estimated_unlock_date).toLocaleDateString() : 'N/A'
                          }
                        </div>
                        <div className="text-purple-700 dark:text-purple-300">Estimated Unlock</div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Activity Tab - Coming Soon */}
            {activeTab === "activity" && (
              <div className="space-y-6">
                <div className="bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-900/20 dark:to-blue-900/20 border border-green-200 dark:border-green-800 rounded-lg p-12 text-center">
                  <div className="p-4 bg-green-100 dark:bg-green-800 rounded-full w-20 h-20 mx-auto mb-6 flex items-center justify-center">
                    <Activity className="w-10 h-10 text-green-600 dark:text-green-400" />
                  </div>
                  <h2 className="text-3xl font-bold text-green-800 dark:text-green-200 mb-4">
                    Activity Tracking
                  </h2>
                  <p className="text-lg text-green-700 dark:text-green-300 mb-6 max-w-2xl mx-auto">
                    Comprehensive activity monitoring with weekly progress, study patterns, and performance trends.
                  </p>
                  <div className="inline-flex items-center gap-2 px-4 py-2 bg-green-100 dark:bg-green-800 text-green-800 dark:text-green-200 rounded-full text-sm font-medium">
                    <Lock className="w-4 h-4" />
                    Coming Soon
                  </div>
                </div>
              </div>
            )}

            {/* Badges Tab - Coming Soon */}
            {activeTab === "badges" && (
              <div className="space-y-6">
                <div className="bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-12 text-center">
                  <div className="p-4 bg-yellow-100 dark:bg-yellow-800 rounded-full w-20 h-20 mx-auto mb-6 flex items-center justify-center">
                    <Trophy className="w-10 h-10 text-yellow-600 dark:text-yellow-400" />
                  </div>
                  <h2 className="text-3xl font-bold text-yellow-800 dark:text-yellow-200 mb-4">
                    Badge System
                  </h2>
                  <p className="text-lg text-yellow-700 dark:text-yellow-300 mb-6 max-w-2xl mx-auto">
                    Earn badges for achievements, milestones, and learning milestones. Track your progress and unlock rewards.
                  </p>
                  <div className="inline-flex items-center gap-2 px-4 py-2 bg-yellow-100 dark:bg-yellow-800 text-yellow-800 dark:text-yellow-200 rounded-full text-sm font-medium">
                    <Lock className="w-4 h-4" />
                    Coming Soon
                  </div>
                </div>
              </div>
            )}

            {/* Analytics Tab - Coming Soon */}
            {activeTab === "analytics" && (
              <div className="space-y-6">
                <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 border border-purple-200 dark:border-purple-800 rounded-lg p-12 text-center">
                  <div className="p-4 bg-purple-100 dark:bg-purple-800 rounded-full w-20 h-20 mx-auto mb-6 flex items-center justify-center">
                    <TrendingUp className="w-10 h-10 text-purple-600 dark:text-purple-400" />
                  </div>
                  <h2 className="text-3xl font-bold text-purple-800 dark:text-purple-200 mb-4">
                    Advanced Analytics
                  </h2>
                  <p className="text-lg text-purple-700 dark:text-purple-300 mb-6 max-w-2xl mx-auto">
                    Deep dive into your learning data with advanced charts, performance metrics, and predictive insights.
                  </p>
                  <div className="inline-flex items-center gap-2 px-4 py-2 bg-purple-100 dark:bg-purple-800 text-purple-800 dark:text-purple-200 rounded-full text-sm font-medium">
                    <Lock className="w-4 h-4" />
                    Coming Soon
                  </div>
                </div>
              </div>
            )}

            {/* Learning Tab - Coming Soon */}
            {activeTab === "learning" && (
              <div className="space-y-6">
                <div className="bg-gradient-to-r from-indigo-50 to-blue-50 dark:from-indigo-900/20 dark:to-blue-900/20 border border-indigo-200 dark:border-indigo-800 rounded-lg p-12 text-center">
                  <div className="p-4 bg-indigo-100 dark:bg-indigo-800 rounded-full w-20 h-20 mx-auto mb-6 flex items-center justify-center">
                    <BookOpen className="w-10 h-10 text-indigo-600 dark:text-indigo-400" />
                  </div>
                  <h2 className="text-3xl font-bold text-indigo-800 dark:text-indigo-200 mb-4">
                    Learning Recommendations
                  </h2>
                  <p className="text-lg text-indigo-700 dark:text-indigo-300 mb-6 max-w-2xl mx-auto">
                    Personalized learning paths, study recommendations, and adaptive content based on your performance.
                  </p>
                  <div className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-100 dark:bg-indigo-800 text-indigo-800 dark:text-indigo-200 rounded-full text-sm font-medium">
                    <Lock className="w-4 h-4" />
                    Coming Soon
                  </div>
                </div>
              </div>
            )}

            {/* Gamification Tab - Coming Soon */}
            {activeTab === "gamification" && (
              <div className="space-y-6">
                <div className="bg-gradient-to-r from-red-50 to-pink-50 dark:from-red-900/20 dark:to-pink-900/20 border border-red-200 dark:border-red-800 rounded-lg p-12 text-center">
                  <div className="p-4 bg-red-100 dark:bg-red-800 rounded-full w-20 h-20 mx-auto mb-6 flex items-center justify-center">
                    <Zap className="w-10 h-10 text-red-600 dark:text-red-400" />
                  </div>
                  <h2 className="text-3xl font-bold text-red-800 dark:text-red-200 mb-4">
                    Gamification
                  </h2>
                  <p className="text-lg text-red-700 dark:text-red-300 mb-6 max-w-2xl mx-auto">
                    Level up your learning with points, streaks, challenges, and competitive elements to keep you motivated.
                  </p>
                  <div className="inline-flex items-center gap-2 px-4 py-2 bg-red-100 dark:bg-red-800 text-red-800 dark:text-red-200 rounded-full text-sm font-medium">
                    <Lock className="w-4 h-4" />
                    Coming Soon
                  </div>
                </div>
              </div>
            )}

            {/* Achievements Tab - Coming Soon */}
            {activeTab === "achievements" && (
              <div className="space-y-6">
                <div className="bg-gradient-to-r from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 border border-emerald-200 dark:border-emerald-800 rounded-lg p-12 text-center">
                  <div className="p-4 bg-emerald-100 dark:bg-emerald-800 rounded-full w-20 h-20 mx-auto mb-6 flex items-center justify-center">
                    <Trophy className="w-10 h-10 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <h2 className="text-3xl font-bold text-emerald-800 dark:text-emerald-200 mb-4">
                    Achievements
                  </h2>
                  <p className="text-lg text-emerald-700 dark:text-emerald-300 mb-6 max-w-2xl mx-auto">
                    Celebrate your learning milestones with achievements, certificates, and recognition for your hard work.
                  </p>
                  <div className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-100 dark:bg-emerald-800 text-emerald-800 dark:text-emerald-200 rounded-full text-sm font-medium">
                    <Lock className="w-4 h-4" />
                    Coming Soon
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </div>
      
      {/* Debug Panel */}
      {process.env.NODE_ENV === 'development' && (
        <div className="fixed bottom-4 right-4 z-50">
          <button
            onClick={() => setShowDebug(!showDebug)}
            className="px-3 py-2 bg-gray-800 text-white text-xs rounded hover:bg-gray-700"
          >
            {showDebug ? 'Hide Debug' : 'Show Debug'}
          </button>
          
          {showDebug && dashboardData && (
            <div className="absolute bottom-12 right-0 w-96 max-h-96 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg p-4 overflow-auto">
              <h4 className="font-semibold mb-2 text-sm">Debug Data</h4>
              <div className="text-xs space-y-2">
                <div>
                  <strong>Display Data (Used for UI):</strong>
                  <pre className="mt-1 bg-gray-100 dark:bg-gray-700 p-2 rounded text-xs overflow-auto">
                    {JSON.stringify(getDisplayData(dashboardData), null, 2)}
                  </pre>
                </div>
                <div>
                  <strong>Overview Data Structure:</strong>
                  <pre className="mt-1 bg-gray-100 dark:bg-gray-700 p-2 rounded text-xs overflow-auto">
                    {JSON.stringify({
                      summary_metrics: dashboardData.summary_metrics,
                      current_milestone: dashboardData.current_milestone,
                      overall_progress: dashboardData.overall_progress,
                      recent_activity: dashboardData.recent_activity,
                      quick_stats: dashboardData.quick_stats
                    }, null, 2)}
                  </pre>
                </div>
                <div>
                  <strong>Accuracy Data Structure:</strong>
                  <pre className="mt-1 bg-gray-100 dark:bg-gray-700 p-2 rounded text-xs overflow-auto">
                    {JSON.stringify({
                      overall_accuracy: dashboardData.accuracy_data?.overall_accuracy,
                      milestone_count: dashboardData.accuracy_data?.milestone_accuracy?.length,
                      performance_insights: dashboardData.accuracy_data?.performance_insights,
                      trends: dashboardData.accuracy_data?.accuracy_trends
                    }, null, 2)}
                  </pre>
                </div>
                <div>
                  <strong>Milestones Data Structure:</strong>
                  <pre className="mt-1 bg-gray-100 dark:bg-gray-700 p-2 rounded text-xs overflow-auto">
                    {JSON.stringify({
                      milestone_system: dashboardData.milestones_data?.milestone_system,
                      milestones_count: dashboardData.milestones_data?.milestones?.length,
                      unlock_progress: dashboardData.milestones_data?.unlock_progress
                    }, null, 2)}
                  </pre>
                </div>
                <div>
                  <strong>Enhanced Progress Data Structure:</strong>
                  <pre className="mt-1 bg-gray-100 dark:bg-gray-700 p-2 rounded text-xs overflow-auto">
                    {JSON.stringify({
                      progress_overview: dashboardData.enhanced_progress?.progress_overview,
                      milestone_count: dashboardData.enhanced_progress?.milestone_progress?.length,
                      learning_patterns: dashboardData.enhanced_progress?.learning_patterns,
                      progress_predictions: dashboardData.enhanced_progress?.progress_predictions
                    }, null, 2)}
                  </pre>
                </div>
                <div>
                  <strong>Study Time Calculation:</strong>
                  <pre className="mt-1 bg-gray-100 dark:bg-gray-700 p-2 rounded text-xs overflow-auto">
                    {JSON.stringify({
                      total_study_hours: getStudyTime(dashboardData),
                      formatted_duration: formatDuration(getStudyTime(dashboardData)),
                      overview_study_time: dashboardData.summary_metrics?.total_study_time_hours
                    }, null, 2)}
                  </pre>
                </div>
                <div>
                  <strong>Overall Progress Calculation:</strong>
                  <pre className="mt-1 bg-gray-100 dark:bg-gray-700 p-2 rounded text-xs overflow-auto">
                    {JSON.stringify({
                      api_progress: dashboardData.current_milestone_data?.overall_progress,
                      calculated_progress: getOverallProgress(dashboardData),
                      current_milestone: dashboardData.current_milestone_data?.current_milestone?.milestone_id,
                      max_milestones: dashboardData.current_milestone_data?.max_milestone_id,
                      explanation: `Milestone ${dashboardData.current_milestone_data?.current_milestone?.milestone_id || 'N/A'} of ${dashboardData.current_milestone_data?.max_milestone_id || 'N/A'}`
                    }, null, 2)}
                  </pre>
                </div>
                <div>
                  <strong>Milestone Breakdown & Totals:</strong>
                  <pre className="mt-1 bg-gray-100 dark:bg-gray-700 p-2 rounded text-xs overflow-auto">
                    {JSON.stringify({
                      milestones: dashboardData.accuracy_data?.accuracy_data?.map(m => ({
                        id: m.milestone_id,
                        name: m.milestone_name,
                        attempted: m.questions_attempted,
                        correct: m.correct_answers,
                        total_milestone_questions: m.total_milestone_questions,
                        accuracy: m.accuracy_percentage,
                        status: m.status,
                        attempts: m.number_of_attempts
                      })),
                      totals: {
                        total_attempted: getDisplayData(dashboardData).questions,
                        total_correct: getDisplayData(dashboardData).correct,
                        overall_accuracy: getDisplayData(dashboardData).accuracy
                      },
                      completion_data: dashboardData.completion_data?.map(c => ({
                        milestone_id: c.milestone_id,
                        status: c.status,
                        progress: c.progress_percentage,
                        days_spent: c.days_spent,
                        is_overdue: c.is_overdue
                      }))
                    }, null, 2)}
                  </pre>
                </div>
                <div>
                  <strong>Accuracy Data (Primary Source):</strong>
                  <pre className="mt-1 bg-gray-100 dark:bg-gray-700 p-2 rounded text-xs overflow-auto">
                    {JSON.stringify(dashboardData.accuracy_data, null, 2)}
                  </pre>
                </div>
                <div>
                  <strong>Summary Data (Fallback):</strong>
                  <pre className="mt-1 bg-gray-100 dark:bg-gray-700 p-2 rounded text-xs overflow-auto">
                    {JSON.stringify(dashboardData.summary, null, 2)}
                  </pre>
                </div>
                <div>
                  <strong>Data Source Used:</strong> {dashboardData.accuracy_data?.accuracy_data ? 'accuracy_data' : 'summary'}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default DashboardPage; 

