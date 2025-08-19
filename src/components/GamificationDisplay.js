"use client";
import React, { useState, useEffect } from "react";
import { Zap, Target, Trophy, Star, Award, TrendingUp, Clock, Crown, CheckCircle } from "lucide-react";
import { gamificationAPI } from "../utils/api";
import { AchievementDisplay } from "./AchievementDisplay";

export function GamificationDisplay({ compact = false }) {
  const [gamification, setGamification] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchGamification() {
      try {
        setLoading(true);
        const data = await gamificationAPI.getStatus();
        setGamification(data);
      } catch (err) {
        console.error('Error fetching gamification data:', err);
        setError(err.message || 'Failed to load gamification data');
      } finally {
        setLoading(false);
      }
    }

    fetchGamification();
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
        Error loading gamification: {error}
      </div>
    );
  }

  if (!gamification) return null;

  const { level, experience_points, level_progress, daily_challenges, achievements } = gamification;

  if (compact) {
    return (
      <div className="flex items-center gap-4 text-sm">
        <div className="flex items-center gap-1">
          <Zap className="w-4 h-4 text-yellow-600" />
          <span>Level {level}</span>
        </div>
        <div className="flex items-center gap-1">
          <Star className="w-4 h-4 text-blue-600" />
          <span>{experience_points} XP</span>
        </div>
        <div className="flex items-center gap-1">
          <Trophy className="w-4 h-4 text-purple-600" />
          <span>{daily_challenges?.length || 0} challenges</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Level Progress */}
      <div className="bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-yellow-800 dark:text-yellow-200 flex items-center gap-2">
            <Zap className="w-5 h-5" />
            Level {level}
          </h3>
          <div className="text-right">
            <div className="text-2xl font-bold text-yellow-800 dark:text-yellow-200">
              {experience_points}
            </div>
            <div className="text-sm text-yellow-700 dark:text-yellow-300">Experience Points</div>
          </div>
        </div>
        
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-yellow-700 dark:text-yellow-300">Progress to Next Level</span>
            <span className="font-semibold text-yellow-800 dark:text-yellow-200">
              {level_progress}%
            </span>
          </div>
          <div className="w-full bg-yellow-200 dark:bg-yellow-800 rounded-full h-3">
            <div 
              className="bg-yellow-600 h-3 rounded-full transition-all duration-300"
              style={{ width: `${level_progress || 0}%` }}
            ></div>
          </div>
          <div className="text-xs text-yellow-600 dark:text-yellow-400 text-center">
            {level_progress}% complete
          </div>
        </div>
      </div>

      {/* Daily Challenges */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border dark:border-gray-700">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Target className="w-5 h-5 text-blue-600" />
          Daily Challenges
        </h3>
        <div className="space-y-3">
          {daily_challenges?.map((challenge, index) => (
            <div key={index} className={`p-4 rounded-lg border transition-all duration-200 ${
              challenge.completed 
                ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-700' 
                : 'bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-700'
            }`}>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    {challenge.completed ? (
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    ) : (
                      <Clock className="w-5 h-5 text-blue-600" />
                    )}
                    <div className="font-semibold text-gray-800 dark:text-gray-200 capitalize">
                      {challenge.type?.replace('_', ' ')}
                    </div>
                    <div className={`px-2 py-1 text-xs rounded-full ${
                      challenge.completed 
                        ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                        : 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                    }`}>
                      {challenge.completed ? 'Completed' : 'Active'}
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                    {challenge.description}
                  </p>
                  <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
                    <span>Reward: {challenge.reward_points} XP</span>
                  </div>
                </div>
              </div>
            </div>
          )) || (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              No daily challenges available
            </div>
          )}
        </div>
      </div>

      {/* Recent Achievements */}
      <AchievementDisplay achievements={achievements} />

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-gray-800 dark:text-gray-200">
            {level}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">Current Level</div>
        </div>
        <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-gray-800 dark:text-gray-200">
            {daily_challenges?.filter(c => c.completed).length || 0}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">Challenges Completed</div>
        </div>
        <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 text-center">
          <div className="text-2xl font-bold text-gray-800 dark:text-gray-200">
            {achievements?.length || 0}
          </div>
          <div className="text-sm text-gray-600 dark:text-gray-400">Total Achievements</div>
        </div>
      </div>
    </div>
  );
} 