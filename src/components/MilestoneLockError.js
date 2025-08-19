"use client";
import React from "react";
import { Lock, Target, TrendingUp, AlertTriangle, ArrowRight } from "lucide-react";

export function MilestoneLockError({ unlockRequirements, onBackToMilestones }) {
  if (!unlockRequirements) {
    return (
      <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-6">
        <div className="flex items-center mb-4">
          <Lock className="w-6 h-6 text-yellow-600 mr-2" />
          <h3 className="text-lg font-semibold text-yellow-800 dark:text-yellow-200">
            Milestone Locked
          </h3>
        </div>
        <p className="text-yellow-700 dark:text-yellow-300 mb-4">
          This milestone is currently locked. You need to complete the previous milestone to unlock it.
        </p>
        <button
          onClick={onBackToMilestones}
          className="px-4 py-2 bg-yellow-600 text-white rounded hover:bg-yellow-700 focus:outline-none focus:ring-2 focus:ring-yellow-400"
        >
          Back to Milestones
        </button>
      </div>
    );
  }

  const {
    previous_milestone_id,
    previous_milestone_name,
    current_score,
    required_score,
    score_deficit,
    progress_percentage
  } = unlockRequirements;

  const progressColor = progress_percentage >= 80 ? 'text-green-600' : 
                       progress_percentage >= 60 ? 'text-yellow-600' : 'text-red-600';
  
  const progressBarColor = progress_percentage >= 80 ? 'bg-green-500' : 
                          progress_percentage >= 60 ? 'bg-yellow-500' : 'bg-red-500';

  return (
    <div className="bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 border border-orange-200 dark:border-orange-800 rounded-lg p-6">
      <div className="flex items-center mb-6">
        <Lock className="w-8 h-8 text-orange-600 mr-3" />
        <div>
          <h3 className="text-xl font-semibold text-orange-800 dark:text-orange-200">
            Milestone Locked
          </h3>
          <p className="text-orange-700 dark:text-orange-300 text-sm">
            Complete the previous milestone to unlock this one
          </p>
        </div>
      </div>

      <div className="space-y-6">
        {/* Current Progress */}
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-orange-200 dark:border-orange-700">
          <h4 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center">
            <Target className="w-4 h-4 mr-2 text-orange-600" />
            Progress Toward Unlocking
          </h4>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">Previous Milestone:</span>
              <span className="font-medium text-gray-900 dark:text-white">
                {previous_milestone_name} (ID: {previous_milestone_id})
              </span>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">Your Score:</span>
              <span className={`font-semibold ${progressColor}`}>
                {current_score.toFixed(1)}%
              </span>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">Required Score:</span>
              <span className="font-medium text-gray-900 dark:text-white">
                {required_score}%
              </span>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600 dark:text-gray-400">Score Needed:</span>
              <span className="font-semibold text-red-600 dark:text-red-400">
                +{score_deficit.toFixed(1)}%
              </span>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-orange-200 dark:border-orange-700">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Progress</span>
            <span className={`text-sm font-semibold ${progressColor}`}>
              {progress_percentage.toFixed(1)}%
            </span>
          </div>
          
          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
            <div 
              className={`h-3 rounded-full transition-all duration-500 ${progressBarColor}`}
              style={{ width: `${Math.min(100, progress_percentage)}%` }}
            ></div>
          </div>
          
          <div className="flex items-center justify-between mt-2 text-xs text-gray-500 dark:text-gray-400">
            <span>0%</span>
            <span>{required_score}% (Unlock Threshold)</span>
            <span>100%</span>
          </div>
        </div>

        {/* Action Items */}
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 rounded-lg p-4">
          <h4 className="font-semibold text-blue-800 dark:text-blue-200 mb-3 flex items-center">
            <TrendingUp className="w-4 h-4 mr-2" />
            What You Need to Do
          </h4>
          
          <div className="space-y-2 text-sm text-blue-700 dark:text-blue-300">
            <div className="flex items-start">
              <ArrowRight className="w-4 h-4 mr-2 mt-0.5 flex-shrink-0" />
              <span>Complete <strong>{previous_milestone_name}</strong> with at least {required_score}% score</span>
            </div>
            <div className="flex items-start">
              <ArrowRight className="w-4 h-4 mr-2 mt-0.5 flex-shrink-0" />
              <span>You&apos;re currently at {current_score.toFixed(1)}% - need {score_deficit.toFixed(1)}% more</span>
            </div>
            <div className="flex items-start">
              <ArrowRight className="w-4 h-4 mr-2 mt-0.5 flex-shrink-0" />
              <span>Once unlocked, you can access this milestone&apos;s questions and quizzes</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <button
            onClick={onBackToMilestones}
            className="flex-1 px-4 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-orange-400 font-medium transition-colors"
          >
            Back to Milestones
          </button>
          
          <button
            onClick={() => window.location.href = `/quiz?milestone_id=${previous_milestone_id}`}
            className="flex-1 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400 font-medium transition-colors"
          >
            Continue Previous Milestone
          </button>
        </div>
      </div>
    </div>
  );
} 