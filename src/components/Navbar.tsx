"use client";

import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/use-auth";
import { Button } from "@/components/ui/button";
import { LogOut, BookOpen, Shield, User, Sparkles, Zap, Trophy } from "lucide-react";
import { FeedbackSupport } from "./FeedbackSupport";
import { ThemeToggle } from "./ThemeToggle";

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  if (!user) return null;

  return (
    <header className="border-b border-slate-100 dark:border-slate-800 bg-white/80 dark:bg-slate-950/80 backdrop-blur-md sticky top-0 z-50 transition-colors">
      <div className="container mx-auto px-6 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate("/")}>
          <div className="bg-indigo-600 text-white p-2.5 rounded-2xl shadow-md shadow-indigo-100 dark:shadow-none flex items-center justify-center">
            <BookOpen className="h-5 w-5" />
          </div>
          <span className="font-extrabold text-xl tracking-tight text-slate-900 dark:text-white">
            Vedic Math <span className="text-indigo-600 dark:text-indigo-400">Learning</span>
          </span>
        </div>

        <div className="flex items-center gap-3">
          {/* Speed Challenge Link */}
          {location.pathname !== "/speed-challenge" && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("/speed-challenge")}
              className="text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/30 gap-1.5 rounded-2xl px-3.5 h-10 font-bold transition-all"
            >
              <Zap className="h-4 w-4 text-amber-500 fill-amber-500" />
              <span className="hidden sm:inline">Speed Challenge</span>
              <span className="sm:hidden">Speed</span>
            </Button>
          )}

          {/* About the Author Link */}
          {location.pathname !== "/about-author" && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("/about-author")}
              className="text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 gap-1.5 rounded-2xl px-4 h-10 font-bold transition-all"
            >
              <Sparkles className="h-4 w-4 text-amber-500 animate-pulse" />
              <span className="hidden md:inline">About the Author</span>
              <span className="md:hidden">Author</span>
            </Button>
          )}

          <div className="hidden md:flex items-center gap-2 px-4 py-2 rounded-2xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 text-slate-700 dark:text-slate-300 text-sm font-semibold">
            {user.role === "admin" ? (
              <>
                <Shield className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                <span>{user.adminData?.name || "Admin Portal"}</span>
              </>
            ) : (
              <>
                <User className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                <span>{user.studentData?.name}</span>
              </>
            )}
          </div>

          {/* Theme Toggle Button */}
          <ThemeToggle />

          {/* Feedback & Support Dialog */}
          <FeedbackSupport />

          <Button
            variant="ghost"
            size="sm"
            onClick={logout}
            className="text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50/50 dark:hover:bg-rose-950/30 gap-2 rounded-2xl px-4 h-10 font-semibold transition-all"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Logout</span>
          </Button>
        </div>
      </div>
    </header>
  );
};