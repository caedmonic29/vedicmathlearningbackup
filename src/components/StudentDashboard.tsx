import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { db, fetchStudentProgressFromSupabase, fetchCoursesFromSupabase } from "../utils/db";
import { Course, Topic, QuizQuestion, QuizAttempt, Comment, VedicTool, Student } from "../types";
import { useAuth } from "../hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  BookOpen, Video, HelpCircle, CheckCircle2, AlertCircle, Award,
  ArrowRight, Play, RefreshCw, FileText, Download, Sparkles, MessageSquare, Send, User, Lock, Wrench, ExternalLink,
  Zap, Trophy, Timer
} from "lucide-react";
import { showSuccess, showError, showLoading, dismissToast } from "../utils/toast";
import { playSuccessSound, playFailureSound } from "../utils/sounds";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";
import confetti from "canvas-confetti";

export const StudentDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const loggedInStudent = user?.studentData;

  const [student, setStudent] = useState<Student | null>(null);
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null);
  const [progress, setProgress] = useState<QuizAttempt[]>([]);
  const [vedicTools, setVedicTools] = useState<VedicTool[]>([]);
  
  // Personal Notes State
  const [notes, setNotes] = useState<string>("");
  const [activeTab, setActiveTab] = useState<"quiz" | "notes" | "discussion">("quiz");

  // Discussion Forum State
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");

  // Quiz State
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  const [quizPassed, setQuizPassed] = useState(false);
  const [quizKey, setQuizKey] = useState(0);

  const prevTopicIdRef = useRef<string | null>(null);

  // Certificate State
  const [showCertificate, setShowCertificate] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const certificateRef = useRef<HTMLDivElement>(null);

  const loadData = async (studentId: string) => {
    // Live Supabase fetches
    const liveCourses = await fetchCoursesFromSupabase();
    const supabaseAttempts = await fetchStudentProgressFromSupabase(studentId);
    
    if (supabaseAttempts.length > 0) {
      setProgress(supabaseAttempts);
    } else {
      const studentProg = db.getStudentProgress(studentId);
      setProgress([...studentProg.attempts]);
    }

    const latestStudent = db.getStudents().find((s) => s.id === studentId) || loggedInStudent;
    if (latestStudent) {
      setStudent(latestStudent);
      const enrolled = liveCourses.filter((c) => latestStudent.enrolledCourseIds.includes(c.id));
      setCourses(enrolled);
      if (enrolled.length > 0 && !selectedCourse) {
        setSelectedCourse(enrolled[0]);
      }
    }
  };

  useEffect(() => {
    if (loggedInStudent) {
      loadData(loggedInStudent.id);
      setVedicTools(db.getVedicTools());
    }
  }, [loggedInStudent?.id]);

  // Heartbeat to update online status
  useEffect(() => {
    if (!student) return;

    const updateHeartbeat = () => {
      db.updateHeartbeat(student.id);
    };

    updateHeartbeat();
    const interval = setInterval(updateHeartbeat, 15000);
    return () => clearInterval(interval);
  }, [student?.id]);

  useEffect(() => {
    if (student && selectedTopic) {
      if (selectedTopic.id !== prevTopicIdRef.current) {
        prevTopicIdRef.current = selectedTopic.id;

        const draft = localStorage.getItem(`quiz_draft_${student.id}_${selectedTopic.id}`);
        if (draft) {
          try {
            setQuizAnswers(JSON.parse(draft));
          } catch (e) {
            setQuizAnswers({});
          }
        } else {
          setQuizAnswers({});
        }

        setQuizSubmitted(false);
        setActiveTab("quiz");
        setQuizKey((prev) => prev + 1);
      }

      const savedNotes = localStorage.getItem(`notes_${student.id}_${selectedTopic.id}`);
      setNotes(savedNotes || "");
      setComments(db.getComments(selectedTopic.id));
    }
  }, [student?.id, selectedTopic?.id]);

  useEffect(() => {
    const handleDbUpdate = async () => {
      if (loggedInStudent) {
        await loadData(loggedInStudent.id);
        setVedicTools(db.getVedicTools());
        
        if (selectedCourse) {
          const liveCourses = await fetchCoursesFromSupabase();
          const updatedCourse = liveCourses.find((c) => c.id === selectedCourse.id);
          if (updatedCourse) {
            setSelectedCourse(updatedCourse);
            if (selectedTopic) {
              const updatedTopic = updatedCourse.topics.find((t) => t.id === selectedTopic.id);
              if (updatedTopic) {
                setSelectedTopic(updatedTopic);
              }
            }
          }
        }

        if (selectedTopic) {
          setComments(db.getComments(selectedTopic.id));
        }
      }
    };

    window.addEventListener("db-updated", handleDbUpdate);
    return () => window.removeEventListener("db-updated", handleDbUpdate);
  }, [loggedInStudent?.id, selectedCourse?.id, selectedTopic?.id]);

  const handleSelectCourse = (course: Course) => {
    setSelectedCourse(course);
    setSelectedTopic(null);
    setQuizAnswers({});
    setQuizSubmitted(false);
    setShowCertificate(false);
  };

  const handleSelectTopic = (topic: Topic, isUnlocked: boolean) => {
    if (!isUnlocked) {
      showError("This lesson is locked! Complete the previous lesson's quiz with 80% or above to unlock.");
      playFailureSound();
      return;
    }
    setSelectedTopic(topic);
    setShowCertificate(false);
    
    if (student && topic) {
      prevTopicIdRef.current = topic.id;
      const draft = localStorage.getItem(`quiz_draft_${student.id}_${topic.id}`);
      if (draft) {
        try {
          setQuizAnswers(JSON.parse(draft));
        } catch (e) {
          setQuizAnswers({});
        }
      } else {
        setQuizAnswers({});
      }
      setQuizSubmitted(false);
      setQuizKey((prev) => prev + 1);
    }
  };

  const handleAnswerChange = (questionId: string, optionIndex: number) => {
    setQuizAnswers((prev) => {
      const updated = {
        ...prev,
        [questionId]: optionIndex,
      };
      if (student && selectedTopic) {
        localStorage.setItem(`quiz_draft_${student.id}_${selectedTopic.id}`, JSON.stringify(updated));
      }
      return updated;
    });
  };

  const handleSaveNotes = () => {
    if (!student || !selectedTopic) return;
    localStorage.setItem(`notes_${student.id}_${selectedTopic.id}`, notes);
    showSuccess("Your lesson notes have been saved!");
    playSuccessSound();
  };

  const handlePostComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !selectedTopic || !student) return;

    db.addComment({
      topicId: selectedTopic.id,
      authorName: student.name,
      authorRole: "student",
      content: newComment
    });

    setNewComment("");
    setComments(db.getComments(selectedTopic.id));
    showSuccess("Comment posted to discussion board!");
    playSuccessSound();
  };

  const triggerConfetti = () => {
    const duration = 3 * 1000;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 4,
        angle: 60,
        spread: 55,
        origin: { x: 0, y: 0.8 }
      });
      confetti({
        particleCount: 4,
        angle: 120,
        spread: 55,
        origin: { x: 1, y: 0.8 }
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };
    frame();
  };

  const handleSubmitQuiz = async () => {
    if (!selectedTopic || !selectedCourse || !student) return;

    const quiz = selectedTopic.quiz;
    if (Object.keys(quizAnswers).length < quiz.length) {
      showError("Please answer all questions before submitting.");
      playFailureSound();
      return;
    }

    let correctCount = 0;
    quiz.forEach((q) => {
      if (quizAnswers[q.id] === q.correctAnswerIndex) {
        correctCount++;
      }
    });

    const scorePercentage = Math.round((correctCount / quiz.length) * 100);
    const passed = scorePercentage >= 80;

    setQuizScore(scorePercentage);
    setQuizPassed(passed);
    setQuizSubmitted(true);

    const attempt: QuizAttempt = {
      courseId: selectedCourse.id,
      topicId: selectedTopic.id,
      score: scorePercentage,
      passed,
    };

    // Directly write attempt to Supabase student_progress table
    await db.saveQuizAttempt(student.id, attempt);
    
    localStorage.removeItem(`quiz_draft_${student.id}_${selectedTopic.id}`);
    const supabaseAttempts = await fetchStudentProgressFromSupabase(student.id);
    if (supabaseAttempts.length > 0) {
      setProgress(supabaseAttempts);
    }

    if (passed) {
      showSuccess(`Congratulations! You passed with ${scorePercentage}% and unlocked the next lesson!`);
      playSuccessSound();
      triggerConfetti();
    } else {
      showError(`You scored ${scorePercentage}%. Try again to get at least 80% to unlock the next lesson!`);
      playFailureSound();
    }
  };

  const handleRetakeQuiz = () => {
    if (student && selectedTopic) {
      localStorage.removeItem(`quiz_draft_${student.id}_${selectedTopic.id}`);
    }
    setQuizAnswers({});
    setQuizSubmitted(false);
    setQuizKey((prev) => prev + 1);
  };

  const getYouTubeEmbedUrl = (url: string) => {
    try {
      const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
      const match = url.match(regExp);
      if (match && match[2].length === 11) {
        return `https://www.youtube.com/embed/${match[2]}`;
      }
    } catch (e) {
      console.error("Error parsing video URL", e);
    }
    return null;
  };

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

  const getCourseProgress = (course: Course) => {
    if (course.topics.length === 0) return 0;
    const passedTopicsCount = course.topics.filter((topic) => {
      const attempt = progress.find((p) => p.topicId === topic.id);
      return attempt && attempt.score >= 80;
    }).length;
    return Math.round((passedTopicsCount / course.topics.length) * 100);
  };

  const isCourseCompleted = (course: Course) => {
    if (course.topics.length === 0) return false;
    return course.topics.every((topic) => {
      const attempt = progress.find((p) => p.topicId === topic.id);
      return attempt && attempt.score >= 80;
    });
  };

  const handleDownloadCertificate = async () => {
    if (!certificateRef.current || !selectedCourse || !student) return;
    
    setIsDownloading(true);
    const toastId = showLoading("Generating your PDF certificate...");

    try {
      const element = certificateRef.current;
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff"
      });
      
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({
        orientation: "landscape",
        unit: "px",
        format: [canvas.width, canvas.height]
      });
      
      pdf.addImage(imgData, "PNG", 0, 0, canvas.width, canvas.height);
      pdf.save(`${student.name.replace(/\s+/g, "_")}_${selectedCourse.title.replace(/\s+/g, "_")}_Certificate.pdf`);
      
      dismissToast(toastId);
      showSuccess("Certificate downloaded successfully!");
      playSuccessSound();
      triggerConfetti();
    } catch (error) {
      console.error("Error generating PDF:", error);
      dismissToast(toastId);
      showError("Failed to download certificate. Please try again.");
      playFailureSound();
    } finally {
      setIsDownloading(false);
    }
  };

  if (!student) return null;

  return (
    <div className="container mx-auto px-6 py-8 max-w-6xl relative">
      <div className="absolute top-10 right-10 text-slate-200/40 font-serif text-7xl pointer-events-none select-none hidden lg:block">
        π
      </div>
      <div className="absolute top-1/3 left-5 text-slate-200/40 font-serif text-6xl pointer-events-none select-none hidden lg:block">
        √x
      </div>

      <div className="bg-indigo-600 rounded-3xl p-6 md:p-8 text-white shadow-xl shadow-indigo-100 mb-6 relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div>
            <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-white/20 text-white mb-3 backdrop-blur-sm">
              Student Portal
            </span>
            <h1 className="text-2xl md:text-3xl font-black tracking-tight">Hello, {student.name}!</h1>
            <p className="text-indigo-100 mt-1 text-sm md:text-base font-medium">Ready to master your lessons today? Select a course to begin.</p>
          </div>
          <div className="flex items-center gap-4 bg-white/10 p-4 rounded-2xl backdrop-blur-md border border-white/10 shrink-0">
            <Award className="h-10 w-10 text-amber-300" />
            <div>
              <p className="text-xs text-indigo-200 font-bold uppercase tracking-wider">Completed Quizzes</p>
              <p className="text-xl font-black text-white">
                {progress.filter((p) => p.score >= 80).length} Passed
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 30-Minute Speed Challenge Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-amber-500 via-orange-500 to-indigo-600 p-6 md:p-7 text-white shadow-lg mb-8">
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-black uppercase tracking-wider">
              <Zap className="h-3.5 w-3.5 text-amber-200 fill-amber-200" />
              Official Speed Challenge &amp; Leaderboards
            </div>
            <h2 className="text-xl md:text-2xl font-black tracking-tight">
              30-Minute Mental Speed Competition
            </h2>
            <p className="text-amber-50 text-xs md:text-sm leading-relaxed font-medium">
              Randomized rapid-fire questions across Beginners, Primary, Juniors, Intermediate, Seniors, and Open categories. Scoring: +1.0 pt correct, -0.25 pt penalty for wrong answers, 0 pt for skips. No going back!
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Button
              onClick={() => navigate("/speed-challenge")}
              className="bg-white hover:bg-amber-50 text-orange-600 font-extrabold rounded-2xl h-11 px-6 gap-2 shadow-md text-sm"
            >
              <Zap className="h-4 w-4 fill-amber-500 text-amber-500" />
              Take Speed Challenge
            </Button>
            <Button
              onClick={() => navigate("/leaderboards")}
              variant="outline"
              className="bg-black/20 hover:bg-black/30 text-white border-white/30 font-bold rounded-2xl h-11 px-5 gap-2 text-sm"
            >
              <Trophy className="h-4 w-4 text-amber-300" />
              View Leaderboards
            </Button>
          </div>
        </div>
      </div>

      {showCertificate && selectedCourse && (
        <div className="mb-8 p-8 bg-amber-50 border-2 border-amber-200 rounded-3xl shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4">
            <Button variant="ghost" size="sm" onClick={() => setShowCertificate(false)} className="text-amber-800 hover:bg-amber-100 rounded-xl">
              Close Certificate
            </Button>
          </div>
          
          <div className="max-w-2xl mx-auto p-1 bg-white rounded-2xl shadow-md">
            <div 
              ref={certificateRef}
              className="text-center space-y-6 py-10 px-8 border-4 border-double border-amber-300 rounded-2xl bg-white"
            >
              <div className="flex justify-center">
                <Award className="h-16 w-16 text-amber-500" />
              </div>
              <h2 className="text-xs font-bold uppercase tracking-widest text-amber-600">Certificate of Completion</h2>
              <p className="text-slate-500 text-sm">This is proudly presented to</p>
              <h3 className="text-3xl font-serif font-bold text-slate-800 border-b-2 border-slate-100 pb-2 max-w-md mx-auto">
                {student.name}
              </h3>
              <p className="text-slate-600 text-sm max-w-md mx-auto">
                for successfully completing all lessons, instructional videos, and passing all topic examinations for the course:
              </p>
              <h4 className="text-xl font-bold text-indigo-900">{selectedCourse.title}</h4>
              
              <div className="pt-6 flex justify-between items-end text-xs text-slate-400 max-w-md mx-auto">
                <div className="text-left flex flex-col items-start">
                  <div className="w-40 h-12 relative -mb-2 flex items-end justify-center">
                    <img src="/signature.png" alt="Signature" className="max-w-full max-h-12 object-contain mix-blend-multiply" />
                  </div>
                  <p className="font-semibold text-slate-700 border-t border-slate-200 pt-1 w-40 text-center">Caed Mark M. Mendoza</p>
                  <p className="text-slate-500 w-40 text-center">Vedic Math Teacher</p>
                </div>
                <div className="text-right pb-1">
                  <p className="font-semibold text-slate-600">Date Issued</p>
                  <p>{new Date().toLocaleDateString()}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-6 text-center">
            <Button 
              onClick={handleDownloadCertificate} 
              disabled={isDownloading}
              className="bg-amber-600 hover:bg-amber-700 text-white rounded-2xl gap-2 font-bold px-6 h-11"
            >
              <Download className="h-4 w-4" /> 
              {isDownloading ? "Downloading..." : "Download Certificate"}
            </Button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-4 space-y-6">
          <Card className="border-slate-100 dark:border-slate-800 shadow-sm rounded-3xl overflow-hidden relative bg-white dark:bg-slate-900">
            <CardHeader className="bg-slate-50/50 dark:bg-slate-950/50 border-b border-slate-100/80 dark:border-slate-800/80 py-4 px-6">
              <CardTitle className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-indigo-600" />
                My Enrolled Courses
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-3 relative z-10">
              {courses.length === 0 ? (
                <p className="text-sm text-slate-400 italic text-center py-4">You are not enrolled in any courses yet.</p>
              ) : (
                courses.map((course) => {
                  const isSelected = selectedCourse?.id === course.id;
                  const progressPercent = getCourseProgress(course);
                  const completed = isCourseCompleted(course);

                  return (
                    <div
                      key={course.id}
                      className={`p-4 rounded-2xl transition-all border ${
                        isSelected
                          ? "bg-indigo-50/80 dark:bg-indigo-950/30 border-indigo-100 dark:border-indigo-900 text-indigo-900 dark:text-indigo-100 shadow-sm"
                          : "bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50/50 dark:hover:bg-slate-800/50"
                      }`}
                    >
                      <button
                        onClick={() => handleSelectCourse(course)}
                        className="w-full text-left"
                      >
                        <div className="flex justify-between items-start gap-2">
                          <p className="text-sm font-bold">{course.title}</p>
                          {completed && (
                            <span className="shrink-0 inline-flex items-center gap-0.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                              <Sparkles className="h-2.5 w-2.5" /> Completed
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-slate-400 font-medium mt-1 line-clamp-1">{course.description}</p>
                      </button>
                      
                      <div className="mt-3 space-y-1">
                        <div className="flex justify-between text-[10px] text-slate-400 font-bold">
                          <span>Course Progress</span>
                          <span>{progressPercent}%</span>
                        </div>
                        <Progress value={progressPercent} className="h-2 bg-slate-100 rounded-full" />
                      </div>

                      {completed && isSelected && (
                        <Button 
                          onClick={() => {
                            setShowCertificate(true);
                            triggerConfetti();
                            playSuccessSound();
                          }}
                          size="sm" 
                          className="w-full mt-3 bg-amber-500 hover:bg-amber-600 text-white text-xs rounded-xl gap-1.5 h-9 font-bold"
                        >
                          <Award className="h-3.5 w-3.5" /> View Certificate
                        </Button>
                      )}
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>

          {selectedCourse && (
            <Card className="border-slate-100 dark:border-slate-800 shadow-sm rounded-3xl overflow-hidden relative bg-white dark:bg-slate-900">
              <CardHeader className="bg-slate-50/50 dark:bg-slate-950/50 border-b border-slate-100/80 dark:border-slate-800/80 py-4 px-6">
                <CardTitle className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
                  <Video className="h-4 w-4 text-indigo-600" />
                  Lessons & Topics
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 space-y-2 relative z-10">
                {selectedCourse.topics.length === 0 ? (
                  <p className="text-sm text-slate-400 italic text-center py-4">No topics available for this course.</p>
                ) : (
                  selectedCourse.topics.map((topic, idx) => {
                    const isSelected = selectedTopic?.id === topic.id;
                    const attempt = progress.find((p) => p.topicId === topic.id);
                    const isPassed = attempt && attempt.score >= 80;

                    let isUnlocked = true;
                    if (idx > 0) {
                      const prevTopic = selectedCourse.topics[idx - 1];
                      const prevAttempt = progress.find((p) => p.topicId === prevTopic.id);
                      isUnlocked = prevAttempt !== undefined && prevAttempt.score >= 80;
                    }

                    return (
                      <button
                        key={topic.id}
                        onClick={() => handleSelectTopic(topic, isUnlocked)}
                        className={`w-full text-left p-3.5 rounded-2xl transition-all border flex items-center justify-between gap-3 ${
                          isSelected
                            ? "bg-indigo-50/80 dark:bg-indigo-950/30 border-indigo-100 dark:border-indigo-900 text-indigo-900 dark:text-indigo-100 font-bold shadow-sm"
                            : !isUnlocked
                            ? "bg-slate-50/50 dark:bg-slate-950/50 border-slate-100 dark:border-slate-800 text-slate-400 cursor-not-allowed"
                            : "bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50/50 dark:hover:bg-slate-800/50"
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className={`p-2 rounded-xl shrink-0 ${
                            isSelected 
                              ? "bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300" 
                              : !isUnlocked 
                              ? "bg-slate-100 dark:bg-slate-800 text-slate-400" 
                              : "bg-slate-100 dark:bg-slate-800 text-slate-500"
                          }`}>
                            {!isUnlocked ? <Lock className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                          </div>
                          <div className="min-w-0">
                            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Lesson {idx + 1}</p>
                            <p className="text-sm truncate font-semibold">{topic.title}</p>
                          </div>
                        </div>
                        {attempt && (
                          <span className={`shrink-0 inline-flex items-center gap-0.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${isPassed ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}>
                            {isPassed ? "Passed" : `${attempt.score}%`}
                          </span>
                        )}
                      </button>
                    );
                  })
                )}
              </CardContent>
            </Card>
          )}

          {vedicTools.length > 0 && (
            <Card className="border-slate-100 dark:border-slate-800 shadow-sm rounded-3xl overflow-hidden relative bg-white dark:bg-slate-900">
              <CardHeader className="bg-slate-50/50 dark:bg-slate-950/50 border-b border-slate-100/80 dark:border-slate-800/80 py-4 px-6">
                <CardTitle className="text-base font-bold text-slate-800 dark:text-white flex items-center gap-2">
                  <Wrench className="h-4 w-4 text-indigo-600" />
                  Vedic Math Tools
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 space-y-3 relative z-10">
                {vedicTools.map((tool) => (
                  <div key={tool.id} className="p-3.5 rounded-2xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-all flex flex-col justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-slate-800 dark:text-white">{tool.title}</p>
                      <p className="text-xs text-slate-400 font-medium mt-1 line-clamp-2">{tool.description}</p>
                    </div>
                    <Button asChild size="sm" variant="outline" className="w-full mt-1 rounded-xl gap-1.5 h-8 text-xs font-bold">
                      <a href={tool.url} target="_blank" rel="noopener noreferrer">
                        Open Tool <ExternalLink className="h-3 w-3" />
                      </a>
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>

        <div className="lg:col-span-8 space-y-6">
          {selectedTopic ? (
            <>
              <Card className="border-slate-100 dark:border-slate-800 shadow-sm rounded-3xl overflow-hidden bg-white dark:bg-slate-900">
                <CardHeader className="py-4 px-6 border-b border-slate-100 dark:border-slate-800">
                  <CardTitle className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
                    <Video className="h-5 w-5 text-indigo-600" />
                    {selectedTopic.title}
                  </CardTitle>
                  <CardDescription className="font-medium text-slate-400">Watch the instructional video below before taking the quiz.</CardDescription>
                </CardHeader>
                <CardContent className="p-6 space-y-4">
                  {getYouTubeEmbedUrl(selectedTopic.videoUrl) ? (
                    <div className="aspect-video w-full rounded-2xl overflow-hidden border border-slate-100 dark:border-slate-800 shadow-inner bg-black">
                      <iframe
                        src={getYouTubeEmbedUrl(selectedTopic.videoUrl)!}
                        title={selectedTopic.title}
                        className="w-full h-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  ) : (
                    <div className="p-6 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-slate-800 text-center space-y-3">
                      <p className="text-slate-600 dark:text-slate-400 text-sm font-medium">Instructional video link is available below:</p>
                      <a
                        href={selectedTopic.videoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 text-indigo-600 hover:text-indigo-700 font-bold text-sm underline"
                      >
                        Watch Video on YouTube <ArrowRight className="h-4 w-4" />
                      </a>
                    </div>
                  )}

                  {selectedTopic.pdfUrl && (
                    <div className="p-4 bg-indigo-50/50 dark:bg-indigo-950/30 border border-indigo-100/50 dark:border-indigo-900/30 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2.5 bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300 rounded-xl">
                          <FileText className="h-5 w-5" />
                        </div>
                        <div className="text-left">
                          <p className="text-sm font-bold text-indigo-950 dark:text-indigo-100">{selectedTopic.pdfName || "Supplementary PDF Material"}</p>
                        </div>
                      </div>
                      <Button asChild variant="outline" className="bg-white dark:bg-slate-900 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800 rounded-xl gap-2 shrink-0 font-bold">
                        <a href={selectedTopic.pdfUrl} target="_blank" rel="noopener noreferrer">
                          <Download className="h-4 w-4" /> View PDF
                        </a>
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="border-slate-100 dark:border-slate-800 shadow-sm rounded-3xl overflow-hidden bg-white dark:bg-slate-900">
                <div className="flex border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
                  <button
                    onClick={() => setActiveTab("quiz")}
                    className={`flex-1 py-4 text-sm font-bold flex items-center justify-center gap-2 border-b-2 transition-all ${
                      activeTab === "quiz"
                        ? "border-indigo-600 text-indigo-600 dark:text-indigo-400 bg-white dark:bg-slate-900"
                        : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                    }`}
                  >
                    <HelpCircle className="h-4 w-4" />
                    Topic Quiz
                  </button>
                  <button
                    onClick={() => setActiveTab("notes")}
                    className={`flex-1 py-4 text-sm font-bold flex items-center justify-center gap-2 border-b-2 transition-all ${
                      activeTab === "notes"
                        ? "border-indigo-600 text-indigo-600 dark:text-indigo-400 bg-white dark:bg-slate-900"
                        : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                    }`}
                  >
                    <FileText className="h-4 w-4" />
                    Personal Notes
                  </button>
                  <button
                    onClick={() => setActiveTab("discussion")}
                    className={`flex-1 py-4 text-sm font-bold flex items-center justify-center gap-2 border-b-2 transition-all ${
                      activeTab === "discussion"
                        ? "border-indigo-600 text-indigo-600 dark:text-indigo-400 bg-white dark:bg-slate-900"
                        : "border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                    }`}
                  >
                    <MessageSquare className="h-4 w-4" />
                    Discussion
                  </button>
                </div>

                <CardContent className="p-6">
                  {activeTab === "quiz" && (
                    selectedTopic.quiz.length === 0 ? (
                      <div className="text-center py-8">
                        <p className="text-slate-400 text-sm font-medium">No quiz questions available for this topic yet.</p>
                      </div>
                    ) : (
                      <div key={quizKey} className="space-y-8">
                        {selectedTopic.quiz.map((q, qIdx) => {
                          const isCorrect = quizAnswers[q.id] === q.correctAnswerIndex;

                          return (
                            <div key={q.id} className="space-y-4">
                              <div className="flex items-start gap-3">
                                <span className="flex items-center justify-center h-6 w-6 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 text-xs font-bold shrink-0 mt-0.5">
                                  {qIdx + 1}
                                </span>
                                <div className="space-y-2 flex-1">
                                  <p className="font-bold text-slate-800 dark:text-white text-base">{q.question}</p>
                                  {q.imageUrl && (
                                    <div className="max-w-md rounded-2xl overflow-hidden border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-950 p-1.5 shadow-sm">
                                      <img src={getDirectImageUrl(q.imageUrl)} alt={`Figure for Q${qIdx + 1}`} className="max-h-48 object-contain rounded-xl" />
                                    </div>
                                  )}
                                </div>
                              </div>

                              <RadioGroup
                                value={quizAnswers[q.id]?.toString() ?? ""}
                                onValueChange={(val) => handleAnswerChange(q.id, parseInt(val))}
                                disabled={quizSubmitted}
                                className="grid gap-2.5 pl-9"
                              >
                                {q.options.map((opt, optIdx) => {
                                  const isOptionSelected = quizAnswers[q.id] === optIdx;
                                  const isOptionCorrect = q.correctAnswerIndex === optIdx;

                                  let optionStyle = "border-slate-100 dark:border-slate-800 hover:bg-slate-50/50 dark:hover:bg-slate-800/50";
                                  if (quizSubmitted) {
                                    if (isOptionCorrect) {
                                      optionStyle = "bg-emerald-50 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-100 font-bold";
                                    } else if (isOptionSelected && !isCorrect) {
                                      optionStyle = "bg-rose-50 dark:bg-rose-950/30 border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-100 font-bold";
                                    } else {
                                      optionStyle = "opacity-60 border-slate-100 dark:border-slate-800";
                                    }
                                  } else if (isOptionSelected) {
                                    optionStyle = "bg-indigo-50/50 dark:bg-indigo-950/30 border-indigo-200 dark:border-indigo-800 text-indigo-900 dark:text-indigo-100 font-bold";
                                  }

                                  return (
                                    <div
                                      key={optIdx}
                                      className={`flex items-center space-x-3 p-3.5 rounded-2xl border transition-all ${optionStyle}`}
                                    >
                                      <RadioGroupItem value={optIdx.toString()} id={`${q.id}-${optIdx}`} className="text-indigo-600 focus:ring-indigo-500" />
                                      <Label htmlFor={`${q.id}-${optIdx}`} className="w-full cursor-pointer text-sm font-semibold">
                                        {opt}
                                      </Label>
                                    </div>
                                  );
                                })}
                              </RadioGroup>
                            </div>
                          );
                        })}

                        {quizSubmitted ? (
                          <div className={`p-6 rounded-3xl border flex flex-col sm:flex-row items-center justify-between gap-6 ${
                            quizPassed ? "bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-100 dark:border-emerald-900 text-emerald-900 dark:text-emerald-100" : "bg-rose-50/50 dark:bg-rose-950/20 border-rose-100 dark:border-rose-900 text-rose-900 dark:text-rose-100"
                          }`}>
                            <div className="flex items-center gap-4">
                              {quizPassed ? (
                                <CheckCircle2 className="h-12 w-12 text-emerald-500 shrink-0" />
                              ) : (
                                <AlertCircle className="h-12 w-12 text-rose-500 shrink-0" />
                              )}
                              <div>
                                <h4 className="font-bold text-lg">{quizPassed ? "Excellent Work!" : "Keep Practicing!"}</h4>
                                <p className="text-sm opacity-90 font-medium">
                                  You scored <span className="font-bold">{quizScore}%</span>. {quizPassed ? "You have successfully passed this topic!" : "Review the video and try again to pass."}
                                </p>
                              </div>
                            </div>
                            <Button onClick={handleRetakeQuiz} variant="outline" className="rounded-2xl gap-2 shrink-0 bg-white dark:bg-slate-900 font-bold h-11 px-5">
                              <RefreshCw className="h-4 w-4" /> Retake Quiz
                            </Button>
                          </div>
                        ) : (
                          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                            <Button onClick={handleSubmitQuiz} className="bg-indigo-600 hover:bg-indigo-700 rounded-2xl px-6 h-12 font-bold gap-2">
                              Submit Quiz Answers <ArrowRight className="h-4 w-4" />
                            </Button>
                          </div>
                        )}
                      </div>
                    )
                  )}

                  {activeTab === "notes" && (
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <div>
                          <h4 className="font-bold text-slate-800 dark:text-white text-base">My Lesson Notes</h4>
                          <p className="text-xs text-slate-400 font-medium">Write down key concepts, formulas, or questions to remember.</p>
                        </div>
                        <Button onClick={handleSaveNotes} className="bg-indigo-600 hover:bg-indigo-700 rounded-xl text-xs h-9 font-bold px-4">
                          Save Notes
                        </Button>
                      </div>
                      <Textarea
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Start typing your notes here..."
                        className="min-h-[200px] rounded-2xl border-slate-200 dark:border-slate-800 focus-visible:ring-indigo-500 p-4"
                      />
                    </div>
                  )}

                  {activeTab === "discussion" && (
                    <div className="space-y-6">
                      <div>
                        <h4 className="font-bold text-slate-800 dark:text-white text-base">Topic Discussion Board</h4>
                        <p className="text-xs text-slate-400 font-medium">Ask questions, share insights, and collaborate with other students.</p>
                      </div>

                      <form onSubmit={handlePostComment} className="flex gap-3 items-start">
                        <div className="h-10 w-10 rounded-full bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0 border border-indigo-100 dark:border-indigo-900">
                          <User className="h-5 w-5" />
                        </div>
                        <div className="flex-1 space-y-2">
                          <Textarea
                            value={newComment}
                            onChange={(e) => setNewComment(e.target.value)}
                            placeholder="Ask a question or share your thoughts on this lesson..."
                            className="rounded-2xl border-slate-200 dark:border-slate-800 focus-visible:ring-indigo-500 min-h-[80px] p-4"
                            required
                          />
                          <div className="flex justify-end">
                            <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700 rounded-xl gap-1.5 text-xs h-9 font-bold px-4">
                              <Send className="h-3.5 w-3.5" /> Post Comment
                            </Button>
                          </div>
                        </div>
                      </form>

                      <div className="space-y-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                        {comments.length === 0 ? (
                          <p className="text-sm text-slate-400 italic text-center py-4 font-medium">No comments yet. Be the first to start the discussion!</p>
                        ) : (
                          comments.map((comment) => (
                            <div key={comment.id} className="flex gap-3 items-start p-4 rounded-2xl hover:bg-slate-50/50 dark:hover:bg-slate-800/50 transition-colors">
                              <div className={`h-9 w-9 rounded-full flex items-center justify-center shrink-0 border ${
                                comment.authorRole === "admin" 
                                  ? "bg-amber-50 dark:bg-amber-950/30 text-amber-600 dark:text-amber-400 border-amber-100 dark:border-amber-900" 
                                  : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700"
                              }`}>
                                <User className="h-4 w-4" />
                              </div>
                              <div className="flex-1 space-y-1">
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center gap-2">
                                    <span className="font-bold text-sm text-slate-800 dark:text-white">{comment.authorName}</span>
                                    {comment.authorRole === "admin" && (
                                      <span className="px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 text-[9px] font-bold uppercase tracking-wider">
                                        Instructor
                                      </span>
                                    )}
                                  </div>
                                  <span className="text-[10px] text-slate-400 font-medium">{comment.timestamp}</span>
                                </div>
                                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed font-medium">{comment.content}</p>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </>
          ) : (
            <div className="h-[400px] flex flex-col items-center justify-center text-center p-6 border border-dashed border-slate-200 dark:border-slate-800 rounded-3xl bg-slate-50/30 dark:bg-slate-950/30 relative overflow-hidden">
              <div className="p-4 bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 rounded-2xl mb-4 relative z-10">
                <BookOpen className="h-8 w-8" />
              </div>
              <h3 className="font-bold text-slate-800 dark:text-white text-lg relative z-10">No Lesson Selected</h3>
              <p className="text-slate-400 text-sm max-w-sm mt-1 relative z-10 font-medium">
                Select a course from the left panel, then choose a lesson topic to start learning and taking quizzes.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};