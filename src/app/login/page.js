"use client";
import React, { useState } from "react";
import Link from "next/link";
import { Loader2, XCircle, Eye, EyeOff } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuth } from "../../hooks/useAuth";

function Toast({ message, onClose }) {
  if (!message) return null;
  return (
    <div className="fixed top-4 left-1/2 transform -translate-x-1/2 z-50 px-4 py-2 rounded shadow-lg flex items-center gap-2 text-white bg-red-600" role="alert">
      <XCircle className="w-5 h-5" />
      <span>{message}</span>
      <button onClick={onClose} className="ml-2 text-white hover:text-gray-200 focus:outline-none">&times;</button>
    </div>
  );
}

const LoginPage = () => {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();
  const { login } = useAuth();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) {
      setError("All fields are required.");
      return;
    }
    setLoading(true);
    setError("");
    setToast("");
    
    try {
      await login(form.email, form.password);
      router.replace("/profile");
    } catch (err) {
      setToast(err.message || "Login failed. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen text-black bg-white flex flex-col">
      <Toast message={toast} onClose={() => setToast("")} />
      {/* Header */}
      <header className="w-full flex justify-between items-center px-4 py-2 border-b">
        <span className="text-xl font-bold">PMPTrackr</span>
        <div className="flex gap-2">
          <Link href="/login" className="cursor-pointer px-4 py-1 rounded bg-black text-white text-sm font-medium hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-400" tabIndex={0} aria-label="Login">Login</Link>
          <Link href="/signup" className="cursor-pointer px-4 py-1 rounded text-sm font-medium hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-400" tabIndex={0} aria-label="Sign Up">Sign Up</Link>
        </div>
      </header>
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-12">
        <form className="w-full max-w-md bg-white rounded-lg shadow p-8 flex flex-col gap-6 border" onSubmit={handleSubmit} aria-label="Login form">
          <h1 className="text-2xl font-bold mb-2 text-center">Sign in to your account</h1>
          {error && <div className="text-red-600 text-sm text-center">{error}</div>}
          <label className="flex flex-col gap-1">
            <span className="font-medium">Email</span>
            <input name="email" type="email" autoComplete="email" className="border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400" value={form.email} onChange={handleChange} required aria-label="Email" />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-medium">Password</span>
            <div className="relative">
              <input 
                name="password" 
                type={showPassword ? "text" : "password"} 
                autoComplete="current-password" 
                className="border rounded px-3 py-2 pr-10 w-full focus:outline-none focus:ring-2 focus:ring-blue-400" 
                value={form.password} 
                onChange={handleChange} 
                required 
                aria-label="Password" 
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
          <button type="submit" className="cursor-pointer bg-black text-white px-6 py-2 rounded font-semibold text-lg hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-400 flex items-center justify-center" tabIndex={0} aria-label="Login" disabled={loading}>
            {loading && <Loader2 className="w-5 h-5 mr-2 animate-spin" />} Login
          </button>
          <div className="text-center text-sm mt-2">
            Don&apos;t have an account? <Link href="/signup" className="text-blue-600 hover:underline">Sign Up</Link>
          </div>
        </form>
      </main>
    </div>
  );
};

export default LoginPage; 