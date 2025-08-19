"use client";
import React from "react";
import { AlertTriangle, LogOut, Loader2 } from "lucide-react";
import { useAuth } from "../hooks/useAuth";

export function SessionStatus({ compact = false }) {
  const { sessionStatus, forceLogoutOthers, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-sm text-gray-500">
        <Loader2 className="w-4 h-4 animate-spin" />
        <span>Checking session...</span>
      </div>
    );
  }

  if (!sessionStatus) {
    return null;
  }

  if (compact) {
    return (
      <div className="flex items-center gap-2 text-sm">
        <div className={`w-2 h-2 rounded-full ${sessionStatus.session_valid ? 'bg-green-500' : 'bg-red-500'}`}></div>
        <span className="text-gray-600 dark:text-gray-400">
          {sessionStatus.active_sessions} session{sessionStatus.active_sessions !== 1 ? 's' : ''}
        </span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-2 text-sm">
        <div className={`w-2 h-2 rounded-full ${sessionStatus.session_valid ? 'bg-green-500' : 'bg-red-500'}`}></div>
        <span className="text-gray-600 dark:text-gray-400">
          {sessionStatus.active_sessions} active session{sessionStatus.active_sessions !== 1 ? 's' : ''}
        </span>
      </div>
      
      {sessionStatus.active_sessions > 1 && (
        <button
          onClick={forceLogoutOthers}
          className="flex items-center gap-1 px-2 py-1 text-xs bg-orange-100 text-orange-700 rounded hover:bg-orange-200 focus:outline-none focus:ring-2 focus:ring-orange-400"
          title="Force logout other sessions"
        >
          <LogOut className="w-3 h-3" />
          Logout Others
        </button>
      )}
      
      {!sessionStatus.session_valid && (
        <div className="flex items-center gap-1 text-xs text-red-600 bg-red-100 px-2 py-1 rounded">
          <AlertTriangle className="w-3 h-3" />
          Session Invalid
        </div>
      )}
    </div>
  );
} 