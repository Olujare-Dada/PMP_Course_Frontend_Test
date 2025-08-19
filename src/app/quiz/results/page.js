"use client";
import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { LogOut, User as UserIcon, ArrowLeft, CheckCircle, Clock, BarChart3 } from "lucide-react";
import { useAuth } from "../../../hooks/useAuth";
import { quizAPI } from "@/utils/api";

// Component that uses search params
const QuizResultsContent = () => {
  const { logout } = useAuth();
  const searchParams = useSearchParams();
  const router = useRouter();
  
  const milestoneId = searchParams.get("milestone_id");
  const percentage = searchParams.get("percentage");
  const answered = searchParams.get("answered");
  const total = searchParams.get("total");
  const correct = searchParams.get("correct");
  const duration = searchParams.get("duration");
  const sessionId = searchParams.get("session_id");
  const badge = searchParams.get("badge");
  const nextUnlocked = searchParams.get("next_unlocked");
  
  const [milestoneName, setMilestoneName] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchMilestoneName() {
      if (!milestoneId) return;
      
      try {
        const data = await quizAPI.getMilestones();
        const milestone = data.milestones?.find(m => m.milestone_id?.toString() === milestoneId);
        if (milestone) {
          setMilestoneName(milestone.name);
        }
      } catch (err) {
        console.error('Error fetching milestone name:', err);
      } finally {
        setLoading(false);
      }
    }
    
    fetchMilestoneName();
  }, [milestoneId]);

  const handleLogout = async () => {
    await logout();
  };

  const formatDuration = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const getScoreColor = (percentage) => {
    if (percentage >= 80) return "text-green-600 dark:text-green-400";
    if (percentage >= 60) return "text-yellow-600 dark:text-yellow-400";
    return "text-red-600 dark:text-red-400";
  };

  const getScoreMessage = (percentage) => {
    if (percentage >= 90) return "Excellent! You're ready for the next milestone.";
    if (percentage >= 80) return "Great job! You have a solid understanding.";
    if (percentage >= 70) return "Good work! Review the missed questions.";
    if (percentage >= 60) return "You're on the right track. Keep practicing!";
    return "Keep studying! Review the material and try again.";
  };

  // Determine if next milestone should be unlocked based on score
  const shouldUnlockNextMilestone = () => {
    const score = parseFloat(percentage);
    // Based on your backend requirements, milestone 1 needs 75% to unlock milestone 2
          return score >= 75;
  };

  // Get appropriate unlock message based on score
  const getUnlockMessage = () => {
    const score = parseFloat(percentage);
    if (score >= 70) {
      return {
        message: "Next Milestone Unlocked! 🎉",
        type: "success",
        color: "bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200"
      };
    } else {
      const requiredScore = 70; // Based on your backend requirements
      const deficit = requiredScore - score;
      return {
        message: `Need ${deficit.toFixed(2)}% more to unlock next milestone`,
        type: "warning",
        color: "bg-orange-100 dark:bg-orange-900 text-orange-800 dark:text-green-200"
      };
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white dark:bg-gray-900 text-black dark:text-white flex flex-col items-center justify-center">
        <div className="text-lg">Loading results...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 text-black dark:text-white flex flex-col items-center py-8 px-4">
      {/* Header */}
      <header className="w-full max-w-2xl flex items-center justify-between mb-8">
        <Link href="/dashboard" className="flex items-center gap-1 px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-400" tabIndex={0} aria-label="Back to Dashboard">
          <ArrowLeft className="w-4 h-4" /> Dashboard
        </Link>
        <div className="flex gap-2">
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

      {/* Results Content */}
      <div className="w-full max-w-2xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Quiz Results</h1>
          {milestoneName && (
            <p className="text-lg text-gray-600 dark:text-gray-400">{milestoneName}</p>
          )}
        </div>

        {/* Score Display */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 mb-6 border dark:border-gray-700">
          <div className="text-center">
            <div className={`text-6xl font-bold mb-4 ${getScoreColor(percentage)}`}>
              {parseFloat(percentage).toFixed(2)}%
            </div>
            <div className="text-lg mb-6">{getScoreMessage(parseFloat(percentage).toFixed(2))}</div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="flex items-center justify-center gap-2 p-4 bg-gray-100 dark:bg-gray-700 rounded-lg">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <div>
                  <div className="font-semibold">{correct}/{total}</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Correct Answers</div>
                </div>
              </div>
              
              <div className="flex items-center justify-center gap-2 p-4 bg-gray-100 dark:bg-gray-700 rounded-lg">
                <BarChart3 className="w-5 h-5 text-blue-600" />
                <div>
                  <div className="font-semibold">{answered}/{total}</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Questions Answered</div>
                </div>
              </div>
              
              <div className="flex items-center justify-center gap-2 p-4 bg-gray-100 dark:bg-gray-700 rounded-lg">
                <Clock className="w-5 h-5 text-purple-600" />
                <div>
                  <div className="font-semibold">{formatDuration(duration)}</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Time Taken</div>
                </div>
              </div>
            </div>

            {/* Additional Information */}
            {(sessionId || badge || nextUnlocked) && (
              <div className="border-t pt-6 space-y-4">
                {sessionId && (
                  <div className="text-center">
                    <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Session ID</div>
                    <div className="font-mono text-xs bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">
                      {sessionId}
                    </div>
                  </div>
                )}
                
                {badge && badge !== 'None' && (
                  <div className="text-center">
                    <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">Badge Earned</div>
                    <div className="inline-flex items-center gap-2 px-4 py-2 bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200 rounded-full">
                      <span className="text-lg">🏆</span>
                      <span className="font-semibold">{badge}</span>
                    </div>
                  </div>
                )}
                
                {/* Milestone Unlock Status - Based on actual score */}
                <div className="text-center">
                  <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full ${getUnlockMessage().color}`}>
                    {shouldUnlockNextMilestone() ? (
                      <CheckCircle className="w-5 h-5" />
                    ) : (
                      <span className="text-lg">⚠️</span>
                    )}
                    <span className="font-semibold">{getUnlockMessage().message}</span>
                  </div>
                  
                  {/* Additional milestone info */}
                  <div className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                    {shouldUnlockNextMilestone() ? (
                      "You can now access the next milestone in your learning path."
                    ) : (
                      "Complete this milestone with 75% or higher to unlock the next one."
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 justify-center">
          <Link href="/dashboard" className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold">
            Back to Dashboard
          </Link>
          <Link href="/milestones" className="px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 font-semibold">
            Take Another Quiz
          </Link>
        </div>
      </div>
    </div>
  );
};

// Main page component with Suspense boundary
const QuizResultsPage = () => {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-white dark:bg-gray-900 text-black dark:text-white flex flex-col items-center justify-center">
        <div className="text-lg">Loading results...</div>
      </div>
    }>
      <QuizResultsContent />
    </Suspense>
  );
};

export default QuizResultsPage; 