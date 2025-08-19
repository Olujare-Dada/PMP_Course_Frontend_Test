"use client";
import React from "react";
import { useAuth } from "../../hooks/useAuth";
import { SessionStatus } from "../../components/SessionStatus";

export default function TestAuthPage() {
  const { user, sessionStatus, loading, isAuthenticated, logout, forceLogoutOthers } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-white dark:bg-gray-900 text-black dark:text-white flex flex-col items-center justify-center">
        <div className="text-lg">Loading authentication state...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 text-black dark:text-white flex flex-col items-center py-8 px-4">
      <div className="w-full max-w-2xl">
        <h1 className="text-3xl font-bold text-center mb-8">Authentication Test Page</h1>
        
        <div className="space-y-6">
          {/* Authentication Status */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border dark:border-gray-700">
            <h2 className="text-xl font-semibold mb-4">Authentication Status</h2>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span>Is Authenticated:</span>
                <span className={`font-medium ${isAuthenticated ? 'text-green-600' : 'text-red-600'}`}>
                  {isAuthenticated ? 'Yes' : 'No'}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Loading:</span>
                <span>{loading ? 'Yes' : 'No'}</span>
              </div>
            </div>
          </div>

          {/* User Information */}
          {user && (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border dark:border-gray-700">
              <h2 className="text-xl font-semibold mb-4">User Information</h2>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>User ID:</span>
                  <span className="font-mono">{user.user_id}</span>
                </div>
                <div className="flex justify-between">
                  <span>Name:</span>
                  <span>{user.first_name} {user.last_name}</span>
                </div>
                <div className="flex justify-between">
                  <span>Email:</span>
                  <span>{user.email}</span>
                </div>
                <div className="flex justify-between">
                  <span>Email Verified:</span>
                  <span>{user.email_verified ? 'Yes' : 'No'}</span>
                </div>
                <div className="flex justify-between">
                  <span>Created At:</span>
                  <span>{user.created_at}</span>
                </div>
              </div>
            </div>
          )}

          {/* Session Status */}
          {sessionStatus && (
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border dark:border-gray-700">
              <h2 className="text-xl font-semibold mb-4">Session Status</h2>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Session Valid:</span>
                  <span className={`font-medium ${sessionStatus.session_valid ? 'text-green-600' : 'text-red-600'}`}>
                    {sessionStatus.session_valid ? 'Yes' : 'No'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Active Sessions:</span>
                  <span>{sessionStatus.active_sessions}</span>
                </div>
                <div className="flex justify-between">
                  <span>User ID:</span>
                  <span className="font-mono">{sessionStatus.user_id}</span>
                </div>
                <div className="flex justify-between">
                  <span>Email:</span>
                  <span>{sessionStatus.email}</span>
                </div>
              </div>
            </div>
          )}

          {/* Session Status Component */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border dark:border-gray-700">
            <h2 className="text-xl font-semibold mb-4">Session Status Component</h2>
            <SessionStatus />
          </div>

          {/* Actions */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border dark:border-gray-700">
            <h2 className="text-xl font-semibold mb-4">Actions</h2>
            <div className="flex gap-4">
              <button
                onClick={logout}
                className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-400"
              >
                Logout
              </button>
              {sessionStatus?.active_sessions > 1 && (
                <button
                  onClick={forceLogoutOthers}
                  className="px-4 py-2 bg-orange-600 text-white rounded hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-orange-400"
                >
                  Force Logout Others
                </button>
              )}
            </div>
          </div>

          {/* Raw Data */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border dark:border-gray-700">
            <h2 className="text-xl font-semibold mb-4">Raw Data</h2>
            <details className="space-y-2">
              <summary className="cursor-pointer font-medium">User Object</summary>
              <pre className="bg-gray-100 dark:bg-gray-700 p-4 rounded text-sm overflow-auto">
                {JSON.stringify(user, null, 2)}
              </pre>
            </details>
            <details className="space-y-2 mt-4">
              <summary className="cursor-pointer font-medium">Session Status Object</summary>
              <pre className="bg-gray-100 dark:bg-gray-700 p-4 rounded text-sm overflow-auto">
                {JSON.stringify(sessionStatus, null, 2)}
              </pre>
            </details>
          </div>
        </div>
      </div>
    </div>
  );
} 