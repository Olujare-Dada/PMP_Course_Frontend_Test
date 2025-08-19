"use client";
import React, { useEffect } from "react";
import { CheckCircle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function EmailVerifiedPage() {
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => {
      router.replace("/login");
    }, 3000);
    return () => clearTimeout(timer);
  }, [router]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white dark:bg-gray-900 text-black dark:text-white px-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-8 flex flex-col items-center border dark:border-gray-700 max-w-md w-full">
        <CheckCircle className="w-16 h-16 text-green-600 mb-4" />
        <h1 className="text-2xl font-bold mb-2 text-center">Email Verified!</h1>
        <p className="text-center text-gray-600 dark:text-gray-300 mb-6">
          Your email is already verified. You can now log in to your account.
        </p>
        <Link href="/login" className="mt-4 px-6 py-2 rounded bg-blue-600 text-white font-semibold hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400">
          Go to Login
        </Link>
        <p className="text-xs text-gray-400 mt-2">Redirecting to login in 3 seconds...</p>
      </div>
    </div>
  );
} 