"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, LogOut, User as UserIcon, ArrowLeft, Lock, Unlock, Trophy, Target } from "lucide-react";
import { quizAPI } from "../../utils/api";
import { useAuth } from "../../hooks/useAuth";
import { MilestoneUnlockStatus } from "../../components/MilestoneUnlockStatus";
import { isMilestoneLockedError, getUnlockRequirements } from "../../utils/api";

const MilestonesPage = () => {
  const { logout } = useAuth();
  const router = useRouter();
  const [milestones, setMilestones] = useState([]);
  const [unlockStatus, setUnlockStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showUnlockStatus, setShowUnlockStatus] = useState(false);

  useEffect(() => {
    async function fetchMilestones() {
      setLoading(true);
      try {
        // Fetch both milestones and unlock status
        const [milestonesData, unlockData] = await Promise.all([
          quizAPI.getMilestones(),
          quizAPI.getMilestoneUnlockStatus()
        ]);
        
        setMilestones(milestonesData.milestones || []);
        setUnlockStatus(unlockData);
      } catch (err) {
        setError("Failed to load milestones: " + err.message);
      } finally {
        setLoading(false);
      }
    }
    fetchMilestones();
  }, []);

  const handleMilestoneSelect = (milestoneId) => {
    // Check if milestone is unlocked
    if (unlockStatus) {
      const milestone = unlockStatus.milestones.find(m => m.milestone_id === milestoneId);
      if (milestone && !milestone.is_unlocked) {
        // Show detailed unlock requirements
        const requiredScore = milestone.required_score_to_unlock || 75;
        const currentScore = milestone.user_score || 0;
        const scoreDeficit = requiredScore - currentScore;
        
        alert(`🔒 Milestone Locked!\n\n` +
              `You need to complete the previous milestone with at least ${requiredScore}% to unlock this one.\n\n` +
              `Current Progress: ${currentScore.toFixed(1)}%\n` +
              `Score Needed: +${scoreDeficit.toFixed(1)}%\n\n` +
              `Click "Show Unlock Status" to see detailed progress information.`);
        return;
      }
    }
    
    // Navigate to quiz if unlocked
    router.push(`/quiz?milestone_id=${milestoneId}`);
  };

  const handleLogout = async () => {
    await logout();
  };

  const getMilestoneStatus = (milestoneId) => {
    if (!unlockStatus) return { isUnlocked: false, isCompleted: false };
    const milestone = unlockStatus.milestones.find(m => m.milestone_id === milestoneId);
    return {
      isUnlocked: milestone?.is_unlocked || false,
      isCompleted: milestone?.is_completed || false,
      userScore: milestone?.user_score || 0,
              requiredScore: milestone?.required_score_to_unlock || 75
    };
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 text-black dark:text-white flex flex-col items-center py-8 px-4">
      {/* Header */}
      <header className="w-full max-w-4xl flex items-center justify-between mb-8">
        <Link href="/dashboard" className="flex items-center gap-1 px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-400" tabIndex={0} aria-label="Back to Dashboard">
          <ArrowLeft className="w-4 h-4" /> Dashboard
        </Link>
        <div className="flex gap-2">
          <button
            onClick={() => setShowUnlockStatus(!showUnlockStatus)}
            className="flex items-center gap-1 px-4 py-2 rounded bg-purple-600 text-white hover:bg-purple-700 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-purple-400"
            aria-label="Toggle Unlock Status View"
          >
            <Trophy className="w-4 h-4" />
            {showUnlockStatus ? 'Hide' : 'Show'} Unlock Status
          </button>
          <Link href="/profile" className="flex items-center gap-1 px-4 py-2 rounded bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-400" tabIndex={0} aria-label="Profile">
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
      </header>

      <div className="w-full max-w-4xl">
        <h1 className="text-3xl font-bold text-center mb-8">Choose a Milestone Quiz</h1>
        
        {error && (
          <div className="mb-6 p-4 bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-200 rounded-lg">
            <div className="font-semibold mb-2">Error Loading Quiz Data:</div>
            <div>{error}</div>
            <div className="mt-2 text-sm">
              Please make sure you are logged in and try refreshing the page.
            </div>
          </div>
        )}

        {/* Toggle between views */}
        {showUnlockStatus ? (
          // Unlock Status View
          <div>
            <h2 className="text-xl font-semibold mb-4 text-center">Milestone Unlock Status</h2>
            <MilestoneUnlockStatus />
          </div>
        ) : (
          // Traditional Milestones View
          <div>
            <div className="mb-6">
              <h2 className="text-xl font-semibold mb-4">Select a milestone to begin:</h2>
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
                  <span className="ml-2">Loading milestones...</span>
                </div>
              ) : (
                <div className="grid gap-3">
                  {milestones.map((milestone) => {
                    const status = getMilestoneStatus(milestone.milestone_id);
                    const isDisabled = !status.isUnlocked;
                    
                    return (
                      <button
                        key={milestone.milestone_id}
                        onClick={() => handleMilestoneSelect(milestone.milestone_id)}
                        disabled={isDisabled}
                        className={`p-4 rounded-lg text-left transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-400 ${
                          isDisabled
                            ? 'bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-500 cursor-not-allowed'
                            : 'bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700'
                        }`}
                        aria-label={`${isDisabled ? 'Locked' : 'Start quiz for'} ${milestone.name}`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              {status.isCompleted ? (
                                <Trophy className="w-5 h-5 text-green-500" />
                              ) : status.isUnlocked ? (
                                <Unlock className="w-5 h-5 text-blue-500" />
                              ) : (
                                <Lock className="w-5 h-5 text-gray-400" />
                              )}
                              <div className="font-semibold">{milestone.name}</div>
                            </div>
                            {milestone.description && (
                              <div className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                {milestone.description}
                              </div>
                            )}
                            {milestone.estimated_completion_days && (
                              <div className="text-xs text-blue-600 dark:text-blue-400 mt-2">
                                Estimated completion: {milestone.estimated_completion_days} days
                              </div>
                            )}
                          </div>
                          <div className="text-right">
                            {status.isCompleted ? (
                              <span className="px-2 py-1 bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 text-xs rounded-full">
                                Completed ({status.userScore}%)
                              </span>
                            ) : status.isUnlocked ? (
                              <span className="px-2 py-1 bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 text-xs rounded-full">
                                Unlocked
                              </span>
                            ) : (
                              <span className="px-2 py-1 bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400 text-xs rounded-full">
                                Locked
                              </span>
                            )}
                          </div>
                        </div>
                        
                        {!status.isUnlocked && (
                          <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                            Complete previous milestone with {status.requiredScore}%+ to unlock
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MilestonesPage; 