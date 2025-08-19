"use client";
import React, { useState, useEffect } from "react";
import { Trophy, Star, Target, Clock, Award, CheckCircle, Lock, TrendingUp, Filter, Zap } from "lucide-react";
import { gamificationAPI } from "../utils/api";

export function AchievementDisplay({ compact = false }) {
  const [unlockedAchievements, setUnlockedAchievements] = useState([]);
  const [allAchievements, setAllAchievements] = useState([]);
  const [achievementProgress, setAchievementProgress] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [showUnlockedOnly, setShowUnlockedOnly] = useState(false);

  useEffect(() => {
    async function fetchAchievementData() {
      try {
        setLoading(true);
        const [unlockedData, allData] = await Promise.all([
          gamificationAPI.getAchievements(),
          gamificationAPI.getAllAchievements()
        ]);
        
        setUnlockedAchievements(unlockedData.achievements || []);
        setAllAchievements(allData.achievements || []);
        
        // Fetch progress for all achievements
        const progressPromises = allData.achievements?.map(achievement => 
          gamificationAPI.checkAchievementProgress(achievement.achievement_id)
        ) || [];
        
        const progressResults = await Promise.all(progressPromises);
        const progressMap = {};
        progressResults.forEach(result => {
          if (result.achievement_id) {
            progressMap[result.achievement_id] = result;
          }
        });
        setAchievementProgress(progressMap);
        
      } catch (err) {
        console.error('Error fetching achievement data:', err);
        setError(err.message || 'Failed to load achievement data');
      } finally {
        setLoading(false);
      }
    }

    fetchAchievementData();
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
        Error loading achievements: {error}
      </div>
    );
  }

  // Get unique categories
  const categories = ["all", ...new Set(allAchievements.map(a => a.category))];
  
  // Filter achievements based on selection
  const filteredAchievements = allAchievements.filter(achievement => {
    if (selectedCategory !== "all" && achievement.category !== selectedCategory) return false;
    if (showUnlockedOnly) {
      return unlockedAchievements.some(u => u.name === achievement.name);
    }
    return true;
  });

  // Get category icon
  const getCategoryIcon = (category) => {
    switch (category) {
      case 'milestone': return <Target className="w-4 h-4" />;
      case 'accuracy': return <TrendingUp className="w-4 h-4" />;
      case 'time': return <Clock className="w-4 h-4" />;
      case 'speed': return <Zap className="w-4 h-4" />;
      case 'streak': return <Star className="w-4 h-4" />;
      case 'consistency': return <CheckCircle className="w-4 h-4" />;
      default: return <Award className="w-4 h-4" />;
    }
  };

  // Get category color
  const getCategoryColor = (category) => {
    switch (category) {
      case 'milestone': return 'blue';
      case 'accuracy': return 'green';
      case 'time': return 'purple';
      case 'speed': return 'yellow';
      case 'streak': return 'orange';
      case 'consistency': return 'indigo';
      default: return 'gray';
    }
  };

  if (compact) {
    return (
      <div className="flex items-center gap-4 text-sm">
        <div className="flex items-center gap-1">
          <Trophy className="w-4 h-4 text-yellow-600" />
          <span>{unlockedAchievements.length} unlocked</span>
        </div>
        <div className="flex items-center gap-1">
          <Target className="w-4 h-4 text-blue-600" />
          <span>{allAchievements.length} total</span>
        </div>
        <div className="flex items-center gap-1">
          <TrendingUp className="w-4 h-4 text-green-600" />
          <span>{Object.keys(achievementProgress).filter(id => !achievementProgress[id].is_unlocked).length} in progress</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Achievement Summary */}
      <div className="bg-gradient-to-r from-purple-50 to-indigo-50 dark:from-purple-900/20 dark:to-indigo-900/20 border border-purple-200 dark:border-purple-800 rounded-lg p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Trophy className="w-5 h-5 text-purple-600" />
          Achievement Progress
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="text-center p-3 bg-purple-100 dark:bg-purple-800 rounded-lg">
            <div className="text-2xl font-bold text-purple-800 dark:text-purple-200">
              {unlockedAchievements.length}
            </div>
            <div className="text-sm text-purple-700 dark:text-purple-300">Unlocked</div>
          </div>
          <div className="text-center p-3 bg-blue-100 dark:bg-blue-800 rounded-lg">
            <div className="text-2xl font-bold text-blue-800 dark:text-blue-200">
              {allAchievements.length}
            </div>
            <div className="text-sm text-blue-700 dark:text-blue-300">Total Available</div>
          </div>
          <div className="text-center p-3 bg-green-100 dark:bg-green-800 rounded-lg">
            <div className="text-2xl font-bold text-green-800 dark:text-green-200">
              {Math.round((unlockedAchievements.length / allAchievements.length) * 100)}%
            </div>
            <div className="text-sm text-green-700 dark:text-green-300">Completion Rate</div>
          </div>
          <div className="text-center p-3 bg-orange-100 dark:bg-orange-800 rounded-lg">
            <div className="text-2xl font-bold text-orange-800 dark:text-orange-200">
              {Object.keys(achievementProgress).filter(id => !achievementProgress[id].is_unlocked).length}
            </div>
            <div className="text-sm text-orange-700 dark:text-orange-300">In Progress</div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-4 border dark:border-gray-700">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-600" />
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Category:</span>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded-md text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
            >
              {categories.map(category => (
                <option key={category} value={category}>
                  {category === 'all' ? 'All Categories' : category.charAt(0).toUpperCase() + category.slice(1)}
                </option>
              ))}
            </select>
          </div>
          
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={showUnlockedOnly}
              onChange={(e) => setShowUnlockedOnly(e.target.checked)}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm text-gray-700 dark:text-gray-300">Show unlocked only</span>
          </label>
        </div>
      </div>

      {/* Achievements Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredAchievements.map((achievement) => {
          const isUnlocked = unlockedAchievements.some(u => u.name === achievement.name);
          const progress = achievementProgress[achievement.achievement_id];
          const categoryColor = getCategoryColor(achievement.category);
          
          return (
            <div 
              key={achievement.achievement_id}
              className={`border rounded-lg p-4 transition-all duration-200 hover:shadow-md ${
                isUnlocked 
                  ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-700'
                  : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700'
              }`}
            >
              {/* Achievement Header */}
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className={`p-2 rounded-full bg-${categoryColor}-100 dark:bg-${categoryColor}-900`}>
                    {getCategoryIcon(achievement.category)}
                  </div>
                  <div className={`px-2 py-1 text-xs rounded-full bg-${categoryColor}-100 text-${categoryColor}-800 dark:bg-${categoryColor}-900 dark:text-${categoryColor}-200`}>
                    {achievement.category}
                  </div>
                </div>
                <div className="text-right">
                  {isUnlocked ? (
                    <CheckCircle className="w-6 h-6 text-green-600" />
                  ) : (
                    <Lock className="w-6 h-6 text-gray-400" />
                  )}
                </div>
              </div>

              {/* Achievement Details */}
              <div className="mb-3">
                <h4 className={`font-semibold text-lg mb-1 ${
                  isUnlocked ? 'text-green-800 dark:text-green-200' : 'text-gray-800 dark:text-gray-200'
                }`}>
                  {achievement.name}
                </h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {achievement.description}
                </p>
              </div>

              {/* Progress Bar */}
              {progress && !isUnlocked && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-gray-600 dark:text-gray-400">Progress</span>
                    <span className="font-medium text-gray-800 dark:text-gray-200">
                      {progress.current_value || 0} / {progress.required}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div 
                      className={`bg-${categoryColor}-600 h-2 rounded-full transition-all duration-300`}
                      style={{ 
                        width: `${Math.min(((progress.current_value || 0) / progress.required) * 100, 100)}%` 
                      }}
                    ></div>
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 text-center">
                    {Math.round(((progress.current_value || 0) / progress.required) * 100)}% complete
                  </div>
                </div>
              )}

              {/* Unlock Date */}
              {isUnlocked && (
                <div className="text-xs text-green-600 dark:text-green-400 text-center mt-2">
                  Unlocked: {new Date(unlockedAchievements.find(u => u.name === achievement.name)?.unlocked_at).toLocaleDateString()}
                </div>
              )}

              {/* Requirement Info */}
              {!isUnlocked && (
                <div className="text-xs text-gray-500 dark:text-gray-400 text-center mt-2">
                  Requires: {achievement.requirement_value} {achievement.requirement_type?.replace('_', ' ')}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* No Achievements Message */}
      {filteredAchievements.length === 0 && (
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
          {showUnlockedOnly ? 'No unlocked achievements found.' : 'No achievements available for this category.'}
        </div>
      )}
    </div>
  );
} 