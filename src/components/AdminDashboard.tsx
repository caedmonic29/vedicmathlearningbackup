import React, { useState, useEffect } from "react";
import { db, supabaseStatus, SupabaseStatus, fetchAllProgressFromSupabase, fetchCoursesFromSupabase, fetchStudentsFromSupabase } from "../utils/db";
import { Course, Student, Topic, QuizQuestion, VedicTool, AdminTool, Testimonial, AuthorProfile, Certification, StudentProgress, AgeGroup, SpeedQuestion, AGE_GROUPS } from "../types";
import { SpeedLeaderboard } from "./SpeedLeaderboard";
import { useAuth } from "../hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Plus, Trash2, Edit, BookOpen, Users, BarChart3, Video, HelpCircle,
  Check, PlusCircle, GraduationCap, Award, Percent, TrendingUp, FileText, Wrench, ExternalLink, Database, AlertTriangle, Copy, Image as ImageIcon, X, ArrowUp, ArrowDown, GripVertical, KeyRound, Star, ShieldAlert, Sparkles, Briefcase, ShieldCheck, MessageSquare,
  Eye, EyeOff, Zap, Trophy, Timer, Download, Upload, Clock, MinusCircle, CheckCircle2
} from "lucide-react";
import { showSuccess, showError } from "../utils/toast";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export const AdminDashboard: React.FC = () => {
  const { changeAdminPassword } = useAuth();
  const [courses, setCourses] = useState<Course[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [progress, setProgress] = useState<StudentProgress[]>([]);
  const [vedicTools, setVedicTools] = useState<VedicTool[]>([]);
  const [adminTools, setAdminTools] = useState<AdminTool[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [dbStatus, setDbStatus] = useState<SupabaseStatus>(supabaseStatus);

  // Author Profile State
  const [authorProfile, setAuthorProfile] = useState<AuthorProfile>(db.getAuthorProfile());
  const [authorName, setAuthorName] = useState(authorProfile.name);
  const [authorTitle, setAuthorTitle] = useState(authorProfile.title);
  const [authorBio, setAuthorBio] = useState(authorProfile.bio);
  const [authorAvatarUrl, setAuthorAvatarUrl] = useState(authorProfile.avatarUrl || "");
  const [authorEducation, setAuthorEducation] = useState<string[]>([...authorProfile.education]);
  const [authorExperience, setAuthorExperience] = useState<string[]>([...authorProfile.experience]);
  const [authorCertifications, setAuthorCertifications] = useState<Certification[]>([...authorProfile.certifications]);

  // New Item Inputs for Author Profile
  const [newEduInput, setNewEduInput] = useState("");
  const [newExpInput, setNewExpInput] = useState("");

  // Certification Dialog State
  const [isCertDialogOpen, setIsCertDialogOpen] = useState(false);
  const [editingCert, setEditingCert] = useState<Certification | null>(null);
  const [certTitle, setCertTitle] = useState("");
  const [certIssuer, setCertIssuer] = useState("");
  const [certYear, setCertYear] = useState("");
  const [certImageUrl, setCertImageUrl] = useState("");

  // Admin Password Change State
  const [isAdminPasswordDialogOpen, setIsAdminPasswordDialogOpen] = useState(false);
  const [currentAdminPassword, setCurrentAdminPassword] = useState("");
  const [newAdminPassword, setNewAdminPassword] = useState("");
  const [confirmAdminPassword, setConfirmAdminPassword] = useState("");

  // Course Form State
  const [isCourseDialogOpen, setIsCourseDialogOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [courseTitle, setCourseTitle] = useState("");
  const [courseDesc, setCourseDesc] = useState("");
  const [courseCategory, setCourseCategory] = useState("Beginners");

  // Topic Form State
  const [isTopicDialogOpen, setIsTopicDialogOpen] = useState(false);
  const [activeCourseId, setActiveCourseId] = useState<string | null>(null);
  const [editingTopic, setEditingTopic] = useState<Topic | null>(null);
  const [topicTitle, setTopicTitle] = useState("");
  const [topicVideoUrl, setTopicVideoUrl] = useState("");
  const [topicPdfUrl, setTopicPdfUrl] = useState("");
  const [topicPdfName, setTopicPdfName] = useState("");

  // Copy Topic State
  const [isCopyTopicDialogOpen, setIsCopyTopicDialogOpen] = useState(false);
  const [copySourceCourseId, setCopySourceCourseId] = useState("");
  const [copySourceTopicId, setCopySourceTopicId] = useState("");
  const [copyTargetCourseId, setCopyTargetCourseId] = useState("");

  // Rearrange Topics State
  const [isRearrangeDialogOpen, setIsRearrangeDialogOpen] = useState(false);
  const [rearrangeCourseId, setRearrangeCourseId] = useState("");
  const [rearrangeTopics, setReararrangeTopics] = useState<Topic[]>([]);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  // Quiz Form State
  const [isQuizDialogOpen, setIsQuizDialogOpen] = useState(false);
  const [activeTopicId, setActiveTopicId] = useState<string | null>(null);
  const [editingQuestion, setEditingQuestion] = useState<QuizQuestion | null>(null);
  const [quizQuestion, setQuizQuestion] = useState("");
  const [quizImageUrl, setQuizImageUrl] = useState("");
  const [quizOptions, setQuizOptions] = useState(["", "", "", ""]);
  const [correctAnswerIndex, setCorrectAnswerIndex] = useState(0);

  // Student Form State
  const [isStudentDialogOpen, setIsStudentDialogOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [studentName, setStudentName] = useState("");
  const [studentEmail, setStudentEmail] = useState("");
  const [studentPassword, setStudentPassword] = useState("password123");
  const [selectedEnrollments, setSelectedEnrollments] = useState<string[]>([]);
  const [revealedPasswords, setRevealedPasswords] = useState<Record<string, boolean>>({});
  const [showStudentModalPass, setShowStudentModalPass] = useState(false);

  // Speed Challenge State
  const [speedAgeGroup, setSpeedAgeGroup] = useState<AgeGroup>("Beginners");
  const [speedQuestions, setSpeedQuestions] = useState<SpeedQuestion[]>([]);
  const [isSpeedQuestionDialogOpen, setIsSpeedQuestionDialogOpen] = useState(false);
  const [editingSpeedQuestion, setEditingSpeedQuestion] = useState<SpeedQuestion | null>(null);
  const [speedQAgeGroup, setSpeedQAgeGroup] = useState<AgeGroup>("Beginners");
  const [speedQText, setSpeedQText] = useState("");
  const [speedQOptions, setSpeedQOptions] = useState<string[]>(["", "", "", ""]);
  const [speedQCorrectIndex, setSpeedQCorrectIndex] = useState(0);
  const [speedQExplanation, setSpeedQExplanation] = useState("");
  const [isImportingQuestions, setIsImportingQuestions] = useState(false);

  // Vedic Tool Form State
  const [isToolDialogOpen, setIsToolDialogOpen] = useState(false);
  const [editingTool, setEditingTool] = useState<VedicTool | null>(null);
  const [toolTitle, setToolTitle] = useState("");
  const [toolDesc, setToolDesc] = useState("");
  const [toolUrl, setToolUrl] = useState("");

  // Admin Tool Form State
  const [isAdminToolDialogOpen, setIsAdminToolDialogOpen] = useState(false);
  const [editingAdminTool, setEditingAdminTool] = useState<AdminTool | null>(null);
  const [adminToolTitle, setAdminToolTitle] = useState("");
  const [adminToolDesc, setAdminToolDesc] = useState("");
  const [adminToolUrl, setAdminToolUrl] = useState("");

  // Refresh local state & live Supabase progress, courses, and students
  const refreshData = async () => {
    const liveCourses = await fetchCoursesFromSupabase();
    const liveStudents = await fetchStudentsFromSupabase();
    setCourses(liveCourses);
    setStudents(liveStudents);
    setVedicTools(db.getVedicTools());
    setAdminTools(db.getAdminTools());
    setTestimonials(db.getTestimonials());
    setAuthorProfile(db.getAuthorProfile());
    setSpeedQuestions(db.getSpeedQuestions());

    const liveSupabaseProgress = await fetchAllProgressFromSupabase();
    if (liveSupabaseProgress.length > 0) {
      setProgress(liveSupabaseProgress);
    } else {
      setProgress(db.getAllProgress());
    }
  };

  useEffect(() => {
    refreshData();

    const handleDbUpdate = () => {
      refreshData();
    };
    const handleStatusUpdate = (e: Event) => {
      const customEvent = e as CustomEvent<SupabaseStatus>;
      setDbStatus(customEvent.detail);
    };

    window.addEventListener("db-updated", handleDbUpdate);
    window.addEventListener("supabase-status-updated", handleStatusUpdate);
    
    const pollInterval = setInterval(() => {
      refreshData();
    }, 10000);

    return () => {
      window.removeEventListener("db-updated", handleDbUpdate);
      window.removeEventListener("supabase-status-updated", handleStatusUpdate);
      clearInterval(pollInterval);
    };
  }, []);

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

  const isStudentOnline = (lastActive?: string) => {
    if (!lastActive) return false;
    const lastActiveTime = new Date(lastActive).getTime();
    if (isNaN(lastActiveTime)) return false;
    const diff = Date.now() - lastActiveTime;
    return diff >= 0 && diff < 60000;
  };

  // --- Author Profile Handlers ---
  const handleAddEducation = () => {
    if (!newEduInput.trim()) return;
    setAuthorEducation((prev) => [...prev, newEduInput.trim()]);
    setNewEduInput("");
  };

  const handleRemoveEducation = (index: number) => {
    setAuthorEducation((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleAddExperience = () => {
    if (!newExpInput.trim()) return;
    setAuthorExperience((prev) => [...prev, newExpInput.trim()]);
    setNewExpInput("");
  };

  const handleRemoveExperience = (index: number) => {
    setAuthorExperience((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleOpenCertDialog = (cert?: Certification) => {
    if (cert) {
      setEditingCert(cert);
      setCertTitle(cert.title);
      setCertIssuer(cert.issuer);
      setCertYear(cert.year);
      setCertImageUrl(cert.imageUrl || "");
    } else {
      setEditingCert(null);
      setCertTitle("");
      setCertIssuer("");
      setCertYear("");
      setCertImageUrl("");
    }
    setIsCertDialogOpen(true);
  };

  const handleSaveCert = (e: React.FormEvent) => {
    e.preventDefault();
    if (!certTitle.trim() || !certIssuer.trim() || !certYear.trim()) {
      showError("Please fill in all required fields.");
      return;
    }

    if (editingCert) {
      setAuthorCertifications((prev) =>
        prev.map((c) =>
          c.id === editingCert.id
            ? {
                ...c,
                title: certTitle.trim(),
                issuer: certIssuer.trim(),
                year: certYear.trim(),
                imageUrl: certImageUrl.trim() || undefined,
              }
            : c
        )
      );
      showSuccess("Certification updated!");
    } else {
      const newCert: Certification = {
        id: `cert-${Date.now()}`,
        title: certTitle.trim(),
        issuer: certIssuer.trim(),
        year: certYear.trim(),
        imageUrl: certImageUrl.trim() || undefined,
      };
      setAuthorCertifications((prev) => [...prev, newCert]);
      showSuccess("Certification added!");
    }
    setIsCertDialogOpen(false);
  };

  const handleRemoveCert = (id: string) => {
    if (confirm("Are you sure you want to remove this certification?")) {
      setAuthorCertifications((prev) => prev.filter((c) => c.id !== id));
      showSuccess("Certification removed.");
    }
  };

  const handleSaveAuthorProfile = () => {
    if (!authorName.trim() || !authorTitle.trim() || !authorBio.trim()) {
      showError("Please fill in the author's name, title, and biography.");
      return;
    }

    const updatedProfile: AuthorProfile = {
      name: authorName.trim(),
      title: authorTitle.trim(),
      bio: authorBio.trim(),
      avatarUrl: authorAvatarUrl.trim() || undefined,
      education: authorEducation,
      experience: authorExperience,
      certifications: authorCertifications,
    };

    db.saveAuthorProfile(updatedProfile);
    showSuccess("Author profile saved!");
    refreshData();
  };

  // --- Course Handlers ---
  const handleOpenCourseDialog = (course?: Course) => {
    if (course) {
      setEditingCourse(course);
      setCourseTitle(course.title);
      setCourseDesc(course.description);
      setCourseCategory(course.category);
    } else {
      setEditingCourse(null);
      setCourseTitle("");
      setCourseDesc("");
      setCourseCategory("Beginners");
    }
    setIsCourseDialogOpen(true);
  };

  const handleSaveCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseTitle.trim() || !courseDesc.trim()) {
      showError("Please fill in all fields.");
      return;
    }

    if (editingCourse) {
      const updated: Course = {
        ...editingCourse,
        title: courseTitle,
        description: courseDesc,
        category: courseCategory,
      };
      await db.updateCourse(updated);
      showSuccess("Course updated successfully!");
    } else {
      await db.addCourse({
        title: courseTitle,
        description: courseDesc,
        category: courseCategory,
      });
      showSuccess("New course created!");
    }
    setIsCourseDialogOpen(false);
    refreshData();
  };

  const handleDeleteCourse = async (id: string) => {
    if (confirm("Are you sure you want to delete this course?")) {
      await db.deleteCourse(id);
      showSuccess("Course deleted.");
      refreshData();
    }
  };

  // --- Topic Handlers ---
  const handleOpenTopicDialog = (courseId: string, topic?: Topic) => {
    setActiveCourseId(courseId);
    if (topic) {
      setEditingTopic(topic);
      setTopicTitle(topic.title);
      setTopicVideoUrl(topic.videoUrl);
      setTopicPdfUrl(topic.pdfUrl || "");
      setTopicPdfName(topic.pdfName || "");
    } else {
      setEditingTopic(null);
      setTopicTitle("");
      setTopicVideoUrl("");
      setTopicPdfUrl("");
      setTopicPdfName("");
    }
    setIsTopicDialogOpen(true);
  };

  const handleSaveTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topicTitle.trim() || !topicVideoUrl.trim()) {
      showError("Please fill in all required fields.");
      return;
    }

    const course = courses.find((c) => c.id === activeCourseId);
    if (!course) return;

    let updatedTopics = [...course.topics];

    if (editingTopic) {
      updatedTopics = updatedTopics.map((t) =>
        t.id === editingTopic.id ? { 
          ...t, 
          title: topicTitle, 
          videoUrl: topicVideoUrl,
          pdfUrl: topicPdfUrl.trim() || undefined,
          pdfName: topicPdfName.trim() || undefined
        } : t
      );
      showSuccess("Topic updated!");
    } else {
      const newTopic: Topic = {
        id: `topic-${Date.now()}`,
        title: topicTitle,
        videoUrl: topicVideoUrl,
        pdfUrl: topicPdfUrl.trim() || undefined,
        pdfName: topicPdfName.trim() || undefined,
        quiz: [],
      };
      updatedTopics.push(newTopic);
      showSuccess("New topic added!");
    }

    await db.updateCourse({ ...course, topics: updatedTopics });
    setIsTopicDialogOpen(false);
    refreshData();
  };

  const handleDeleteTopic = async (courseId: string, topicId: string) => {
    if (confirm("Are you sure you want to delete this topic?")) {
      const course = courses.find((c) => c.id === courseId);
      if (course) {
        const updatedTopics = course.topics.filter((t) => t.id !== topicId);
        await db.updateCourse({ ...course, topics: updatedTopics });
        showSuccess("Topic deleted.");
        refreshData();
      }
    }
  };

  // --- Copy Topic Handlers ---
  const handleOpenCopyTopicDialog = (targetCourseId: string) => {
    setCopyTargetCourseId(targetCourseId);
    const defaultSource = courses.find(c => c.id !== targetCourseId);
    if (defaultSource) {
      setCopySourceCourseId(defaultSource.id);
      if (defaultSource.topics.length > 0) {
        setCopySourceTopicId(defaultSource.topics[0].id);
      } else {
        setCopySourceTopicId("");
      }
    } else {
      setCopySourceCourseId("");
      setCopySourceTopicId("");
    }
    setIsCopyTopicDialogOpen(true);
  };

  const handleSourceCourseChange = (sourceId: string) => {
    setCopySourceCourseId(sourceId);
    const sourceCourse = courses.find(c => c.id === sourceId);
    if (sourceCourse && sourceCourse.topics.length > 0) {
      setCopySourceTopicId(sourceCourse.topics[0].id);
    } else {
      setCopySourceTopicId("");
    }
  };

  const handleCopyTopicSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!copySourceCourseId || !copySourceTopicId || !copyTargetCourseId) {
      showError("Please select a source course and topic.");
      return;
    }

    const sourceCourse = courses.find(c => c.id === copySourceCourseId);
    const targetCourse = courses.find(c => c.id === copyTargetCourseId);
    if (!sourceCourse || !targetCourse) return;

    const sourceTopic = sourceCourse.topics.find(t => t.id === copySourceTopicId);
    if (!sourceTopic) return;

    const clonedTopic: Topic = {
      ...sourceTopic,
      id: `topic-${Date.now()}`,
      title: `${sourceTopic.title} (Copy)`,
      quiz: sourceTopic.quiz.map(q => ({
        ...q,
        id: `q-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
      }))
    };

    const updatedTopics = [...targetCourse.topics, clonedTopic];
    await db.updateCourse({ ...targetCourse, topics: updatedTopics });
    
    setIsCopyTopicDialogOpen(false);
    showSuccess(`Successfully copied "${sourceTopic.title}" to "${targetCourse.title}"!`);
    refreshData();
  };

  // --- Rearrange Topics Handlers ---
  const handleOpenRearrangeDialog = (courseId: string) => {
    const course = courses.find(c => c.id === courseId);
    if (course) {
      setRearrangeCourseId(courseId);
      setReararrangeTopics([...course.topics]);
      setIsRearrangeDialogOpen(true);
    }
  };

  const moveTopic = (index: number, direction: "up" | "down") => {
    const newIndex = direction === "up" ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= rearrangeTopics.length) return;

    const updated = [...rearrangeTopics];
    const temp = updated[index];
    updated[index] = updated[newIndex];
    updated[newIndex] = temp;
    setReararrangeTopics(updated);
  };

  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === index) return;

    const updated = [...rearrangeTopics];
    const draggedItem = updated[draggedIndex];
    updated.splice(draggedIndex, 1);
    updated.splice(index, 0, draggedItem);
    
    setDraggedIndex(index);
    setReararrangeTopics(updated);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  const handleSaveRearrange = async () => {
    const course = courses.find(c => c.id === rearrangeCourseId);
    if (course) {
      await db.updateCourse({ ...course, topics: rearrangeTopics });
      setIsRearrangeDialogOpen(false);
      showSuccess("Lesson sequence updated!");
      refreshData();
    }
  };

  // --- Quiz Handlers ---
  const handleOpenQuizDialog = (courseId: string, topicId: string, question?: QuizQuestion) => {
    setActiveCourseId(courseId);
    setActiveTopicId(topicId);
    if (question) {
      setEditingQuestion(question);
      setQuizQuestion(question.question);
      setQuizImageUrl(question.imageUrl || "");
      setQuizOptions([...question.options]);
      setCorrectAnswerIndex(question.correctAnswerIndex);
    } else {
      setEditingQuestion(null);
      setQuizQuestion("");
      setQuizImageUrl("");
      setQuizOptions(["", "", "", ""]);
      setCorrectAnswerIndex(0);
    }
    setIsQuizDialogOpen(true);
  };

  const handleAddQuizOption = () => {
    setQuizOptions((prev) => [...prev, ""]);
  };

  const handleRemoveQuizOption = (indexToRemove: number) => {
    if (quizOptions.length <= 2) {
      showError("A question must have at least 2 options.");
      return;
    }
    setQuizOptions((prev) => prev.filter((_, idx) => idx !== indexToRemove));
    if (correctAnswerIndex === indexToRemove) {
      setCorrectAnswerIndex(0);
    } else if (correctAnswerIndex > indexToRemove) {
      setCorrectAnswerIndex((prev) => prev - 1);
    }
  };

  const handleSaveQuizQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quizQuestion.trim() || quizOptions.some((opt) => !opt.trim())) {
      showError("Please fill in all options.");
      return;
    }

    const course = courses.find((c) => c.id === activeCourseId);
    if (!course) return;

    const updatedTopics = course.topics.map((t) => {
      if (t.id === activeTopicId) {
        let updatedQuiz = [...t.quiz];
        if (editingQuestion) {
          updatedQuiz = updatedQuiz.map((q) =>
            q.id === editingQuestion.id
              ? {
                  ...q,
                  question: quizQuestion,
                  options: [...quizOptions],
                  correctAnswerIndex,
                  imageUrl: quizImageUrl.trim() || undefined,
                }
              : q
          );
        } else {
          const newQuestion: QuizQuestion = {
            id: `q-${Date.now()}`,
            question: quizQuestion,
            options: [...quizOptions],
            correctAnswerIndex,
            imageUrl: quizImageUrl.trim() || undefined,
          };
          updatedQuiz.push(newQuestion);
        }
        return { ...t, quiz: updatedQuiz };
      }
      return t;
    });

    await db.updateCourse({ ...course, topics: updatedTopics });
    setIsQuizDialogOpen(false);
    showSuccess(editingQuestion ? "Quiz updated!" : "Question added!");
    refreshData();
  };

  const handleDeleteQuizQuestion = async (courseId: string, topicId: string, questionId: string) => {
    if (confirm("Delete this question?")) {
      const course = courses.find((c) => c.id === courseId);
      if (course) {
        const updatedTopics = course.topics.map((t) => {
          if (t.id === topicId) {
            return { ...t, quiz: t.quiz.filter((q) => q.id !== questionId) };
          }
          return t;
        });
        await db.updateCourse({ ...course, topics: updatedTopics });
        showSuccess("Question deleted.");
        refreshData();
      }
    }
  };

  // --- Student Handlers ---
  const togglePasswordVisibility = (studentId: string) => {
    setRevealedPasswords((prev) => ({
      ...prev,
      [studentId]: !prev[studentId],
    }));
  };

  const copyPasswordToClipboard = (passwordText: string, name?: string) => {
    navigator.clipboard.writeText(passwordText);
    showSuccess(name ? `Copied password for ${name}!` : "Password copied to clipboard!");
  };

  const handleOpenStudentDialog = (student?: Student) => {
    setShowStudentModalPass(false);
    if (student) {
      setEditingStudent(student);
      setStudentName(student.name);
      setStudentEmail(student.email);
      setStudentPassword(student.password || "password123");
      setSelectedEnrollments(student.enrolledCourseIds);
    } else {
      setEditingStudent(null);
      setStudentName("");
      setStudentEmail("");
      setStudentPassword("password123");
      setSelectedEnrollments([]);
    }
    setIsStudentDialogOpen(true);
  };

  const handleSaveStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName.trim() || !studentEmail.trim()) {
      showError("Please fill in name and email.");
      return;
    }

    if (studentPassword && studentPassword.length < 6) {
      showError("Password must be at least 6 characters long for Supabase Auth.");
      return;
    }

    if (editingStudent) {
      const updated: Student = {
        ...editingStudent,
        name: studentName,
        email: studentEmail,
        password: studentPassword,
        enrolledCourseIds: selectedEnrollments,
      };
      const res = await db.updateStudent(updated);
      if (res?.error) {
        showError(res.error);
        return;
      }
      showSuccess("Student updated successfully!");
    } else {
      const res = await db.addStudent({
        name: studentName,
        email: studentEmail,
        password: studentPassword,
        enrolledCourseIds: selectedEnrollments,
      });
      if (res?.error) {
        showError(res.error);
        return;
      }
      showSuccess("Student registered successfully in Supabase Auth & Database!");
    }
    setIsStudentDialogOpen(false);
    refreshData();
  };

  const handleDeleteStudent = async (id: string) => {
    if (confirm("Delete this student?")) {
      await db.deleteStudent(id);
      showSuccess("Student deleted.");
      refreshData();
    }
  };

  const toggleEnrollment = (courseId: string) => {
    setSelectedEnrollments((prev) =>
      prev.includes(courseId) ? prev.filter((id) => id !== courseId) : [...prev, courseId]
    );
  };

  // --- Speed Question Bank Handlers ---
  const handleOpenSpeedQuestionDialog = (q?: SpeedQuestion, defaultAge?: AgeGroup) => {
    if (q) {
      setEditingSpeedQuestion(q);
      setSpeedQAgeGroup(q.ageGroup);
      setSpeedQText(q.question);
      setSpeedQOptions([...q.options]);
      setSpeedQCorrectIndex(q.correctAnswerIndex);
      setSpeedQExplanation(q.explanation || "");
    } else {
      setEditingSpeedQuestion(null);
      setSpeedQAgeGroup(defaultAge || speedAgeGroup);
      setSpeedQText("");
      setSpeedQOptions(["", "", "", ""]);
      setSpeedQCorrectIndex(0);
      setSpeedQExplanation("");
    }
    setIsSpeedQuestionDialogOpen(true);
  };

  const handleSaveSpeedQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!speedQText.trim()) {
      showError("Please enter the question text.");
      return;
    }
    const cleanOptions = speedQOptions.map((o) => o.trim()).filter(Boolean);
    if (cleanOptions.length < 2) {
      showError("Please provide at least 2 non-empty options.");
      return;
    }

    if (editingSpeedQuestion) {
      const updated: SpeedQuestion = {
        ...editingSpeedQuestion,
        ageGroup: speedQAgeGroup,
        question: speedQText.trim(),
        options: cleanOptions,
        correctAnswerIndex: Math.min(speedQCorrectIndex, cleanOptions.length - 1),
        explanation: speedQExplanation.trim() || undefined,
      };
      db.updateSpeedQuestion(updated);
      showSuccess("Speed question updated!");
    } else {
      db.addSpeedQuestion({
        ageGroup: speedQAgeGroup,
        question: speedQText.trim(),
        options: cleanOptions,
        correctAnswerIndex: Math.min(speedQCorrectIndex, cleanOptions.length - 1),
        explanation: speedQExplanation.trim() || undefined,
      });
      showSuccess("Speed question added to question bank!");
    }
    setIsSpeedQuestionDialogOpen(false);
    setSpeedQuestions(db.getSpeedQuestions());
  };

  const handleDeleteSpeedQuestion = (id: string) => {
    if (confirm("Delete this speed question?")) {
      db.deleteSpeedQuestion(id);
      showSuccess("Question removed.");
      setSpeedQuestions(db.getSpeedQuestions());
    }
  };

  const handleImportCourseQuestions = () => {
    setIsImportingQuestions(true);
    try {
      const result = db.importQuestionsFromCourses();
      setSpeedQuestions(db.getSpeedQuestions());
      if (result.importedCount === 0) {
        showSuccess("Question bank is already up to date with all course questions (no new questions to import).");
      } else {
        showSuccess(`Successfully imported ${result.importedCount} questions from courses into age-group banks!`);
      }
    } catch (err: any) {
      showError("Error importing questions: " + err.message);
    } finally {
      setIsImportingQuestions(false);
    }
  };

  // --- Vedic Tool Handlers ---
  const handleOpenToolDialog = (tool?: VedicTool) => {
    if (tool) {
      setEditingTool(tool);
      setToolTitle(tool.title);
      setToolDesc(tool.description);
      setToolUrl(tool.url);
    } else {
      setEditingTool(null);
      setToolTitle("");
      setToolDesc("");
      setToolUrl("");
    }
    setIsToolDialogOpen(true);
  };

  const handleSaveTool = (e: React.FormEvent) => {
    e.preventDefault();
    if (!toolTitle.trim() || !toolUrl.trim()) {
      showError("Please fill in title and link.");
      return;
    }

    if (editingTool) {
      db.updateVedicTool({ ...editingTool, title: toolTitle, description: toolDesc, url: toolUrl });
      showSuccess("Vedic tool updated!");
    } else {
      db.addVedicTool({ title: toolTitle, description: toolDesc, url: toolUrl });
      showSuccess("Vedic tool added!");
    }
    setIsToolDialogOpen(false);
    refreshData();
  };

  const handleDeleteTool = (id: string) => {
    if (confirm("Delete this tool?")) {
      db.deleteVedicTool(id);
      showSuccess("Tool deleted.");
      refreshData();
    }
  };

  // --- Admin Tool Handlers ---
  const handleOpenAdminToolDialog = (tool?: AdminTool) => {
    if (tool) {
      setEditingAdminTool(tool);
      setAdminToolTitle(tool.title);
      setAdminToolDesc(tool.description);
      setAdminToolUrl(tool.url);
    } else {
      setEditingAdminTool(null);
      setAdminToolTitle("");
      setAdminToolDesc("");
      setAdminToolUrl("");
    }
    setIsAdminToolDialogOpen(true);
  };

  const handleSaveAdminTool = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToolTitle.trim() || !adminToolUrl.trim()) {
      showError("Please fill in title and link.");
      return;
    }

    if (editingAdminTool) {
      db.updateAdminTool({ ...editingAdminTool, title: adminToolTitle, description: adminToolDesc, url: adminToolUrl });
      showSuccess("Admin tool updated!");
    } else {
      db.addAdminTool({ title: adminToolTitle, description: adminToolDesc, url: adminToolUrl });
      showSuccess("Admin tool added!");
    }
    setIsAdminToolDialogOpen(false);
    refreshData();
  };

  const handleDeleteAdminTool = (id: string) => {
    if (confirm("Delete this admin tool?")) {
      db.deleteAdminTool(id);
      showSuccess("Admin tool deleted.");
      refreshData();
    }
  };

  const handleDeleteTestimonial = (id: string) => {
    if (confirm("Delete this testimonial?")) {
      db.deleteTestimonial(id);
      showSuccess("Testimonial deleted.");
      refreshData();
    }
  };

  const copySqlToClipboard = () => {
    const sql = `create table if not exists students (
  id text primary key,
  name text not null,
  email text not null unique,
  password text default 'password123',
  enrolled_course_ids jsonb default '[]'::jsonb,
  last_active timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table if not exists courses (
  id text primary key,
  title text not null,
  description text,
  category text default 'Beginners',
  topics jsonb default '[]'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table if not exists student_progress (
  id uuid default gen_random_uuid() primary key,
  user_id text not null,
  lesson_id text not null,
  course_id text not null,
  completed boolean not null default false,
  score integer not null default 0,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique (user_id, lesson_id)
);

alter table students enable row level security;
create policy "Allow read access for all students" on students for select using (true);
create policy "Allow full access for all students" on students for all using (true);

alter table courses enable row level security;
create policy "Allow read access for all courses" on courses for select using (true);
create policy "Allow full access for all courses" on courses for all using (true);

alter table student_progress enable row level security;
create policy "Allow read access for all progress" on student_progress for select using (true);
create policy "Allow full access for all progress" on student_progress for all using (true);`;

    navigator.clipboard.writeText(sql);
    showSuccess("SQL script copied to clipboard!");
  };

  const handleSaveAdminPassword = (e: React.FormEvent) => {
    e.preventDefault();
    const savedAdminPassword = localStorage.getItem("admin_password") || "admin123";

    if (currentAdminPassword !== savedAdminPassword) {
      showError("Current password is incorrect.");
      return;
    }

    if (!newAdminPassword.trim()) {
      showError("New password cannot be empty.");
      return;
    }

    if (newAdminPassword !== confirmAdminPassword) {
      showError("New passwords do not match.");
      return;
    }

    changeAdminPassword(newAdminPassword);
    showSuccess("Admin password updated!");
    setIsAdminPasswordDialogOpen(false);
    setCurrentAdminPassword("");
    setNewAdminPassword("");
    setConfirmAdminPassword("");
  };

  // --- Analytics Calculations ---
  const totalStudents = students.length;
  const totalCourses = courses.length;
  
  const allAttempts = progress.flatMap((p) => p.attempts);
  const totalAttempts = allAttempts.length;
  const passedAttempts = allAttempts.filter((a) => a.passed).length;
  const overallPassRate = totalAttempts > 0 ? Math.round((passedAttempts / totalAttempts) * 100) : 0;
  
  const averageScore = totalAttempts > 0 
    ? Math.round(allAttempts.reduce((sum, a) => sum + a.score, 0) / totalAttempts) 
    : 0;

  const chartData = courses.map((course) => {
    const courseAttempts = allAttempts.filter((a) => a.courseId === course.id);
    const avgScore = courseAttempts.length > 0
      ? Math.round(courseAttempts.reduce((sum, a) => sum + a.score, 0) / courseAttempts.length)
      : 0;
    return {
      name: course.title.length > 15 ? `${course.title.substring(0, 15)}...` : course.title,
      "Average Score (%)": avgScore,
    };
  });

  return (
    <div className="container mx-auto px-6 py-8 max-w-6xl">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">Admin Control Center</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1 font-medium">Manage curriculum, student accounts, and track learning progress.</p>
        </div>
        <Button 
          onClick={() => setIsAdminPasswordDialogOpen(true)} 
          variant="outline" 
          className="rounded-2xl border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-300 font-bold gap-2 h-11 px-5"
        >
          <KeyRound className="h-4 w-4 text-indigo-600" />
          Change Password
        </Button>
      </div>

      {/* Supabase Connection Status Banner */}
      {dbStatus.configured && (
        <div className="mb-8">
          {!dbStatus.connected ? (
            <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-rose-100 text-rose-700 rounded-xl">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-rose-950">Supabase Connection Error</p>
                  <p className="text-xs text-rose-700 font-medium">{dbStatus.errorMsg || "Could not connect to Supabase."}</p>
                </div>
              </div>
            </div>
          ) : (!dbStatus.tableExists || dbStatus.coursesTableExists === false || dbStatus.studentsTableExists === false) ? (
            <div className="p-5 bg-amber-50 border border-amber-200 rounded-2xl space-y-4">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-amber-100 text-amber-700 rounded-xl shrink-0">
                  <Database className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-amber-950">Supabase Connected (Relational Table Setup Required)</p>
                  <p className="text-xs text-amber-700 font-medium">
                    Run the SQL script below in your Supabase SQL Editor to create the relational <code className="bg-amber-100 px-1 py-0.5 rounded font-mono">students</code>, <code className="bg-amber-100 px-1 py-0.5 rounded font-mono">courses</code>, and <code className="bg-amber-100 px-1 py-0.5 rounded font-mono">student_progress</code> tables.
                  </p>
                </div>
              </div>
              <div className="bg-slate-900 text-slate-100 p-4 rounded-xl font-mono text-xs relative group">
                <pre className="overflow-x-auto">
{`create table if not exists students (
  id text primary key,
  name text not null,
  email text not null unique,
  password text default 'password123',
  enrolled_course_ids jsonb default '[]'::jsonb,
  last_active timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table if not exists courses (
  id text primary key,
  title text not null,
  description text,
  category text default 'Beginners',
  topics jsonb default '[]'::jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table if not exists student_progress (
  id uuid default gen_random_uuid() primary key,
  user_id text not null,
  lesson_id text not null,
  course_id text not null,
  completed boolean not null default false,
  score integer not null default 0,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique (user_id, lesson_id)
);

alter table students enable row level security;
create policy "Allow read access for all students" on students for select using (true);
create policy "Allow full access for all students" on students for all using (true);

alter table courses enable row level security;
create policy "Allow read access for all courses" on courses for select using (true);
create policy "Allow full access for all courses" on courses for all using (true);

alter table student_progress enable row level security;
create policy "Allow read access for all progress" on student_progress for select using (true);
create policy "Allow full access for all progress" on student_progress for all using (true);`}
                </pre>
                <Button 
                  onClick={copySqlToClipboard}
                  size="sm" 
                  variant="ghost" 
                  className="absolute top-2 right-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg h-8 w-8 p-0"
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ) : (
            <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-3">
              <div className="p-2 bg-emerald-100 text-emerald-700 rounded-xl">
                <Database className="h-5 w-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-emerald-950">Supabase Relational Database Connected</p>
                <p className="text-xs text-emerald-700 font-medium">Live sync active: student accounts, course curricula, and quiz results are synced directly with Supabase (<code className="bg-emerald-100 px-1 py-0.5 rounded font-mono">students</code>, <code className="bg-emerald-100 px-1 py-0.5 rounded font-mono">courses</code>, and <code className="bg-emerald-100 px-1 py-0.5 rounded font-mono">student_progress</code> tables).</p>
              </div>
            </div>
          )}
        </div>
      )}

      <Tabs defaultValue="courses" className="space-y-6">
        <TabsList className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 w-full max-w-5xl bg-slate-100 dark:bg-slate-900 p-1.5 rounded-2xl h-auto gap-1">
          <TabsTrigger value="courses" className="rounded-xl gap-2 font-bold text-xs sm:text-sm">
            <BookOpen className="h-4 w-4" />
            Courses
          </TabsTrigger>
          <TabsTrigger value="students" className="rounded-xl gap-2 font-bold text-xs sm:text-sm">
            <Users className="h-4 w-4" />
            Students
          </TabsTrigger>
          <TabsTrigger value="speed-tests" className="rounded-xl gap-1.5 font-bold text-xs sm:text-sm text-amber-600 dark:text-amber-400">
            <Zap className="h-4 w-4 text-amber-500 fill-amber-500/20" />
            Speed Challenge
          </TabsTrigger>
          <TabsTrigger value="tools" className="rounded-xl gap-2 font-bold text-xs sm:text-sm">
            <Wrench className="h-4 w-4" />
            Vedic Tools
          </TabsTrigger>
          <TabsTrigger value="admin-tools" className="rounded-xl gap-2 font-bold text-xs sm:text-sm">
            <ShieldAlert className="h-4 w-4" />
            Admin Tools
          </TabsTrigger>
          <TabsTrigger value="author" className="rounded-xl gap-2 font-bold text-xs sm:text-sm">
            <Sparkles className="h-4 w-4" />
            Author Profile
          </TabsTrigger>
          <TabsTrigger value="testimonials" className="rounded-xl gap-2 font-bold text-xs sm:text-sm">
            <MessageSquare className="h-4 w-4" />
            Testimonials
          </TabsTrigger>
          <TabsTrigger value="analytics" className="rounded-xl gap-2 font-bold text-xs sm:text-sm">
            <BarChart3 className="h-4 w-4" />
            Analytics
          </TabsTrigger>
        </TabsList>

        {/* COURSES TAB */}
        <TabsContent value="courses" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-extrabold text-slate-800 dark:text-white">Curriculum Catalog</h2>
            <Button onClick={() => handleOpenCourseDialog()} className="bg-indigo-600 hover:bg-indigo-700 rounded-2xl gap-2 font-bold h-11 px-5">
              <Plus className="h-4 w-4" /> Add Course
            </Button>
          </div>

          <div className="grid gap-6">
            {courses.map((course) => (
              <Card key={course.id} className="border-slate-100 dark:border-slate-800 shadow-sm rounded-3xl overflow-hidden bg-white dark:bg-slate-900">
                <CardHeader className="bg-slate-50/50 dark:bg-slate-950/50 border-b border-slate-100/80 dark:border-slate-800/80 py-4 px-6">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                      <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 dark:bg-indigo-950 dark:text-indigo-300 mb-2">
                        {course.category}
                      </span>
                      <CardTitle className="text-xl font-extrabold text-slate-800 dark:text-white">{course.title}</CardTitle>
                      <CardDescription className="mt-1 text-slate-500 dark:text-slate-400 font-medium">{course.description}</CardDescription>
                    </div>
                    <div className="flex gap-2 self-end sm:self-center">
                      <Button variant="outline" size="sm" onClick={() => handleOpenCourseDialog(course)} className="rounded-xl gap-1.5 font-bold">
                        <Edit className="h-3.5 w-3.5" /> Edit
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleDeleteCourse(course.id)} className="text-rose-600 hover:text-rose-700 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-xl gap-1.5 font-bold">
                        <Trash2 className="h-3.5 w-3.5" /> Delete
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-4">
                    <h3 className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                      <Video className="h-4 w-4 text-indigo-500" />
                      Topics & Lessons ({course.topics.length})
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      <Button variant="ghost" size="sm" onClick={() => handleOpenTopicDialog(course.id)} className="text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 rounded-xl gap-1 font-bold">
                        <PlusCircle className="h-4 w-4" /> Add Topic
                      </Button>
                      {courses.length > 1 && (
                        <Button variant="ghost" size="sm" onClick={() => handleOpenCopyTopicDialog(course.id)} className="text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 rounded-xl gap-1 font-bold">
                          <Copy className="h-4 w-4" /> Copy Topic
                        </Button>
                      )}
                      {course.topics.length > 1 && (
                        <Button variant="ghost" size="sm" onClick={() => handleOpenRearrangeDialog(course.id)} className="text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 dark:hover:bg-indigo-950/30 rounded-xl gap-1 font-bold">
                          <GripVertical className="h-4 w-4" /> Rearrange
                        </Button>
                      )}
                    </div>
                  </div>

                  {course.topics.length === 0 ? (
                    <div className="text-center py-8 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl bg-slate-50/30 dark:bg-slate-950/30">
                      <p className="text-slate-400 text-sm font-medium">No topics added to this course yet.</p>
                    </div>
                  ) : (
                    <Accordion type="single" collapsible className="w-full space-y-2">
                      {course.topics.map((topic) => (
                        <AccordionItem key={topic.id} value={topic.id} className="border border-slate-100 dark:border-slate-800 rounded-2xl px-4 bg-white dark:bg-slate-900">
                          <AccordionTrigger className="hover:no-underline py-3">
                            <div className="flex items-center justify-between w-full pr-4">
                              <div className="flex items-center gap-3 text-left">
                                <div className="p-2 bg-slate-100 dark:bg-slate-800 rounded-xl text-slate-600 dark:text-slate-400">
                                  <Video className="h-4 w-4" />
                                </div>
                                <div>
                                  <p className="font-bold text-slate-800 dark:text-white text-sm sm:text-base">{topic.title}</p>
                                  <p className="text-xs text-slate-400 truncate max-w-[200px] sm:max-w-md font-medium">{topic.videoUrl}</p>
                                  {topic.pdfUrl && (
                                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-indigo-600 dark:text-indigo-400 mt-1 bg-indigo-50 dark:bg-indigo-950 px-2 py-0.5 rounded-lg">
                                      <FileText className="h-3 w-3" /> {topic.pdfName || "Supplementary PDF"}
                                    </span>
                                  )}
                                </div>
                              </div>
                              <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                                <Button variant="ghost" size="icon" onClick={() => handleOpenTopicDialog(course.id, topic)} className="h-8 w-8 rounded-xl text-slate-500 hover:text-indigo-600">
                                  <Edit className="h-4 w-4" />
                                </Button>
                                <Button variant="ghost" size="icon" onClick={() => handleDeleteTopic(course.id, topic.id)} className="h-8 w-8 rounded-xl text-slate-500 hover:text-rose-600">
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </div>
                          </AccordionTrigger>
                          <AccordionContent className="pt-2 pb-4 border-t border-slate-50 dark:border-slate-800">
                            <div className="space-y-4">
                              <div className="flex justify-between items-center">
                                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                                  <HelpCircle className="h-3.5 w-3.5 text-indigo-500" />
                                  Quiz Questions ({topic.quiz.length})
                                </h4>
                                <Button size="sm" variant="outline" onClick={() => handleOpenQuizDialog(course.id, topic.id)} className="h-8 text-xs rounded-xl gap-1 font-bold">
                                  <Plus className="h-3 w-3" /> Add Question
                                </Button>
                              </div>

                              {topic.quiz.length === 0 ? (
                                <p className="text-xs text-slate-400 italic font-medium">No quiz questions created for this topic.</p>
                              ) : (
                                <div className="grid gap-3">
                                  {topic.quiz.map((q, qIdx) => (
                                    <div key={q.id} className="p-4 bg-slate-50/80 dark:bg-slate-950/80 rounded-2xl border border-slate-100/50 dark:border-slate-800/50 flex justify-between items-start gap-4">
                                      <div className="space-y-2.5 flex-1">
                                        <div className="space-y-1">
                                          <p className="text-sm font-bold text-slate-800 dark:text-white">
                                            {qIdx + 1}. {q.question}
                                          </p>
                                          {q.imageUrl && (
                                            <div className="mt-2 max-w-xs rounded-xl overflow-hidden border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 p-1">
                                              <img src={getDirectImageUrl(q.imageUrl)} alt={`Figure for Q${qIdx + 1}`} className="max-h-32 object-contain rounded-lg" />
                                            </div>
                                          )}
                                        </div>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pl-4">
                                          {q.options.map((opt, optIdx) => (
                                            <div key={optIdx} className="flex items-center gap-1.5 text-xs">
                                              <div className={`h-2 w-2 rounded-full ${optIdx === q.correctAnswerIndex ? "bg-emerald-500" : "bg-slate-300 dark:bg-slate-700"}`} />
                                              <span className={optIdx === q.correctAnswerIndex ? "font-bold text-emerald-700 dark:text-emerald-400" : "text-slate-600 dark:text-slate-400 font-medium"}>
                                                {opt}
                                              </span>
                                            </div>
                                          ))}
                                        </div>
                                      </div>
                                      <div className="flex gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                                        <Button variant="ghost" size="icon" onClick={() => handleOpenQuizDialog(course.id, topic.id, q)} className="h-8 w-8 rounded-xl text-slate-400 hover:text-indigo-600">
                                          <Edit className="h-3.5 w-3.5" />
                                        </Button>
                                        <Button variant="ghost" size="icon" onClick={() => handleDeleteQuizQuestion(course.id, topic.id, q.id)} className="h-8 w-8 rounded-xl text-slate-400 hover:text-rose-600">
                                          <Trash2 className="h-4 w-4" />
                                        </Button>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          </AccordionContent>
                        </AccordionItem>
                      ))}
                    </Accordion>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* STUDENTS TAB */}
        <TabsContent value="students" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-extrabold text-slate-800 dark:text-white">Student Directory</h2>
            <Button onClick={() => handleOpenStudentDialog()} className="bg-indigo-600 hover:bg-indigo-700 rounded-2xl gap-2 font-bold h-11 px-5">
              <Plus className="h-4 w-4" /> Register Student
            </Button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {students.map((student) => {
              const enrolledCourses = courses.filter((c) => student.enrolledCourseIds.includes(c.id));
              const online = isStudentOnline(student.lastActive);

              return (
                <Card key={student.id} className="border-slate-100 dark:border-slate-800 shadow-sm rounded-3xl overflow-hidden bg-white dark:bg-slate-900">
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start gap-4">
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2.5 flex-wrap">
                          <h3 className="font-extrabold text-slate-800 dark:text-white text-lg">{student.name}</h3>
                          {online ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400 border border-emerald-100/30">
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                              Online
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                              <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
                              Offline
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">{student.email}</p>
                      </div>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="icon" onClick={() => handleOpenStudentDialog(student)} className="h-8 w-8 rounded-xl text-slate-500 hover:text-indigo-600">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDeleteStudent(student.id)} className="h-8 w-8 rounded-xl text-slate-500 hover:text-rose-600">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    {/* Student Password Display with Show/Hide & Copy Button */}
                    <div className="mt-3.5 p-2.5 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2 min-w-0">
                        <div className="h-7 w-7 rounded-xl bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 flex items-center justify-center shrink-0">
                          <KeyRound className="h-3.5 w-3.5" />
                        </div>
                        <div className="min-w-0">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Student Password</span>
                          <span className="text-xs font-mono font-bold text-slate-800 dark:text-slate-200 truncate block">
                            {revealedPasswords[student.id] ? (student.password || "password123") : "••••••••••••"}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => togglePasswordVisibility(student.id)}
                          className="h-8 px-2.5 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-indigo-600 hover:bg-white dark:hover:bg-slate-800 gap-1.5"
                          title={revealedPasswords[student.id] ? "Hide password" : "Show password to provide to student"}
                        >
                          {revealedPasswords[student.id] ? <EyeOff className="h-3.5 w-3.5 text-indigo-600" /> : <Eye className="h-3.5 w-3.5 text-slate-500" />}
                          <span className="hidden sm:inline">{revealedPasswords[student.id] ? "Hide" : "Show"}</span>
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => copyPasswordToClipboard(student.password || "password123", student.name)}
                          className="h-8 px-2.5 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-indigo-600 hover:border-indigo-200 dark:hover:border-indigo-800 gap-1.5 bg-white dark:bg-slate-900 shadow-none"
                          title="Copy student password to clipboard"
                        >
                          <Copy className="h-3.5 w-3.5" />
                          <span className="hidden sm:inline">Copy</span>
                        </Button>
                      </div>
                    </div>

                    <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2">
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Enrolled Courses</p>
                      {enrolledCourses.length === 0 ? (
                        <p className="text-xs text-slate-400 italic font-medium">Not enrolled in any courses.</p>
                      ) : (
                        <div className="flex flex-wrap gap-1.5">
                          {enrolledCourses.map((c) => (
                            <span key={c.id} className="inline-flex items-center gap-1 px-3 py-1 rounded-xl text-xs font-bold bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-100/50 dark:border-indigo-900/50">
                              <GraduationCap className="h-3 w-3" />
                              {c.title}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        {/* VEDIC TOOLS TAB */}
        <TabsContent value="tools" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-extrabold text-slate-800 dark:text-white">Vedic Math Tools</h2>
            <Button onClick={() => handleOpenToolDialog()} className="bg-indigo-600 hover:bg-indigo-700 rounded-2xl gap-2 font-bold h-11 px-5">
              <Plus className="h-4 w-4" /> Add Vedic Tool
            </Button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {vedicTools.map((tool) => (
              <Card key={tool.id} className="border-slate-100 dark:border-slate-800 shadow-sm rounded-3xl overflow-hidden bg-white dark:bg-slate-900">
                <CardContent className="p-6 flex flex-col justify-between h-full min-h-[160px]">
                  <div className="space-y-2">
                    <div className="flex justify-between items-start gap-4">
                      <h3 className="font-extrabold text-slate-800 dark:text-white text-lg flex items-center gap-2">
                        <Wrench className="h-5 w-5 text-indigo-600" />
                        {tool.title}
                      </h3>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="icon" onClick={() => handleOpenToolDialog(tool)} className="h-8 w-8 rounded-xl text-slate-500 hover:text-indigo-600">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDeleteTool(tool.id)} className="h-8 w-8 rounded-xl text-slate-500 hover:text-rose-600">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <p className="text-sm text-slate-500 dark:text-slate-400 font-medium line-clamp-2">{tool.description}</p>
                  </div>

                  <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center">
                    <span className="text-xs text-slate-400 font-semibold truncate max-w-[200px]">{tool.url}</span>
                    <Button asChild size="sm" variant="outline" className="rounded-xl gap-1.5 font-bold">
                      <a href={tool.url} target="_blank" rel="noopener noreferrer">
                        Visit Tool <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* ADMIN TOOLS TAB */}
        <TabsContent value="admin-tools" className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-xl font-extrabold text-slate-800 dark:text-white flex items-center gap-2">
                <ShieldAlert className="h-5 w-5 text-indigo-600" />
                Admin-Only Tools
              </h2>
              <p className="text-xs text-slate-400 font-medium mt-1">These tools are strictly confidential and only visible to administrators.</p>
            </div>
            <Button onClick={() => handleOpenAdminToolDialog()} className="bg-indigo-600 hover:bg-indigo-700 rounded-2xl gap-2 font-bold h-11 px-5">
              <Plus className="h-4 w-4" /> Add Admin Tool
            </Button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {adminTools.map((tool) => (
              <Card key={tool.id} className="border-slate-100 dark:border-slate-800 shadow-sm rounded-3xl overflow-hidden bg-white dark:bg-slate-900">
                <CardContent className="p-6 flex flex-col justify-between h-full min-h-[160px]">
                  <div className="space-y-2">
                    <div className="flex justify-between items-start gap-4">
                      <h3 className="font-extrabold text-slate-800 dark:text-white text-lg flex items-center gap-2">
                        <ShieldAlert className="h-5 w-5 text-indigo-600" />
                        {tool.title}
                      </h3>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="icon" onClick={() => handleOpenAdminToolDialog(tool)} className="h-8 w-8 rounded-xl text-slate-500 hover:text-indigo-600">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDeleteAdminTool(tool.id)} className="h-8 w-8 rounded-xl text-slate-500 hover:text-rose-600">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    <p className="text-sm text-slate-500 dark:text-slate-400 font-medium line-clamp-2">{tool.description}</p>
                  </div>

                  <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center">
                    <span className="text-xs text-slate-400 font-semibold truncate max-w-[200px]">{tool.url}</span>
                    <Button asChild size="sm" variant="outline" className="rounded-xl gap-1.5 font-bold">
                      <a href={tool.url} target="_blank" rel="noopener noreferrer">
                        Open Tool <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* AUTHOR PROFILE TAB */}
        <TabsContent value="author" className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-xl font-extrabold text-slate-800 dark:text-white flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-indigo-600" />
                Manage Author Profile
              </h2>
              <p className="text-xs text-slate-400 font-medium mt-1">Edit the "About the Author" page details visible to students.</p>
            </div>
            <Button onClick={handleSaveAuthorProfile} className="bg-indigo-600 hover:bg-indigo-700 rounded-2xl gap-2 font-bold h-11 px-6">
              Save Profile Changes
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 space-y-6">
              <Card className="border-slate-100 dark:border-slate-800 shadow-sm rounded-3xl bg-white dark:bg-slate-900">
                <CardHeader className="border-b border-slate-100 dark:border-slate-800 py-4 px-6">
                  <CardTitle className="text-base font-bold text-slate-800 dark:text-white">Basic Information</CardTitle>
                </CardHeader>
                <CardContent className="p-6 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="author-name" className="font-bold text-xs">Author Name *</Label>
                      <Input 
                        id="author-name" 
                        value={authorName} 
                        onChange={(e) => setAuthorName(e.target.value)} 
                        placeholder="e.g., Engr. Caed Mark M. Mendoza" 
                        className="rounded-2xl h-11"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="author-title" className="font-bold text-xs">Professional Title *</Label>
                      <Input 
                        id="author-title" 
                        value={authorTitle} 
                        onChange={(e) => setAuthorTitle(e.target.value)} 
                        placeholder="e.g., Vedic Math Educator" 
                        className="rounded-2xl h-11"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="author-avatar" className="font-bold text-xs">Profile Photo URL (Optional)</Label>
                    <Input 
                      id="author-avatar" 
                      value={authorAvatarUrl} 
                      onChange={(e) => setAuthorAvatarUrl(e.target.value)} 
                      placeholder="e.g., https://example.com/photo.jpg" 
                      className="rounded-2xl h-11"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="author-bio" className="font-bold text-xs">Biography / Description *</Label>
                    <Textarea 
                      id="author-bio" 
                      value={authorBio} 
                      onChange={(e) => setAuthorBio(e.target.value)} 
                      placeholder="Tell students about yourself..." 
                      className="rounded-2xl min-h-[120px] p-4"
                    />
                  </div>
                </CardContent>
              </Card>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <Card className="border-slate-100 dark:border-slate-800 shadow-sm rounded-3xl bg-white dark:bg-slate-900">
                  <CardHeader className="border-b border-slate-100 dark:border-slate-800 py-4 px-6">
                    <CardTitle className="text-base font-bold text-slate-800 dark:text-white">Education</CardTitle>
                  </CardHeader>
                  <CardContent className="p-6 space-y-4">
                    <div className="flex gap-2">
                      <Input 
                        value={newEduInput} 
                        onChange={(e) => setNewEduInput(e.target.value)} 
                        placeholder="Add degree/school..." 
                        className="rounded-2xl h-10"
                      />
                      <Button onClick={handleAddEducation} size="sm" className="rounded-xl h-10 font-bold">
                        Add
                      </Button>
                    </div>
                    <div className="space-y-2 max-h-[200px] overflow-y-auto pr-1">
                      {authorEducation.map((edu, idx) => (
                        <div key={idx} className="flex items-center justify-between p-2.5 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-100 dark:border-slate-800 text-xs font-semibold">
                          <span className="truncate flex-1 pr-2">{edu}</span>
                          <Button variant="ghost" size="icon" onClick={() => handleRemoveEducation(idx)} className="h-7 w-7 text-rose-500 hover:text-rose-600 rounded-lg">
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-slate-100 dark:border-slate-800 shadow-sm rounded-3xl bg-white dark:bg-slate-900">
                  <CardHeader className="border-b border-slate-100 dark:border-slate-800 py-4 px-6">
                    <CardTitle className="text-base font-bold text-slate-800 dark:text-white">Experience</CardTitle>
                  </CardHeader>
                  <CardContent className="p-6 space-y-4">
                    <div className="flex gap-2">
                      <Input 
                        value={newExpInput} 
                        onChange={(e) => setNewExpInput(e.target.value)} 
                        placeholder="Add job/role..." 
                        className="rounded-2xl h-10"
                      />
                      <Button onClick={handleAddExperience} size="sm" className="rounded-xl h-10 font-bold">
                        Add
                      </Button>
                    </div>
                    <div className="space-y-2 max-h-[200px] overflow-y-auto pr-1">
                      {authorExperience.map((exp, idx) => (
                        <div key={idx} className="flex items-center justify-between p-2.5 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-100 dark:border-slate-800 text-xs font-semibold">
                          <span className="truncate flex-1 pr-2">{exp}</span>
                          <Button variant="ghost" size="icon" onClick={() => handleRemoveExperience(idx)} className="h-7 w-7 text-rose-500 hover:text-rose-600 rounded-lg">
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card className="border-slate-100 dark:border-slate-800 shadow-sm rounded-3xl bg-white dark:bg-slate-900">
                <CardHeader className="border-b border-slate-100 dark:border-slate-800 py-4 px-6 flex flex-row justify-between items-center">
                  <CardTitle className="text-base font-bold text-slate-800 dark:text-white">Certifications & Awards</CardTitle>
                  <Button size="sm" variant="outline" onClick={() => handleOpenCertDialog()} className="rounded-xl gap-1 font-bold h-8 text-xs">
                    <Plus className="h-3.5 w-3.5" /> Add Cert
                  </Button>
                </CardHeader>
                <CardContent className="p-6 space-y-3">
                  {authorCertifications.length === 0 ? (
                    <p className="text-xs text-slate-400 italic font-medium text-center py-4">No certifications added yet.</p>
                  ) : (
                    <div className="grid gap-3">
                      {authorCertifications.map((cert) => (
                        <div key={cert.id} className="p-3.5 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-100 dark:border-slate-800 flex justify-between items-center gap-4">
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-slate-800 dark:text-white truncate">{cert.title}</p>
                            <p className="text-xs text-slate-400 font-semibold">{cert.issuer} • {cert.year}</p>
                          </div>
                          <div className="flex gap-1 shrink-0">
                            <Button variant="ghost" size="icon" onClick={() => handleOpenCertDialog(cert)} className="h-8 w-8 rounded-xl text-slate-400 hover:text-indigo-600">
                              <Edit className="h-3.5 w-3.5" />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => handleRemoveCert(cert.id)} className="h-8 w-8 rounded-xl text-slate-400 hover:text-rose-600">
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            <div className="lg:col-span-5 space-y-4 sticky top-20">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <ImageIcon className="h-4 w-4 text-indigo-500" />
                Live Student Preview
              </h3>

              <div className="border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden bg-slate-50 dark:bg-slate-950 p-4 max-h-[75vh] overflow-y-auto shadow-inner">
                <div className="bg-gradient-to-r from-indigo-600 to-violet-600 rounded-2xl p-5 text-white relative overflow-hidden text-center sm:text-left">
                  <div className="relative z-10 flex flex-col sm:flex-row items-center gap-4">
                    {authorAvatarUrl && (
                      <div className="h-16 w-16 rounded-full border-2 border-white/20 overflow-hidden shrink-0 shadow-md bg-white">
                        <img src={getDirectImageUrl(authorAvatarUrl)} alt={authorName} className="h-full w-full object-cover" />
                      </div>
                    )}
                    <div>
                      <h4 className="font-black text-base leading-tight">{authorName || "Author Name"}</h4>
                      <p className="text-indigo-100 text-xs font-semibold mt-0.5">{authorTitle || "Professional Title"}</p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-2">
                  <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Biography</h5>
                  <p className="text-xs text-slate-600 dark:text-slate-300 font-medium leading-relaxed">
                    {authorBio || "No biography written yet."}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 mt-4">
                  <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-2">
                    <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                      <GraduationCap className="h-3.5 w-3.5 text-indigo-500" /> Education
                    </h5>
                    <ul className="space-y-1.5">
                      {authorEducation.map((edu, idx) => (
                        <li key={idx} className="text-[11px] text-slate-600 dark:text-slate-300 font-semibold flex gap-1.5 items-start">
                          <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 shrink-0 mt-1.5" />
                          {edu}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-2">
                    <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                      <Briefcase className="h-3.5 w-3.5 text-indigo-500" /> Experience
                    </h5>
                    <ul className="space-y-1.5">
                      {authorExperience.map((exp, idx) => (
                        <li key={idx} className="text-[11px] text-slate-600 dark:text-slate-300 font-semibold flex gap-1.5 items-start">
                          <span className="h-1.5 w-1.5 rounded-full bg-indigo-500 shrink-0 mt-1.5" />
                          {exp}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-4 p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-3">
                  <h5 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                    <Award className="h-3.5 w-3.5 text-indigo-500" /> Certifications
                  </h5>
                  <div className="grid gap-3">
                    {authorCertifications.map((cert) => (
                      <div key={cert.id} className="p-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 space-y-2">
                        <div className="flex justify-between items-start gap-1">
                          <h6 className="font-bold text-xs text-slate-800 dark:text-white leading-tight">{cert.title}</h6>
                          <ShieldCheck className="h-4 w-4 text-emerald-500 shrink-0" />
                        </div>
                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{cert.issuer} • {cert.year}</p>
                        {cert.imageUrl && (
                          <div className="rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-0.5">
                            <img src={getDirectImageUrl(cert.imageUrl)} alt={cert.title} className="w-full h-24 object-cover rounded" />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </TabsContent>

        {/* TESTIMONIALS TAB */}
        <TabsContent value="testimonials" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-extrabold text-slate-800 dark:text-white">Manage Testimonials</h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {testimonials.map((t) => (
              <Card key={t.id} className="border-slate-100 dark:border-slate-800 shadow-sm rounded-3xl overflow-hidden bg-white dark:bg-slate-900">
                <CardContent className="p-6 flex flex-col justify-between h-full min-h-[180px]">
                  <div className="space-y-3">
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        <h3 className="font-extrabold text-slate-800 dark:text-white text-base">{t.name}</h3>
                        <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">{t.role}</span>
                      </div>
                      <Button variant="ghost" size="icon" onClick={() => handleDeleteTestimonial(t.id)} className="h-8 w-8 rounded-xl text-slate-500 hover:text-rose-600 shrink-0">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                    
                    <div className="flex gap-0.5">
                      {Array.from({ length: 5 }).map((_, idx) => (
                        <Star
                          key={idx}
                          className={`h-3.5 w-3.5 ${
                            idx < t.rating
                              ? "text-amber-400 fill-amber-400"
                              : "text-slate-200 dark:text-slate-700"
                          }`}
                        />
                      ))}
                    </div>

                    <p className="text-sm text-slate-600 dark:text-slate-400 font-medium italic">"{t.content}"</p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-right">
                    <span className="text-[10px] text-slate-400 font-semibold">{t.timestamp}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* ANALYTICS TAB */}
        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="border-slate-100 dark:border-slate-800 shadow-sm rounded-3xl bg-white dark:bg-slate-900">
              <CardContent className="p-5 flex items-center gap-4">
                <div className="p-3 bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 rounded-2xl">
                  <Users className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Total Students</p>
                  <p className="text-2xl font-black text-slate-800 dark:text-white">{totalStudents}</p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-slate-100 dark:border-slate-800 shadow-sm rounded-3xl bg-white dark:bg-slate-900">
              <CardContent className="p-5 flex items-center gap-4">
                <div className="p-3 bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 rounded-2xl">
                  <BookOpen className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Total Courses</p>
                  <p className="text-2xl font-black text-slate-800 dark:text-white">{totalCourses}</p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-slate-100 dark:border-slate-800 shadow-sm rounded-3xl bg-white dark:bg-slate-900">
              <CardContent className="p-5 flex items-center gap-4">
                <div className="p-3 bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 rounded-2xl">
                  <Percent className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Avg Quiz Score</p>
                  <p className="text-2xl font-black text-slate-800 dark:text-white">{averageScore}%</p>
                </div>
              </CardContent>
            </Card>

            <Card className="border-slate-100 dark:border-slate-800 shadow-sm rounded-3xl bg-white dark:bg-slate-900">
              <CardContent className="p-5 flex items-center gap-4">
                <div className="p-3 bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 rounded-2xl">
                  <TrendingUp className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Overall Pass Rate</p>
                  <p className="text-2xl font-black text-slate-800 dark:text-white">{overallPassRate}%</p>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="border-slate-100 dark:border-slate-800 shadow-sm rounded-3xl overflow-hidden bg-white dark:bg-slate-900">
            <CardHeader className="border-b border-slate-100 dark:border-slate-800">
              <CardTitle className="text-base font-bold text-slate-800 dark:text-white">Course Performance Overview</CardTitle>
              <CardDescription className="font-medium text-slate-400">Average quiz scores achieved by students across all courses.</CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} domain={[0, 100]} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: "#fff", border: "1px solid #e2e8f0", borderRadius: "16px" }}
                      labelStyle={{ fontWeight: "bold", color: "#1e293b" }}
                    />
                    <Bar dataKey="Average Score (%)" fill="#4f46e5" radius={[8, 8, 0, 0]} maxBarSize={50} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-between items-center pt-4">
            <h2 className="text-xl font-extrabold text-slate-800 dark:text-white">Detailed Student Progress</h2>
          </div>

          <div className="grid gap-6">
            {students.map((student) => {
              const studentProg = progress.find((p) => p.studentId === student.id);
              const attempts = studentProg?.attempts || [];

              return (
                <Card key={student.id} className="border-slate-100 dark:border-slate-800 shadow-sm rounded-3xl overflow-hidden bg-white dark:bg-slate-900">
                  <CardHeader className="bg-slate-50/30 dark:bg-slate-950/30 border-b border-slate-100/80 dark:border-slate-800/80 py-4 px-6">
                    <div className="flex justify-between items-center">
                      <div>
                        <CardTitle className="text-base font-bold text-slate-800 dark:text-white">{student.name}</CardTitle>
                        <CardDescription className="text-xs font-medium">{student.email}</CardDescription>
                      </div>
                      <div className="text-right">
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">Quizzes Passed</span>
                        <span className="text-lg font-black text-indigo-600 dark:text-indigo-400">
                          {attempts.filter((a) => a.passed).length} / {attempts.length}
                        </span>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="p-6">
                    {attempts.length === 0 ? (
                      <div className="text-center py-4">
                        <p className="text-sm text-slate-400 italic text-center font-medium">No quiz attempts recorded yet.</p>
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                          <thead>
                            <tr className="border-b border-slate-100 dark:border-slate-800 text-xs font-bold uppercase tracking-wider text-slate-400">
                              <th className="pb-3 font-bold">Course</th>
                              <th className="pb-3 font-bold">Topic</th>
                              <th className="pb-3 font-bold text-center">Score</th>
                              <th className="pb-3 font-bold text-right">Status</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-50 dark:divide-slate-800 text-sm">
                            {attempts.map((attempt, idx) => {
                              const course = courses.find((c) => c.id === attempt.courseId);
                              const topic = course?.topics.find((t) => t.id === attempt.topicId);
                              return (
                                <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-950/50">
                                  <td className="py-3 font-bold text-slate-800 dark:text-white">{course?.title || "Unknown Course"}</td>
                                  <td className="py-3 text-slate-600 dark:text-slate-400 font-medium">{topic?.title || "Unknown Topic"}</td>
                                  <td className="py-3 text-center font-black text-slate-700 dark:text-slate-300">{attempt.score}%</td>
                                  <td className="py-3 text-right">
                                    <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold ${attempt.passed ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}>
                                      {attempt.passed ? (
                                        <>
                                          <Check className="h-3 w-3" /> Passed
                                        </>
                                      ) : (
                                        "Failed"
                                      )}
                                    </span>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        {/* SPEED CHALLENGE & QUESTION BANK TAB */}
        <TabsContent value="speed-tests" className="space-y-8">
          {/* Top Banner & Control Actions */}
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-amber-500 via-orange-500 to-indigo-600 p-6 sm:p-8 text-white shadow-lg">
            <div className="relative z-10 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
              <div className="space-y-2 max-w-2xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-black uppercase tracking-wider">
                  <Zap className="h-4 w-4 text-amber-200 fill-amber-200" />
                  Speed Test Control Center
                </div>
                <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
                  30-Minute Speed Challenge & Question Banks
                </h2>
                <p className="text-sm text-amber-50 leading-relaxed font-medium">
                  Manage randomized question pools for Beginners, Primary, Juniors, Intermediate, Seniors, and Open categories.
                  Enforce +1.0 pt correct, -0.25 pt wrong penalty, 0 pt skip, and strict no-return logic.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Button
                  type="button"
                  onClick={handleImportCourseQuestions}
                  disabled={isImportingQuestions}
                  className="bg-white hover:bg-amber-50 text-orange-600 font-extrabold rounded-2xl h-11 px-5 gap-2 shadow-md"
                >
                  <Upload className="h-4 w-4" />
                  {isImportingQuestions ? "Importing Questions..." : "Import From Courses"}
                </Button>
                <Button
                  type="button"
                  onClick={() => handleOpenSpeedQuestionDialog(undefined, speedAgeGroup)}
                  className="bg-indigo-900/80 hover:bg-indigo-950 text-white font-extrabold rounded-2xl h-11 px-5 gap-2 border border-white/20 shadow-md"
                >
                  <Plus className="h-4 w-4" />
                  Add Speed Question
                </Button>
              </div>
            </div>
          </div>

          {/* Age Group Filter Selector */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
              <div>
                <h3 className="text-lg font-black text-slate-800 dark:text-white">Question Banks by Category</h3>
                <p className="text-xs text-slate-500">Select an age group to inspect and manage its randomized test questions</p>
              </div>
              <span className="text-xs font-bold text-slate-400 bg-slate-100 dark:bg-slate-800 px-3 py-1.5 rounded-full">
                Total in all banks: {speedQuestions.length} questions
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
              {AGE_GROUPS.map((ag) => {
                const count = speedQuestions.filter((q) => q.ageGroup === ag.id).length;
                const isSelected = speedAgeGroup === ag.id;

                return (
                  <button
                    key={ag.id}
                    type="button"
                    onClick={() => setSpeedAgeGroup(ag.id)}
                    className={`p-3.5 rounded-2xl border text-left transition-all flex flex-col justify-between ${
                      isSelected
                        ? "border-amber-500 bg-amber-50/70 dark:bg-amber-950/40 shadow-sm ring-2 ring-amber-500/20"
                        : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300"
                    }`}
                  >
                    <div className="space-y-0.5">
                      <span className={`text-xs font-black block ${isSelected ? "text-amber-700 dark:text-amber-400" : "text-slate-800 dark:text-white"}`}>
                        {ag.label}
                      </span>
                      <span className="text-[10px] text-slate-400 font-semibold block">{ag.targetAge}</span>
                    </div>
                    <div className="mt-2 flex items-center justify-between pt-1 border-t border-slate-100 dark:border-slate-800">
                      <span className="text-[11px] font-black text-slate-600 dark:text-slate-300">{count} Qs</span>
                      {isSelected && <span className="h-2 w-2 rounded-full bg-amber-500" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Question List for the Selected Category */}
          {(() => {
            const currentGroupQuestions = speedQuestions.filter((q) => q.ageGroup === speedAgeGroup);
            const currentGroupMeta = AGE_GROUPS.find((ag) => ag.id === speedAgeGroup) || AGE_GROUPS[0];

            return (
              <Card className="border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm bg-white dark:bg-slate-900 overflow-hidden">
                <CardHeader className="bg-slate-50/50 dark:bg-slate-950/50 border-b border-slate-100 dark:border-slate-800 py-4 px-6">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <CardTitle className="text-base font-extrabold text-slate-800 dark:text-white">
                          {currentGroupMeta.label} Question Bank ({currentGroupQuestions.length} Questions)
                        </CardTitle>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${currentGroupMeta.badgeColor}`}>
                          {currentGroupMeta.targetAge}
                        </span>
                      </div>
                      <CardDescription className="text-xs font-medium">
                        {currentGroupMeta.description}
                      </CardDescription>
                    </div>

                    <Button
                      size="sm"
                      onClick={() => handleOpenSpeedQuestionDialog(undefined, speedAgeGroup)}
                      className="bg-indigo-600 hover:bg-indigo-700 rounded-xl h-9 px-3.5 font-bold text-xs gap-1.5"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add to {currentGroupMeta.label}
                    </Button>
                  </div>
                </CardHeader>

                <CardContent className="p-6">
                  {currentGroupQuestions.length === 0 ? (
                    <div className="text-center py-12 px-4 space-y-3">
                      <div className="h-12 w-12 rounded-2xl bg-amber-50 dark:bg-amber-950/40 text-amber-500 flex items-center justify-center mx-auto">
                        <Zap className="h-6 w-6" />
                      </div>
                      <p className="font-extrabold text-slate-700 dark:text-slate-300 text-sm">
                        No questions in the {currentGroupMeta.label} bank yet.
                      </p>
                      <p className="text-xs text-slate-400 max-w-md mx-auto">
                        Click "Import From Courses" above to automatically pull curriculum questions, or click "Add to {currentGroupMeta.label}" to compose custom questions.
                      </p>
                      <Button
                        size="sm"
                        onClick={handleImportCourseQuestions}
                        className="bg-amber-500 hover:bg-amber-600 text-white rounded-xl text-xs font-bold mt-2"
                      >
                        Import Course Questions Now
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {currentGroupQuestions.map((q, index) => (
                        <div
                          key={q.id}
                          className="p-4 rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50/40 dark:bg-slate-950/30 hover:border-slate-200 dark:hover:border-slate-700 transition-all space-y-3"
                        >
                          <div className="flex justify-between items-start gap-3">
                            <div className="space-y-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="flex items-center justify-center h-6 w-6 rounded-lg bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 font-black text-xs">
                                  #{index + 1}
                                </span>
                                <h4 className="font-extrabold text-slate-900 dark:text-white text-sm sm:text-base">
                                  {q.question}
                                </h4>
                                {q.sourceCourseTitle && (
                                  <span className="text-[10px] font-semibold text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">
                                    From: {q.sourceCourseTitle}
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleOpenSpeedQuestionDialog(q)}
                                className="h-8 w-8 rounded-xl text-slate-500 hover:text-indigo-600"
                              >
                                <Edit className="h-3.5 w-3.5" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleDeleteSpeedQuestion(q.id)}
                                className="h-8 w-8 rounded-xl text-slate-500 hover:text-rose-600"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                            {q.options.map((opt, optIdx) => {
                              const isCorrect = optIdx === q.correctAnswerIndex;
                              const letter = String.fromCharCode(65 + optIdx);
                              return (
                                <div
                                  key={optIdx}
                                  className={`flex items-center justify-between p-2.5 rounded-xl text-xs font-semibold ${
                                    isCorrect
                                      ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/80 font-bold"
                                      : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-100 dark:border-slate-800"
                                  }`}
                                >
                                  <div className="flex items-center gap-2">
                                    <span className={`h-5 w-5 rounded-md flex items-center justify-center font-black text-[10px] ${
                                      isCorrect ? "bg-emerald-600 text-white" : "bg-slate-100 dark:bg-slate-800 text-slate-500"
                                    }`}>
                                      {letter}
                                    </span>
                                    <span>{opt}</span>
                                  </div>
                                  {isCorrect && (
                                    <span className="flex items-center gap-1 text-[10px] font-black text-emerald-600 uppercase">
                                      <Check className="h-3 w-3" /> Answer Key
                                    </span>
                                  )}
                                </div>
                              );
                            })}
                          </div>

                          {q.explanation && (
                            <p className="text-xs text-slate-500 dark:text-slate-400 italic pt-1 border-t border-slate-100 dark:border-slate-800/60">
                              <strong className="not-italic text-slate-600 dark:text-slate-300">Explanation: </strong>
                              {q.explanation}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })()}

          {/* Embedded Live Leaderboard for all Age Groups */}
          <div className="pt-4 space-y-4">
            <div className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-amber-500" />
              <h3 className="text-xl font-black text-slate-900 dark:text-white">
                Live Speed Quiz Rankings & Leaderboards
              </h3>
            </div>
            <SpeedLeaderboard isAdmin={true} initialAgeGroup={speedAgeGroup} />
          </div>
        </TabsContent>
      </Tabs>

      {/* DIALOGS */}
      <Dialog open={isCertDialogOpen} onOpenChange={setIsCertDialogOpen}>
        <DialogContent className="sm:max-w-[425px] rounded-3xl">
          <form onSubmit={handleSaveCert}>
            <DialogHeader>
              <DialogTitle className="font-extrabold text-xl">{editingCert ? "Edit Certification" : "Add Certification"}</DialogTitle>
              <DialogDescription className="font-medium">
                Add a certification, license, or award with an optional certificate image URL.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="cert-title" className="font-bold">Certification Title *</Label>
                <Input id="cert-title" value={certTitle} onChange={(e) => setCertTitle(e.target.value)} placeholder="e.g., Certified Vedic Math Teacher" className="rounded-2xl h-11" required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="cert-issuer" className="font-bold">Issuing Organization *</Label>
                <Input id="cert-issuer" value={certIssuer} onChange={(e) => setCertIssuer(e.target.value)} placeholder="e.g., Vedic Maths Forum" className="rounded-2xl h-11" required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="cert-year" className="font-bold">Year Issued *</Label>
                <Input id="cert-year" value={certYear} onChange={(e) => setCertYear(e.target.value)} placeholder="e.g., 2021" className="rounded-2xl h-11" required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="cert-image" className="font-bold">Certificate Image URL (Optional)</Label>
                <Input id="cert-image" value={certImageUrl} onChange={(e) => setCertImageUrl(e.target.value)} placeholder="e.g., https://example.com/certificate.jpg" className="rounded-2xl h-11" />
              </div>
            </div>
            <DialogFooter>
              <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700 rounded-2xl w-full sm:w-auto font-bold h-11 px-6">
                Save Certification
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isAdminPasswordDialogOpen} onOpenChange={setIsAdminPasswordDialogOpen}>
        <DialogContent className="sm:max-w-[425px] rounded-3xl">
          <form onSubmit={handleSaveAdminPassword}>
            <DialogHeader>
              <DialogTitle className="font-extrabold text-xl flex items-center gap-2">
                <KeyRound className="h-5 w-5 text-indigo-600" />
                Change Admin Password
              </DialogTitle>
              <DialogDescription className="font-medium">
                Update your administrator account password.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="current-admin-pass" className="font-bold">Current Password</Label>
                <Input 
                  id="current-admin-pass" 
                  type="password" 
                  value={currentAdminPassword} 
                  onChange={(e) => setCurrentAdminPassword(e.target.value)} 
                  placeholder="••••••••" 
                  className="rounded-2xl h-11" 
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="new-admin-pass" className="font-bold">New Password</Label>
                <Input 
                  id="new-admin-pass" 
                  type="password" 
                  value={newAdminPassword} 
                  onChange={(e) => setNewAdminPassword(e.target.value)} 
                  placeholder="••••••••" 
                  className="rounded-2xl h-11" 
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="confirm-admin-pass" className="font-bold">Confirm New Password</Label>
                <Input 
                  id="confirm-admin-pass" 
                  type="password" 
                  value={confirmAdminPassword} 
                  onChange={(e) => setConfirmAdminPassword(e.target.value)} 
                  placeholder="••••••••" 
                  className="rounded-2xl h-11" 
                  required
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700 rounded-2xl w-full sm:w-auto font-bold h-11 px-6">
                Update Password
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isCourseDialogOpen} onOpenChange={setIsCourseDialogOpen}>
        <DialogContent className="sm:max-w-[425px] rounded-3xl">
          <form onSubmit={handleSaveCourse}>
            <DialogHeader>
              <DialogTitle className="font-extrabold text-xl">{editingCourse ? "Edit Course" : "Create New Course"}</DialogTitle>
              <DialogDescription className="font-medium">
                Define the course title, description, and target grade level.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="course-title" className="font-bold">Course Title</Label>
                <Input id="course-title" value={courseTitle} onChange={(e) => setCourseTitle(e.target.value)} placeholder="e.g., Grade 8 Geometry" className="rounded-2xl h-11" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="course-desc" className="font-bold">Description</Label>
                <Textarea id="course-desc" value={courseDesc} onChange={(e) => setCourseDesc(e.target.value)} placeholder="Describe what students will learn..." className="rounded-2xl min-h-[100px] p-4" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="course-category" className="font-bold">Category / Level</Label>
                <select
                  id="course-category"
                  value={courseCategory}
                  onChange={(e) => setCourseCategory(e.target.value)}
                  className="flex h-11 w-full rounded-2xl border border-input bg-background px-3 py-2 text-sm ring-offset-background font-semibold"
                >
                  <option value="Beginners">Beginners</option>
                  <option value="Primary">Primary</option>
                  <option value="Juniors">Juniors</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Seniors">Seniors</option>
                  <option value="Open">Open</option>
                  <option value="All levels">All levels</option>
                </select>
              </div>
            </div>
            <DialogFooter>
              <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700 rounded-2xl w-full sm:w-auto font-bold h-11 px-6">
                Save Course
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isTopicDialogOpen} onOpenChange={setIsTopicDialogOpen}>
        <DialogContent className="sm:max-w-[425px] rounded-3xl">
          <form onSubmit={handleSaveTopic}>
            <DialogHeader>
              <DialogTitle className="font-extrabold text-xl">{editingTopic ? "Edit Topic" : "Add New Topic"}</DialogTitle>
              <DialogDescription className="font-medium">
                Add a lesson topic with an instructional video link and optional supplementary PDF.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="topic-title" className="font-bold">Topic Title *</Label>
                <Input id="topic-title" value={topicTitle} onChange={(e) => setTopicTitle(e.target.value)} placeholder="e.g., Introduction to Angles" className="rounded-2xl h-11" required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="topic-video" className="font-bold">Video URL (YouTube) *</Label>
                <Input id="topic-video" value={topicVideoUrl} onChange={(e) => setTopicVideoUrl(e.target.value)} placeholder="e.g., https://www.youtube.com/watch?v=..." className="rounded-2xl h-11" required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="topic-pdf-url" className="font-bold">Supplementary PDF URL (Optional)</Label>
                <Input id="topic-pdf-url" value={topicPdfUrl} onChange={(e) => setTopicPdfUrl(e.target.value)} placeholder="e.g., https://example.com/materials.pdf" className="rounded-2xl h-11" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="topic-pdf-name" className="font-bold">Supplementary PDF Name (Optional)</Label>
                <Input id="topic-pdf-name" value={topicPdfName} onChange={(e) => setTopicPdfName(e.target.value)} placeholder="e.g., Lesson 1 Cheat Sheet" className="rounded-2xl h-11" />
              </div>
            </div>
            <DialogFooter>
              <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700 rounded-2xl w-full sm:w-auto font-bold h-11 px-6">
                Save Topic
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isCopyTopicDialogOpen} onOpenChange={setIsCopyTopicDialogOpen}>
        <DialogContent className="sm:max-w-[425px] rounded-3xl">
          <form onSubmit={handleCopyTopicSubmit}>
            <DialogHeader>
              <DialogTitle className="font-extrabold text-xl">Copy Topic / Lesson</DialogTitle>
              <DialogDescription className="font-medium">
                Clone an existing topic from another course into this course.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="copy-source-course" className="font-bold">Source Course</Label>
                <select
                  id="copy-source-course"
                  value={copySourceCourseId}
                  onChange={(e) => handleSourceCourseChange(e.target.value)}
                  className="flex h-11 w-full rounded-2xl border border-input bg-background px-3 py-2 text-sm font-semibold"
                >
                  {courses.filter(c => c.id !== copyTargetCourseId).map(c => (
                    <option key={c.id} value={c.id}>{c.title}</option>
                  ))}
                </select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="copy-source-topic" className="font-bold">Topic to Copy</Label>
                <select
                  id="copy-source-topic"
                  value={copySourceTopicId}
                  onChange={(e) => setCopySourceTopicId(e.target.value)}
                  className="flex h-11 w-full rounded-2xl border border-input bg-background px-3 py-2 text-sm font-semibold"
                  disabled={!copySourceCourseId || (courses.find(c => c.id === copySourceCourseId)?.topics.length || 0) === 0}
                >
                  {courses.find(c => c.id === copySourceCourseId)?.topics.map(t => (
                    <option key={t.id} value={t.id}>{t.title}</option>
                  )) || <option value="">No topics available</option>}
                </select>
              </div>
            </div>
            <DialogFooter>
              <Button 
                type="submit" 
                className="bg-indigo-600 hover:bg-indigo-700 rounded-2xl w-full sm:w-auto font-bold h-11 px-6"
                disabled={!copySourceTopicId}
              >
                Copy Topic
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isRearrangeDialogOpen} onOpenChange={setIsRearrangeDialogOpen}>
        <DialogContent className="sm:max-w-[450px] rounded-3xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-extrabold text-xl">Rearrange Lesson Sequence</DialogTitle>
            <DialogDescription className="font-medium">
              Drag and drop lessons to reorder them, or use the Up/Down arrow buttons.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-2">
            {rearrangeTopics.map((topic, idx) => (
              <div
                key={topic.id}
                draggable
                onDragStart={() => handleDragStart(idx)}
                onDragOver={(e) => handleDragOver(e, idx)}
                onDragEnd={handleDragEnd}
                className={`flex items-center justify-between p-3.5 bg-white dark:bg-slate-900 border rounded-2xl transition-all cursor-grab active:cursor-grabbing ${
                  draggedIndex === idx 
                    ? "border-indigo-500 bg-indigo-50/30 dark:bg-indigo-950/20 opacity-50" 
                    : "border-slate-100 dark:border-slate-800 hover:border-indigo-200 dark:hover:border-indigo-900"
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <GripVertical className="h-4 w-4 text-slate-400 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Lesson {idx + 1}</p>
                    <p className="text-sm font-bold text-slate-800 dark:text-white truncate">{topic.title}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => moveTopic(idx, "up")}
                    disabled={idx === 0}
                    className="h-8 w-8 rounded-xl text-slate-500 hover:text-indigo-600 disabled:opacity-30"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => moveTopic(idx, "down")}
                    disabled={idx === rearrangeTopics.length - 1}
                    className="h-8 w-8 rounded-xl text-slate-500 hover:text-indigo-600 disabled:opacity-30"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setIsRearrangeDialogOpen(false)} className="rounded-2xl font-bold h-11">
              Cancel
            </Button>
            <Button onClick={handleSaveRearrange} className="bg-indigo-600 hover:bg-indigo-700 rounded-2xl font-bold h-11 px-6">
              Save Sequence
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isQuizDialogOpen} onOpenChange={setIsQuizDialogOpen}>
        <DialogContent className="sm:max-w-[450px] rounded-3xl max-h-[90vh] overflow-y-auto">
          <form onSubmit={handleSaveQuizQuestion}>
            <DialogHeader>
              <DialogTitle className="font-extrabold text-xl">{editingQuestion ? "Edit Quiz Question" : "Add Quiz Question"}</DialogTitle>
              <DialogDescription className="font-medium">
                Create or modify a multiple-choice question with dynamic option choices and an optional figure/diagram.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="quiz-question" className="font-bold">Question</Label>
                <Input id="quiz-question" value={quizQuestion} onChange={(e) => setQuizQuestion(e.target.value)} placeholder="e.g., What is the sum of angles in a triangle?" className="rounded-2xl h-11" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="quiz-image" className="font-bold flex items-center gap-1.5">
                  <ImageIcon className="h-4 w-4 text-indigo-500" />
                  Figure / Diagram Image URL (Optional)
                </Label>
                <Input id="quiz-image" value={quizImageUrl} onChange={(e) => setQuizImageUrl(e.target.value)} placeholder="e.g., https://example.com/triangle-diagram.png" className="rounded-2xl h-11" />
              </div>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <Label className="font-bold">Options & Correct Answer</Label>
                  <Button type="button" variant="ghost" size="sm" onClick={handleAddQuizOption} className="text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 rounded-xl gap-1 font-bold text-xs h-8">
                    <Plus className="h-3.5 w-3.5" /> Add Option
                  </Button>
                </div>
                <div className="space-y-2">
                  {quizOptions.map((opt, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="correct-answer"
                        checked={correctAnswerIndex === idx}
                        onChange={() => setCorrectAnswerIndex(idx)}
                        className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-slate-300 shrink-0"
                      />
                      <Input
                        value={opt}
                        onChange={(e) => {
                          const updated = [...quizOptions];
                          updated[idx] = e.target.value;
                          setQuizOptions(updated);
                        }}
                        placeholder={`Option ${idx + 1}`}
                        className="rounded-2xl h-11 flex-1"
                      />
                      {quizOptions.length > 2 && (
                        <Button type="button" variant="ghost" size="icon" onClick={() => handleRemoveQuizOption(idx)} className="h-9 w-9 rounded-xl text-slate-400 hover:text-rose-600 shrink-0">
                          <X className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700 rounded-2xl w-full sm:w-auto font-bold h-11 px-6">
                {editingQuestion ? "Save Changes" : "Add Question"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isStudentDialogOpen} onOpenChange={setIsStudentDialogOpen}>
        <DialogContent className="sm:max-w-[450px] rounded-3xl">
          <form onSubmit={handleSaveStudent}>
            <DialogHeader>
              <DialogTitle className="font-extrabold text-xl">{editingStudent ? "Edit Student Profile" : "Register Student"}</DialogTitle>
              <DialogDescription className="font-medium">
                Set up student credentials and assign course enrollments.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="student-name" className="font-bold">Full Name</Label>
                <Input id="student-name" value={studentName} onChange={(e) => setStudentName(e.target.value)} placeholder="e.g., Juan Dela Cruz" className="rounded-2xl h-11" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="student-email" className="font-bold">Email Address</Label>
                <Input id="student-email" type="email" value={studentEmail} onChange={(e) => setStudentEmail(e.target.value)} placeholder="e.g., juan@student.com" className="rounded-2xl h-11" />
              </div>
              <div className="grid gap-2">
                <div className="flex justify-between items-center">
                  <Label htmlFor="student-pass" className="font-bold">Password</Label>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => copyPasswordToClipboard(studentPassword, studentName || "Student")}
                    className="h-7 text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 px-2 rounded-lg gap-1"
                  >
                    <Copy className="h-3 w-3" /> Copy Password
                  </Button>
                </div>
                <div className="relative">
                  <Input
                    id="student-pass"
                    type={showStudentModalPass ? "text" : "password"}
                    value={studentPassword}
                    onChange={(e) => setStudentPassword(e.target.value)}
                    placeholder="••••••••"
                    className="rounded-2xl h-11 pr-10 font-mono text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowStudentModalPass(!showStudentModalPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 focus:outline-none"
                    title={showStudentModalPass ? "Hide password" : "Show password"}
                  >
                    {showStudentModalPass ? <EyeOff className="h-4 w-4 text-indigo-600" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="font-bold">Course Enrollments</Label>
                <div className="grid gap-2 max-h-[150px] overflow-y-auto p-3 border border-slate-100 rounded-2xl bg-slate-50/50">
                  {courses.map((course) => (
                    <div key={course.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={`enroll-${course.id}`}
                        checked={selectedEnrollments.includes(course.id)}
                        onCheckedChange={() => toggleEnrollment(course.id)}
                        className="rounded-md"
                      />
                      <label htmlFor={`enroll-${course.id}`} className="text-sm font-semibold leading-none cursor-pointer text-slate-700">
                        {course.title}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700 rounded-2xl w-full sm:w-auto font-bold h-11 px-6">
                Save Student
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isToolDialogOpen} onOpenChange={setIsToolDialogOpen}>
        <DialogContent className="sm:max-w-[425px] rounded-3xl">
          <form onSubmit={handleSaveTool}>
            <DialogHeader>
              <DialogTitle className="font-extrabold text-xl">{editingTool ? "Edit Vedic Tool" : "Add Vedic Tool"}</DialogTitle>
              <DialogDescription className="font-medium">
                Provide a title, description, and external link for the Vedic Math Tool.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="tool-title" className="font-bold">Tool Title *</Label>
                <Input id="tool-title" value={toolTitle} onChange={(e) => setToolTitle(e.target.value)} placeholder="e.g., Vedic Multiplication Solver" className="rounded-2xl h-11" required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="tool-desc" className="font-bold">Description</Label>
                <Textarea id="tool-desc" value={toolDesc} onChange={(e) => setToolDesc(e.target.value)} placeholder="Describe what this tool does..." className="rounded-2xl min-h-[80px] p-4" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="tool-url" className="font-bold">Tool Link (URL) *</Label>
                <Input id="tool-url" value={toolUrl} onChange={(e) => setToolUrl(e.target.value)} placeholder="e.g., https://example.com/vedic-tool" className="rounded-2xl h-11" required />
              </div>
            </div>
            <DialogFooter>
              <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700 rounded-2xl w-full sm:w-auto font-bold h-11 px-6">
                Save Tool
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={isAdminToolDialogOpen} onOpenChange={setIsAdminToolDialogOpen}>
        <DialogContent className="sm:max-w-[425px] rounded-3xl">
          <form onSubmit={handleSaveAdminTool}>
            <DialogHeader>
              <DialogTitle className="font-extrabold text-xl">{editingAdminTool ? "Edit Admin Tool" : "Add Admin Tool"}</DialogTitle>
              <DialogDescription className="font-medium">
                Provide a title, description, and external link for the Admin-Only Tool.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="admin-tool-title" className="font-bold">Tool Title *</Label>
                <Input id="admin-tool-title" value={adminToolTitle} onChange={(e) => setAdminToolTitle(e.target.value)} placeholder="e.g., Grading Sheet" className="rounded-2xl h-11" required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="admin-tool-desc" className="font-bold">Description</Label>
                <Textarea id="admin-tool-desc" value={adminToolDesc} onChange={(e) => setAdminToolDesc(e.target.value)} placeholder="Describe what this tool does..." className="rounded-2xl min-h-[80px] p-4" />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="admin-tool-url" className="font-bold">Tool Link (URL) *</Label>
                <Input id="admin-tool-url" value={adminToolUrl} onChange={(e) => setAdminToolUrl(e.target.value)} placeholder="e.g., https://docs.google.com/spreadsheets/..." className="rounded-2xl h-11" required />
              </div>
            </div>
            <DialogFooter>
              <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700 rounded-2xl w-full sm:w-auto font-bold h-11 px-6">
                Save Tool
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Speed Question Add/Edit Dialog */}
      <Dialog open={isSpeedQuestionDialogOpen} onOpenChange={setIsSpeedQuestionDialogOpen}>
        <DialogContent className="sm:max-w-[500px] rounded-3xl max-h-[90vh] overflow-y-auto">
          <form onSubmit={handleSaveSpeedQuestion}>
            <DialogHeader>
              <DialogTitle className="font-extrabold text-xl">
                {editingSpeedQuestion ? "Edit Speed Question" : "Add Speed Question"}
              </DialogTitle>
              <DialogDescription className="font-medium text-xs">
                Multiple-choice speed challenge question for random presentation during the 30-minute competition.
              </DialogDescription>
            </DialogHeader>

            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="speed-q-age" className="font-bold">Age Group Category *</Label>
                <select
                  id="speed-q-age"
                  value={speedQAgeGroup}
                  onChange={(e) => setSpeedQAgeGroup(e.target.value as AgeGroup)}
                  className="rounded-2xl h-11 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 text-sm font-semibold"
                >
                  {AGE_GROUPS.map((ag) => (
                    <option key={ag.id} value={ag.id}>
                      {ag.label} ({ag.targetAge})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="speed-q-text" className="font-bold">Question Text *</Label>
                <Textarea
                  id="speed-q-text"
                  value={speedQText}
                  onChange={(e) => setSpeedQText(e.target.value)}
                  placeholder="e.g., Multiply 98 × 97 using Base 100 Nikhilam sutra"
                  className="rounded-2xl min-h-[70px] p-3 text-sm"
                  required
                />
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <Label className="font-bold text-xs uppercase tracking-wider text-slate-500">
                    Options & Correct Answer Key (Select Radio)
                  </Label>
                </div>

                <div className="space-y-2">
                  {speedQOptions.map((opt, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="speed-correct-option"
                        checked={speedQCorrectIndex === idx}
                        onChange={() => setSpeedQCorrectIndex(idx)}
                        className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-slate-300 shrink-0"
                        title="Mark as correct answer key"
                      />
                      <span className="text-xs font-black text-slate-400 w-4 text-center">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <Input
                        value={opt}
                        onChange={(e) => {
                          const updated = [...speedQOptions];
                          updated[idx] = e.target.value;
                          setSpeedQOptions(updated);
                        }}
                        placeholder={`Option ${String.fromCharCode(65 + idx)}`}
                        className="rounded-2xl h-10 flex-1 text-sm"
                      />
                      {speedQOptions.length > 2 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            const updated = speedQOptions.filter((_, i) => i !== idx);
                            setSpeedQOptions(updated);
                            if (speedQCorrectIndex >= updated.length) {
                              setSpeedQCorrectIndex(Math.max(0, updated.length - 1));
                            }
                          }}
                          className="h-8 w-8 rounded-xl text-slate-400 hover:text-rose-600 shrink-0"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>

                {speedQOptions.length < 5 && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setSpeedQOptions([...speedQOptions, ""])}
                    className="text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50 rounded-xl gap-1 font-bold text-xs h-8 w-full border-dashed"
                  >
                    <Plus className="h-3 w-3" /> Add Another Option
                  </Button>
                )}
              </div>

              <div className="grid gap-2">
                <Label htmlFor="speed-q-exp" className="font-bold">Mental Math Explanation (Optional)</Label>
                <Input
                  id="speed-q-exp"
                  value={speedQExplanation}
                  onChange={(e) => setSpeedQExplanation(e.target.value)}
                  placeholder="e.g., Deviations are -2 and -3. 98 - 3 = 95 | (-2) × (-3) = 06 -> 9506"
                  className="rounded-2xl h-10 text-xs"
                />
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsSpeedQuestionDialogOpen(false)} className="rounded-2xl h-11 font-bold">
                Cancel
              </Button>
              <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl h-11 px-6 font-bold">
                {editingSpeedQuestion ? "Save Question" : "Add to Question Bank"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};