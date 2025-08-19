"use client";
import React from "react";
import { MailCheck } from "lucide-react";
import Link from "next/link";

export default function VerifyEmailPage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white dark:bg-gray-900 text-black dark:text-white px-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-8 flex flex-col items-center border dark:border-gray-700 max-w-md w-full">
        <MailCheck className="w-16 h-16 text-blue-600 mb-4" />
        <h1 className="text-2xl font-bold mb-2 text-center">Verify Your Email</h1>
        <p className="text-center text-gray-600 dark:text-gray-300 mb-6">
          We’ve sent a verification link to your email address. Please check your inbox and click the link to activate your account.
        </p>
        <Link href="/login" className="mt-4 px-6 py-2 rounded bg-blue-600 text-white font-semibold hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400">
          Back to Login
        </Link>
      </div>
    </div>
  );
}
