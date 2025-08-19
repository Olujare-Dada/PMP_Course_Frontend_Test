"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Lock, Unlock, Trophy, Target, Clock, CheckCircle, XCircle } from "lucide-react";
import { quizAPI } from "../utils/api";

export function MilestoneUnlockStatus() {
  const router = useRouter();
  const [unlockStatus, setUnlockStatus] = useState(null);
  const [nextUnlockable, setNextUnlockable] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showDebug, setShowDebug] = useState(false);

  useEffect(() => {
    async function fetchUnlockStatus() {
      try {
        setLoading(true);
        const [statusData, nextData] = await Promise.all([
          quizAPI.getMilestoneUnlockStatus(),
          quizAPI.getNextUnlockableMilestone()
        ]);
        
        console.log('Milestone unlock status data:', statusData);
        console.log('Next unlockable milestone data:', nextData);
        
        setUnlockStatus(statusData);
        setNextUnlockable(nextData);
      } catch (err) {
        console.error('Error fetching unlock status:', err);
        setError(err.message || 'Failed to load milestone status');
      } finally {
        setLoading(false);
      }
    }

    fetchUnlockStatus();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        <span className="ml-2">Loading milestone status...</span>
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

  if (!unlockStatus) return null;

  const { milestones, unlock_requirements } = unlockStatus;

  return (
    <div className="space-y-6">
      {/* Scoring System Explanation */}
      <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
        <div className="flex items-start">
          <div className="p-2 bg-green-100 dark:bg-green-800 rounded-full mr-3">
            <Target className="w-4 h-4 text-green-600 dark:text-green-400" />
          </div>
          <div>
            <h3 className="font-semibold text-green-800 dark:text-green-200 mb-2">
              How Milestone Scoring Works
            </h3>
            <div className="text-sm text-green-700 dark:text-green-300 space-y-1">
              <p>• <strong>Score:</strong> Your accuracy percentage from completed quiz sessions</p>
              <p>• <strong>Unlock Requirement:</strong> Need to achieve the required score to unlock next milestone</p>
              <p>• <strong>Progress:</strong> Shows your attempts and total questions answered in this milestone</p>
              <p>• <strong>Status:</strong> Locked (need previous milestone), Unlocked (can take quiz), Completed (score meets requirement), or Try Again (score below cutoff)</p>
              <p>• <strong>Retakes:</strong> You can retake milestones to improve your score and unlock new content</p>
            </div>
          </div>
        </div>
      </div>

      {/* Unlock Requirements Banner */}
      <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
        <div className="flex items-center">
          <Target className="w-5 h-5 text-blue-600 mr-2" />
          <div>
            <h3 className="font-semibold text-blue-800 dark:text-blue-200">
              Unlock Requirements
            </h3>
            <p className="text-sm text-blue-700 dark:text-blue-300">
              {unlock_requirements.description}
            </p>
          </div>
        </div>
      </div>

      {/* Milestones Summary */}
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-4">
        <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Milestones Summary</h3>
        <div className="grid grid-cols-3 gap-4 text-center">
          <div>
            <div className="text-2xl font-bold text-gray-900 dark:text-white">
              {milestones.length}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Total</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
              {milestones.filter(m => m.is_unlocked && !m.is_completed).length}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Unlocked</div>
          </div>
          <div>
            <div className="text-2xl font-bold text-green-600 dark:text-green-400">
              {milestones.filter(m => m.is_completed && m.user_score >= m.required_score_to_unlock).length}
            </div>
            <div className="text-sm text-gray-600 dark:text-gray-400">Completed</div>
          </div>
        </div>
        
        {/* Show milestones that need retaking */}
        {milestones.filter(m => m.is_completed && m.user_score < m.required_score_to_unlock).length > 0 && (
          <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
            <div className="text-center">
              <div className="text-lg font-bold text-orange-600 dark:text-orange-400">
                {milestones.filter(m => m.is_completed && m.user_score < m.required_score_to_unlock).length}
              </div>
              <div className="text-sm text-orange-600 dark:text-orange-400">Need to Retake (Score Below Cutoff)</div>
            </div>
          </div>
        )}
      </div>

      {/* Milestones Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {milestones.map((milestone) => (
          <MilestoneCard key={milestone.milestone_id} milestone={milestone} />
        ))}
      </div>

      {/* Progress Explanation */}
      <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
        <div className="flex items-start">
          <div className="p-2 bg-yellow-100 dark:bg-yellow-800 rounded-full mr-3">
            <Clock className="w-4 h-4 text-yellow-600 dark:text-yellow-400" />
          </div>
          <div>
            <h3 className="font-semibold text-yellow-800 dark:text-yellow-200 mb-2">
              Understanding Progress Numbers
            </h3>
            <div className="text-sm text-yellow-700 dark:text-yellow-300 space-y-1">
              <p>• <strong>Attempts:</strong> Number of times you've taken the milestone quiz</p>
              <p>• <strong>Questions Answered:</strong> Total questions you've answered across all attempts</p>
              <p>• <strong>Score:</strong> Your best accuracy percentage from completed sessions</p>
              <p>• <strong>Note:</strong> You can retake milestones multiple times to improve your score</p>
            </div>
          </div>
        </div>
      </div>

      {/* Next Unlockable Milestone */}
      {nextUnlockable && (
        <div className="bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 border border-purple-200 dark:border-purple-800 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-purple-800 dark:text-purple-200 mb-4 flex items-center">
            <Trophy className="w-5 h-5 mr-2" />
            Next Milestone to Unlock
          </h3>
          
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <h4 className="font-medium text-gray-900 dark:text-white">
                {nextUnlockable.next_milestone.milestone_name}
              </h4>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Milestone {nextUnlockable.next_milestone.milestone_id}
              </p>
            </div>
            
            <div>
              <h4 className="font-medium text-gray-900 dark:text-white">
                Progress Required
              </h4>
              <div className="flex items-center space-x-2 mt-1">
                <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ 
                      width: `${Math.min(100, (nextUnlockable.progress_needed.current_score / nextUnlockable.progress_needed.required_score) * 100)}%` 
                    }}
                  ></div>
                </div>
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  {nextUnlockable.progress_needed.current_score?.toFixed(2) || 0}/{Math.round(nextUnlockable.progress_needed.required_score) || 0}%
                </span>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                Need {nextUnlockable.progress_needed.score_deficit?.toFixed(2) || 0}% more to unlock
              </p>
            </div>
          </div>
        </div>
      )}
      
      {/* Debug Panel */}
      {process.env.NODE_ENV === 'development' && (
        <div className="fixed bottom-4 left-4 z-50">
          <button
            onClick={() => setShowDebug(!showDebug)}
            className="px-3 py-2 bg-gray-800 text-white text-xs rounded hover:bg-gray-700"
          >
            {showDebug ? 'Hide Milestone Debug' : 'Show Milestone Debug'}
          </button>
          
          {showDebug && unlockStatus && (
            <div className="absolute bottom-12 left-0 w-96 max-h-96 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg p-4 overflow-auto">
              <h4 className="font-semibold mb-2 text-sm">Milestone Debug Data</h4>
              <div className="text-xs space-y-2">
                <div>
                  <strong>Unlock Status:</strong>
                  <pre className="mt-1 bg-gray-100 dark:bg-gray-700 p-2 rounded text-xs overflow-auto">
                    {JSON.stringify(unlockStatus, null, 2)}
                  </pre>
                </div>
                <div>
                  <strong>Next Unlockable:</strong>
                  <pre className="mt-1 bg-gray-100 dark:bg-gray-700 p-2 rounded text-xs overflow-auto">
                    {JSON.stringify(nextUnlockable, null, 2)}
                  </pre>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function MilestoneCard({ milestone }) {
  const {
    milestone_id,
    milestone_name,
    is_unlocked,
    is_completed,
    user_score,
    required_score_to_unlock,
    total_questions,
    questions_attempted,
    correct_answers,
    accuracy,
    time_spent_hours
  } = milestone;

  // Debug logging for milestone data
  console.log(`Milestone ${milestone_id} data:`, {
    milestone_id,
    milestone_name,
    is_unlocked,
    is_completed,
    user_score,
    required_score_to_unlock,
    total_questions,
    questions_attempted,
    correct_answers,
    accuracy,
    time_spent_hours
  });

  // Debug logging for button rendering
  console.log(`🔍 Milestone ${milestone_id}: Rendering buttons - is_unlocked:`, is_unlocked, 'is_completed:', is_completed);

  const getStatusIcon = () => {
    // Show check mark only if truly completed (score meets requirement)
    if (is_completed && user_score >= required_score_to_unlock) return <CheckCircle className="w-5 h-5 text-green-500" />;
    // Show retry icon if attempted but score too low
    if (is_completed && user_score < required_score_to_unlock) return <Target className="w-5 h-5 text-orange-500" />;
    if (is_unlocked) return <Unlock className="w-5 h-5 text-blue-500" />;
    return <Lock className="w-5 h-5 text-gray-400" />;
  };

  const getStatusColor = () => {
    // Green only if truly completed with good score
    if (is_completed && user_score >= required_score_to_unlock) return 'border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/20';
    // Orange if attempted but score too low
    if (is_completed && user_score < required_score_to_unlock) return 'border-orange-200 dark:border-orange-800 bg-orange-50 dark:bg-orange-900/20';
    if (is_unlocked) return 'border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-900/20';
    return 'border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-900/20';
  };

  const getStatusText = () => {
    // Show "Try Again" if attempted but score below cutoff
    if (is_completed && user_score < required_score_to_unlock) return 'Try Again';
    if (is_completed && user_score >= required_score_to_unlock) return 'Completed';
    if (is_unlocked) return 'Unlocked';
    return 'Locked';
  };

  return (
    <div className={`border rounded-lg p-4 ${getStatusColor()} transition-all duration-200 hover:shadow-md`}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center space-x-2">
          {getStatusIcon()}
          <div>
            <h4 className="font-semibold text-gray-900 dark:text-white">
              {milestone_name}
            </h4>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Milestone {milestone_id}
            </p>
          </div>
        </div>
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
          // Green for truly completed with good score
          (is_completed && user_score >= required_score_to_unlock)
            ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
            // Orange for attempted but score too low
            : (is_completed && user_score < required_score_to_unlock)
            ? 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200'
            : is_unlocked 
            ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
            : 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
        }`}>
          {getStatusText()}
        </span>
      </div>

      {/* Progress Information */}
      <div className="space-y-2">
        {is_unlocked && (
          <>
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600 dark:text-gray-400">Score:</span>
              <div className="text-right">
                <span className={`font-medium ${
                  user_score >= required_score_to_unlock ? 'text-green-600 dark:text-green-400' : 'text-orange-600 dark:text-orange-400'
                }`}>
                  {user_score?.toFixed(2) || 0}% / {Math.round(required_score_to_unlock) || 0}%
                </span>
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  {user_score >= required_score_to_unlock 
                    ? 'Unlock requirement met' 
                    : is_completed 
                      ? 'Score below cutoff - Try Again!' 
                      : 'Need more to unlock next'
                  }
                </div>
              </div>
            </div>
            
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-600 dark:text-gray-400">Progress:</span>
              <div className="text-right">
                <div className="text-gray-900 dark:text-white">
                  {Math.ceil(questions_attempted / total_questions)} attempts
                </div>
                {questions_attempted > 0 && (
                  <div className="text-xs text-gray-500 dark:text-gray-400">
                    {questions_attempted} questions answered
                  </div>
                )}
              </div>
            </div>

            {questions_attempted > 0 && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">Accuracy:</span>
                <span className="text-gray-900 dark:text-white">
                  {accuracy.toFixed(2)}%
                </span>
              </div>
            )}

            {/* Progress Bar */}
            {is_unlocked && questions_attempted > 0 && (
              <div className="mt-2">
                <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mb-1">
                  <span>Progress</span>
                  <span>{Math.min(100, (questions_attempted / total_questions) * 100).toFixed(1)}%</span>
                </div>
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ 
                      width: `${Math.min(100, (questions_attempted / total_questions) * 100)}%` 
                    }}
                  ></div>
                </div>
              </div>
            )}

            {time_spent_hours > 0 && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">Time:</span>
                <span className="text-gray-900 dark:text-white">
                  {time_spent_hours.toFixed(1)}h
                </span>
              </div>
            )}
          </>
        )}

        {!is_unlocked && (
          <div className="text-sm text-gray-500 dark:text-gray-400">
            Complete previous milestone with {Math.round(required_score_to_unlock) || 0}%+ to unlock
          </div>
        )}
        
        {/* Action Buttons */}
        {is_unlocked && (
          <div className="mt-3 flex gap-2">
            <button
              onClick={() => {
                console.log('🔍 View Details button clicked for milestone:', milestone_id);
                // Navigate to milestone details (this will be handled by parent component)
                if (window.location.pathname === '/dashboard') {
                  // If we're on dashboard, trigger the milestone detail view
                  console.log('📍 On dashboard, dispatching viewMilestoneDetails event');
                  window.dispatchEvent(new CustomEvent('viewMilestoneDetails', {
                    detail: { milestoneId: milestone_id }
                  }));
                } else {
                  // Otherwise navigate to milestones page
                  console.log('📍 Navigating to milestones page');
                  router.push(`/milestones?milestone_id=${milestone_id}`);
                }
              }}
              className="px-3 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700 transition-colors"
            >
              View Details
            </button>
            <button
              onClick={() => {
                console.log('🔍 Take Quiz button clicked for milestone:', milestone_id);
                // Navigate to quiz page with milestone ID
                console.log('📍 Navigating to quiz page');
                try {
                  router.push(`/quiz?milestone_id=${milestone_id}`);
                  console.log('✅ Router.push called successfully');
                } catch (error) {
                  console.error('❌ Router.push failed:', error);
                  // Fallback to window.location
                  console.log('🔄 Falling back to window.location.href');
                  window.location.href = `/quiz?milestone_id=${milestone_id}`;
                }
              }}
              className="px-3 py-1 bg-green-600 text-white text-xs rounded hover:bg-green-700 transition-colors"
            >
              Take Quiz
            </button>
          </div>
        )}
      </div>
    </div>
  );
} 