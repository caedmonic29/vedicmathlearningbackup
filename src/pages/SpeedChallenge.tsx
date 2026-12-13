import React, { useState } from "react";
import { SpeedTestArena } from "../components/SpeedTestArena";
import { SpeedLeaderboard } from "../components/SpeedLeaderboard";
import { Navbar } from "../components/Navbar";
import { useAuth } from "../hooks/use-auth";
import { AgeGroup } from "../types";
import { Button } from "@/components/ui/button";
import { Zap, Trophy, ArrowLeft, Award, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";

export const SpeedChallenge: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [viewMode, setViewMode] = useState<"arena" | "leaderboard">("arena");
  const [selectedAgeGroup, setSelectedAgeGroup] = useState<AgeGroup>("Beginners");

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full space-y-8">
        {/* Navigation & Mode Toggle */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <Button
            variant="ghost"
            onClick={() => navigate("/")}
            className="rounded-2xl gap-2 font-bold text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Button>

          <div className="flex items-center gap-2 bg-slate-200 dark:bg-slate-800 p-1 rounded-2xl">
            <Button
              variant={viewMode === "arena" ? "default" : "ghost"}
              size="sm"
              onClick={() => setViewMode("arena")}
              className={`rounded-xl font-bold text-xs gap-1.5 ${
                viewMode === "arena" ? "bg-indigo-600 text-white shadow-sm" : "text-slate-600 dark:text-slate-300"
              }`}
            >
              <Zap className="h-3.5 w-3.5" />
              Take Speed Challenge
            </Button>
            <Button
              variant={viewMode === "leaderboard" ? "default" : "ghost"}
              size="sm"
              onClick={() => setViewMode("leaderboard")}
              className={`rounded-xl font-bold text-xs gap-1.5 ${
                viewMode === "leaderboard" ? "bg-amber-500 text-white shadow-sm" : "text-slate-600 dark:text-slate-300"
              }`}
            >
              <Trophy className="h-3.5 w-3.5" />
              Leaderboards
            </Button>
          </div>
        </div>

        {viewMode === "arena" ? (
          <SpeedTestArena
            initialAgeGroup={selectedAgeGroup}
            onExit={() => navigate("/")}
            onViewLeaderboard={(ag) => {
              setSelectedAgeGroup(ag);
              setViewMode("leaderboard");
            }}
          />
        ) : (
          <div className="space-y-6">
            <SpeedLeaderboard
              initialAgeGroup={selectedAgeGroup}
              currentStudentId={user?.studentData?.id}
              isAdmin={user?.role === "admin"}
              onTakeTest={(ag) => {
                setSelectedAgeGroup(ag);
                setViewMode("arena");
              }}
            />
          </div>
        )}
      </main>
    </div>
  );
};

export default SpeedChallenge;
