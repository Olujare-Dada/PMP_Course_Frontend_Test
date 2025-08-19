"use client";
import React, { useState, useEffect, useRef } from "react";
import { LogOut, Edit, Bell, Moon, Sun, Trash2, Key, ChevronDown, ChevronUp, User as UserIcon, X, Image as ImageIcon, Phone, Loader2, XCircle, CheckCircle, AlertTriangle } from "lucide-react";
import { useTheme } from "../providers/ThemeProvider";
import Link from "next/link";
import { useAuth } from "../../hooks/useAuth";
import { profileAPI } from "../../utils/api";

const defaultUser = {
  first_name: "Jane",
  last_name: "Doe",
  email: "jane.doe@email.com",
  phone: "",
  joined: "2023-01-15",
  avatarUrl: "",
};

const ProfilePage = () => {
  const { user: authUser, sessionStatus, logout, forceLogoutOthers, loading: authLoading } = useAuth();
  const [user, setUser] = useState(defaultUser);
  const [showPreferences, setShowPreferences] = useState(false);
  const [showDanger, setShowDanger] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [editOpen, setEditOpen] = useState(false);
  const [editForm, setEditForm] = useState(user);
  const [profilePicName, setProfilePicName] = useState("");
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState({ message: "", type: "success" });
  const [sessionActionLoading, setSessionActionLoading] = useState(false);
  const modalRef = useRef(null);
  const { theme, toggleTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  // Update user data when auth user changes
  useEffect(() => {
    if (authUser) {
      setUser({
        first_name: authUser.first_name || "",
        last_name: authUser.last_name || "",
        email: authUser.email || "",
        phone: authUser.phone_number || "",
        joined: authUser.created_at
          ? new Date(authUser.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
          : "",
        profile_picture: authUser.profile_picture || "",
      });
      setEditForm({
        first_name: authUser.first_name || "",
        last_name: authUser.last_name || "",
        email: authUser.email || "",
        phone: authUser.phone_number || "",
      });
      setLoading(false);
    }
  }, [authUser]);

  // Fetch additional profile info from backend if needed
  useEffect(() => {
    if (!authUser) return;
    
    // Use the user data from auth context instead of making additional API calls
    // This prevents the CORS and endpoint issues
    setUser({
      first_name: authUser.first_name || "",
      last_name: authUser.last_name || "",
      email: authUser.email || "",
      phone: authUser.phone_number || "",
      joined: authUser.created_at
        ? new Date(authUser.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
        : "",
      profile_picture: authUser.profile_picture || "",
    });
    setEditForm({
      first_name: authUser.first_name || "",
      last_name: authUser.last_name || "",
      email: authUser.email || "",
      phone: authUser.phone_number || "",
    });
    setLoading(false);
  }, [authUser]);

  // Modal close on outside click or Escape
  useEffect(() => {
    if (!editOpen) return;
    const handleKey = (e) => {
      if (e.key === "Escape") setEditOpen(false);
    };
    const handleClick = (e) => {
      if (modalRef.current && !modalRef.current.contains(e.target)) setEditOpen(false);
    };
    document.addEventListener("keydown", handleKey);
    document.addEventListener("mousedown", handleClick);
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.removeEventListener("mousedown", handleClick);
    };
  }, [editOpen]);

  const handleLogout = async () => {
    await logout();
  };

  const handleForceLogoutOthers = async () => {
    setSessionActionLoading(true);
    try {
      const result = await forceLogoutOthers();
      setToast({ 
        message: result.message || "Other sessions logged out successfully", 
        type: "success" 
      });
    } catch (error) {
      setToast({ 
        message: error.message || "Failed to logout other sessions", 
        type: "error" 
      });
    } finally {
      setSessionActionLoading(false);
    }
  };
  const handleEditProfile = () => {
    setEditForm(user);
    setProfilePicName("");
    setEditOpen(true);
  };
  const handleDeleteAccount = () => {
    alert("Account deleted (mock)");
  };
  const handleResetPassword = () => {
    window.location.href = "/forgot-password";
  };
  const handleTogglePreferences = () => setShowPreferences((v) => !v);
  const handleToggleDanger = () => setShowDanger((v) => !v);

  // Edit modal handlers
  const handleEditChange = (e) => {
    setEditForm({ ...editForm, [e.target.name]: e.target.value });
  };
  const handleEditFile = (e) => {
    const file = e.target.files[0];
    setEditForm({ ...editForm, profilePicFile: file });
    setProfilePicName(file ? file.name : "");
  };
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // For now, just update local state to avoid API issues
      // In the future, you can implement proper profile update API calls
      setUser({
        ...user,
        first_name: editForm.first_name,
        last_name: editForm.last_name,
        email: editForm.email,
        phone: editForm.phone,
        profile_picture: editForm.profilePicFile ? URL.createObjectURL(editForm.profilePicFile) : user.profile_picture,
      });
      
      setEditForm({
        ...editForm,
        profilePicFile: null,
      });
      setProfilePicName("");
      setEditOpen(false);
      setToast({ message: "Profile updated successfully! (Local update)", type: "success" });
    } catch (err) {
      setToast({ message: err.message || "Failed to update profile.", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveProfilePicture = async () => {
    try {
      // For now, just update local state to avoid API issues
      // In the future, you can implement proper profile picture removal API calls
      setUser((prev) => ({ ...prev, profile_picture: '' }));
      setEditForm((prev) => ({ ...prev, profilePicFile: null }));
      setProfilePicName('');
      setToast({ message: 'Profile picture removed. (Local update)', type: 'success' });
    } catch (err) {
      setToast({ message: err.message || 'Failed to remove profile picture.', type: 'error' });
    }
  };

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900 text-black dark:text-white flex flex-col items-center py-8 px-4">
      {toast.message && (
        <div className={`fixed top-4 left-1/2 transform -translate-x-1/2 z-50 px-4 py-2 rounded shadow-lg flex items-center gap-2 text-white ${toast.type === 'success' ? 'bg-green-600' : 'bg-red-600'}`} role="alert">
          {toast.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
          <span>{toast.message}</span>
          <button onClick={() => setToast({ message: "", type: "success" })} className="ml-2 text-white hover:text-gray-200 focus:outline-none">&times;</button>
        </div>
      )}
      {loading ? (
        <div className="flex flex-col items-center justify-center min-h-[60vh]">
          <Loader2 className="w-12 h-12 animate-spin text-blue-600 mb-4" />
          <span className="text-lg font-semibold">Loading profile...</span>
        </div>
      ) : (
        <>
          {/* Profile Header */}
          <div className="w-full max-w-2xl flex flex-col sm:flex-row items-start justify-between gap-6 mb-8">
            <div className="flex items-center gap-4 flex-shrink-0">
              {mounted && user.profile_picture ? (
                <img src={user.profile_picture} alt="Profile avatar" className="w-20 h-20 rounded-full object-cover border" />
              ) : (
                <div className="w-20 h-20 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-3xl font-bold text-gray-600 dark:text-gray-300 border">
                  <UserIcon className="w-10 h-10" aria-label="User avatar" />
                </div>
              )}
              <div className="min-w-0">
                <div className="text-2xl font-bold break-words">{user.first_name} {user.last_name}</div>
              </div>
            </div>
            <div className="flex gap-2 flex-shrink-0">
              <Link href="/dashboard" className="flex items-center gap-1 px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-400 whitespace-nowrap" tabIndex={0} aria-label="Go to Dashboard">
                Dashboard
              </Link>
              <button
                className="hover:cursor-pointer flex items-center gap-1 px-4 py-2 rounded bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-400 whitespace-nowrap"
                onClick={handleEditProfile}
                tabIndex={0}
                aria-label="Edit Profile"
              >
                <Edit className="w-4 h-4" /> Edit Profile
              </button>
              <button
                className="hover:cursor-pointer flex items-center gap-1 px-4 py-2 rounded bg-black dark:bg-white dark:text-black text-white hover:bg-gray-700 dark:hover:bg-gray-200 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-400 whitespace-nowrap"
                onClick={handleLogout}
                tabIndex={0}
                aria-label="Logout"
              >
                <LogOut className="w-4 h-4" /> Logout
              </button>
            </div>
          </div>

          {/* Account Info Card */}
          <div className="w-full max-w-2xl bg-white dark:bg-gray-800 rounded-lg shadow p-6 mb-8 border dark:border-gray-700">
            <h2 className="text-lg font-semibold mb-4">Account Info</h2>
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2"><span className="font-medium w-32">Email:</span> <span>{user.email}</span></div>
              <div className="flex items-center gap-2"><span className="font-medium w-32">Phone:</span> <span>{user.phone || <span className="text-gray-400">(not set)</span>}</span></div>
              <div className="flex items-center gap-2"><span className="font-medium w-32">Joined:</span> <span>{user.joined}</span></div>
            </div>
          </div>

          {/* Preferences (optional) */}
          <div className="w-full max-w-2xl mb-8">
            <button
              type="button"
              className="hover:cursor-pointer w-full flex items-center justify-between px-4 py-3 font-medium text-left bg-gray-50 dark:bg-gray-800 rounded-t focus:outline-none focus:ring-2 focus:ring-blue-400"
              onClick={handleTogglePreferences}
              aria-expanded={showPreferences}
              aria-controls="preferences-section"
            >
              <span className="flex items-center gap-2"><Bell className="w-5 h-5" /> Preferences</span>
              {showPreferences ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
            </button>
            {showPreferences && (
              <div id="preferences-section" className="bg-white dark:bg-gray-900 border dark:border-gray-700 rounded-b px-4 py-4 flex flex-col gap-4">
                <label className="hover:cursor-pointer flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={notifications}
                    onChange={() => setNotifications((v) => !v)}
                    className="accent-blue-600 w-4 h-4"
                    aria-label="Enable notifications"
                  />
                  <span>Enable notifications</span>
                </label>
                <label className="hover:cursor-pointer flex items-center gap-2">
                  <span>Theme:</span>
                  <button
                    type="button"
                    className="flex items-center gap-1 px-3 py-1 rounded bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-400"
                    onClick={toggleTheme}
                    aria-label="Toggle theme"
                  >
                    {theme === "light" ? <><Sun className="w-4 h-4" /> Light</> : <><Moon className="w-4 h-4" /> Dark</>}
                  </button>
                </label>
              </div>
            )}
          </div>

          {/* Danger Zone (optional) */}
          <div className="w-full max-w-2xl mb-8">
            <button
              type="button"
              className="hover:cursor-pointer w-full flex items-center justify-between px-4 py-3 font-medium text-left bg-red-50 dark:bg-red-900 text-red-700 dark:text-red-300 rounded-t focus:outline-none focus:ring-2 focus:ring-red-400"
              onClick={handleToggleDanger}
              aria-expanded={showDanger}
              aria-controls="danger-section"
            >
              <span className="flex items-center gap-2"><Trash2 className="w-5 h-5" /> Danger Zone</span>
              {showDanger ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
            </button>
            {showDanger && (
              <div id="danger-section" className="bg-white dark:bg-gray-900 border dark:border-gray-700 rounded-b px-4 py-4 flex flex-col gap-4">
                <button
                  className="hover:cursor-pointer flex items-center gap-2 px-4 py-2 rounded bg-red-600 text-white hover:bg-red-700 font-semibold focus:outline-none focus:ring-2 focus:ring-red-400"
                  onClick={handleDeleteAccount}
                  aria-label="Delete account"
                >
                  <Trash2 className="w-4 h-4" /> Delete Account
                </button>
                <button
                  className="hover:cursor-pointer flex items-center gap-2 px-4 py-2 rounded bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 font-semibold focus:outline-none focus:ring-2 focus:ring-blue-400"
                  onClick={handleResetPassword}
                  aria-label="Reset password"
                >
                  <Key className="w-4 h-4" /> Reset Password
                </button>
              </div>
            )}
          </div>

          {/* Session Management */}
          <div className="w-full max-w-2xl mb-8">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6 border dark:border-gray-700">
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-orange-500" />
                Session Management
              </h2>
              
              {sessionStatus && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <div className="flex items-center gap-2">
                      <div className={`w-3 h-3 rounded-full ${sessionStatus.session_valid ? 'bg-green-500' : 'bg-red-500'}`}></div>
                      <span className="font-medium">Session Status</span>
                    </div>
                    <span className={`px-2 py-1 rounded text-sm font-medium ${
                      sessionStatus.session_valid 
                        ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' 
                        : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                    }`}>
                      {sessionStatus.session_valid ? 'Active' : 'Invalid'}
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                      <div className="text-sm text-gray-600 dark:text-gray-400">Active Sessions</div>
                      <div className="text-lg font-semibold text-blue-600 dark:text-blue-400">
                        {sessionStatus.active_sessions || 0}
                      </div>
                    </div>
                    
                    <div className="p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                      <div className="text-sm text-gray-600 dark:text-gray-400">User ID</div>
                      <div className="text-lg font-semibold text-purple-600 dark:text-purple-400">
                        {sessionStatus.user_id}
                      </div>
                    </div>
                  </div>
                  
                  {sessionStatus.active_sessions > 1 && (
                    <div className="p-4 bg-orange-50 dark:bg-orange-900/20 border border-orange-200 dark:border-orange-800 rounded-lg">
                      <div className="flex items-start gap-3">
                        <AlertTriangle className="w-5 h-5 text-orange-500 mt-0.5 flex-shrink-0" />
                        <div className="flex-1">
                          <div className="font-medium text-orange-800 dark:text-orange-200 mb-2">
                            Multiple Active Sessions Detected
                          </div>
                          <div className="text-sm text-orange-700 dark:text-orange-300 mb-3">
                            You have {sessionStatus.active_sessions} active sessions. This could indicate that you&apos;re logged in on multiple devices or browsers.
                          </div>
                          <button
                            onClick={handleForceLogoutOthers}
                            disabled={sessionActionLoading}
                            className="flex items-center gap-2 px-4 py-2 bg-orange-600 text-white rounded hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-orange-400 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {sessionActionLoading ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <LogOut className="w-4 h-4" />
                            )}
                            Force Logout Other Sessions
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
              
              {!sessionStatus && !authLoading && (
                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                  <AlertTriangle className="w-12 h-12 mx-auto mb-4 text-gray-300 dark:text-gray-600" />
                  <p>Session information unavailable</p>
                </div>
              )}
              
              {authLoading && (
                <div className="text-center py-8">
                  <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-blue-600" />
                  <p className="text-gray-500 dark:text-gray-400">Loading session information...</p>
                </div>
              )}
            </div>
          </div>

          {/* Edit Profile Modal */}
          {editOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
              <div ref={modalRef} className="bg-white dark:bg-gray-900 rounded-lg shadow-lg p-8 w-full max-w-md relative animate-fade-in">
                <button
                  className="hover:cursor-pointer absolute top-3 right-3 p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-800 focus:outline-none"
                  onClick={() => setEditOpen(false)}
                  aria-label="Close edit profile"
                >
                  <X className="w-5 h-5" />
                </button>
                <h2 className="text-xl font-bold mb-4">Edit Profile</h2>
                <form className="flex flex-col gap-4" onSubmit={handleSaveProfile}>
                  <label className="flex flex-col gap-1">
                    <span className="font-medium">Firstname</span>
                    <input name="first_name" type="text" className="border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400 dark:bg-gray-800" value={editForm.first_name} onChange={handleEditChange} required aria-label="Firstname" />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-medium">Lastname</span>
                    <input name="last_name" type="text" className="border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400 dark:bg-gray-800" value={editForm.last_name} onChange={handleEditChange} required aria-label="Lastname" />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-medium">Email</span>
                    <input name="email" type="email" className="border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400 dark:bg-gray-800" value={editForm.email} onChange={handleEditChange} required aria-label="Email" />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-medium flex items-center gap-1"><Phone className="w-4 h-4" /> Phone</span>
                    <input name="phone" type="tel" className="border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400 dark:bg-gray-800" value={editForm.phone} onChange={handleEditChange} aria-label="Phone (optional)" />
                  </label>
                  <label className="flex flex-col gap-1">
                    <span className="font-medium flex items-center gap-1"><ImageIcon className="w-4 h-4" /> Profile Picture</span>
                    <input name="profile_picture" type="file" accept="image/*" className="hover:cursor-pointer block w-full text-sm text-gray-600 file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-gray-200 file:text-gray-700 hover:file:bg-gray-300 dark:bg-gray-800" onChange={handleEditFile} aria-label="Profile Picture (optional)" />
                    {profilePicName && <span className="text-xs text-gray-500 mt-1">Selected: {profilePicName}</span>}
                  </label>
                  {(user.profile_picture || editForm.profilePicFile) && (
                    <button
                      type="button"
                      className="mt-2 text-red-600 hover:underline text-sm hover:cursor-pointer"
                      onClick={handleRemoveProfilePicture}
                      aria-label="Remove Profile Picture"
                    >
                      Remove Profile Picture
                    </button>
                  )}
                  <button type="submit" className="hover:cursor-pointer bg-black dark:bg-white dark:text-black text-white px-6 py-2 rounded font-semibold text-lg hover:bg-gray-700 dark:hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-400 mt-2">Save</button>
                </form>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ProfilePage; 