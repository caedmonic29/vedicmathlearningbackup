"use client";

import React, { useState } from "react";
import { useAuth } from "../hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookOpen, Shield, User, ArrowRight, Sparkles } from "lucide-react";
import { showSuccess, showError } from "../utils/toast";
import { ThemeToggle } from "./ThemeToggle";

export const Login: React.FC = () => {
  const { loginAsAdmin, loginAsStudent } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleStudentLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    const cleanPass = password.trim();

    if (!cleanEmail) {
      showError("Please enter your email address.");
      return;
    }
    setIsLoading(true);
    
    try {
      const success = await loginAsStudent(cleanEmail, cleanPass || "password123");
      setIsLoading(false);
      if (success) {
        showSuccess("Welcome back to your learning portal!");
      } else {
        showError("Invalid student credentials. Try 'juan@student.com' or 'maria@student.com' with 'password123'.");
      }
    } catch (err) {
      setIsLoading(false);
      showError("Failed to connect to the server. Please try again.");
    }
  };

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = adminEmail.trim();

    if (!cleanEmail) {
      showError("Please enter your admin email address.");
      return;
    }
    setIsLoading(true);
    
    setTimeout(() => {
      const success = loginAsAdmin(cleanEmail, adminPassword);
      setIsLoading(false);
      if (success) {
        showSuccess("Welcome to the Admin Control Center!");
      } else {
        showError("Invalid admin credentials.");
      }
    }, 600);
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12 bg-slate-50 dark:bg-slate-950 relative overflow-hidden transition-colors">
      {/* Theme Toggle in top right corner of login screen */}
      <div className="absolute top-6 right-6 z-20">
        <ThemeToggle />
      </div>

      {/* Playful Math Background Elements */}
      <div className="absolute top-12 left-12 text-indigo-200/60 dark:text-indigo-950/40 font-serif text-8xl pointer-events-none select-none hidden md:block">
        π
      </div>
      <div className="absolute bottom-16 right-16 text-violet-200/60 dark:text-violet-950/40 font-mono text-5xl pointer-events-none select-none hidden md:block">
        x² + y² = r²
      </div>
      <div className="absolute top-1/3 right-12 text-purple-200/60 dark:text-purple-950/40 font-serif text-7xl pointer-events-none select-none hidden md:block">
        √2
      </div>
      <div className="absolute bottom-1/3 left-16 text-indigo-200/60 dark:text-indigo-950/40 font-serif text-6xl pointer-events-none select-none hidden md:block">
        ∑
      </div>

      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center p-4 bg-indigo-600 text-white rounded-3xl shadow-xl shadow-indigo-100 dark:shadow-none mb-4">
            <BookOpen className="h-8 w-8" />
          </div>
          <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">
            Vedic Math <span className="text-indigo-600 dark:text-indigo-400">Learning</span>
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-2 font-medium">Your gateway to interactive and structured learning</p>
        </div>

        <Card className="border-slate-100 dark:border-slate-800 shadow-xl shadow-slate-100/80 dark:shadow-none rounded-3xl overflow-hidden bg-white dark:bg-slate-900">
          <Tabs defaultValue="student" className="w-full">
            <TabsList className="grid grid-cols-2 w-full rounded-none h-14 bg-slate-50 dark:bg-slate-950 border-b border-slate-100 dark:border-slate-800 p-1">
              <TabsTrigger 
                value="student" 
                className="rounded-2xl data-[state=active]:bg-white dark:data-[state=active]:bg-slate-900 data-[state=active]:text-indigo-600 dark:data-[state=active]:text-indigo-400 data-[state=active]:shadow-sm font-bold transition-all"
              >
                <User className="h-4 w-4 mr-2" />
                Student Portal
              </TabsTrigger>
              <TabsTrigger 
                value="admin" 
                className="rounded-2xl data-[state=active]:bg-white dark:data-[state=active]:bg-slate-900 data-[state=active]:text-indigo-600 dark:data-[state=active]:text-indigo-400 data-[state=active]:shadow-sm font-bold transition-all"
              >
                <Shield className="h-4 w-4 mr-2" />
                Admin Portal
              </TabsTrigger>
            </TabsList>

            <CardHeader className="pt-6 pb-4 px-6">
              <CardTitle className="text-xl font-extrabold text-slate-800 dark:text-white">Sign In</CardTitle>
              <CardDescription className="font-medium text-slate-400 dark:text-slate-500">
                Access your personalized dashboard and learning materials.
              </CardDescription>
            </CardHeader>

            {/* Student Login Form */}
            <TabsContent value="student">
              <form onSubmit={handleStudentLogin}>
                <CardContent className="space-y-4 px-6">
                  <div className="space-y-2">
                    <Label htmlFor="student-email" className="text-slate-700 dark:text-slate-300 font-semibold">Email Address</Label>
                    <Input
                      id="student-email"
                      type="email"
                      placeholder="e.g., juan@student.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="rounded-2xl border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus-visible:ring-indigo-500 h-11"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <Label htmlFor="student-password" className="text-slate-700 dark:text-slate-300 font-semibold">Password</Label>
                      <span className="text-xs text-slate-400 dark:text-slate-500 font-medium">Default: password123</span>
                    </div>
                    <Input
                      id="student-password"
                      type="password"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="rounded-2xl border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus-visible:ring-indigo-500 h-11"
                    />
                  </div>
                  
                  <div className="p-4 bg-indigo-50/60 dark:bg-indigo-950/30 rounded-2xl border border-indigo-100/50 dark:border-indigo-900/30 text-xs text-indigo-700 dark:text-indigo-300 space-y-1.5">
                    <div className="font-bold flex items-center gap-1.5">
                      <Sparkles className="h-4 w-4 text-indigo-500" />
                      Demo Accounts:
                    </div>
                    <ul className="list-disc list-inside space-y-1 text-indigo-600/90 dark:text-indigo-400/90 font-medium">
                      <li>juan@student.com (Grade 7 Math)</li>
                      <li>maria@student.com (Math & Algebra)</li>
                    </ul>
                  </div>
                </CardContent>
                <CardFooter className="pb-6 px-6">
                  <Button 
                    type="submit" 
                    className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl h-12 font-bold shadow-lg shadow-indigo-100 dark:shadow-none transition-all gap-2"
                    disabled={isLoading}
                  >
                    {isLoading ? "Signing in..." : "Enter Student Portal"}
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </CardFooter>
              </form>
            </TabsContent>

            {/* Admin Login Form */}
            <TabsContent value="admin">
              <form onSubmit={handleAdminLogin}>
                <CardContent className="space-y-4 px-6">
                  <div className="space-y-2">
                    <Label htmlFor="admin-email" className="text-slate-700 dark:text-slate-300 font-semibold">Admin Email Address</Label>
                    <Input
                      id="admin-email"
                      type="email"
                      placeholder="e.g., admin@edugate.com"
                      value={adminEmail}
                      onChange={(e) => setAdminEmail(e.target.value)}
                      className="rounded-2xl border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus-visible:ring-indigo-500 h-11"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <Label htmlFor="admin-password" className="text-slate-700 dark:text-slate-300 font-semibold">Admin Password</Label>
                    </div>
                    <Input
                      id="admin-password"
                      type="password"
                      placeholder="••••••••"
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      className="rounded-2xl border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white focus-visible:ring-indigo-500 h-11"
                      required
                    />
                  </div>
                </CardContent>
                <CardFooter className="pb-6 px-6">
                  <Button 
                    type="submit" 
                    className="w-full bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white rounded-2xl h-12 font-bold shadow-lg shadow-slate-200 dark:shadow-none transition-all gap-2"
                    disabled={isLoading}
                  >
                    {isLoading ? "Authorizing..." : "Enter Admin Portal"}
                    <Shield className="h-4 w-4" />
                  </Button>
                </CardFooter>
              </form>
            </TabsContent>
          </Tabs>
        </Card>
      </div>
    </div>
  );
};