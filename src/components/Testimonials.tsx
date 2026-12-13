"use client";

import React, { useState, useEffect } from "react";
import { db } from "../utils/db";
import { Testimonial } from "../types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Star, MessageSquare, Sparkles, Send, User, Quote } from "lucide-react";
import { showSuccess, showError } from "../utils/toast";
import { playSuccessSound } from "../utils/sounds";

export const Testimonials: React.FC = () => {
  const [testimonials, setTestimonials] = useState<Testimonial[]>(db.getTestimonials());
  const [filter, setFilter] = useState<"All" | "Student" | "Teacher" | "Parent" | "Other">("All");
  
  // Form State
  const [name, setName] = useState("");
  const [role, setRole] = useState<"Student" | "Teacher" | "Parent" | "Other">("Student");
  const [content, setContent] = useState("");
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);

  useEffect(() => {
    const handleDbUpdate = () => {
      setTestimonials(db.getTestimonials());
    };
    window.addEventListener("db-updated", handleDbUpdate);
    return () => window.removeEventListener("db-updated", handleDbUpdate);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !content.trim()) {
      showError("Please fill in your name and testimonial content.");
      return;
    }

    db.addTestimonial({
      name: name.trim(),
      role,
      content: content.trim(),
      rating
    });

    setName("");
    setContent("");
    setRating(5);
    setTestimonials(db.getTestimonials());
    showSuccess("Thank you for your wonderful testimonial!");
    playSuccessSound();
  };

  const filteredTestimonials = testimonials.filter(
    (t) => filter === "All" || t.role === filter
  );

  return (
    <div className="space-y-12 py-12">
      <div className="text-center max-w-2xl mx-auto space-y-3">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 border border-indigo-100/30">
          <Sparkles className="h-3.5 w-3.5 text-amber-500 animate-pulse" />
          Community Voices
        </div>
        <h2 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">
          What People Say About Us
        </h2>
        <p className="text-slate-500 dark:text-slate-400 font-medium">
          Read inspiring stories from students, teachers, and parents who have mastered mental math using our Vedic methods.
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap justify-center gap-2">
        {(["All", "Student", "Teacher", "Parent", "Other"] as const).map((roleType) => (
          <Button
            key={roleType}
            variant={filter === roleType ? "default" : "outline"}
            onClick={() => setFilter(roleType)}
            className="rounded-full font-bold text-xs px-5 h-9 transition-all"
          >
            {roleType}s
          </Button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Testimonials Grid */}
        <div className="lg:col-span-7 space-y-4 max-h-[600px] overflow-y-auto pr-2 scrollbar-thin">
          {filteredTestimonials.length === 0 ? (
            <div className="text-center py-12 border border-dashed border-slate-200 dark:border-slate-800 rounded-3xl bg-slate-50/30 dark:bg-slate-950/30">
              <p className="text-slate-400 font-medium">No testimonials found for this category yet.</p>
            </div>
          ) : (
            filteredTestimonials.map((t) => (
              <Card key={t.id} className="border-slate-100 dark:border-slate-800 shadow-sm rounded-3xl bg-white dark:bg-slate-900 relative overflow-hidden transition-all hover:shadow-md">
                <Quote className="absolute right-6 top-6 h-12 w-12 text-slate-100 dark:text-slate-800/50 pointer-events-none select-none" />
                <CardContent className="p-6 space-y-4 relative z-10">
                  {/* Star Rating */}
                  <div className="flex gap-1">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star
                        key={idx}
                        className={`h-4 w-4 ${
                          idx < t.rating
                            ? "text-amber-400 fill-amber-400"
                            : "text-slate-200 dark:text-slate-700"
                        }`}
                      />
                    ))}
                  </div>

                  <p className="text-slate-600 dark:text-slate-300 font-medium leading-relaxed text-sm sm:text-base italic">
                    "{t.content}"
                  </p>

                  <div className="flex items-center gap-3 pt-2">
                    <div className="h-10 w-10 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center border border-indigo-100 dark:border-indigo-900">
                      <User className="h-5 w-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-800 dark:text-white text-sm">{t.name}</h4>
                      <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                        {t.role}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {/* Testimonial Submission Form */}
        <div className="lg:col-span-5">
          <Card className="border-slate-100 dark:border-slate-800 shadow-lg rounded-3xl bg-white dark:bg-slate-900 overflow-hidden">
            <CardHeader className="bg-slate-50/50 dark:bg-slate-950/50 border-b border-slate-100/80 dark:border-slate-800/80 py-5 px-6">
              <CardTitle className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-indigo-600" />
                Share Your Story
              </CardTitle>
              <CardDescription className="font-medium">
                Let us know how Vedic Math Learning has helped you or your students!
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="test-name" className="font-bold text-xs text-slate-700 dark:text-slate-300">Your Name</Label>
                  <Input
                    id="test-name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Jane Doe"
                    className="rounded-2xl h-11 border-slate-200 dark:border-slate-800 focus-visible:ring-indigo-500"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="test-role" className="font-bold text-xs text-slate-700 dark:text-slate-300">Who are you?</Label>
                  <select
                    id="test-role"
                    value={role}
                    onChange={(e) => setRole(e.target.value as any)}
                    className="flex h-11 w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 font-semibold"
                  >
                    <option value="Student">Student</option>
                    <option value="Teacher">Teacher</option>
                    <option value="Parent">Parent</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <Label className="font-bold text-xs text-slate-700 dark:text-slate-300">Rating</Label>
                  <div className="flex gap-1.5 items-center">
                    {Array.from({ length: 5 }).map((_, idx) => {
                      const starValue = idx + 1;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setRating(starValue)}
                          onMouseEnter={() => setHoverRating(starValue)}
                          onMouseLeave={() => setHoverRating(null)}
                          className="focus:outline-none transition-transform hover:scale-110"
                        >
                          <Star
                            className={`h-7 w-7 ${
                              starValue <= (hoverRating ?? rating)
                                ? "text-amber-400 fill-amber-400"
                                : "text-slate-200 dark:text-slate-700"
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="test-content" className="font-bold text-xs text-slate-700 dark:text-slate-300">Your Testimonial</Label>
                  <Textarea
                    id="test-content"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Write your review or success story here..."
                    className="rounded-2xl min-h-[120px] border-slate-200 dark:border-slate-800 focus-visible:ring-indigo-500 p-4"
                    required
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl h-12 font-bold gap-2 shadow-lg shadow-indigo-100 dark:shadow-none transition-all"
                >
                  <Send className="h-4 w-4" />
                  Submit Testimonial
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};