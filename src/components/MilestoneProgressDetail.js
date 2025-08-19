"use client";
import React, { useState, useEffect } from "react";
import { 
  Clock, 
  Target, 
  TrendingUp, 
  BarChart3, 
  Calendar,
  ArrowLeft,
  Play,
  RefreshCw,
  CheckCircle,
  XCircle
} from "lucide-react";
import { dashboardAPI } from "../utils/api";

export function MilestoneProgressDetail({ milestoneId, onBack }) {
  const [milestoneData, setMilestoneData] = useState(null);
  const [currentProgress, setCurrentProgress] = useState(null);
  const [progressHistory, setProgressHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchMilestoneData() {
      if (!milestoneId) return;
      
      setLoading(true);
      setError("");
      
      try {
        // Fetch all milestone data in parallel
        const [summaryData, currentData, historyData] = await Promise.all([
          dashboardAPI.getMilestoneSummary(milestoneId),
          dashboardAPI.getCurrentProgress(milestoneId),
          dashboardAPI.getProgressHistory(milestoneId)
        ]);
        
        setMilestoneData(summaryData);
        setCurrentProgress(currentData);
        setProgressHistory(historyData);
        
        console.log('Milestone progress data:', {
          summary: summaryData,
          current: currentData,
          history: historyData
        });
      } catch (err) {
        console.error('Error fetching milestone data:', err);
        setError("Failed to load milestone progress: " + err.message);
      } finally {
        setLoading(false);
      }
    }
    
    fetchMilestoneData();
  }, [milestoneId]);

  const formatDuration = (seconds) => {
    if (!seconds) return '0s';
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) return `${hours}h ${minutes}m`;
    if (minutes > 0) return `${minutes}m ${secs}s`;
    return `${secs}s`;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-2">Loading milestone progress...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
        <div className="flex items-center">
          <XCircle className="w-5 h-5 text-red-500 mr-2" />
          <span className="text-red-700 dark:text-red-300">Error: {error}</span>
        </div>
      </div>
    );
  }

  if (!milestoneData) {
    return (
      <div className="text-center py-8 text-gray-500">
        No milestone data available
      </div>
    );
  }

  const { summary, current_progress } = milestoneData;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="p-2 rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              Milestone {milestoneId} Progress
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Detailed progress tracking and analytics
            </p>
          </div>
        </div>
        
        <div className="flex gap-2">
          <button
            onClick={() => window.location.href = `/milestones?milestone_id=${milestoneId}`}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
          >
            <Play className="w-4 h-4" />
            Take Quiz
          </button>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Total Questions</p>
              <p className="text-2xl font-bold text-blue-600">{summary.total_questions || 0}</p>
            </div>
            <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-full">
              <BarChart3 className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Questions Answered</p>
              <p className="text-2xl font-bold text-green-600">{summary.total_answered || 0}</p>
            </div>
            <div className="p-3 bg-green-100 dark:bg-green-900 rounded-full">
              <CheckCircle className="w-6 h-6 text-green-600 dark:text-green-400" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Accuracy</p>
                              <p className="text-2xl font-bold text-purple-600">{summary.accuracy_percentage?.toFixed(2) || 0}%</p>
            </div>
            <div className="p-3 bg-purple-100 dark:bg-purple-900 rounded-full">
              <Target className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Study Time</p>
              <p className="text-2xl font-bold text-orange-600">{formatDuration(summary.total_study_hours * 3600)}</p>
            </div>
            <div className="p-3 bg-orange-100 dark:bg-orange-900 rounded-full">
              <Clock className="w-6 h-6 text-orange-600 dark:text-orange-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Current Progress */}
      {currentProgress && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-blue-600" />
            Current Session Progress
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-gray-900 dark:text-white mb-3">Session Details</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Started:</span>
                  <span className="text-gray-900 dark:text-white">
                    {formatDate(currentProgress.created_at)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Last Updated:</span>
                  <span className="text-gray-900 dark:text-white">
                    {formatDate(currentProgress.updated_at)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Current Duration:</span>
                  <span className="text-gray-900 dark:text-white">
                    {formatDuration(currentProgress.duration_seconds)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Total Duration:</span>
                  <span className="text-gray-900 dark:text-white">
                    {formatDuration(currentProgress.total_duration_seconds)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Paused Time:</span>
                  <span className="text-gray-900 dark:text-white">
                    {formatDuration(currentProgress.paused_time_seconds)}
                  </span>
                </div>
              </div>
            </div>
            
            <div>
              <h4 className="font-medium text-gray-900 dark:text-white mb-3">Questions Progress</h4>
              <div className="space-y-2">
                {currentProgress.question_ids?.map((questionId, index) => (
                  <div key={questionId} className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-700 rounded">
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                      Question {index + 1}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {currentProgress.selected_answers?.[index]?.length || 0} answers
                      </span>
                      <div className={`w-2 h-2 rounded-full ${
                        currentProgress.selected_answers?.[index]?.length > 0 ? 'bg-green-500' : 'bg-gray-300'
                      }`}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Progress History */}
      {progressHistory && progressHistory.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border border-gray-200 dark:border-gray-700">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-green-600" />
            Progress History
          </h3>
          
          <div className="space-y-3">
            {progressHistory.map((historyItem, index) => (
              <div key={historyItem.history_id || index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-full ${
                    historyItem.num_correct_answers > 0 ? 'bg-green-100 dark:bg-green-900' : 'bg-red-100 dark:bg-red-900'
                  }`}>
                    {historyItem.num_correct_answers > 0 ? (
                      <CheckCircle className="w-4 h-4 text-green-600 dark:text-green-400" />
                    ) : (
                      <XCircle className="w-4 h-4 text-red-600 dark:text-red-400" />
                    )}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">
                      Question {historyItem.question_id}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {historyItem.num_correct_answers} correct answers
                    </p>
                  </div>
                </div>
                
                <div className="text-right text-sm">
                  <div className="text-gray-900 dark:text-white">
                    {formatDuration(historyItem.duration_seconds)}
                  </div>
                  <div className="text-gray-500 dark:text-gray-400">
                    {formatDate(historyItem.created_at)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* No History Message */}
      {(!progressHistory || progressHistory.length === 0) && (
        <div className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-8 text-center">
          <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
            No Progress History Yet
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Start taking quizzes to build your progress history and track your learning journey.
          </p>
          <button
            onClick={() => window.location.href = `/milestones?milestone_id=${milestoneId}`}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Start Quiz
          </button>
        </div>
      )}
    </div>
  );
} 