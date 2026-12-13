"use client";

import React from "react";
import { useAuth } from "../hooks/use-auth";
import { Navbar } from "../components/Navbar";
import { Login } from "../components/Login";
import { AdminDashboard } from "../components/AdminDashboard";
import { StudentDashboard } from "../components/StudentDashboard";
import { Testimonials } from "../components/Testimonials";
import { MadeWithDyad } from "@/components/made-with-dyad";
import { FeedbackSupport } from "../components/FeedbackSupport";

const Index = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-slate-950 flex flex-col transition-colors">
      {/* Navigation Bar */}
      <Navbar />

      {/* Main Content Area */}
      <main className="flex-1">
        {!user ? (
          <div className="space-y-12">
            <Login />
            <div className="container mx-auto px-6 max-w-6xl">
              <Testimonials />
            </div>
          </div>
        ) : user.role === "admin" ? (
          <AdminDashboard />
        ) : (
          <StudentDashboard />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-100 dark:border-slate-800 py-6 bg-white dark:bg-slate-900 transition-colors">
        <div className="container mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-col items-center sm:items-start gap-1">
            <p className="text-xs text-slate-400 dark:text-slate-500">
              &copy; {new Date().getFullYear()} Vedic Math Learning. All rights reserved.
            </p>
            <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
              Created by Engr. Caed Mark
            </p>
          </div>
          
          <div className="flex items-center gap-4">
            {/* Feedback & Support button in footer for easy access */}
            <FeedbackSupport />
            <MadeWithDyad />
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;