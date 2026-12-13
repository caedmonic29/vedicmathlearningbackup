import { Course, Student, StudentProgress, QuizAttempt, Comment, VedicTool, AdminTool, Testimonial, AuthorProfile, Topic, QuizQuestion, AgeGroup, SpeedQuestion, SpeedTestAttempt, AGE_GROUPS } from "../types";
import { supabase, isSupabaseConfigured, createAdminAuthClient } from "./supabase";

// Initial seed data for demonstration
const DEFAULT_COURSES: Course[] = [
  {
    id: "course-1",
    title: "Grade 7 Mathematics",
    description: "Master foundational algebraic concepts, geometry, and basic statistics.",
    category: "Juniors",
    topics: [
      {
        id: "topic-1-1",
        title: "Introduction to Integers",
        videoUrl: "https://www.youtube.com/watch?v=5_S6D_9V9V4",
        quiz: [
          {
            id: "q1",
            question: "What is -5 + 8?",
            options: ["-13", "3", "-3", "13"],
            correctAnswerIndex: 1
          },
          {
            id: "q2",
            question: "Which of the following is the smallest integer?",
            options: ["0", "-10", "-5", "1"],
            correctAnswerIndex: 1
          },
          {
            id: "q3",
            question: "What is (-3) x (-4)?",
            options: ["-12", "12", "-7", "7"],
            correctAnswerIndex: 1
          }
        ]
      },
      {
        id: "topic-1-2",
        title: "Fractions and Decimals",
        videoUrl: "https://www.youtube.com/watch?v=3m6Xv_636_U",
        quiz: [
          {
            id: "q4",
            question: "What is 1/2 + 1/4?",
            options: ["2/6", "3/4", "1/8", "2/4"],
            correctAnswerIndex: 1
          },
          {
            id: "q5",
            question: "Convert 0.75 to a fraction in simplest form.",
            options: ["75/100", "3/4", "1/2", "5/8"],
            correctAnswerIndex: 1
          }
        ]
      },
      {
        id: "topic-1-3",
        title: "Basic Algebraic Expressions",
        videoUrl: "https://www.youtube.com/watch?v=vDqOoI-4Z6M",
        quiz: [
          {
            id: "q6",
            question: "If x = 5, what is the value of 2x + 3?",
            options: ["10", "13", "15", "8"],
            correctAnswerIndex: 1
          }
        ]
      }
    ]
  },
  {
    id: "course-2",
    title: "Algebra 101",
    description: "Master linear equations, inequalities, functions, and graphs.",
    category: "Intermediate",
    topics: [
      {
        id: "topic-2-1",
        title: "Solving Linear Equations",
        videoUrl: "https://www.youtube.com/watch?v=l3Xz-Ge2FKA",
        quiz: [
          {
            id: "q7",
            question: "Solve for x: 3x - 5 = 10",
            options: ["x = 3", "x = 5", "x = 15", "x = 2"],
            correctAnswerIndex: 1
          },
          {
            id: "q8",
            question: "Solve for y: 2y + 8 = 4",
            options: ["y = 2", "y = -2", "y = 6", "y = -6"],
            correctAnswerIndex: 1
          }
        ]
      },
      {
        id: "topic-2-2",
        title: "Graphing Linear Equations",
        videoUrl: "https://www.youtube.com/watch?v=UgtMbCl4G_I",
        quiz: [
          {
            id: "q9",
            question: "What is the slope of the line y = 4x - 3?",
            options: ["-3", "4", "3", "-4"],
            correctAnswerIndex: 1
          }
        ]
      }
    ]
  }
];

const DEFAULT_STUDENTS: Student[] = [
  {
    id: "student-1",
    name: "Juan Dela Cruz",
    email: "juan@student.com",
    password: "password123",
    enrolledCourseIds: ["course-1"]
  },
  {
    id: "student-2",
    name: "Maria Clara",
    email: "maria@student.com",
    password: "password123",
    enrolledCourseIds: ["course-1", "course-2"]
  }
];

const DEFAULT_PROGRESS: StudentProgress[] = [
  {
    studentId: "student-1",
    attempts: [
      {
        courseId: "course-1",
        topicId: "topic-1-1",
        score: 100,
        passed: true
      }
    ]
  }
];

const DEFAULT_COMMENTS: Comment[] = [
  {
    id: "comment-1",
    topicId: "topic-1-1",
    authorName: "Juan Dela Cruz",
    authorRole: "student",
    content: "This video made integers so much easier to understand! Highly recommended.",
    timestamp: new Date(Date.now() - 3600000 * 2).toLocaleString()
  },
  {
    id: "comment-2",
    topicId: "topic-1-1",
    authorName: "Vedic Math Instructor",
    authorRole: "admin",
    content: "Glad to hear that, Juan! Keep up the great work.",
    timestamp: new Date(Date.now() - 3600000).toLocaleString()
  }
];

const DEFAULT_VEDIC_TOOLS: VedicTool[] = [
  {
    id: "tool-1",
    title: "Vedic Multiplication Solver",
    description: "Interactive tool to practice Ekadhikena Purvena and Antyaordasake'pi multiplication methods.",
    url: "https://www.vedicmaths.org/resources/software"
  },
  {
    id: "tool-2",
    title: "Vedic Square Root Finder",
    description: "Quickly calculate square roots of perfect squares using Vedic sutras.",
    url: "https://www.vedicmaths.org/resources/tutorials"
  }
];

const DEFAULT_ADMIN_TOOLS: AdminTool[] = [
  {
    id: "admin-tool-1",
    title: "Vedic Math Worksheet Generator",
    description: "Generate custom mental math worksheets and answer keys for students.",
    url: "https://www.vedicmaths.org/resources/worksheets"
  },
  {
    id: "admin-tool-2",
    title: "Teacher Lesson Planner",
    description: "Access curriculum guides, lesson plans, and teaching resources.",
    url: "https://www.vedicmaths.org/resources/handbooks"
  }
];

const DEFAULT_TESTIMONIALS: Testimonial[] = [
  {
    id: "test-1",
    name: "Teacher Sarah Jenkins",
    role: "Teacher",
    content: "Vedic Math Learning has completely transformed how I teach mental math to my students. The visual lessons and interactive quizzes keep them highly engaged!",
    rating: 5,
    timestamp: new Date(Date.now() - 3600000 * 24 * 5).toLocaleString()
  },
  {
    id: "test-2",
    name: "Juan Dela Cruz",
    role: "Student",
    content: "I used to struggle with algebra, but the Vedic methods taught here make calculations so fast and simple. I passed my Grade 7 math exam with flying colors!",
    rating: 5,
    timestamp: new Date(Date.now() - 3600000 * 24 * 2).toLocaleString()
  },
  {
    id: "test-3",
    name: "Mrs. Maria Santos",
    role: "Parent",
    content: "My daughter's confidence in math has skyrocketed since she started using this platform. The structured lessons and certificates are wonderful motivators.",
    rating: 5,
    timestamp: new Date(Date.now() - 3600000 * 12).toLocaleString()
  }
];

const DEFAULT_AUTHOR_PROFILE: AuthorProfile = {
  name: "Engr. Caed Mark M. Mendoza",
  title: "Vedic Math Educator & Software Engineer",
  bio: "Passionate educator dedicated to making mathematics intuitive, fast, and fun through Vedic Math techniques. Combining engineering principles with ancient mathematical wisdom to empower students worldwide.",
  avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80",
  education: [
    "Bachelor of Science in Electronics and Communications Engineering",
    "Certified Vedic Mathematics Teacher - Vedic Maths Forum"
  ],
  experience: [
    "5+ Years of Teaching Mental Math & Vedic Mathematics",
    "Curriculum Developer for Interactive STEM Platforms",
    "Full-Stack Software Engineer specializing in Educational Technology"
  ],
  certifications: [
    {
      id: "cert-1",
      title: "Advanced Vedic Mathematics Teacher Certification",
      issuer: "Vedic Mathematics Academy",
      year: "2021",
      imageUrl: "https://images.unsplash.com/photo-1589330694653-ded6df03f754?auto=format&fit=crop&w=600&q=80"
    },
    {
      id: "cert-2",
      title: "Licensed Professional Electronics Engineer",
      issuer: "Professional Regulation Commission",
      year: "2019",
      imageUrl: "https://images.unsplash.com/photo-1606326608606-aa0b62935f2b?auto=format&fit=crop&w=600&q=80"
    }
  ]
};

const DEFAULT_SPEED_QUESTIONS: SpeedQuestion[] = [
  // Beginners (Ages 5-7)
  {
    id: "sq-beg-1",
    ageGroup: "Beginners",
    question: "What is 7 + 8?",
    options: ["14", "15", "16", "13"],
    correctAnswerIndex: 1,
    explanation: "7 + 8 = 15. Think of 7 + 7 + 1 = 15.",
    sourceCourseTitle: "Speed Mental Math"
  },
  {
    id: "sq-beg-2",
    ageGroup: "Beginners",
    question: "What is double of 16?",
    options: ["30", "32", "34", "36"],
    correctAnswerIndex: 1,
    explanation: "16 × 2 = 32 (10 × 2 = 20, 6 × 2 = 12, 20 + 12 = 32).",
    sourceCourseTitle: "Speed Mental Math"
  },
  {
    id: "sq-beg-3",
    ageGroup: "Beginners",
    question: "Using 10 as base, what is the complement of 4 from 10?",
    options: ["5", "6", "4", "7"],
    correctAnswerIndex: 1,
    explanation: "10 - 4 = 6.",
    sourceCourseTitle: "Speed Mental Math"
  },
  {
    id: "sq-beg-4",
    ageGroup: "Beginners",
    question: "What is 20 - 7?",
    options: ["12", "13", "14", "11"],
    correctAnswerIndex: 1,
    explanation: "20 - 7 = 13.",
    sourceCourseTitle: "Speed Mental Math"
  },
  {
    id: "sq-beg-5",
    ageGroup: "Beginners",
    question: "What is 25 + 15?",
    options: ["35", "40", "45", "50"],
    correctAnswerIndex: 1,
    explanation: "25 + 15 = 40 (20 + 10 = 30, 5 + 5 = 10, 30 + 10 = 40).",
    sourceCourseTitle: "Speed Mental Math"
  },
  {
    id: "sq-beg-6",
    ageGroup: "Beginners",
    question: "What is 9 + 9 + 9?",
    options: ["18", "26", "27", "28"],
    correctAnswerIndex: 2,
    explanation: "9 × 3 = 27.",
    sourceCourseTitle: "Speed Mental Math"
  },

  // Primary (Ages 8-10)
  {
    id: "sq-pri-1",
    ageGroup: "Primary",
    question: "Using 'All from 9 and last from 10' (Nikhilam), subtract 347 from 1000:",
    options: ["643", "653", "654", "753"],
    correctAnswerIndex: 1,
    explanation: "9-3=6, 9-4=5, 10-7=3 -> 653.",
    sourceCourseTitle: "Vedic Foundations"
  },
  {
    id: "sq-pri-2",
    ageGroup: "Primary",
    question: "Multiply 35 × 11 using the Vedic sandwich method:",
    options: ["365", "375", "385", "395"],
    correctAnswerIndex: 2,
    explanation: "Keep 3 and 5 at ends, add 3+5=8 in center -> 385.",
    sourceCourseTitle: "Vedic Foundations"
  },
  {
    id: "sq-pri-3",
    ageGroup: "Primary",
    question: "Quick addition: 68 + 27 = ?",
    options: ["93", "95", "96", "97"],
    correctAnswerIndex: 1,
    explanation: "Take 2 from 27 to make 68 into 70. 70 + 25 = 95.",
    sourceCourseTitle: "Vedic Foundations"
  },
  {
    id: "sq-pri-4",
    ageGroup: "Primary",
    question: "Find the 1000's complement of 832:",
    options: ["168", "178", "268", "167"],
    correctAnswerIndex: 0,
    explanation: "9-8=1, 9-3=6, 10-2=8 -> 168.",
    sourceCourseTitle: "Vedic Foundations"
  },
  {
    id: "sq-pri-5",
    ageGroup: "Primary",
    question: "Multiply 46 × 5 mentally by halving and multiplying by 10:",
    options: ["210", "220", "230", "240"],
    correctAnswerIndex: 2,
    explanation: "Half of 46 is 23. Add 0 -> 230.",
    sourceCourseTitle: "Vedic Foundations"
  },
  {
    id: "sq-pri-6",
    ageGroup: "Primary",
    question: "What is 100 - 36?",
    options: ["54", "64", "66", "74"],
    correctAnswerIndex: 1,
    explanation: "9-3=6, 10-6=4 -> 64.",
    sourceCourseTitle: "Vedic Foundations"
  },

  // Juniors (Ages 11-13)
  {
    id: "sq-jun-1",
    ageGroup: "Juniors",
    question: "Using Nikhilam Base 10: 13 × 14 = ?",
    options: ["172", "182", "192", "162"],
    correctAnswerIndex: 1,
    explanation: "(13 + 4) = 17, 3 × 4 = 12. 17 tens + 12 = 182.",
    sourceCourseTitle: "Grade 7 Mathematics"
  },
  {
    id: "sq-jun-2",
    ageGroup: "Juniors",
    question: "Using Base 100 Nikhilam: 97 × 94 = ?",
    options: ["9118", "9128", "9018", "9218"],
    correctAnswerIndex: 0,
    explanation: "Deviations are -3 and -6. Cross: 97 - 6 = 91. Product of deviations: (-3) × (-6) = 18 -> 9118.",
    sourceCourseTitle: "Grade 7 Mathematics"
  },
  {
    id: "sq-jun-3",
    ageGroup: "Juniors",
    question: "Using Base 100 Nikhilam: 106 × 108 = ?",
    options: ["11448", "11248", "11438", "11548"],
    correctAnswerIndex: 0,
    explanation: "Deviations +6 and +8. 106 + 8 = 114. 6 × 8 = 48 -> 11448.",
    sourceCourseTitle: "Grade 7 Mathematics"
  },
  {
    id: "sq-jun-4",
    ageGroup: "Juniors",
    question: "Square 45 using Ekadhikena Purvena (One more than previous):",
    options: ["2015", "2025", "2125", "1925"],
    correctAnswerIndex: 1,
    explanation: "4 × (4 + 1) = 20, 5² = 25 -> 2025.",
    sourceCourseTitle: "Grade 7 Mathematics"
  },
  {
    id: "sq-jun-5",
    ageGroup: "Juniors",
    question: "Calculate 48 × 52 using (a - b)(a + b) = a² - b² with base 50:",
    options: ["2496", "2486", "2504", "2494"],
    correctAnswerIndex: 0,
    explanation: "(50 - 2)(50 + 2) = 50² - 2² = 2500 - 4 = 2496.",
    sourceCourseTitle: "Grade 7 Mathematics"
  },
  {
    id: "sq-jun-6",
    ageGroup: "Juniors",
    question: "What is -5 + 8?",
    options: ["-13", "3", "-3", "13"],
    correctAnswerIndex: 1,
    explanation: "-5 + 8 = 3.",
    sourceCourseTitle: "Grade 7 Mathematics"
  },

  // Intermediate (Ages 14-16)
  {
    id: "sq-int-1",
    ageGroup: "Intermediate",
    question: "Calculate 32 × 21 using Vertically and Crosswise (Urdhva Tiryagbhyam):",
    options: ["652", "672", "682", "692"],
    correctAnswerIndex: 1,
    explanation: "Left: 3×2 = 6. Cross: (3×1)+(2×2) = 3+4 = 7. Right: 2×1 = 2 -> 672.",
    sourceCourseTitle: "Grade 9 Advanced Mathematics"
  },
  {
    id: "sq-int-2",
    ageGroup: "Intermediate",
    question: "Square 85 using Ekadhikena Purvena:",
    options: ["7025", "7125", "7225", "7325"],
    correctAnswerIndex: 2,
    explanation: "8 × (8 + 1) = 8 × 9 = 72. Suffix 25 -> 7225.",
    sourceCourseTitle: "Grade 9 Advanced Mathematics"
  },
  {
    id: "sq-int-3",
    ageGroup: "Intermediate",
    question: "What is the Duplex D(37)? [D(ab) = 2ab]",
    options: ["21", "42", "49", "58"],
    correctAnswerIndex: 1,
    explanation: "D(37) = 2 × 3 × 7 = 42.",
    sourceCourseTitle: "Grade 9 Advanced Mathematics"
  },
  {
    id: "sq-int-4",
    ageGroup: "Intermediate",
    question: "Calculate 993 × 997 using Base 1000 Nikhilam:",
    options: ["990021", "99021", "991021", "989021"],
    correctAnswerIndex: 0,
    explanation: "Deviations -7 and -3. 993 - 3 = 990. (-7) × (-3) = 021 (3 digits) -> 990021.",
    sourceCourseTitle: "Grade 9 Advanced Mathematics"
  },
  {
    id: "sq-int-5",
    ageGroup: "Intermediate",
    question: "Multiply 64 × 66 using Antyayor Dasakepi (sum of units = 10, tens equal):",
    options: ["4124", "4224", "4234", "4324"],
    correctAnswerIndex: 1,
    explanation: "6 × 7 = 42, 4 × 6 = 24 -> 4224.",
    sourceCourseTitle: "Grade 9 Advanced Mathematics"
  },
  {
    id: "sq-int-6",
    ageGroup: "Intermediate",
    question: "Calculate (3x + 2)(2x + 5) coefficient of x using cross-multiplication:",
    options: ["15", "19", "21", "24"],
    correctAnswerIndex: 1,
    explanation: "(3 × 5) + (2 × 2) = 15 + 4 = 19.",
    sourceCourseTitle: "Grade 9 Advanced Mathematics"
  },

  // Seniors (Ages 17-19)
  {
    id: "sq-sen-1",
    ageGroup: "Seniors",
    question: "Find the square root of 5329 using Vilokanam (Observation):",
    options: ["67", "73", "77", "83"],
    correctAnswerIndex: 1,
    explanation: "53 lies between 7²=49 and 8²=64 -> tens is 7. Units ends in 9 -> 3 or 7. 7 × 8 = 56 > 53, so choose smaller: 73.",
    sourceCourseTitle: "Advanced Calculus & Vedic Methods"
  },
  {
    id: "sq-sen-2",
    ageGroup: "Seniors",
    question: "Find the cube root of 175616 using Vedic observation:",
    options: ["46", "54", "56", "66"],
    correctAnswerIndex: 2,
    explanation: "Last group 616 ends in 6 -> units is 6. First group 175 lies between 5³=125 and 6³=216 -> tens is 5 -> 56.",
    sourceCourseTitle: "Advanced Calculus & Vedic Methods"
  },
  {
    id: "sq-sen-3",
    ageGroup: "Seniors",
    question: "Calculate the Duplex of 3-digit number D(345): [2(ac) + b²]",
    options: ["46", "38", "52", "42"],
    correctAnswerIndex: 0,
    explanation: "D(345) = 2(3 × 5) + 4² = 30 + 16 = 46.",
    sourceCourseTitle: "Advanced Calculus & Vedic Methods"
  },
  {
    id: "sq-sen-4",
    ageGroup: "Seniors",
    question: "Calculate 1012 × 994 using Mixed Deviations Base 1000:",
    options: ["1005928", "1006072", "1005072", "1005972"],
    correctAnswerIndex: 0,
    explanation: "Deviations +12 and -6. 1012 - 6 = 1006. (+12) × (-6) = -72. 1006 thousands - 72 = 1005928.",
    sourceCourseTitle: "Advanced Calculus & Vedic Methods"
  },
  {
    id: "sq-sen-5",
    ageGroup: "Seniors",
    question: "Divide 1234 by 112 using Paravartya Yojayet (Modified divisor -1 -2):",
    options: ["Quotient 11, Remainder 2", "Quotient 11, Remainder 12", "Quotient 10, Remainder 114", "Quotient 11, Remainder 3"],
    correctAnswerIndex: 0,
    explanation: "1234 ÷ 112 = 11 with remainder 2.",
    sourceCourseTitle: "Advanced Calculus & Vedic Methods"
  },
  {
    id: "sq-sen-6",
    ageGroup: "Seniors",
    question: "Evaluate the derivative of f(x) = (3x² - 4)(2x + 1) at x = 1:",
    options: ["16", "14", "18", "20"],
    correctAnswerIndex: 0,
    explanation: "f'(x) = 6x(2x+1) + (3x²-4)(2). At x=1: 6(1)(3) + (3-4)(2) = 18 - 2 = 16.",
    sourceCourseTitle: "Advanced Calculus & Vedic Methods"
  },

  // Open (All Ages / Advanced)
  {
    id: "sq-opn-1",
    ageGroup: "Open",
    question: "Mentally evaluate: 75² - 25² = ?",
    options: ["4500", "5000", "5250", "5500"],
    correctAnswerIndex: 1,
    explanation: "(75 + 25)(75 - 25) = 100 × 50 = 5000.",
    sourceCourseTitle: "Championship Mental Math"
  },
  {
    id: "sq-opn-2",
    ageGroup: "Open",
    question: "Multiply 123 × 321 using 3×3 Urdhva Tiryagbhyam:",
    options: ["39483", "39383", "39583", "38483"],
    correctAnswerIndex: 0,
    explanation: "123 × 321 = 39483.",
    sourceCourseTitle: "Championship Mental Math"
  },
  {
    id: "sq-opn-3",
    ageGroup: "Open",
    question: "Find the cube root of 912673 using Vilokanam:",
    options: ["93", "97", "87", "99"],
    correctAnswerIndex: 1,
    explanation: "Ends in 3 -> units 7 (7³=343). 912 lies between 9³=729 and 10³=1000 -> tens 9 -> 97.",
    sourceCourseTitle: "Championship Mental Math"
  },
  {
    id: "sq-opn-4",
    ageGroup: "Open",
    question: "Calculate 1015 × 1018 using Base 1000 Nikhilam:",
    options: ["1033270", "1032270", "1033170", "1034270"],
    correctAnswerIndex: 0,
    explanation: "1015 + 18 = 1033. 15 × 18 = 270 -> 1033270.",
    sourceCourseTitle: "Championship Mental Math"
  },
  {
    id: "sq-opn-5",
    ageGroup: "Open",
    question: "What is 998 × 995 using Base 1000 Nikhilam?",
    options: ["993010", "993100", "992010", "994010"],
    correctAnswerIndex: 0,
    explanation: "Deviations -2 and -5. 998 - 5 = 993. (-2) × (-5) = 010 -> 993010.",
    sourceCourseTitle: "Championship Mental Math"
  },
  {
    id: "sq-opn-6",
    ageGroup: "Open",
    question: "Square 105 using Base 100: (105 + 5) | 5² = ?",
    options: ["11025", "11125", "11050", "11225"],
    correctAnswerIndex: 0,
    explanation: "(105 + 5) = 110, 5² = 25 -> 11025.",
    sourceCourseTitle: "Championship Mental Math"
  }
];

const DEFAULT_SPEED_ATTEMPTS: SpeedTestAttempt[] = [
  {
    id: "att-1",
    studentId: "student-1",
    studentName: "Juan Dela Cruz",
    studentEmail: "juan@student.com",
    ageGroup: "Juniors",
    totalQuestions: 6,
    attemptedCount: 6,
    correctCount: 6,
    wrongCount: 0,
    skippedCount: 0,
    score: 6.0,
    timeSpentSeconds: 432,
    completedAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString()
  },
  {
    id: "att-2",
    studentId: "student-2",
    studentName: "Maria Santos",
    studentEmail: "maria@student.com",
    ageGroup: "Juniors",
    totalQuestions: 6,
    attemptedCount: 5,
    correctCount: 5,
    wrongCount: 0,
    skippedCount: 1,
    score: 5.0,
    timeSpentSeconds: 388,
    completedAt: new Date(Date.now() - 1000 * 60 * 60 * 12).toISOString()
  },
  {
    id: "att-3",
    studentId: "student-1",
    studentName: "Juan Dela Cruz",
    studentEmail: "juan@student.com",
    ageGroup: "Beginners",
    totalQuestions: 6,
    attemptedCount: 6,
    correctCount: 5,
    wrongCount: 1,
    skippedCount: 0,
    score: 4.75,
    timeSpentSeconds: 290,
    completedAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString()
  },
  {
    id: "att-4",
    studentId: "student-2",
    studentName: "Maria Santos",
    studentEmail: "maria@student.com",
    ageGroup: "Primary",
    totalQuestions: 6,
    attemptedCount: 6,
    correctCount: 6,
    wrongCount: 0,
    skippedCount: 0,
    score: 6.0,
    timeSpentSeconds: 512,
    completedAt: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString()
  },
  {
    id: "att-5",
    studentId: "demo-alex",
    studentName: "Alex Chen",
    studentEmail: "alex.c@student.com",
    ageGroup: "Intermediate",
    totalQuestions: 6,
    attemptedCount: 6,
    correctCount: 5,
    wrongCount: 1,
    skippedCount: 0,
    score: 4.75,
    timeSpentSeconds: 680,
    completedAt: new Date(Date.now() - 1000 * 60 * 60 * 8).toISOString()
  },
  {
    id: "att-6",
    studentId: "demo-sarah",
    studentName: "Sarah Connor",
    studentEmail: "sarah.c@student.com",
    ageGroup: "Seniors",
    totalQuestions: 6,
    attemptedCount: 5,
    correctCount: 5,
    wrongCount: 0,
    skippedCount: 1,
    score: 5.0,
    timeSpentSeconds: 740,
    completedAt: new Date(Date.now() - 1000 * 60 * 60 * 14).toISOString()
  },
  {
    id: "att-7",
    studentId: "demo-kenji",
    studentName: "Kenji Sato",
    studentEmail: "kenji.s@student.com",
    ageGroup: "Open",
    totalQuestions: 6,
    attemptedCount: 6,
    correctCount: 6,
    wrongCount: 0,
    skippedCount: 0,
    score: 6.0,
    timeSpentSeconds: 615,
    completedAt: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString()
  }
];

// Helper to initialize local storage with defaults if empty
const initDB = () => {
  if (!localStorage.getItem("courses")) {
    localStorage.setItem("courses", JSON.stringify(DEFAULT_COURSES));
  }
  if (!localStorage.getItem("students")) {
    localStorage.setItem("students", JSON.stringify(DEFAULT_STUDENTS));
  }
  if (!localStorage.getItem("progress")) {
    localStorage.setItem("progress", JSON.stringify(DEFAULT_PROGRESS));
  }
  if (!localStorage.getItem("comments")) {
    localStorage.setItem("comments", JSON.stringify(DEFAULT_COMMENTS));
  }
  if (!localStorage.getItem("vedic_tools")) {
    localStorage.setItem("vedic_tools", JSON.stringify(DEFAULT_VEDIC_TOOLS));
  }
  if (!localStorage.getItem("admin_tools")) {
    localStorage.setItem("admin_tools", JSON.stringify(DEFAULT_ADMIN_TOOLS));
  }
  if (!localStorage.getItem("testimonials")) {
    localStorage.setItem("testimonials", JSON.stringify(DEFAULT_TESTIMONIALS));
  }
  if (!localStorage.getItem("author_profile")) {
    localStorage.setItem("author_profile", JSON.stringify(DEFAULT_AUTHOR_PROFILE));
  }
  if (!localStorage.getItem("speed_questions")) {
    localStorage.setItem("speed_questions", JSON.stringify(DEFAULT_SPEED_QUESTIONS));
  }
  if (!localStorage.getItem("speed_attempts")) {
    localStorage.setItem("speed_attempts", JSON.stringify(DEFAULT_SPEED_ATTEMPTS));
  }
};

initDB();

const PREFIX = "vedic_math_v3_shared_app_db";

let hasPulledOnce = false;
let activePullPromise: Promise<void> | null = null;
const lastWriteTimes: Record<string, number> = {};

const markLocalWrite = (key: string) => {
  lastWriteTimes[key] = Date.now();
};

export interface SupabaseStatus {
  configured: boolean;
  connected: boolean;
  tableExists: boolean;
  coursesTableExists?: boolean;
  studentsTableExists?: boolean;
  errorMsg?: string;
}

export let supabaseStatus: SupabaseStatus = {
  configured: isSupabaseConfigured,
  connected: false,
  tableExists: false,
  coursesTableExists: false,
  studentsTableExists: false,
};

const updateStatus = (newStatus: Partial<SupabaseStatus>) => {
  supabaseStatus = { ...supabaseStatus, ...newStatus };
  window.dispatchEvent(new CustomEvent("supabase-status-updated", { detail: supabaseStatus }));
};

// DIRECT SUPABASE STUDENTS OPERATIONS
export const fetchStudentsFromSupabase = async (): Promise<Student[]> => {
  if (!supabase || !isSupabaseConfigured) return db.getStudents();
  try {
    const { data, error } = await supabase
      .from("students")
      .select("*")
      .order("created_at", { ascending: true });

    if (error) {
      if (error.code === "42P01" || error.message?.includes("students")) {
        updateStatus({ studentsTableExists: false });
      }
      return db.getStudents();
    }

    updateStatus({ connected: true, studentsTableExists: true });
    if (data && data.length > 0) {
      const students: Student[] = data.map((row) => ({
        id: row.id,
        name: row.name,
        email: row.email,
        password: row.password || "password123",
        enrolledCourseIds: Array.isArray(row.enrolled_course_ids)
          ? row.enrolled_course_ids
          : typeof row.enrolled_course_ids === "string"
          ? JSON.parse(row.enrolled_course_ids)
          : [],
        lastActive: row.last_active || undefined,
      }));
      localStorage.setItem("students", JSON.stringify(students));
      return students;
    } else {
      // Seed Supabase with default students if table is empty
      const defaults = db.getStudents();
      for (const student of defaults) {
        await saveStudentToSupabase(student);
      }
      return defaults;
    }
  } catch (e) {
    console.error("Failed to fetch students from Supabase:", e);
    return db.getStudents();
  }
};

export const updateStudentHeartbeatInSupabase = async (studentId: string) => {
  const now = new Date().toISOString();
  if (supabase && isSupabaseConfigured) {
    try {
      await supabase
        .from("students")
        .update({ last_active: now, updated_at: now })
        .eq("id", studentId);
    } catch (e) {
      console.error("Failed to update student heartbeat in Supabase:", e);
    }
  }

  const raw = localStorage.getItem("students");
  if (raw) {
    try {
      const list: Student[] = JSON.parse(raw);
      const index = list.findIndex((s) => s.id === studentId);
      if (index !== -1) {
        list[index].lastActive = now;
        localStorage.setItem("students", JSON.stringify(list));
      }
    } catch (e) {}
  }
};

export const saveStudentToSupabase = async (
  student: Student
): Promise<{ success: boolean; error?: string; id?: string }> => {
  if (!supabase || !isSupabaseConfigured) return { success: true, id: student.id };
  try {
    const cleanEmail = student.email.trim().toLowerCase();
    let authUserId = student.id;

    // 1. Check if a student record with this email already exists in the 'students' table
    const { data: existingRows } = await supabase
      .from("students")
      .select("id")
      .eq("email", cleanEmail);

    if (existingRows && existingRows.length > 0) {
      // Re-use existing row ID to prevent signup conflict
      authUserId = existingRows[0].id;
    } else {
      // If brand new, attempt to register in Supabase Auth via non-persisting client
      const adminAuthClient = createAdminAuthClient();
      if (adminAuthClient) {
        const { data: authData, error: authError } = await adminAuthClient.auth.signUp({
          email: cleanEmail,
          password: student.password || "password123",
          options: {
            data: {
              name: student.name,
            },
          },
        });

        if (authData?.user) {
          authUserId = authData.user.id;
        } else if (authError) {
          const msg = (authError.message || "").toLowerCase();
          // If the auth user already exists in Supabase Auth, proceed to update/create in students table
          if (!msg.includes("already registered") && !msg.includes("already exists") && !msg.includes("unique")) {
            console.warn("Supabase Auth student registration notice:", authError.message);
          }
        }
      }
    }

    if (!authUserId) {
      authUserId = student.id || `student-${Date.now()}`;
    }

    // 2. Upsert into 'students' table
    const { error } = await supabase
      .from("students")
      .upsert(
        {
          id: authUserId,
          name: student.name,
          email: cleanEmail,
          password: student.password || "password123",
          enrolled_course_ids: student.enrolledCourseIds || [],
          last_active: student.lastActive || null,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" }
      );

    if (error) {
      // If there's an email uniqueness conflict with a different ID, update directly by email
      if (error.code === "23505" || error.message?.includes("email")) {
        const { error: updateErr } = await supabase
          .from("students")
          .update({
            name: student.name,
            password: student.password || "password123",
            enrolled_course_ids: student.enrolledCourseIds || [],
            updated_at: new Date().toISOString(),
          })
          .eq("email", cleanEmail);

        if (updateErr) {
          console.error("Supabase student email-update error:", updateErr);
          return { success: false, error: updateErr.message };
        }
        return { success: true, id: authUserId };
      }

      console.error("Supabase student upsert error:", error);
      if (error.code === "42P01" || error.message?.includes("students")) {
        updateStatus({ studentsTableExists: false });
      }
      return { success: false, error: error.message };
    }

    updateStatus({ connected: true, studentsTableExists: true });
    return { success: true, id: authUserId };
  } catch (e: any) {
    console.error("Failed to save student to Supabase:", e);
    return { success: false, error: e.message || "An unexpected error occurred" };
  }
};

export const deleteStudentFromSupabase = async (studentId: string) => {
  if (!supabase || !isSupabaseConfigured) return;
  try {
    const { error } = await supabase
      .from("students")
      .delete()
      .eq("id", studentId);

    if (error) {
      console.error("Supabase student delete error:", error);
    }
  } catch (e) {
    console.error("Failed to delete student from Supabase:", e);
  }
};

// DIRECT SUPABASE COURSES OPERATIONS
export const fetchCoursesFromSupabase = async (): Promise<Course[]> => {
  if (!supabase || !isSupabaseConfigured) return db.getCourses();
  try {
    const { data, error } = await supabase
      .from("courses")
      .select("*")
      .order("created_at", { ascending: true });

    if (error) {
      if (error.code === "42P01" || error.message?.includes("courses")) {
        updateStatus({ coursesTableExists: false });
      }
      return db.getCourses();
    }

    updateStatus({ connected: true, coursesTableExists: true });
    if (data && data.length > 0) {
      const courses: Course[] = data.map((row) => ({
        id: row.id,
        title: row.title,
        description: row.description || "",
        category: row.category || "Beginners",
        topics: Array.isArray(row.topics)
          ? row.topics
          : typeof row.topics === "string"
          ? JSON.parse(row.topics)
          : [],
      }));
      localStorage.setItem("courses", JSON.stringify(courses));
      return courses;
    } else {
      // If Supabase courses table is empty, seed it with DEFAULT_COURSES
      const defaults = db.getCourses();
      for (const course of defaults) {
        await saveCourseToSupabase(course);
      }
      return defaults;
    }
  } catch (e) {
    console.error("Failed to fetch courses from Supabase:", e);
    return db.getCourses();
  }
};

export const saveCourseToSupabase = async (course: Course) => {
  if (!supabase || !isSupabaseConfigured) return;
  try {
    const { error } = await supabase
      .from("courses")
      .upsert(
        {
          id: course.id,
          title: course.title,
          description: course.description,
          category: course.category,
          topics: course.topics,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" }
      );

    if (error) {
      console.error("Supabase course upsert error:", error);
      if (error.code === "42P01" || error.message?.includes("courses")) {
        updateStatus({ coursesTableExists: false });
      }
      return;
    }
    updateStatus({ connected: true, coursesTableExists: true });
  } catch (e) {
    console.error("Failed to save course to Supabase:", e);
  }
};

export const deleteCourseFromSupabase = async (courseId: string) => {
  if (!supabase || !isSupabaseConfigured) return;
  try {
    const { error } = await supabase
      .from("courses")
      .delete()
      .eq("id", courseId);

    if (error) {
      console.error("Supabase course delete error:", error);
    }
  } catch (e) {
    console.error("Failed to delete course from Supabase:", e);
  }
};

// DIRECT RELATIONAL SUPABASE PROGRESS FUNCTIONS
export const fetchStudentProgressFromSupabase = async (studentId: string): Promise<QuizAttempt[]> => {
  if (!supabase || !isSupabaseConfigured) return [];
  try {
    const { data, error } = await supabase
      .from("student_progress")
      .select("course_id, lesson_id, score, completed")
      .eq("user_id", studentId);

    if (error) {
      if (error.code === "42P01" || error.message?.includes("student_progress")) {
        updateStatus({ connected: true, tableExists: false, errorMsg: "Table 'student_progress' missing in Supabase." });
      }
      return [];
    }

    updateStatus({ connected: true, tableExists: true, errorMsg: undefined });
    return (data || []).map((row) => ({
      courseId: row.course_id,
      topicId: row.lesson_id,
      score: row.score,
      passed: Boolean(row.completed),
    }));
  } catch (e) {
    console.error("Failed to fetch student progress from Supabase:", e);
    return [];
  }
};

export const saveQuizAttemptToSupabase = async (studentId: string, attempt: QuizAttempt) => {
  if (!supabase || !isSupabaseConfigured) return;
  try {
    const { error } = await supabase
      .from("student_progress")
      .upsert(
        {
          user_id: studentId,
          course_id: attempt.courseId,
          lesson_id: attempt.topicId,
          score: attempt.score,
          completed: attempt.passed,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id,lesson_id" }
      );

    if (error) {
      console.error("Supabase progress upsert error:", error);
      if (error.code === "42P01" || error.message?.includes("student_progress")) {
        updateStatus({ connected: true, tableExists: false, errorMsg: "Table 'student_progress' missing in Supabase." });
      }
      return;
    }
    updateStatus({ connected: true, tableExists: true, errorMsg: undefined });
  } catch (e) {
    console.error("Failed to save quiz attempt to Supabase:", e);
  }
};

export const fetchAllProgressFromSupabase = async (): Promise<StudentProgress[]> => {
  if (!supabase || !isSupabaseConfigured) return [];
  try {
    const { data, error } = await supabase
      .from("student_progress")
      .select("user_id, course_id, lesson_id, score, completed");

    if (error) {
      if (error.code === "42P01" || error.message?.includes("student_progress")) {
        updateStatus({ connected: true, tableExists: false, errorMsg: "Table 'student_progress' missing in Supabase." });
      }
      return [];
    }

    updateStatus({ connected: true, tableExists: true, errorMsg: undefined });
    const map = new Map<string, QuizAttempt[]>();
    (data || []).forEach((row) => {
      if (!map.has(row.user_id)) map.set(row.user_id, []);
      map.get(row.user_id)!.push({
        courseId: row.course_id,
        topicId: row.lesson_id,
        score: row.score,
        passed: Boolean(row.completed),
      });
    });

    return Array.from(map.entries()).map(([studentId, attempts]) => ({
      studentId,
      attempts,
    }));
  } catch (e) {
    console.error("Failed to fetch all progress from Supabase:", e);
    return [];
  }
};

const pushToSupabaseKeyVal = async (key: string, data: string) => {
  if (!supabase || !isSupabaseConfigured) return;
  try {
    const fullKey = `${PREFIX}_${key}`;
    await supabase
      .from("app_state")
      .upsert({ key: fullKey, value: data }, { onConflict: "key" });
  } catch (e) {}
};

const pullFromSupabaseKeyVal = async (key: string): Promise<string | null> => {
  if (!supabase || !isSupabaseConfigured) return null;
  try {
    const fullKey = `${PREFIX}_${key}`;
    const { data } = await supabase
      .from("app_state")
      .select("value")
      .eq("key", fullKey)
      .single();
    
    return data ? data.value : null;
  } catch (e) {
    return null;
  }
};

const pushToCloud = async () => {
  if (!hasPulledOnce && activePullPromise) {
    await activePullPromise;
  }

  // Sync remaining non-relational data via app_state key-val store
  const keys = ["comments", "vedic_tools", "admin_tools", "testimonials", "author_profile", "speed_questions", "speed_attempts"];
  
  for (const key of keys) {
    const localData = localStorage.getItem(key) || "[]";
    if (isSupabaseConfigured) {
      await pushToSupabaseKeyVal(key, localData);
    }
  }
};

const pullFromCloud = async (): Promise<void> => {
  if (activePullPromise) return activePullPromise;
  const pullStartTime = Date.now();

  activePullPromise = (async () => {
    const keys = ["comments", "vedic_tools", "admin_tools", "testimonials", "author_profile", "speed_questions", "speed_attempts"];
    let hasChanges = false;

    try {
      const results = await Promise.all(
        keys.map(async (key) => {
          const lastWrite = lastWriteTimes[key] || 0;
          if (Date.now() - lastWrite < 5000) return { key, data: null };

          if (isSupabaseConfigured) {
            const supabaseVal = await pullFromSupabaseKeyVal(key);
            if (supabaseVal) {
              try {
                return { key, data: JSON.parse(supabaseVal) };
              } catch (e) {}
            }
          }
          return { key, data: null };
        })
      );

      results.forEach(({ key, data }) => {
        if (data) {
          const lastWrite = lastWriteTimes[key] || 0;
          if (lastWrite > pullStartTime) return;

          const localStr = localStorage.getItem(key);
          if (localStr !== JSON.stringify(data)) {
            localStorage.setItem(key, JSON.stringify(data));
            hasChanges = true;
          }
        }
      });

      hasPulledOnce = true;
      if (hasChanges) {
        window.dispatchEvent(new CustomEvent("db-updated"));
      }
    } catch (e) {
      console.warn("Background cloud pull failed:", e);
    }
  })();

  try {
    await activePullPromise;
  } finally {
    activePullPromise = null;
  }
};

pullFromCloud();
setInterval(pullFromCloud, 3000);

export const db = {
  pullFromCloud,

  // Courses
  getCourses: (): Course[] => {
    initDB();
    return JSON.parse(localStorage.getItem("courses") || "[]");
  },
  saveCourses: async (courses: Course[]) => {
    localStorage.setItem("courses", JSON.stringify(courses));
    markLocalWrite("courses");
    for (const c of courses) {
      await saveCourseToSupabase(c);
    }
    window.dispatchEvent(new CustomEvent("db-updated"));
  },
  addCourse: async (course: Omit<Course, "id" | "topics">): Promise<Course> => {
    const courses = db.getCourses();
    const newCourse: Course = {
      ...course,
      id: `course-${Date.now()}`,
      topics: []
    };
    courses.push(newCourse);
    localStorage.setItem("courses", JSON.stringify(courses));
    markLocalWrite("courses");
    await saveCourseToSupabase(newCourse);
    window.dispatchEvent(new CustomEvent("db-updated"));
    return newCourse;
  },
  updateCourse: async (updatedCourse: Course) => {
    const courses = db.getCourses();
    const index = courses.findIndex(c => c.id === updatedCourse.id);
    if (index !== -1) {
      courses[index] = updatedCourse;
      localStorage.setItem("courses", JSON.stringify(courses));
      markLocalWrite("courses");
      await saveCourseToSupabase(updatedCourse);
      window.dispatchEvent(new CustomEvent("db-updated"));
    }
  },
  deleteCourse: async (courseId: string) => {
    const courses = db.getCourses();
    const filtered = courses.filter(c => c.id !== courseId);
    localStorage.setItem("courses", JSON.stringify(filtered));
    markLocalWrite("courses");
    await deleteCourseFromSupabase(courseId);
    
    const students = db.getStudents();
    const updatedStudents = students.map(s => ({
      ...s,
      enrolledCourseIds: s.enrolledCourseIds.filter(id => id !== courseId)
    }));
    await db.saveStudents(updatedStudents);
    window.dispatchEvent(new CustomEvent("db-updated"));
  },

  // Students
  getStudents: (): Student[] => {
    initDB();
    const rawStudents: Student[] = JSON.parse(localStorage.getItem("students") || "[]");
    const map = new Map<string, Student>();
    const emailToIdMap = new Map<string, string>();
    
    rawStudents.forEach((s) => {
      if (!s || !s.id || !s.email) return;
      const cleanEmail = s.email.trim().toLowerCase();
      const existingId = emailToIdMap.get(cleanEmail) || (map.has(s.id) ? s.id : null);
      
      if (existingId && map.has(existingId)) {
        const existing = map.get(existingId)!;
        const enrolled = Array.from(new Set([...(existing.enrolledCourseIds || []), ...(s.enrolledCourseIds || [])]));
        map.set(existingId, {
          ...existing,
          ...s,
          id: existingId,
          email: cleanEmail,
          enrolledCourseIds: enrolled
        });
      } else {
        map.set(s.id, { ...s, email: cleanEmail });
        emailToIdMap.set(cleanEmail, s.id);
      }
    });
    return Array.from(map.values());
  },
  saveStudents: async (students: Student[]) => {
    const normalized = students.map((s) => ({
      ...s,
      email: s.email.trim().toLowerCase()
    }));
    localStorage.setItem("students", JSON.stringify(normalized));
    markLocalWrite("students");
    for (const s of normalized) {
      await saveStudentToSupabase(s);
    }
    window.dispatchEvent(new CustomEvent("db-updated"));
  },
  updateHeartbeat: async (studentId: string) => {
    await updateStudentHeartbeatInSupabase(studentId);
  },
  addStudent: async (student: Omit<Student, "id">): Promise<{ student?: Student; error?: string }> => {
    const cleanEmail = student.email.trim().toLowerCase();
    const tempStudent: Student = {
      ...student,
      email: cleanEmail,
      id: `student-${Date.now()}`
    };

    const res = await saveStudentToSupabase(tempStudent);
    if (!res.success) {
      return { error: res.error };
    }

    const students = await fetchStudentsFromSupabase();
    const addedStudent = students.find(s => s.email.toLowerCase() === cleanEmail) || {
      ...tempStudent,
      id: res.id || tempStudent.id
    };

    window.dispatchEvent(new CustomEvent("db-updated"));
    return { student: addedStudent };
  },
  updateStudent: async (updatedStudent: Student): Promise<{ success: boolean; error?: string }> => {
    const cleanEmail = updatedStudent.email.trim().toLowerCase();
    const studentToSave = { ...updatedStudent, email: cleanEmail };
    const res = await saveStudentToSupabase(studentToSave);
    if (!res.success) {
      return { success: false, error: res.error };
    }

    const students = db.getStudents();
    const index = students.findIndex((s) => s.id === updatedStudent.id || s.email.toLowerCase() === cleanEmail);
    if (index !== -1) {
      students[index] = { ...students[index], ...studentToSave };
      localStorage.setItem("students", JSON.stringify(students));
      markLocalWrite("students");
      window.dispatchEvent(new CustomEvent("db-updated"));
    }
    return { success: true };
  },
  deleteStudent: async (studentId: string) => {
    const students = db.getStudents();
    const filtered = students.filter(s => s.id !== studentId);
    localStorage.setItem("students", JSON.stringify(filtered));
    markLocalWrite("students");
    await deleteStudentFromSupabase(studentId);
    window.dispatchEvent(new CustomEvent("db-updated"));
  },

  // Local Storage Fallback Progress Methods
  getAllProgress: (): StudentProgress[] => {
    initDB();
    return JSON.parse(localStorage.getItem("progress") || "[]");
  },
  getStudentProgress: (studentId: string): StudentProgress => {
    const all = db.getAllProgress();
    let studentProg = all.find(p => p.studentId === studentId);
    if (!studentProg) {
      studentProg = { studentId, attempts: [] };
      all.push(studentProg);
    }
    return studentProg;
  },
  saveQuizAttempt: async (studentId: string, attempt: QuizAttempt) => {
    // Save directly to Supabase student_progress relational table
    await saveQuizAttemptToSupabase(studentId, attempt);

    // Update local snapshot cache
    const all = db.getAllProgress();
    let studentProg = all.find(p => p.studentId === studentId);
    if (!studentProg) {
      studentProg = { studentId, attempts: [] };
      all.push(studentProg);
    }
    
    const existingIndex = studentProg.attempts.findIndex(
      a => a.courseId === attempt.courseId && a.topicId === attempt.topicId
    );
    
    if (existingIndex !== -1) {
      const existing = studentProg.attempts[existingIndex];
      const newScore = Math.max(attempt.score ?? 0, existing.score ?? 0);
      const newPassed = attempt.passed || existing.passed || newScore >= 80;
      
      studentProg.attempts[existingIndex] = {
        ...existing,
        ...attempt,
        score: newScore,
        passed: newPassed
      };
    } else {
      studentProg.attempts.push(attempt);
    }
    
    localStorage.setItem("progress", JSON.stringify(all));
    markLocalWrite("progress");
    window.dispatchEvent(new CustomEvent("db-updated"));
  },

  // Comments / Discussion Forum
  getComments: (topicId: string): Comment[] => {
    initDB();
    const allComments: Comment[] = JSON.parse(localStorage.getItem("comments") || "[]");
    return allComments.filter(c => c.topicId === topicId);
  },
  addComment: (comment: Omit<Comment, "id" | "timestamp">): Comment => {
    initDB();
    const allComments: Comment[] = JSON.parse(localStorage.getItem("comments") || "[]");
    const newComment: Comment = {
      ...comment,
      id: `comment-${Date.now()}`,
      timestamp: new Date().toLocaleString()
    };
    allComments.push(newComment);
    localStorage.setItem("comments", JSON.stringify(allComments));
    markLocalWrite("comments");
    pushToCloud();
    return newComment;
  },

  // Vedic Tools
  getVedicTools: (): VedicTool[] => {
    initDB();
    return JSON.parse(localStorage.getItem("vedic_tools") || "[]");
  },
  saveVedicTools: (tools: VedicTool[]) => {
    localStorage.setItem("vedic_tools", JSON.stringify(tools));
    markLocalWrite("vedic_tools");
    pushToCloud();
  },
  addVedicTool: (tool: Omit<VedicTool, "id">): VedicTool => {
    const tools = db.getVedicTools();
    const newTool: VedicTool = {
      ...tool,
      id: `tool-${Date.now()}`
    };
    tools.push(newTool);
    db.saveVedicTools(tools);
    return newTool;
  },
  updateVedicTool: (updatedTool: VedicTool) => {
    const tools = db.getVedicTools();
    const index = tools.findIndex(t => t.id === updatedTool.id);
    if (index !== -1) {
      tools[index] = updatedTool;
      db.saveVedicTools(tools);
    }
  },
  deleteVedicTool: (toolId: string) => {
    const tools = db.getVedicTools();
    const filtered = tools.filter(t => t.id !== toolId);
    db.saveVedicTools(filtered);
  },

  // Admin Tools
  getAdminTools: (): AdminTool[] => {
    initDB();
    return JSON.parse(localStorage.getItem("admin_tools") || "[]");
  },
  saveAdminTools: (tools: AdminTool[]) => {
    localStorage.setItem("admin_tools", JSON.stringify(tools));
    markLocalWrite("admin_tools");
    pushToCloud();
  },
  addAdminTool: (tool: Omit<AdminTool, "id">): AdminTool => {
    const tools = db.getAdminTools();
    const newTool: AdminTool = {
      ...tool,
      id: `admin-tool-${Date.now()}`
    };
    tools.push(newTool);
    db.saveAdminTools(tools);
    return newTool;
  },
  updateAdminTool: (updatedTool: AdminTool) => {
    const tools = db.getAdminTools();
    const index = tools.findIndex(t => t.id === updatedTool.id);
    if (index !== -1) {
      tools[index] = updatedTool;
      db.saveAdminTools(tools);
    }
  },
  deleteAdminTool: (toolId: string) => {
    const tools = db.getAdminTools();
    const filtered = tools.filter(t => t.id !== toolId);
    db.saveAdminTools(filtered);
  },

  // Testimonials
  getTestimonials: (): Testimonial[] => {
    initDB();
    return JSON.parse(localStorage.getItem("testimonials") || "[]");
  },
  saveTestimonials: (testimonials: Testimonial[]) => {
    localStorage.setItem("testimonials", JSON.stringify(testimonials));
    markLocalWrite("testimonials");
    pushToCloud();
  },
  addTestimonial: (testimonial: Omit<Testimonial, "id" | "timestamp">): Testimonial => {
    const testimonials = db.getTestimonials();
    const newTestimonial: Testimonial = {
      ...testimonial,
      id: `test-${Date.now()}`,
      timestamp: new Date().toLocaleString()
    };
    testimonials.unshift(newTestimonial);
    db.saveTestimonials(testimonials);
    return newTestimonial;
  },
  deleteTestimonial: (id: string) => {
    const testimonials = db.getTestimonials();
    const filtered = testimonials.filter(t => t.id !== id);
    db.saveTestimonials(filtered);
  },

  // Author Profile
  getAuthorProfile: (): AuthorProfile => {
    initDB();
    return JSON.parse(localStorage.getItem("author_profile") || JSON.stringify(DEFAULT_AUTHOR_PROFILE));
  },
  saveAuthorProfile: (profile: AuthorProfile) => {
    localStorage.setItem("author_profile", JSON.stringify(profile));
    markLocalWrite("author_profile");
    pushToCloud();
  },

  // Speed Test Questions
  getSpeedQuestions: (ageGroup?: AgeGroup): SpeedQuestion[] => {
    initDB();
    const all: SpeedQuestion[] = JSON.parse(localStorage.getItem("speed_questions") || "[]");
    if (!all.length) {
      localStorage.setItem("speed_questions", JSON.stringify(DEFAULT_SPEED_QUESTIONS));
      return ageGroup ? DEFAULT_SPEED_QUESTIONS.filter(q => q.ageGroup === ageGroup) : DEFAULT_SPEED_QUESTIONS;
    }
    return ageGroup ? all.filter(q => q.ageGroup === ageGroup) : all;
  },

  saveSpeedQuestions: (questions: SpeedQuestion[]) => {
    localStorage.setItem("speed_questions", JSON.stringify(questions));
    markLocalWrite("speed_questions");
    pushToCloud();
  },

  addSpeedQuestion: (question: Omit<SpeedQuestion, "id">): SpeedQuestion => {
    const questions = db.getSpeedQuestions();
    const newQ: SpeedQuestion = {
      ...question,
      id: `sq-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`
    };
    questions.push(newQ);
    db.saveSpeedQuestions(questions);
    return newQ;
  },

  updateSpeedQuestion: (updated: SpeedQuestion) => {
    const questions = db.getSpeedQuestions();
    const idx = questions.findIndex(q => q.id === updated.id);
    if (idx !== -1) {
      questions[idx] = updated;
      db.saveSpeedQuestions(questions);
    }
  },

  deleteSpeedQuestion: (id: string) => {
    const questions = db.getSpeedQuestions();
    const filtered = questions.filter(q => q.id !== id);
    db.saveSpeedQuestions(filtered);
  },

  resetSpeedQuestionsToDefault: () => {
    db.saveSpeedQuestions(DEFAULT_SPEED_QUESTIONS);
  },

  // Import course quiz questions directly into the speed test question bank
  importQuestionsFromCourses: (selectedCourseIds?: string[]): { importedCount: number; ageGroupCounts: Record<AgeGroup, number> } => {
    const currentQuestions = db.getSpeedQuestions();
    const existingQuestionTexts = new Set(currentQuestions.map(q => q.question.trim().toLowerCase()));
    const allCourses = db.getCourses();
    const targetCourses = selectedCourseIds && selectedCourseIds.length > 0
      ? allCourses.filter(c => selectedCourseIds.includes(c.id))
      : allCourses;

    const ageGroupCounts: Record<AgeGroup, number> = {
      Beginners: 0,
      Primary: 0,
      Juniors: 0,
      Intermediate: 0,
      Seniors: 0,
      Open: 0
    };

    const newQuestions: SpeedQuestion[] = [];

    const mapCategoryToAgeGroup = (category: string, title: string): AgeGroup => {
      const catLower = (category || "").toLowerCase();
      const titleLower = (title || "").toLowerCase();

      if (catLower.includes("beginner") || titleLower.includes("beginner")) return "Beginners";
      if (catLower.includes("primary") || titleLower.includes("primary") || catLower.includes("grade 1") || catLower.includes("grade 2") || catLower.includes("grade 3") || catLower.includes("grade 4")) return "Primary";
      if (catLower.includes("junior") || titleLower.includes("grade 7") || titleLower.includes("grade 8") || catLower.includes("grade 7")) return "Juniors";
      if (catLower.includes("intermediate") || titleLower.includes("grade 9") || titleLower.includes("grade 10") || catLower.includes("grade 9")) return "Intermediate";
      if (catLower.includes("senior") || titleLower.includes("calculus") || catLower.includes("calculus") || titleLower.includes("grade 11") || titleLower.includes("grade 12")) return "Seniors";
      if (catLower.includes("open") || titleLower.includes("championship") || titleLower.includes("advanced")) return "Open";

      // Fallback based on text match against standard AgeGroup labels
      const found = AGE_GROUPS.find(ag => ag.id.toLowerCase() === catLower);
      return found ? found.id : "Juniors";
    };

    targetCourses.forEach(course => {
      const assignedAgeGroup = mapCategoryToAgeGroup(course.category, course.title);

      course.topics.forEach(topic => {
        (topic.quiz || []).forEach(q => {
          const cleanText = q.question.trim().toLowerCase();
          if (!existingQuestionTexts.has(cleanText) && q.options && q.options.length >= 2) {
            existingQuestionTexts.add(cleanText);
            const imported: SpeedQuestion = {
              id: `sq-imp-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
              ageGroup: assignedAgeGroup,
              question: q.question.trim(),
              options: [...q.options],
              correctAnswerIndex: typeof q.correctAnswerIndex === "number" ? q.correctAnswerIndex : 0,
              explanation: q.explanation || `Imported from course "${course.title}" (${topic.title})`,
              sourceCourseTitle: course.title,
              sourceTopicTitle: topic.title
            };
            newQuestions.push(imported);
            ageGroupCounts[assignedAgeGroup]++;
          }
        });
      });
    });

    if (newQuestions.length > 0) {
      const updated = [...currentQuestions, ...newQuestions];
      db.saveSpeedQuestions(updated);
    }

    return {
      importedCount: newQuestions.length,
      ageGroupCounts
    };
  },

  // Speed Test Attempts & Leaderboard
  getSpeedAttempts: (ageGroup?: AgeGroup): SpeedTestAttempt[] => {
    initDB();
    const all: SpeedTestAttempt[] = JSON.parse(localStorage.getItem("speed_attempts") || "[]");
    if (!all.length) {
      localStorage.setItem("speed_attempts", JSON.stringify(DEFAULT_SPEED_ATTEMPTS));
      const source = DEFAULT_SPEED_ATTEMPTS;
      return ageGroup ? source.filter(a => a.ageGroup === ageGroup) : source;
    }
    return ageGroup ? all.filter(a => a.ageGroup === ageGroup) : all;
  },

  saveSpeedAttempts: (attempts: SpeedTestAttempt[]) => {
    localStorage.setItem("speed_attempts", JSON.stringify(attempts));
    markLocalWrite("speed_attempts");
    pushToCloud();
  },

  recordSpeedAttempt: (attempt: Omit<SpeedTestAttempt, "id" | "completedAt">): SpeedTestAttempt => {
    const attempts = db.getSpeedAttempts();
    const newAttempt: SpeedTestAttempt = {
      ...attempt,
      id: `att-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      completedAt: new Date().toISOString()
    };
    attempts.unshift(newAttempt);
    db.saveSpeedAttempts(attempts);
    return newAttempt;
  },

  clearSpeedAttempts: (ageGroup?: AgeGroup) => {
    if (ageGroup) {
      const attempts = db.getSpeedAttempts();
      const filtered = attempts.filter(a => a.ageGroup !== ageGroup);
      db.saveSpeedAttempts(filtered);
    } else {
      db.saveSpeedAttempts([]);
    }
  }
};