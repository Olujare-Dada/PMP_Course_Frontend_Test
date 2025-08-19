"use client";
import React, { useState, useEffect } from "react";
import { BarChart3, Target, TrendingUp, Clock, Award, Users, Trophy, Activity } from "lucide-react";
import { analyticsAPI } from "../utils/api";

export function AnalyticsDisplay({ compact = false }) {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchAnalytics() {
      try {
        setLoading(true);
        const data = await analyticsAPI.getComprehensive();
        setAnalytics(data);
      } catch (err) {
        console.error('Error fetching analytics:', err);
        setError(err.message || 'Failed to load analytics');
      } finally {
        setLoading(false);
      }
    }

    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-4">
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-red-600 dark:text-red-400 text-sm">
        Error loading analytics: {error}
      </div>
    );
  }

  if (!analytics) return null;

  const { user_overview, learning_patterns, social_features } = analytics;

  if (compact) {
    return (
      <div className="flex items-center gap-4 text-sm">
        <div className="flex items-center gap-1">
          <Target className="w-4 h-4 text-blue-600" />
                          <span>{user_overview?.overall_accuracy?.toFixed(2)}%</span>
        </div>
        <div className="flex items-center gap-1">
          <Clock className="w-4 h-4 text-green-600" />
          <span>{user_overview?.total_time_spent_hours?.toFixed(1)}h</span>
        </div>
        <div className="flex items-center gap-1">
          <Trophy className="w-4 h-4 text-yellow-600" />
          <span>#{social_features?.rank_in_leaderboard || 'N/A'}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* User Overview */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border dark:border-gray-700">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-blue-600" />
          User Overview
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
              {user_overview?.total_milestones_completed || 0}
            </div>
            <div className="text-sm text-blue-700 dark:text-blue-300">Milestones</div>
          </div>
          <div className="text-center p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <div className="text-2xl font-bold text-green-600 dark:text-green-400">
              {user_overview?.overall_accuracy?.toFixed(2) || 0}%
            </div>
            <div className="text-sm text-green-700 dark:text-green-300">Accuracy</div>
          </div>
          <div className="text-center p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
            <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
              {user_overview?.total_time_spent_hours?.toFixed(1) || 0}h
            </div>
            <div className="text-sm text-purple-700 dark:text-purple-300">Time Spent</div>
          </div>
          <div className="text-center p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
            <div className="text-2xl font-bold text-orange-600 dark:text-orange-400">
              {user_overview?.current_streak_days || 0}
            </div>
            <div className="text-sm text-orange-700 dark:text-orange-300">Day Streak</div>
          </div>
        </div>
        {user_overview?.favorite_milestone && (
          <div className="mt-4 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
            <div className="text-sm text-gray-600 dark:text-gray-400">Favorite Milestone</div>
            <div className="font-semibold text-gray-800 dark:text-gray-200">
              {user_overview.favorite_milestone}
            </div>
          </div>
        )}
      </div>

      {/* Learning Patterns */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border dark:border-gray-700">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-green-600" />
          Learning Patterns
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <span className="text-green-700 dark:text-green-300">Best Time</span>
              <span className="font-semibold text-green-800 dark:text-green-200">
                {learning_patterns?.best_performing_time || 'N/A'}
              </span>
            </div>
            <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <span className="text-blue-700 dark:text-blue-300">Improvement</span>
              <span className="font-semibold text-blue-800 dark:text-blue-200">
                {learning_patterns?.improvement_rate || 'N/A'}
              </span>
            </div>
            <div className="flex items-center justify-between p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
              <span className="text-purple-700 dark:text-purple-300">Consistency</span>
              <span className="font-semibold text-purple-800 dark:text-purple-200">
                {learning_patterns?.consistency_score || 'N/A'}/10
              </span>
            </div>
          </div>
          <div className="space-y-3">
            <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
              <div className="text-red-700 dark:text-red-300 text-sm mb-2">Weakest Areas</div>
              <div className="space-y-1">
                {learning_patterns?.weakest_areas?.map((area, index) => (
                  <div key={index} className="text-red-800 dark:text-red-200 text-sm">
                    • {area}
                  </div>
                )) || <span className="text-red-600 dark:text-red-400">No data available</span>}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Social Features */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border dark:border-gray-700">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Users className="w-5 h-5 text-purple-600" />
          Social & Rankings
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
            <Trophy className="w-8 h-8 text-yellow-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-yellow-800 dark:text-yellow-200">
              #{social_features?.rank_in_leaderboard || 'N/A'}
            </div>
            <div className="text-sm text-yellow-700 dark:text-yellow-300">Leaderboard Rank</div>
            {social_features?.users_ahead && (
              <div className="text-xs text-yellow-600 dark:text-yellow-400 mt-1">
                {social_features.users_ahead} users ahead
              </div>
            )}
          </div>
          <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <Target className="w-8 h-8 text-blue-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-blue-800 dark:text-blue-200">
              {social_features?.points_to_next_rank || 'N/A'}
            </div>
            <div className="text-sm text-blue-700 dark:text-blue-300">Points to Next Rank</div>
          </div>
          <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <Award className="w-8 h-8 text-green-600 mx-auto mb-2" />
            <div className="text-2xl font-bold text-green-800 dark:text-green-200">
              {social_features?.achievements_this_week || 0}
            </div>
            <div className="text-sm text-green-700 dark:text-green-300">Achievements This Week</div>
          </div>
        </div>
      </div>
    </div>
  );
} 