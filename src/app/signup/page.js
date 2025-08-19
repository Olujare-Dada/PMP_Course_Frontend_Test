"use client";
import React, { useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronUp, Image as ImageIcon, Phone, Loader2, CheckCircle, XCircle, Eye, EyeOff } from "lucide-react";
import { useRouter } from "next/navigation";
import { authAPI } from "../../utils/api";

// Simple Toast component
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

const SignUpPage = () => {
  const [form, setForm] = useState({ first_name: "", last_name: "", email: "", password: "", confirm: "", phone: "", profilePic: null });
  const [error, setError] = useState("");
  const [showOptional, setShowOptional] = useState(false);
  const [profilePicName, setProfilePicName] = useState("");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState({ message: "", type: "success" });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const router = useRouter();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    setForm({ ...form, profilePic: file });
    setProfilePicName(file ? file.name : "");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.first_name || !form.last_name || !form.email || !form.password || !form.confirm) {
      setError("All fields are required.");
      return;
    }
    if (form.password !== form.confirm) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    setError("");
    setToast({ message: "", type: "success" });
    
    // Debug logging
    console.log("🚀 Starting signup process...");
    console.log("📝 Form data:", { 
      first_name: form.first_name, 
      last_name: form.last_name, 
      email: form.email,
      hasPhone: !!form.phone,
      hasProfilePic: !!form.profilePic
    });
    
    try {
      console.log("🌐 Calling signup via authAPI...");
      
      const result = await authAPI.signup({
        first_name: form.first_name,
        last_name: form.last_name,
        email: form.email,
        password: form.password,
        phone: form.phone,
        profilePic: form.profilePic
      });
      
      console.log("✅ Signup successful:", result);
      setToast({ message: "Sign up successful! Please verify your email.", type: "success" });
      setTimeout(() => {
        router.replace("/verify-email");
      }, 1500);
      
    } catch (err) {
      console.error("❌ Signup error:", err);
      setToast({ message: err.message || "Signup failed. Please try again.", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  const handleToggleOptional = () => setShowOptional((v) => !v);
  const handleKeyDownToggle = (e) => {
    if (e.key === "Enter" || e.key === " ") handleToggleOptional();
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
        <form className="w-full max-w-md bg-white rounded-lg shadow p-8 flex flex-col gap-6 border" onSubmit={handleSubmit} aria-label="Sign up form">
          <h1 className="text-2xl font-bold mb-2 text-center">Create your account</h1>
          {error && <div className="text-red-600 text-sm text-center">{error}</div>}
          <label className="flex flex-col gap-1">
            <span className="font-medium">Firstname</span>
            <input name="first_name" type="text" autoComplete="firstname" className="border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400" value={form.first_name} onChange={handleChange} required aria-label="Name" />
          </label>
          <label className="flex flex-col gap-1">
            <span className="font-medium">Lastname</span>
            <input name="last_name" type="text" autoComplete="lastname" className="border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400" value={form.last_name} onChange={handleChange} required aria-label="Name" />
          </label>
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
                autoComplete="new-password" 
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
          <label className="flex flex-col gap-1">
            <span className="font-medium">Confirm Password</span>
            <div className="relative">
              <input 
                name="confirm" 
                type={showConfirm ? "text" : "password"} 
                autoComplete="new-password" 
                className="border rounded px-3 py-2 pr-10 w-full focus:outline-none focus:ring-2 focus:ring-blue-400" 
                value={form.confirm} 
                onChange={handleChange} 
                required 
                aria-label="Confirm Password" 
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

          {/* Optional Dropdown */}
          <div className="border rounded bg-gray-50">
            <button
              type="button"
              className="w-full flex items-center justify-between px-3 py-2 font-medium text-left focus:outline-none focus:ring-2 focus:ring-blue-400"
              onClick={handleToggleOptional}
              onKeyDown={handleKeyDownToggle}
              aria-expanded={showOptional}
              aria-controls="optional-section"
              tabIndex={0}
            >
              <span className="hover:cursor-pointer flex items-center gap-2">Optional: Add phone number and profile picture</span>
              {showOptional ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
            </button>
            {showOptional && (
              <div id="optional-section" className="px-3 pb-3 pt-2 flex flex-col gap-4 animate-fade-in">
                <label className="flex flex-col gap-1">
                  <span className="font-medium flex items-center gap-1"><Phone className="w-4 h-4" /> Phone Number</span>
                  <input name="phone" type="tel" autoComplete="tel" className="border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400" value={form.phone} onChange={handleChange} aria-label="Phone Number (optional)" />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-medium flex items-center gap-1"><ImageIcon className="w-4 h-4" /> Profile Picture</span>
                  <input name="profilePic" type="file" accept="image/*" className="block w-full text-sm text-gray-600 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-gray-200 file:text-gray-700 hover:file:bg-gray-300" onChange={handleFileChange} aria-label="Profile Picture (optional)" />
                  {profilePicName && <span className="text-xs text-gray-500 mt-1">Selected: {profilePicName}</span>}
                </label>
              </div>
            )}
          </div>

          <button type="submit" className="cursor-pointer bg-black text-white px-6 py-2 rounded font-semibold text-lg hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-400 flex items-center justify-center" tabIndex={0} aria-label="Sign Up" disabled={loading}>
            {loading && <Loader2 className="w-5 h-5 mr-2 animate-spin" />} Sign Up
          </button>
          <div className="text-center text-sm mt-2">
            Already have an account? <Link href="/login" className="text-blue-600 hover:underline">Login</Link>
          </div>
        </form>
      </main>
    </div>
  );
};

export default SignUpPage; 