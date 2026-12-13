import React, { createContext, useContext, useState, useEffect } from "react";
import { Student } from "../types";
import { db, fetchStudentsFromSupabase } from "../utils/db";
import { supabase, isSupabaseConfigured } from "../utils/supabase";

interface AuthContextType {
  user: { role: "admin" | "student"; studentData?: Student; adminData?: { name: string; email: string } } | null;
  loginAsAdmin: (email: string, password?: string) => boolean;
  loginAsStudent: (email: string, password?: string) => Promise<boolean>;
  logout: () => void;
  changeAdminPassword: (newPassword: string) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<{ role: "admin" | "student"; studentData?: Student; adminData?: { name: string; email: string } } | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem("current_user");
    if (saved) {
      try {
        setUser(JSON.parse(saved));
      } catch (e) {
        localStorage.removeItem("current_user");
      }
    }
  }, []);

  const loginAsAdmin = (email: string, password?: string): boolean => {
    const defaultAdminEmail = "admin@edugate.com";
    const savedAdminPassword = localStorage.getItem("admin_password") || "admin123";

    if (email.trim().toLowerCase() === defaultAdminEmail && password === savedAdminPassword) {
      const adminUser = { 
        role: "admin" as const,
        adminData: { name: "System Administrator", email: defaultAdminEmail }
      };
      setUser(adminUser);
      localStorage.setItem("current_user", JSON.stringify(adminUser));
      return true;
    }
    return false;
  };

  const loginAsStudent = async (email: string, password?: string): Promise<boolean> => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanPass = password || "password123";

    if (supabase && isSupabaseConfigured) {
      try {
        // Attempt login via Supabase Auth
        const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password: cleanPass,
        });

        // Query student profile directly from Supabase 'students' table
        const { data: studentRows } = await supabase
          .from("students")
          .select("*")
          .eq("email", cleanEmail);

        if (studentRows && studentRows.length > 0) {
          const row = studentRows[0];

          // Verify password matching if stored directly or through Supabase Auth
          if (!authError || row.password === cleanPass) {
            const studentData: Student = {
              id: row.id,
              name: row.name,
              email: row.email,
              password: row.password || cleanPass,
              enrolledCourseIds: Array.isArray(row.enrolled_course_ids)
                ? row.enrolled_course_ids
                : typeof row.enrolled_course_ids === "string"
                ? JSON.parse(row.enrolled_course_ids)
                : [],
              lastActive: row.last_active || undefined,
            };

            const studentUser = { role: "student" as const, studentData };
            setUser(studentUser);
            localStorage.setItem("current_user", JSON.stringify(studentUser));
            return true;
          }
        }

        if (authData?.user) {
          const studentData: Student = {
            id: authData.user.id,
            name: authData.user.user_metadata?.name || authData.user.email?.split("@")[0] || "Student",
            email: authData.user.email || cleanEmail,
            enrolledCourseIds: ["course-1"],
          };
          const studentUser = { role: "student" as const, studentData };
          setUser(studentUser);
          localStorage.setItem("current_user", JSON.stringify(studentUser));
          return true;
        }
      } catch (err) {
        console.error("Supabase student login error:", err);
      }
    }

    // Direct fetch from Supabase students table
    const students = await fetchStudentsFromSupabase();
    const found = students.find(
      (s) => s.email.trim().toLowerCase() === cleanEmail && (!password || s.password === password)
    );

    if (found) {
      const studentUser = { role: "student" as const, studentData: found };
      setUser(studentUser);
      localStorage.setItem("current_user", JSON.stringify(studentUser));
      return true;
    }

    return false;
  };

  const logout = () => {
    if (supabase && isSupabaseConfigured) {
      supabase.auth.signOut().catch(() => {});
    }
    setUser(null);
    localStorage.removeItem("current_user");
  };

  const changeAdminPassword = (newPassword: string) => {
    localStorage.setItem("admin_password", newPassword);
  };

  return (
    <AuthContext.Provider value={{ user, loginAsAdmin, loginAsStudent, logout, changeAdminPassword }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};