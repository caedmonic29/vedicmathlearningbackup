import React, { useState, useEffect, useRef } from "react";
import { db } from "../utils/db";
import { AgeGroup, SpeedQuestion, SpeedTestAttempt, AGE_GROUPS } from "../types";
import { useAuth } from "../hooks/use-auth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Timer, Zap, AlertTriangle, CheckCircle2, XCircle, MinusCircle, 
  ArrowRight, Award, ShieldAlert, RotateCcw, Trophy, Sparkles, Volume2, VolumeX, Eye
} from "lucide-react";
import confetti from "canvas-confetti";
import { playSuccessSound, playFailureSound } from "../utils/sounds";

interface SpeedTestArenaProps {
  initialAgeGroup?: AgeGroup;
  onExit: () => void;
  onViewLeaderboard: (ageGroup: AgeGroup) => void;
}

export const SpeedTestArena: React.FC<SpeedTestArenaProps> = ({
  initialAgeGroup = "Beginners",
  onExit,
  onViewLeaderboard
}) => {
  const { user } = useAuth();
  const student = user?.studentData;

  const [selectedAgeGroup, setSelectedAgeGroup] = useState<AgeGroup>(initialAgeGroup);
  const [gameState, setGameState] = useState<"lobby" | "active" | "finished">("lobby");

  // Question state
  const [questionList, setQuestionList] = useState<SpeedQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);

  // Stats tracked during the quiz
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const [skippedCount, setSkippedCount] = useState(0);

  // Timer: 30 minutes = 1800 seconds
  const TOTAL_SECONDS = 30 * 60;
  const [timeLeft, setTimeLeft] = useState(TOTAL_SECONDS);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Result state
  const [finalAttempt, setFinalAttempt] = useState<SpeedTestAttempt | null>(null);

  // Sound toggle
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Shuffle array helper using Fisher-Yates
  const shuffleArray = <T,>(array: T[]): T[] => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };

  // Start Speed Test
  const handleStartTest = (ageGroup: AgeGroup) => {
    const questions = db.getSpeedQuestions(ageGroup);
    if (!questions.length) {
      alert(`There are currently no questions in the ${ageGroup} question bank. Please ask the instructor or admin to import questions.`);
      return;
    }

    const randomized = shuffleArray(questions);
    setQuestionList(randomized);
    setCurrentIndex(0);
    setSelectedOption(null);
    setCorrectCount(0);
    setWrongCount(0);
    setSkippedCount(0);
    setTimeLeft(TOTAL_SECONDS);
    setSelectedAgeGroup(ageGroup);
    setGameState("active");
  };

  // Timer countdown hook
  useEffect(() => {
    if (gameState === "active") {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current!);
            handleTimeUp();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [gameState]);

  // Handle when 30 minutes expire
  const handleTimeUp = () => {
    finishTest(correctCount, wrongCount, skippedCount + 1, TOTAL_SECONDS);
  };

  // Next question logic (cannot return once moved!)
  const handleNextQuestion = (skip: boolean = false) => {
    const currentQ = questionList[currentIndex];
    let newCorrect = correctCount;
    let newWrong = wrongCount;
    let newSkipped = skippedCount;

    if (skip || selectedOption === null) {
      newSkipped += 1;
      setSkippedCount(newSkipped);
    } else {
      const isCorrect = selectedOption === currentQ.correctAnswerIndex;
      if (isCorrect) {
        newCorrect += 1;
        setCorrectCount(newCorrect);
        if (soundEnabled) playSuccessSound();
      } else {
        newWrong += 1;
        setWrongCount(newWrong);
        if (soundEnabled) playFailureSound();
      }
    }

    // Check if last question
    if (currentIndex + 1 >= questionList.length) {
      const elapsed = TOTAL_SECONDS - timeLeft;
      finishTest(newCorrect, newWrong, newSkipped, elapsed);
    } else {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
    }
  };

  // Finalize and calculate score
  const finishTest = (c: number, w: number, s: number, timeSpent: number) => {
    if (timerRef.current) clearInterval(timerRef.current);

    // Scoring formula: +1 for correct, -0.25 for wrong, 0 for skipped
    const rawScore = (c * 1) - (w * 0.25);
    const roundedScore = Math.round(rawScore * 100) / 100;

    const studentId = student?.id || "guest-student";
    const studentName = student?.name || "Participant";
    const studentEmail = student?.email || "participant@vedicmath.edu";

    const attempt: Omit<SpeedTestAttempt, "id" | "completedAt"> = {
      studentId,
      studentName,
      studentEmail,
      ageGroup: selectedAgeGroup,
      totalQuestions: questionList.length,
      attemptedCount: c + w,
      correctCount: c,
      wrongCount: w,
      skippedCount: s,
      score: roundedScore,
      timeSpentSeconds: Math.min(TOTAL_SECONDS, Math.max(1, timeSpent))
    };

    const saved = db.recordSpeedAttempt(attempt);
    setFinalAttempt(saved);
    setGameState("finished");

    // Celebratory effects
    if (roundedScore > 0) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
  };

  const formatTimer = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${mins.toString().padStart(2, "0")}:${rem.toString().padStart(2, "0")}`;
  };

  const formatTimeSpent = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${mins}m ${rem}s`;
  };

  // LOBBY VIEW
  if (gameState === "lobby") {
    return (
      <div className="space-y-8 max-w-5xl mx-auto">
        {/* Rules & Header */}
        <div className="relative overflow-hidden rounded-3xl bg-slate-900 text-white p-6 sm:p-10 shadow-2xl border border-slate-800">
          <div className="relative z-10 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-black uppercase tracking-wider">
                <Timer className="h-4 w-4 text-indigo-400" />
                30-Minute Speed Challenge Arena
              </div>
              <Button
                variant="ghost"
                onClick={onExit}
                className="text-slate-400 hover:text-white hover:bg-slate-800 rounded-2xl text-xs font-bold"
              >
                Back to Dashboard
              </Button>
            </div>

            <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
              Vedic Mental Speed Competition
            </h1>
            <p className="text-slate-300 text-sm sm:text-base max-w-2xl leading-relaxed">
              Sharpen your mental reflexes. Race against the clock using rapid Vedic Sutras. Select your age category below to begin!
            </p>

            {/* Official Competition Rules Box */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-4">
              <div className="flex items-start gap-3 p-4 rounded-2xl bg-slate-800/80 border border-slate-700/60">
                <div className="h-9 w-9 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 font-bold">
                  ⏱️
                </div>
                <div>
                  <h4 className="font-extrabold text-sm text-white">30 Minutes Strict Timer</h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Universal 30:00 duration across all age categories. Solve as many questions accurately as possible.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 rounded-2xl bg-slate-800/80 border border-slate-700/60">
                <div className="h-9 w-9 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center shrink-0 font-bold">
                  🚫
                </div>
                <div>
                  <h4 className="font-extrabold text-sm text-white">Strict No-Return Rule</h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Questions appear randomly one at a time. Once you proceed or skip, you CANNOT return to previous questions.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 rounded-2xl bg-slate-800/80 border border-slate-700/60">
                <div className="h-9 w-9 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center shrink-0 font-bold">
                  ⚖️
                </div>
                <div>
                  <h4 className="font-extrabold text-sm text-white">Anti-Guessing Scoring</h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    <strong className="text-emerald-400">+1.0 point</strong> for correct answers,{" "}
                    <strong className="text-rose-400">-0.25 deduction</strong> for wrong answers.{" "}
                    <strong className="text-slate-300">0 deduction</strong> for skipped questions.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-4 rounded-2xl bg-slate-800/80 border border-slate-700/60">
                <div className="h-9 w-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 font-bold">
                  🏆
                </div>
                <div>
                  <h4 className="font-extrabold text-sm text-white">Live Official Leaderboards</h4>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Scores immediately rank on your age group's leaderboard. Fastest duration breaks score ties.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Age Group Selection Grid */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
              Select Your Age Group Category
            </h2>
            <Button
              variant="outline"
              onClick={() => onViewLeaderboard(selectedAgeGroup)}
              className="rounded-2xl gap-2 font-bold text-xs h-10 border-indigo-200 text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-950/30"
            >
              <Trophy className="h-4 w-4 text-amber-500" />
              View Leaderboards
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {AGE_GROUPS.map((ag) => {
              const qCount = db.getSpeedQuestions(ag.id).length;
              return (
                <Card
                  key={ag.id}
                  className="border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden hover:shadow-lg hover:border-indigo-500/50 transition-all flex flex-col justify-between bg-white dark:bg-slate-900 group"
                >
                  <CardHeader className="p-6 pb-4">
                    <div className="flex justify-between items-start gap-2">
                      <Badge className={`font-black text-xs ${ag.badgeColor}`}>
                        {ag.targetAge}
                      </Badge>
                      <span className="text-xs font-bold text-slate-400 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-full">
                        {qCount} Questions
                      </span>
                    </div>
                    <CardTitle className="text-xl font-black text-slate-900 dark:text-white pt-2 group-hover:text-indigo-600 transition-colors">
                      {ag.label}
                    </CardTitle>
                    <CardDescription className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed min-h-[36px]">
                      {ag.description}
                    </CardDescription>
                  </CardHeader>
                  <CardFooter className="p-6 pt-0">
                    <Button
                      onClick={() => handleStartTest(ag.id)}
                      disabled={qCount === 0}
                      className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold rounded-2xl h-12 gap-2 text-sm shadow-md shadow-indigo-600/20"
                    >
                      <Zap className="h-4 w-4 fill-white" />
                      Start Challenge ({qCount})
                    </Button>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // ACTIVE QUIZ ARENA VIEW
  if (gameState === "active" && questionList.length > 0) {
    const currentQ = questionList[currentIndex];
    const progressPercent = ((currentIndex + 1) / questionList.length) * 100;
    const isTimerWarning = timeLeft <= 300; // Under 5 minutes

    return (
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Floating Top Control Bar */}
        <div className="sticky top-20 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md p-4 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-lg flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Badge className="bg-indigo-600 text-white font-black text-xs px-3 py-1 rounded-full">
              {selectedAgeGroup}
            </Badge>
            <span className="text-xs sm:text-sm font-extrabold text-slate-700 dark:text-slate-300">
              Question {currentIndex + 1} of {questionList.length}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {/* Audio Toggle */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSoundEnabled(!soundEnabled)}
              className="h-9 w-9 rounded-xl text-slate-400 hover:text-slate-600"
              title={soundEnabled ? "Mute sounds" : "Enable sounds"}
            >
              {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </Button>

            {/* Countdown Timer */}
            <div
              className={`flex items-center gap-2 px-4 py-2 rounded-2xl font-black text-base shadow-sm border transition-colors ${
                isTimerWarning
                  ? "bg-rose-500 text-white border-rose-600 animate-pulse"
                  : "bg-slate-900 text-white dark:bg-slate-800 border-slate-700"
              }`}
            >
              <Timer className="h-4 w-4" />
              <span>{formatTimer(timeLeft)}</span>
            </div>
          </div>
        </div>

        {/* Real-time Progress Bar */}
        <div className="space-y-1.5 px-1">
          <div className="flex justify-between text-xs font-bold text-slate-400">
            <span>Progress: {Math.round(progressPercent)}%</span>
            <span>Answered: {correctCount + wrongCount} | Skipped: {skippedCount}</span>
          </div>
          <Progress value={progressPercent} className="h-2.5 rounded-full bg-slate-100 dark:bg-slate-800" />
        </div>

        {/* Strict No-Return Alert Warning */}
        <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200/60 dark:border-amber-900/40 text-amber-800 dark:text-amber-300 text-xs font-semibold">
          <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" />
          <span>
            <strong>Reminder:</strong> Once you click Next or Skip, you cannot go back to this question.
          </span>
        </div>

        {/* Current Question Card */}
        <Card className="border-slate-200 dark:border-slate-800 shadow-md rounded-3xl overflow-hidden bg-white dark:bg-slate-900">
          <CardHeader className="p-6 sm:p-8 border-b border-slate-100 dark:border-slate-800">
            <div className="space-y-2">
              <span className="text-xs font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                Speed Question #{currentIndex + 1}
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white leading-snug">
                {currentQ.question}
              </h2>
            </div>
          </CardHeader>

          <CardContent className="p-6 sm:p-8 space-y-3">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
              Choose the correct answer:
            </p>
            <div className="grid grid-cols-1 gap-3">
              {currentQ.options.map((option, idx) => {
                const isSelected = selectedOption === idx;
                const letter = String.fromCharCode(65 + idx); // A, B, C, D

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedOption(idx)}
                    className={`w-full text-left p-4 rounded-2xl border-2 transition-all flex items-center justify-between group ${
                      isSelected
                        ? "border-indigo-600 bg-indigo-50/80 dark:bg-indigo-950/40 shadow-sm shadow-indigo-500/10"
                        : "border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-slate-50/40 dark:bg-slate-900/40"
                    }`}
                  >
                    <div className="flex items-center gap-3.5">
                      <span
                        className={`flex items-center justify-center h-8 w-8 rounded-xl font-black text-xs transition-colors ${
                          isSelected
                            ? "bg-indigo-600 text-white"
                            : "bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 group-hover:bg-slate-300"
                        }`}
                      >
                        {letter}
                      </span>
                      <span
                        className={`text-sm sm:text-base font-bold ${
                          isSelected
                            ? "text-indigo-950 dark:text-white"
                            : "text-slate-800 dark:text-slate-200"
                        }`}
                      >
                        {option}
                      </span>
                    </div>

                    <div
                      className={`h-5 w-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                        isSelected
                          ? "border-indigo-600 bg-indigo-600"
                          : "border-slate-300 dark:border-slate-700"
                      }`}
                    >
                      {isSelected && <div className="h-2 w-2 rounded-full bg-white" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </CardContent>

          <CardFooter className="p-6 sm:p-8 pt-0 flex flex-col sm:flex-row justify-between items-center gap-3">
            {/* Skip Question Button */}
            <Button
              variant="outline"
              onClick={() => handleNextQuestion(true)}
              className="w-full sm:w-auto rounded-2xl h-12 px-6 font-bold text-xs sm:text-sm text-slate-500 hover:text-slate-700 hover:bg-slate-100 border-slate-200 dark:border-slate-800"
            >
              <MinusCircle className="h-4 w-4 mr-1.5 text-slate-400" />
              Skip Question (0 pts)
            </Button>

            {/* Submit & Next Button */}
            <Button
              onClick={() => handleNextQuestion(false)}
              disabled={selectedOption === null}
              className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-2xl h-12 px-8 text-sm sm:text-base gap-2 shadow-md shadow-indigo-600/20"
            >
              <span>{currentIndex + 1 === questionList.length ? "Finish & Lock Score" : "Confirm & Next"}</span>
              <ArrowRight className="h-4 w-4" />
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  // FINISHED / RESULTS VIEW
  if (gameState === "finished" && finalAttempt) {
    const accuracy = finalAttempt.attemptedCount > 0
      ? Math.round((finalAttempt.correctCount / finalAttempt.attemptedCount) * 100)
      : 0;

    return (
      <div className="max-w-2xl mx-auto space-y-6">
        <Card className="border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-xl bg-white dark:bg-slate-900 text-center relative">
          <div className="h-3 bg-gradient-to-r from-amber-400 via-orange-500 to-indigo-600" />

          <CardHeader className="pt-8 pb-4 space-y-2">
            <div className="inline-flex items-center justify-center h-20 w-20 rounded-3xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 text-4xl mx-auto shadow-md shadow-amber-500/10">
              🏆
            </div>
            <Badge className="bg-indigo-600 text-white font-black text-xs uppercase tracking-wider mx-auto">
              {finalAttempt.ageGroup} Speed Test Complete
            </Badge>
            <CardTitle className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
              Official Result Locked!
            </CardTitle>
            <CardDescription className="text-sm font-medium text-slate-500">
              Completed by {finalAttempt.studentName} on{" "}
              {new Date(finalAttempt.completedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </CardDescription>
          </CardHeader>

          <CardContent className="p-6 sm:p-8 space-y-6">
            {/* Primary Net Score Display */}
            <div className="p-6 rounded-3xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 space-y-1">
              <span className="text-xs font-black uppercase tracking-widest text-slate-400">
                Official Net Speed Score
              </span>
              <div className="text-5xl sm:text-6xl font-black text-indigo-600 dark:text-indigo-400">
                {finalAttempt.score > 0 ? `+${finalAttempt.score}` : finalAttempt.score}
              </div>
              <p className="text-xs text-slate-500 font-semibold pt-1">
                Out of {finalAttempt.totalQuestions} questions ({formatTimeSpent(finalAttempt.timeSpentSeconds)} elapsed)
              </p>
            </div>

            {/* Score Breakdown Cards */}
            <div className="grid grid-cols-3 gap-3">
              <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-100 dark:border-emerald-900/40 text-center">
                <div className="flex items-center justify-center gap-1 text-emerald-600 font-black text-xl">
                  <CheckCircle2 className="h-5 w-5" />
                  {finalAttempt.correctCount}
                </div>
                <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 block mt-1">
                  Correct (+1.0 ea)
                </span>
                <span className="text-[10px] font-black text-emerald-600/80">
                  +{finalAttempt.correctCount}.0 pts
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/30 border border-rose-100 dark:border-rose-900/40 text-center">
                <div className="flex items-center justify-center gap-1 text-rose-600 font-black text-xl">
                  <XCircle className="h-5 w-5" />
                  {finalAttempt.wrongCount}
                </div>
                <span className="text-[11px] font-bold text-rose-700 dark:text-rose-400 block mt-1">
                  Wrong (-0.25 ea)
                </span>
                <span className="text-[10px] font-black text-rose-600/80">
                  -{(finalAttempt.wrongCount * 0.25).toFixed(2)} pts
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-center">
                <div className="flex items-center justify-center gap-1 text-slate-600 dark:text-slate-300 font-black text-xl">
                  <MinusCircle className="h-5 w-5" />
                  {finalAttempt.skippedCount}
                </div>
                <span className="text-[11px] font-bold text-slate-500 block mt-1">
                  Skipped (0 ea)
                </span>
                <span className="text-[10px] font-black text-slate-400">
                  0 pts deduction
                </span>
              </div>
            </div>

            {/* Accuracy Rate */}
            <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-800 text-xs font-bold text-slate-600 dark:text-slate-400">
              <span>Attempt Accuracy:</span>
              <span className="text-slate-900 dark:text-white font-black text-sm">{accuracy}%</span>
            </div>
          </CardContent>

          <CardFooter className="p-6 sm:p-8 pt-0 flex flex-col sm:flex-row gap-3 justify-center">
            <Button
              onClick={() => onViewLeaderboard(finalAttempt.ageGroup)}
              className="w-full sm:w-auto bg-amber-500 hover:bg-amber-600 text-white font-extrabold rounded-2xl h-12 px-6 gap-2 text-sm shadow-md shadow-amber-500/20"
            >
              <Trophy className="h-4 w-4" />
              View {finalAttempt.ageGroup} Leaderboard
            </Button>
            <Button
              variant="outline"
              onClick={() => setGameState("lobby")}
              className="w-full sm:w-auto rounded-2xl h-12 px-6 font-bold text-sm border-slate-200 dark:border-slate-800"
            >
              <RotateCcw className="h-4 w-4 mr-2" />
              Try Another Age Category
            </Button>
          </CardFooter>
        </Card>
      </div>
    );
  }

  return null;
};
