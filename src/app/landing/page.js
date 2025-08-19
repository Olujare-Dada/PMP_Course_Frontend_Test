"use client";
import React from "react";
import { CheckCircle, Shield, BarChart3 } from "lucide-react";
import Link from "next/link";

const features = [
  {
    icon: <CheckCircle className="w-8 h-8 text-gray-700" aria-label="Easy Signup & Verification" />,
    title: "Easy Signup & Verification",
    desc: "Sign up, verify your email, and get started in minutes."
  },
  {
    icon: <Shield className="w-8 h-8 text-gray-700" aria-label="Secure Login System" />,
    title: "Secure Login System",
    desc: "Your data is protected with industry-standard security."
  },
  {
    icon: <BarChart3 className="w-8 h-8 text-gray-700" aria-label="Personalized Dashboard" />,
    title: "Personalized Dashboard",
    desc: "Track your progress and growth with a custom dashboard."
  },
];

const LandingPage = () => {
  return (
    <div className="min-h-screen text-black bg-white flex flex-col">
      {/* Header */}
      <header className="w-full flex justify-between items-center px-4 py-2 border-b">
        <span className="text-xl font-bold">PMPTrackr</span>
        <div className="flex gap-2">
          <Link href="/login" className="cursor-pointer px-4 py-1 rounded text-sm font-medium hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-400" tabIndex={0} aria-label="Login">Login</Link>
          <Link href="/signup" className="cursor-pointer px-4 py-1 rounded bg-black text-white text-sm font-medium hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-400" tabIndex={0} aria-label="Sign Up">Sign Up</Link>
        </div>
      </header>

      {/* Hero Section */}
      <section className="flex flex-col items-center justify-center text-center flex-1 py-16 px-4">
        <h1 className="text-4xl sm:text-6xl font-extrabold mb-6 mt-8 max-w-3xl leading-tight">
          Track Your Skills. Verify Your Growth.
        </h1>
        <p className="text-lg text-gray-600 mb-8 max-w-xl">
          Sign up, verify your email, and get started with your personalized dashboard.
        </p>
        <Link
          href="/signup"
          className="cursor-pointer bg-black text-white px-8 py-3 rounded font-semibold text-lg hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-400"
          tabIndex={0}
          aria-label="Get Started"
        >
          Get Started
        </Link>
      </section>

      {/* Features Section */}
      <section className="w-full bg-gray-50 py-16 px-4">
        <h2 className="text-2xl font-bold text-center mb-2">Everything You Need to Succeed</h2>
        <p className="text-center text-gray-600 mb-12">Simple tools to help you prepare for your exams with confidence</p>
        <div className="flex flex-col md:flex-row justify-center items-stretch gap-12 max-w-5xl mx-auto">
          {features.map((feature) => (
            <div key={feature.title} className="flex flex-col items-center flex-1">
              <div className="bg-gray-200 rounded-full p-4 mb-4 flex items-center justify-center">
                {feature.icon}
              </div>
              <h3 className="font-semibold text-lg mb-2 text-center">{feature.title}</h3>
              <p className="text-gray-700 text-center text-sm">{feature.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default LandingPage; 