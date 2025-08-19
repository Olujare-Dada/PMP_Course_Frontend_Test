"use client";
import React from "react";
import { XCircle } from "lucide-react";
import Link from "next/link";

export default function ExpiredTokenPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white dark:bg-gray-900 text-black dark:text-white px-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-8 flex flex-col items-center border dark:border-gray-700 max-w-md w-full">
        <XCircle className="w-16 h-16 text-red-600 mb-4" />
        <h1 className="text-2xl font-bold mb-2 text-center">Invalid or Expired Link</h1>
        <p className="text-center text-gray-600 dark:text-gray-300 mb-6">
          The verification link is invalid or has expired. Please try signing up again or contact support.
        </p>
        <Link href="/signup" className="mt-4 px-6 py-2 rounded bg-blue-600 text-white font-semibold hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400">
          Go to Signup
        </Link>
      </div>
    </div>
  );
} 