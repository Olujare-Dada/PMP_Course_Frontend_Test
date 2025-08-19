"use client";
import React, { useState } from "react";
import Link from "next/link";
import { Loader2, XCircle, CheckCircle, ArrowLeft } from "lucide-react";

function Toast({ message, type, onClose }) {
  if (!message) return null;
  return (
    <div className={`fixed top-4 left-1/2 transform -translate-x-1/2 z-50 px-4 py-2 rounded shadow-lg flex items-center gap-2 text-white ${type === 'success' ? 'bg-green-600' : 'bg-red-600'}`} role="alert">
      {type === 'success' ? <CheckCircle className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
      <span>{message}</span>
      <button onClick={onClose} className="ml-2 text-white hover:text-gray-200 focus:outline-none">&times;</button>
    </div>
  );
}

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState({ message: "", type: "success" });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email) {
      setToast({ message: "Please enter your email address.", type: "error" });
      return;
    }
    setLoading(true);
    setToast({ message: "", type: "success" });
    try {
      const res = await fetch("https://pmp-course-backend.onrender.com/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setToast({ message: data.detail || "Failed to send reset email.", type: "error" });
      } else {
        setToast({ message: data.message || "Password reset email sent!", type: "success" });
        setSubmitted(true);
      }
    } catch (err) {
      setToast({ message: "Network error. Please try again.", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen text-black bg-white flex flex-col">
      <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: "", type: "success" })} />
      {/* Header */}
      <header className="w-full flex justify-between items-center px-4 py-2 border-b">
        <span className="text-xl font-bold">PMPTrackr</span>
        <div className="flex gap-2">
          <Link href="/login" className="cursor-pointer px-4 py-1 rounded text-sm font-medium hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-400" tabIndex={0} aria-label="Login">Login</Link>
          <Link href="/signup" className="cursor-pointer px-4 py-1 rounded bg-black text-white text-sm font-medium hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-400" tabIndex={0} aria-label="Sign Up">Sign Up</Link>
        </div>
      </header>
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-white rounded-lg shadow p-8 flex flex-col gap-6 border">
          <Link href="/login" className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-4 w-fit" tabIndex={0} aria-label="Back to Login">
            <ArrowLeft className="w-4 h-4" /> Back to Login
          </Link>
          <h1 className="text-2xl font-bold mb-2 text-center">Reset Password</h1>
          {!submitted ? (
            <>
              <p className="text-gray-600 text-center mb-4">
                Enter your email address and we&apos;ll send you a link to reset your password.
              </p>
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <label className="flex flex-col gap-1">
                  <span className="font-medium font-bold">Email</span>
                  <input 
                    name="email" 
                    type="email" 
                    autoComplete="email" 
                    className="border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400" 
                    value={email} 
                    onChange={(e) => setEmail(e.target.value)} 
                    required 
                    aria-label="Email" 
                  />
                </label>
                <button 
                  type="submit" 
                  className="cursor-pointer bg-black text-white px-6 py-2 rounded font-semibold text-lg hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-400 flex items-center justify-center" 
                  tabIndex={0} 
                  aria-label="Send Reset Email" 
                  disabled={loading}
                >
                  {loading && <Loader2 className="w-5 h-5 mr-2 animate-spin" />} Send Reset Email
                </button>
              </form>
            </>
          ) : (
            <div className="text-center">
              <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
              <h2 className="text-xl font-semibold mb-2">Check Your Email</h2>
              <p className="text-gray-600 mb-4">
                We&apos;ve sent a password reset link to <strong>{email}</strong>. Please check your inbox and click the link to reset your password.
              </p>
              <p className="text-sm text-gray-500 mb-4">
                Don&apos;t see the email? Check your spam folder.
              </p>
              <button 
                onClick={() => setSubmitted(false)} 
                className="text-blue-600 hover:text-blue-700 font-medium"
                tabIndex={0}
                aria-label="Try a different email"
              >
                Try a different email
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default ForgotPasswordPage; 