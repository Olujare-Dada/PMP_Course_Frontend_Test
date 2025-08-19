"use client";
import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2, XCircle, CheckCircle, Eye, EyeOff } from "lucide-react";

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

// Component that uses search params
const ResetPasswordContent = () => {
  const [form, setForm] = useState({ password: "", confirm: "" });
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState({ message: "", type: "success" });
  const [success, setSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [token, setToken] = useState("");
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const tokenParam = searchParams.get("token");
    if (!tokenParam) {
      setToast({ message: "Invalid reset link. Please request a new password reset.", type: "error" });
    } else {
      setToken(tokenParam);
    }
  }, [searchParams]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setToast({ message: "", type: "success" });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.password || !form.confirm) {
      setToast({ message: "All fields are required.", type: "error" });
      return;
    }
    if (form.password !== form.confirm) {
      setToast({ message: "Passwords do not match.", type: "error" });
      return;
    }
    if (form.password.length < 6) {
      setToast({ message: "Password must be at least 6 characters long.", type: "error" });
      return;
    }
    setLoading(true);
    setToast({ message: "", type: "success" });
    try {
      const res = await fetch("https://pmp-course-backend.onrender.com/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          token: token,
          new_password: form.password 
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setToast({ message: data.detail || "Failed to reset password.", type: "error" });
      } else {
        setToast({ message: data.message || "Password reset successfully!", type: "success" });
        setSuccess(true);
        setTimeout(() => {
          router.replace("/login");
        }, 2000);
      }
    } catch (err) {
      setToast({ message: "Network error. Please try again.", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="min-h-screen text-black bg-white flex flex-col">
        <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: "", type: "success" })} />
        <main className="flex-1 flex flex-col items-center justify-center px-4 py-12">
          <div className="w-full max-w-md bg-white rounded-lg shadow p-8 flex flex-col gap-6 border text-center">
            <XCircle className="w-16 h-16 text-red-600 mx-auto mb-4" />
            <h1 className="text-2xl font-bold mb-2">Invalid Reset Link</h1>
            <p className="text-gray-600 mb-4">
              This password reset link is invalid or has expired. Please request a new password reset.
            </p>
            <Link href="/forgot-password" className="bg-blue-600 text-white px-6 py-2 rounded font-semibold hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-400" tabIndex={0} aria-label="Request New Reset">
              Request New Reset
            </Link>
          </div>
        </main>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen text-black bg-white flex flex-col">
        <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: "", type: "success" })} />
        <main className="flex-1 flex flex-col items-center justify-center px-4 py-12">
          <div className="w-full max-w-md bg-white rounded-lg shadow p-8 flex flex-col gap-6 border text-center">
            <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
            <h1 className="text-2xl font-bold mb-2">Password Reset Successfully!</h1>
            <p className="text-gray-600 mb-4">
              Your password has been reset successfully. You will be redirected to the login page shortly.
            </p>
            <div className="text-sm text-gray-500">
              Redirecting to login...
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen text-black bg-white flex flex-col">
      <Toast message={toast.message} type={toast.type} onClose={() => setToast({ message: "", type: "success" })} />
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-white rounded-lg shadow p-8 flex flex-col gap-6 border">
          <h1 className="text-2xl font-bold mb-2 text-center">Reset Your Password</h1>
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <label className="flex flex-col gap-1">
              <span className="font-medium">New Password</span>
              <div className="relative">
                <input 
                  name="password" 
                  type={showPassword ? "text" : "password"} 
                  autoComplete="new-password" 
                  className="border rounded px-3 py-2 pr-10 w-full focus:outline-none focus:ring-2 focus:ring-blue-400" 
                  value={form.password} 
                  onChange={handleChange} 
                  required 
                  aria-label="New Password" 
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  tabIndex={0}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-medium">Confirm New Password</span>
              <div className="relative">
                <input 
                  name="confirm" 
                  type={showConfirm ? "text" : "password"} 
                  autoComplete="new-password" 
                  className="border rounded px-3 py-2 pr-10 w-full focus:outline-none focus:ring-2 focus:ring-blue-400" 
                  value={form.confirm} 
                  onChange={handleChange} 
                  required 
                  aria-label="Confirm New Password" 
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  tabIndex={0}
                  aria-label={showConfirm ? "Hide password" : "Show password"}
                >
                  {showConfirm ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </label>
            <button 
              type="submit" 
              className="cursor-pointer bg-black text-white px-6 py-2 rounded font-semibold text-lg hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-400 flex items-center justify-center" 
              tabIndex={0} 
              aria-label="Reset Password" 
              disabled={loading}
            >
              {loading && <Loader2 className="w-5 h-5 mr-2 animate-spin" />} Reset Password
            </button>
          </form>
          <div className="text-center text-sm mt-2">
            <Link href="/login" className="text-blue-600 hover:underline">Back to Login</Link>
          </div>
        </div>
      </main>
    </div>
  );
};

// Main page component with Suspense boundary
const ResetPasswordPage = () => {
  return (
    <Suspense fallback={
      <div className="min-h-screen text-black bg-white flex flex-col items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    }>
      <ResetPasswordContent />
    </Suspense>
  );
};

export default ResetPasswordPage; 