import React, { useState, useEffect } from "react";
import { db } from "../utils/db";
import { AgeGroup, SpeedTestAttempt, AGE_GROUPS } from "../types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  Trophy, Medal, Timer, Zap, CheckCircle2, XCircle, MinusCircle, 
  Search, Users, Sparkles, Flame, Clock, RefreshCw, Trash2
} from "lucide-react";

interface SpeedLeaderboardProps {
  initialAgeGroup?: AgeGroup;
  currentStudentId?: string;
  isAdmin?: boolean;
  onTakeTest?: (ageGroup: AgeGroup) => void;
}

export const SpeedLeaderboard: React.FC<SpeedLeaderboardProps> = ({
  initialAgeGroup = "Beginners",
  currentStudentId,
  isAdmin = false,
  onTakeTest
}) => {
  const [activeAgeGroup, setActiveAgeGroup] = useState<AgeGroup>(initialAgeGroup);
  const [attempts, setAttempts] = useState<SpeedTestAttempt[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  const loadAttempts = () => {
    const all = db.getSpeedAttempts();
    setAttempts(all);
  };

  useEffect(() => {
    loadAttempts();
    const handleDbUpdate = () => loadAttempts();
    window.addEventListener("db_updated", handleDbUpdate);
    return () => window.removeEventListener("db_updated", handleDbUpdate);
  }, []);

  // Filter and sort for the active age group
  // Higher score first; if tied, faster time spent (fewer seconds) ranks higher
  const groupAttempts = attempts
    .filter((a) => a.ageGroup === activeAgeGroup)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.timeSpentSeconds - b.timeSpentSeconds;
    });

  const filteredAttempts = groupAttempts.filter((a) =>
    a.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    a.studentEmail.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs.toString().padStart(2, "0")}s`;
  };

  const currentGroupMeta = AGE_GROUPS.find((ag) => ag.id === activeAgeGroup) || AGE_GROUPS[0];
  const questionCount = db.getSpeedQuestions(activeAgeGroup).length;

  const topThree = filteredAttempts.slice(0, 3);

  const handleClearLeaderboard = () => {
    if (window.confirm(`Are you sure you want to clear the ${activeAgeGroup} leaderboard?`)) {
      db.clearSpeedAttempts(activeAgeGroup);
      loadAttempts();
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 p-6 sm:p-8 text-white shadow-xl shadow-orange-500/15">
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-xs font-black uppercase tracking-wider">
              <Flame className="h-4 w-4 text-amber-200 fill-amber-200 animate-pulse" />
              Official Speed Leaderboards
            </div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
              Vedic Mental Math Champions
            </h2>
            <p className="text-sm sm:text-base text-amber-50 font-medium">
              30-Minute Speed Challenge. +1 pt for correct answers, -0.25 pt deduction for errors.
            </p>
          </div>

          {onTakeTest && (
            <Button
              onClick={() => onTakeTest(activeAgeGroup)}
              className="bg-white hover:bg-amber-50 text-orange-600 font-extrabold rounded-2xl h-12 px-6 gap-2 shadow-lg shadow-black/10 shrink-0 text-sm sm:text-base"
            >
              <Zap className="h-5 w-5 fill-amber-500 text-amber-500" />
              Start {activeAgeGroup} Challenge
            </Button>
          )}
        </div>
      </div>

      {/* Age Group Selector Tabs */}
      <Tabs value={activeAgeGroup} onValueChange={(val) => setActiveAgeGroup(val as AgeGroup)} className="w-full">
        <TabsList className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 w-full p-1.5 h-auto bg-slate-100 dark:bg-slate-900 rounded-2xl gap-1">
          {AGE_GROUPS.map((ag) => {
            const count = attempts.filter((a) => a.ageGroup === ag.id).length;
            return (
              <TabsTrigger
                key={ag.id}
                value={ag.id}
                className="rounded-xl py-2.5 font-black text-xs sm:text-sm data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:shadow-sm flex flex-col gap-0.5"
              >
                <span>{ag.label}</span>
                <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500">
                  {ag.targetAge}
                </span>
              </TabsTrigger>
            );
          })}
        </TabsList>

        {AGE_GROUPS.map((ag) => (
          <TabsContent key={ag.id} value={ag.id} className="space-y-6 mt-6 focus-visible:outline-none">
            {/* Category Info Bar */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-sm">
              <div className="space-y-1">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h3 className="font-extrabold text-slate-900 dark:text-white text-lg">
                    {ag.label} Category
                  </h3>
                  <Badge variant="outline" className={`font-bold ${ag.badgeColor}`}>
                    {ag.targetAge}
                  </Badge>
                  <span className="text-xs text-slate-500 font-medium">
                    • {questionCount} questions in question bank
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                  {ag.description}
                </p>
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto">
                <div className="relative flex-1 sm:w-56">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <Input
                    placeholder="Search student..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 rounded-2xl h-10 text-xs"
                  />
                </div>

                {isAdmin && groupAttempts.length > 0 && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleClearLeaderboard}
                    className="rounded-2xl h-10 text-rose-600 border-rose-200 hover:bg-rose-50 dark:hover:bg-rose-950/30 font-bold text-xs shrink-0"
                  >
                    <Trash2 className="h-3.5 w-3.5 mr-1" />
                    Reset
                  </Button>
                )}
              </div>
            </div>

            {/* Top 3 Podium Cards */}
            {topThree.length > 0 && !searchQuery && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                {/* 2nd Place */}
                {topThree[1] && (
                  <Card className="order-2 md:order-1 border-slate-200/80 dark:border-slate-800 rounded-3xl bg-gradient-to-b from-slate-50 to-white dark:from-slate-900/60 dark:to-slate-900 shadow-sm text-center relative overflow-hidden">
                    <div className="absolute top-0 inset-x-0 h-1.5 bg-slate-300 dark:bg-slate-600" />
                    <CardContent className="pt-6 pb-6 px-4 space-y-3">
                      <div className="inline-flex items-center justify-center h-14 w-14 rounded-2xl bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-black text-2xl shadow-inner mx-auto">
                        🥈
                      </div>
                      <div>
                        <Badge variant="outline" className="text-[10px] font-black uppercase text-slate-500 mb-1">
                          Rank #2
                        </Badge>
                        <h4 className="font-black text-slate-800 dark:text-white text-base truncate">
                          {topThree[1].studentName}
                        </h4>
                        <p className="text-xs text-slate-400 truncate">{topThree[1].studentEmail}</p>
                      </div>
                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-center gap-4 text-xs font-bold">
                        <div>
                          <span className="text-slate-400 block text-[10px] font-semibold uppercase">Score</span>
                          <span className="text-indigo-600 dark:text-indigo-400 font-black text-lg">
                            {topThree[1].score > 0 ? `+${topThree[1].score}` : topThree[1].score}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px] font-semibold uppercase">Time</span>
                          <span className="text-slate-700 dark:text-slate-300 font-black text-lg">
                            {formatTime(topThree[1].timeSpentSeconds)}
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* 1st Place */}
                <Card className="order-1 md:order-2 border-amber-300 dark:border-amber-700/60 rounded-3xl bg-gradient-to-b from-amber-50/70 to-white dark:from-amber-950/20 dark:to-slate-900 shadow-md shadow-amber-500/10 text-center relative overflow-hidden -translate-y-1">
                  <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-amber-400 to-yellow-400" />
                  <CardContent className="pt-6 pb-6 px-4 space-y-3">
                    <div className="inline-flex items-center justify-center h-16 w-16 rounded-2xl bg-amber-100 dark:bg-amber-900/60 text-amber-700 dark:text-amber-300 font-black text-3xl shadow-md shadow-amber-500/20 mx-auto">
                      🥇
                    </div>
                    <div>
                      <Badge className="bg-amber-500 text-white font-black text-[10px] uppercase tracking-wider mb-1">
                        Champion #1
                      </Badge>
                      <h4 className="font-black text-slate-900 dark:text-white text-lg truncate">
                        {topThree[0].studentName}
                      </h4>
                      <p className="text-xs text-slate-400 truncate">{topThree[0].studentEmail}</p>
                    </div>
                    <div className="pt-2 border-t border-amber-100 dark:border-slate-800 flex justify-center gap-6 text-xs font-bold">
                      <div>
                        <span className="text-slate-400 block text-[10px] font-semibold uppercase">Net Score</span>
                        <span className="text-amber-600 dark:text-amber-400 font-black text-2xl">
                          {topThree[0].score > 0 ? `+${topThree[0].score}` : topThree[0].score}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block text-[10px] font-semibold uppercase">Time</span>
                        <span className="text-slate-700 dark:text-slate-300 font-black text-2xl">
                          {formatTime(topThree[0].timeSpentSeconds)}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* 3rd Place */}
                {topThree[2] && (
                  <Card className="order-3 md:order-3 border-orange-200/80 dark:border-orange-900/40 rounded-3xl bg-gradient-to-b from-orange-50/50 to-white dark:from-slate-900/60 dark:to-slate-900 shadow-sm text-center relative overflow-hidden">
                    <div className="absolute top-0 inset-x-0 h-1.5 bg-amber-700/60" />
                    <CardContent className="pt-6 pb-6 px-4 space-y-3">
                      <div className="inline-flex items-center justify-center h-14 w-14 rounded-2xl bg-amber-100/70 dark:bg-amber-950/40 text-amber-800 dark:text-amber-400 font-black text-2xl shadow-inner mx-auto">
                        🥉
                      </div>
                      <div>
                        <Badge variant="outline" className="text-[10px] font-black uppercase text-amber-700 mb-1">
                          Rank #3
                        </Badge>
                        <h4 className="font-black text-slate-800 dark:text-white text-base truncate">
                          {topThree[2].studentName}
                        </h4>
                        <p className="text-xs text-slate-400 truncate">{topThree[2].studentEmail}</p>
                      </div>
                      <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-center gap-4 text-xs font-bold">
                        <div>
                          <span className="text-slate-400 block text-[10px] font-semibold uppercase">Score</span>
                          <span className="text-indigo-600 dark:text-indigo-400 font-black text-lg">
                            {topThree[2].score > 0 ? `+${topThree[2].score}` : topThree[2].score}
                          </span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px] font-semibold uppercase">Time</span>
                          <span className="text-slate-700 dark:text-slate-300 font-black text-lg">
                            {formatTime(topThree[2].timeSpentSeconds)}
                          </span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            )}

            {/* Detailed Table */}
            <Card className="border-slate-100 dark:border-slate-800 shadow-sm rounded-3xl overflow-hidden bg-white dark:bg-slate-900">
              <CardHeader className="bg-slate-50/50 dark:bg-slate-950/50 border-b border-slate-100/80 dark:border-slate-800/80 py-4 px-6">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <Trophy className="h-4 w-4 text-amber-500" />
                    <CardTitle className="text-sm sm:text-base font-extrabold text-slate-800 dark:text-white">
                      Full Leaderboard Rankings ({filteredAttempts.length})
                    </CardTitle>
                  </div>
                  <span className="text-xs font-bold text-slate-400">
                    Tie-breaker: Fastest Duration
                  </span>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                {filteredAttempts.length === 0 ? (
                  <div className="text-center py-12 px-4 space-y-3">
                    <div className="h-14 w-14 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto">
                      <Trophy className="h-7 w-7" />
                    </div>
                    <p className="font-extrabold text-slate-700 dark:text-slate-300 text-base">
                      No attempts recorded for {ag.label} yet!
                    </p>
                    <p className="text-xs text-slate-400 max-w-sm mx-auto">
                      Be the first participant to take the 30-minute speed quiz and claim the #1 spot on the leaderboard!
                    </p>
                    {onTakeTest && (
                      <Button
                        onClick={() => onTakeTest(ag.id)}
                        className="bg-indigo-600 hover:bg-indigo-700 rounded-2xl font-bold text-xs h-10 px-5 gap-1.5 mt-2"
                      >
                        <Zap className="h-4 w-4" />
                        Take {ag.label} Challenge
                      </Button>
                    )}
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-slate-100 dark:border-slate-800 text-[11px] font-black uppercase tracking-wider text-slate-400 bg-slate-50/30 dark:bg-slate-950/30">
                          <th className="py-3.5 px-6">Rank</th>
                          <th className="py-3.5 px-4">Participant</th>
                          <th className="py-3.5 px-4 text-center">Net Score</th>
                          <th className="py-3.5 px-4 text-center">Correct / Wrong / Skipped</th>
                          <th className="py-3.5 px-4 text-center">Time Spent</th>
                          <th className="py-3.5 px-6 text-right">Date Completed</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs sm:text-sm">
                        {filteredAttempts.map((attempt, index) => {
                          const isCurrentStudent = currentStudentId === attempt.studentId;
                          const rank = index + 1;

                          return (
                            <tr
                              key={attempt.id}
                              className={`transition-colors ${
                                isCurrentStudent
                                  ? "bg-indigo-50/70 dark:bg-indigo-950/30 font-bold"
                                  : "hover:bg-slate-50/50 dark:hover:bg-slate-950/50"
                              }`}
                            >
                              <td className="py-4 px-6 font-black">
                                <div className="flex items-center gap-2">
                                  {rank === 1 ? (
                                    <span className="flex items-center justify-center h-7 w-7 rounded-full bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300 text-sm">
                                      🥇
                                    </span>
                                  ) : rank === 2 ? (
                                    <span className="flex items-center justify-center h-7 w-7 rounded-full bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300 text-sm">
                                      🥈
                                    </span>
                                  ) : rank === 3 ? (
                                    <span className="flex items-center justify-center h-7 w-7 rounded-full bg-amber-200/60 text-amber-800 dark:bg-amber-950/60 dark:text-amber-400 text-sm">
                                      🥉
                                    </span>
                                  ) : (
                                    <span className="flex items-center justify-center h-7 w-7 rounded-full bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400 text-xs font-bold">
                                      #{rank}
                                    </span>
                                  )}
                                </div>
                              </td>

                              <td className="py-4 px-4">
                                <div className="space-y-0.5">
                                  <div className="flex items-center gap-2">
                                    <span className="font-extrabold text-slate-900 dark:text-white">
                                      {attempt.studentName}
                                    </span>
                                    {isCurrentStudent && (
                                      <Badge className="bg-indigo-600 text-white text-[9px] py-0 px-1.5 font-bold">
                                        You
                                      </Badge>
                                    )}
                                  </div>
                                  <span className="text-[11px] text-slate-400 font-medium block">
                                    {attempt.studentEmail}
                                  </span>
                                </div>
                              </td>

                              <td className="py-4 px-4 text-center">
                                <span className="font-black text-base text-indigo-600 dark:text-indigo-400">
                                  {attempt.score > 0 ? `+${attempt.score}` : attempt.score}
                                </span>
                                <span className="text-[10px] text-slate-400 block font-medium">
                                  out of {attempt.totalQuestions}
                                </span>
                              </td>

                              <td className="py-4 px-4 text-center">
                                <div className="inline-flex items-center gap-3 text-xs font-bold">
                                  <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                    {attempt.correctCount}
                                  </span>
                                  <span className="inline-flex items-center gap-1 text-rose-500">
                                    <XCircle className="h-3.5 w-3.5" />
                                    {attempt.wrongCount}
                                  </span>
                                  <span className="inline-flex items-center gap-1 text-slate-400">
                                    <MinusCircle className="h-3.5 w-3.5" />
                                    {attempt.skippedCount}
                                  </span>
                                </div>
                              </td>

                              <td className="py-4 px-4 text-center">
                                <div className="inline-flex items-center gap-1.5 font-bold text-slate-700 dark:text-slate-300">
                                  <Clock className="h-3.5 w-3.5 text-slate-400" />
                                  {formatTime(attempt.timeSpentSeconds)}
                                </div>
                              </td>

                              <td className="py-4 px-6 text-right text-xs text-slate-400 font-medium">
                                {new Date(attempt.completedAt).toLocaleDateString(undefined, {
                                  month: "short",
                                  day: "numeric",
                                  year: "numeric"
                                })}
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
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
};
