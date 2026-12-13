"use client";

import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { db } from "../utils/db";
import { AuthorProfile } from "../types";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { 
  ArrowLeft, GraduationCap, Briefcase, Award, Sparkles, 
  BookOpen, Mail, Heart, ShieldCheck, Calendar
} from "lucide-react";
import { Navbar } from "../components/Navbar";

const AboutAuthor = () => {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<AuthorProfile>(db.getAuthorProfile());

  useEffect(() => {
    const handleDbUpdate = () => {
      setProfile(db.getAuthorProfile());
    };
    window.addEventListener("db-updated", handleDbUpdate);
    return () => window.removeEventListener("db-updated", handleDbUpdate);
  }, []);

  // Helper to convert Google Drive sharing links to direct image URLs
  const getDirectImageUrl = (url: string): string => {
    if (!url) return "";
    if (url.includes("drive.google.com") || url.includes("docs.google.com")) {
      const fileDMatch = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
      if (fileDMatch && fileDMatch[1]) {
        return `https://lh3.googleusercontent.com/d/${fileDMatch[1]}`;
      }
      const idMatch = url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
      if (idMatch && idMatch[1]) {
        return `https://lh3.googleusercontent.com/d/${idMatch[1]}`;
      }
    }
    return url;
  };

  return (
    <div className="min-h-screen bg-slate-50/50 dark:bg-slate-950 flex flex-col transition-colors">
      <Navbar />

      <main className="flex-1 container mx-auto px-6 py-8 max-w-4xl relative">
        {/* Math Background Elements */}
        <div className="absolute top-10 right-10 text-slate-200/40 font-serif text-7xl pointer-events-none select-none hidden lg:block">
          π
        </div>
        <div className="absolute bottom-20 left-10 text-slate-200/40 font-serif text-7xl pointer-events-none select-none hidden lg:block">
          ∑
        </div>

        {/* Back Button */}
        <div className="mb-6">
          <Button 
            variant="ghost" 
            onClick={() => navigate("/")}
            className="rounded-2xl gap-2 font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Button>
        </div>

        {/* Author Profile Card */}
        <div className="space-y-8">
          {/* Header Banner */}
          <div className="bg-gradient-to-r from-indigo-600 to-violet-600 rounded-3xl p-8 text-white shadow-xl shadow-indigo-100 dark:shadow-none relative overflow-hidden">
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />
            
            <div className="relative z-10 flex flex-col md:flex-row items-center gap-6 text-center md:text-left">
              {profile.avatarUrl && (
                <div className="h-28 w-28 rounded-full border-4 border-white/20 overflow-hidden shrink-0 shadow-lg bg-white">
                  <img 
                    src={getDirectImageUrl(profile.avatarUrl)} 
                    alt={profile.name} 
                    className="h-full w-full object-cover"
                    onError={(e) => {
                      // Fallback if image fails to load
                      (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80";
                    }}
                  />
                </div>
              )}
              <div className="space-y-2">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-white/20 text-white backdrop-blur-sm">
                  <Sparkles className="h-3.5 w-3.5 text-amber-300 animate-pulse" />
                  Meet the Author
                </div>
                <h1 className="text-3xl font-black tracking-tight">{profile.name}</h1>
                <p className="text-indigo-100 font-semibold text-lg">{profile.title}</p>
              </div>
            </div>
          </div>

          {/* Biography */}
          <Card className="border-slate-100 dark:border-slate-800 shadow-sm rounded-3xl bg-white dark:bg-slate-900 overflow-hidden">
            <CardContent className="p-6 sm:p-8 space-y-4">
              <h2 className="text-xl font-extrabold text-slate-800 dark:text-white flex items-center gap-2">
                <Heart className="h-5 w-5 text-rose-500 fill-rose-500" />
                About Me
              </h2>
              <p className="text-slate-600 dark:text-slate-300 font-medium leading-relaxed text-base sm:text-lg">
                {profile.bio}
              </p>
            </CardContent>
          </Card>

          {/* Education & Experience Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Education */}
            <Card className="border-slate-100 dark:border-slate-800 shadow-sm rounded-3xl bg-white dark:bg-slate-900 overflow-hidden">
              <CardContent className="p-6 space-y-4">
                <h2 className="text-lg font-extrabold text-slate-800 dark:text-white flex items-center gap-2">
                  <GraduationCap className="h-5 w-5 text-indigo-600" />
                  Educational Background
                </h2>
                <ul className="space-y-3">
                  {profile.education.map((edu, idx) => (
                    <li key={idx} className="flex gap-3 items-start">
                      <div className="h-2 w-2 rounded-full bg-indigo-500 shrink-0 mt-2" />
                      <span className="text-slate-600 dark:text-slate-300 font-semibold text-sm sm:text-base leading-relaxed">
                        {edu}
                      </span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            {/* Experience */}
            <Card className="border-slate-100 dark:border-slate-800 shadow-sm rounded-3xl bg-white dark:bg-slate-900 overflow-hidden">
              <CardContent className="p-6 space-y-4">
                <h2 className="text-lg font-extrabold text-slate-800 dark:text-white flex items-center gap-2">
                  <Briefcase className="h-5 w-5 text-indigo-600" />
                  Professional Experience
                </h2>
                <ul className="space-y-3">
                  {profile.experience.map((exp, idx) => (
                    <li key={idx} className="flex gap-3 items-start">
                      <div className="h-2 w-2 rounded-full bg-indigo-500 shrink-0 mt-2" />
                      <span className="text-slate-600 dark:text-slate-300 font-semibold text-sm sm:text-base leading-relaxed">
                        {exp}
                      </span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>

          {/* Certifications, Licenses & Awards */}
          <Card className="border-slate-100 dark:border-slate-800 shadow-sm rounded-3xl bg-white dark:bg-slate-900 overflow-hidden">
            <CardContent className="p-6 sm:p-8 space-y-6">
              <h2 className="text-xl font-extrabold text-slate-800 dark:text-white flex items-center gap-2">
                <Award className="h-5 w-5 text-indigo-600" />
                Certifications, Licenses & Awards
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {profile.certifications.map((cert) => (
                  <div 
                    key={cert.id} 
                    className="p-5 rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 space-y-4 flex flex-col justify-between"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-extrabold text-slate-800 dark:text-white text-base leading-snug">
                          {cert.title}
                        </h3>
                        <ShieldCheck className="h-5 w-5 text-emerald-500 shrink-0" />
                      </div>
                      <div className="flex flex-col gap-1 text-xs text-slate-400 font-bold uppercase tracking-wider">
                        <span>{cert.issuer}</span>
                        <span className="flex items-center gap-1 mt-0.5">
                          <Calendar className="h-3.5 w-3.5" /> {cert.year}
                        </span>
                      </div>
                    </div>

                    {cert.imageUrl && (
                      <div className="rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-1 shadow-sm">
                        <img 
                          src={getDirectImageUrl(cert.imageUrl)} 
                          alt={cert.title} 
                          className="w-full h-40 object-cover rounded-lg"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = "none";
                          }}
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-100 dark:border-slate-800 py-6 bg-white dark:bg-slate-900 transition-colors mt-12">
        <div className="container mx-auto px-4 text-center">
          <p className="text-xs text-slate-400 dark:text-slate-500">
            &copy; {new Date().getFullYear()} Vedic Math Learning. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default AboutAuthor;