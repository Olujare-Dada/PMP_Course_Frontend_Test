"use client";
import React, { useState, useEffect } from "react";
import { Trophy, Star, Target, TrendingUp, Award, Crown } from "lucide-react";
import { badgeAPI } from "../utils/api";

export function BadgeDisplay({ compact = false }) {
  const [badgeProgress, setBadgeProgress] = useState(null);
  const [allBadges, setAllBadges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchBadgeData() {
      try {
        setLoading(true);
        const [progressData, badgesData] = await Promise.all([
          badgeAPI.getProgress(),
          badgeAPI.getAll()
        ]);
        
        setBadgeProgress(progressData);
        setAllBadges(badgesData.badges || []);
      } catch (err) {
        console.error('Error fetching badge data:', err);
        setError(err.message || 'Failed to load badge data');
      } finally {
        setLoading(false);
      }
    }

    fetchBadgeData();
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
        Error loading badges: {error}
      </div>
    );
  }

  if (!badgeProgress) return null;

  const { current_badge, progress_percentage, next_badge, recent_achievements } = badgeProgress;

  if (compact) {
    return (
      <div className="flex items-center gap-2">
        <Trophy className="w-5 h-5 text-yellow-500" />
        <span className="text-sm font-medium">{current_badge?.name || 'No Badge'}</span>
        {next_badge && (
          <div className="text-xs text-gray-500 dark:text-gray-400">
            {progress_percentage?.toFixed(1)}% to {next_badge.name}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Current Badge */}
      <div className="bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
        <div className="flex items-center gap-3 mb-3">
          <Trophy className="w-8 h-8 text-yellow-600" />
          <div>
            <h3 className="text-lg font-semibold text-yellow-800 dark:text-yellow-200">
              Current Badge: {current_badge?.name}
            </h3>
            <p className="text-sm text-yellow-700 dark:text-yellow-300">
              {current_badge?.description}
            </p>
          </div>
        </div>
        
        {next_badge && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-yellow-700 dark:text-yellow-300">Progress to {next_badge.name}</span>
              <span className="font-semibold text-yellow-800 dark:text-yellow-200">
                {progress_percentage?.toFixed(1)}%
              </span>
            </div>
            <div className="w-full bg-yellow-200 dark:bg-yellow-800 rounded-full h-2">
              <div 
                className="bg-yellow-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${progress_percentage || 0}%` }}
              ></div>
            </div>
          </div>
        )}
      </div>

      {/* Next Badge Requirements */}
      {next_badge && next_badge.requirements && (
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
          <h4 className="font-semibold text-blue-800 dark:text-blue-200 mb-3 flex items-center gap-2">
            <Target className="w-5 h-5" />
            Requirements for {next_badge.name}
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
            {next_badge.requirements.milestones_needed && (
              <div className="text-center p-2 bg-blue-100 dark:bg-blue-800 rounded">
                <div className="font-semibold text-blue-800 dark:text-blue-200">
                  {next_badge.requirements.milestones_needed}
                </div>
                <div className="text-blue-600 dark:text-blue-300">Milestones</div>
              </div>
            )}
            {next_badge.requirements.accuracy_required && (
              <div className="text-center p-2 bg-blue-100 dark:bg-blue-800 rounded">
                <div className="font-semibold text-blue-800 dark:text-blue-200">
                  {next_badge.requirements.accuracy_required}%
                </div>
                <div className="text-blue-600 dark:text-blue-300">Accuracy</div>
              </div>
            )}
            {next_badge.requirements.time_commitment_hours && (
              <div className="text-center p-2 bg-blue-100 dark:bg-blue-800 rounded">
                <div className="font-semibold text-blue-800 dark:text-blue-200">
                  {next_badge.requirements.time_commitment_hours}h
                </div>
                <div className="text-blue-600 dark:text-blue-300">Time</div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Recent Achievements */}
      {recent_achievements && recent_achievements.length > 0 && (
        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
          <h4 className="font-semibold text-green-800 dark:text-green-200 mb-3 flex items-center gap-2">
            <Award className="w-5 h-5" />
            Recent Achievements
          </h4>
          <div className="space-y-2">
            {recent_achievements.map((achievement, index) => (
              <div key={index} className="flex items-center justify-between p-2 bg-green-100 dark:bg-green-800 rounded">
                <div className="flex items-center gap-2">
                  <Star className="w-4 h-4 text-green-600" />
                  <span className="font-medium text-green-800 dark:text-green-200">
                    {achievement.badge_name}
                  </span>
                </div>
                <div className="text-xs text-green-600 dark:text-green-400">
                  {new Date(achievement.earned_at).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* All Available Badges */}
      <div className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
        <h4 className="font-semibold text-gray-800 dark:text-gray-200 mb-3 flex items-center gap-2">
          <Crown className="w-5 h-5" />
          Available Badges
        </h4>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          {allBadges.map((badge) => {
            const isCurrent = current_badge?.badge_id === badge.badge_id;
            const isEarned = badge.badge_id <= (current_badge?.badge_id || 0);
            
            return (
              <div 
                key={badge.badge_id}
                className={`text-center p-3 rounded-lg border transition-all duration-200 ${
                  isCurrent 
                    ? 'bg-yellow-100 dark:bg-yellow-900 border-yellow-300 dark:border-yellow-700'
                    : isEarned
                    ? 'bg-green-100 dark:bg-green-900 border-green-300 dark:border-green-700'
                    : 'bg-gray-100 dark:bg-gray-700 border-gray-300 dark:border-gray-600'
                }`}
              >
                <div className={`text-lg mb-1 ${
                  isCurrent ? 'text-yellow-600 dark:text-yellow-400' :
                  isEarned ? 'text-green-600 dark:text-green-400' :
                  'text-gray-400 dark:text-gray-500'
                }`}>
                  {isCurrent ? '🏆' : isEarned ? '✅' : '🔒'}
                </div>
                <div className={`font-semibold text-sm ${
                  isCurrent ? 'text-yellow-800 dark:text-yellow-200' :
                  isEarned ? 'text-green-800 dark:text-green-200' :
                  'text-gray-600 dark:text-gray-400'
                }`}>
                  {badge.name}
                </div>
                <div className={`text-xs ${
                  isCurrent ? 'text-yellow-700 dark:text-yellow-300' :
                  isEarned ? 'text-green-700 dark:text-green-300' :
                  'text-gray-500 dark:text-gray-500'
                }`}>
                  Rank {badge.badge_rank}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
} 