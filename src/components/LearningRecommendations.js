"use client";
import React, { useState, useEffect } from "react";
import { BookOpen, Target, Calendar, Clock, TrendingUp, AlertTriangle, CheckCircle } from "lucide-react";
import { learningAPI } from "../utils/api";

export function LearningRecommendations({ compact = false }) {
  const [recommendations, setRecommendations] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function fetchRecommendations() {
      try {
        setLoading(true);
        const data = await learningAPI.getRecommendations();
        setRecommendations(data);
      } catch (err) {
        console.error('Error fetching recommendations:', err);
        setError(err.message || 'Failed to load recommendations');
      } finally {
        setLoading(false);
      }
    }

    fetchRecommendations();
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
        Error loading recommendations: {error}
      </div>
    );
  }

  if (!recommendations) return null;

  const { personalized_questions, study_plan, practice_sessions } = recommendations;

  if (compact) {
    return (
      <div className="flex items-center gap-4 text-sm">
        <div className="flex items-center gap-1">
          <Target className="w-4 h-4 text-blue-600" />
          <span>{study_plan?.daily_goal || 0} daily</span>
        </div>
        <div className="flex items-center gap-1">
          <Calendar className="w-4 h-4 text-green-600" />
          <span>{study_plan?.estimated_completion_date ? new Date(study_plan.estimated_completion_date).toLocaleDateString() : 'N/A'}</span>
        </div>
        <div className="flex items-center gap-1">
          <AlertTriangle className="w-4 h-4 text-orange-600" />
          <span>{study_plan?.focus_areas?.length || 0} focus areas</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Study Plan */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-blue-600" />
          Your Study Plan
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div className="text-center p-4 bg-blue-100 dark:bg-blue-800 rounded-lg">
            <div className="text-2xl font-bold text-blue-800 dark:text-blue-200">
              {study_plan?.daily_goal || 0}
            </div>
            <div className="text-sm text-blue-700 dark:text-blue-300">Daily Goal</div>
          </div>
          <div className="text-center p-4 bg-indigo-100 dark:bg-indigo-800 rounded-lg">
            <div className="text-2xl font-bold text-indigo-800 dark:text-indigo-200">
              {study_plan?.weekly_target || 0}
            </div>
            <div className="text-sm text-indigo-700 dark:text-indigo-300">Weekly Target</div>
          </div>
          <div className="text-center p-4 bg-purple-100 dark:bg-purple-800 rounded-lg">
            <div className="text-2xl font-bold text-purple-800 dark:text-purple-200">
              {study_plan?.estimated_completion_date ? 
                new Date(study_plan.estimated_completion_date).toLocaleDateString() : 'N/A'
              }
            </div>
            <div className="text-sm text-purple-700 dark:text-purple-300">Est. Completion</div>
          </div>
        </div>
        
        {study_plan?.focus_areas && study_plan.focus_areas.length > 0 && (
          <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-blue-200 dark:border-blue-700">
            <div className="text-sm font-medium text-blue-800 dark:text-blue-200 mb-2">
              Focus Areas
            </div>
            <div className="flex flex-wrap gap-2">
              {study_plan.focus_areas.map((area, index) => (
                <span 
                  key={index}
                  className="px-3 py-1 bg-blue-100 dark:bg-blue-800 text-blue-800 dark:text-blue-200 text-sm rounded-full"
                >
                  {area}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Practice Sessions */}
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border dark:border-gray-700">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Target className="w-5 h-5 text-green-600" />
          Recommended Practice Sessions
        </h3>
        <div className="space-y-3">
          {practice_sessions?.map((session, index) => (
            <div key={index} className="flex items-center justify-between p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-700">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 dark:bg-green-800 rounded-full">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <div className="font-semibold text-green-800 dark:text-green-200 capitalize">
                    {session.type?.replace('_', ' ')}
                  </div>
                  <div className="text-sm text-green-700 dark:text-green-300">
                    {session.questions_count} questions
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm text-green-600 dark:text-green-400">
                  Est. Duration
                </div>
                <div className="font-semibold text-green-800 dark:text-green-200">
                  {session.estimated_duration} min
                </div>
              </div>
            </div>
          )) || (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              No practice sessions available
            </div>
          )}
        </div>
      </div>

      {/* Personalized Questions */}
      {personalized_questions && personalized_questions.length > 0 && (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border dark:border-gray-700">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-purple-600" />
            Personalized Questions
          </h3>
          <div className="space-y-3">
            {personalized_questions.map((question, index) => (
              <div key={index} className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg border border-purple-200 dark:border-purple-700">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="px-2 py-1 bg-purple-100 dark:bg-purple-800 text-purple-800 dark:text-purple-200 text-xs rounded-full">
                      {question.difficulty}
                    </div>
                    <div className="text-sm text-purple-600 dark:text-purple-400">
                      {question.estimated_success_rate}% success rate
                    </div>
                  </div>
                </div>
                <div className="text-sm text-purple-800 dark:text-purple-200 mb-2">
                  {question.reason}
                </div>
                <div className="text-xs text-purple-600 dark:text-purple-400">
                  Question ID: {question.question_id}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
        <h4 className="font-semibold text-gray-800 dark:text-gray-200 mb-3">
          Quick Actions
        </h4>
        <div className="flex gap-3">
          <button className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm">
            Start Practice Session
          </button>
          <button className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 text-sm">
            Review Weak Areas
          </button>
          <button className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 text-sm">
            Update Study Plan
          </button>
        </div>
      </div>
    </div>
  );
} 