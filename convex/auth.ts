import { mutation, query } from "./_generated/server";
import type { MutationCtx } from "./_generated/server";
import { v } from "convex/values";

// Stable salt for password hashing
const SALT = "hope-tech-salt-123456";

// Async Web Crypto hashing function compatible with Convex V8 runtime
export async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password + SALT);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

// Helper to generate a session token using Web Crypto
function generateToken(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  // Safe math fallback
  return (
    Math.random().toString(36).substring(2) +
    Math.random().toString(36).substring(2)
  );
}

// Helper to authenticate user by token
export async function getUserIdFromToken(ctx: MutationCtx | any, token: string): Promise<any | null> {
  const session = await ctx.db
    .query("sessions")
    .withIndex("by_token", (q: any) => q.eq("token", token))
    .unique();

  if (!session || session.expiresAt < Date.now()) {
    return null;
  }
  return session.userId;
}

// User registration
export const register = mutation({
  args: {
    fullName: v.string(),
    email: v.string(),
    password: v.string(),
    role: v.union(v.literal("admin"), v.literal("lecturer"), v.literal("student")),
    matricNumber: v.optional(v.string()),
    staffId: v.optional(v.string()),
    departmentId: v.optional(v.id("departments")),
    phone: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    // Check if email already exists
    const existingEmail = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", args.email))
      .unique();

    if (existingEmail) {
      throw new Error("Email already registered");
    }

    if (args.matricNumber) {
      const existingMatric = await ctx.db
        .query("users")
        .withIndex("by_matric", (q) => q.eq("matricNumber", args.matricNumber))
        .unique();
      if (existingMatric) {
        throw new Error("Matriculation number already registered");
      }
    }

    const passwordHash = await hashPassword(args.password);

    const userId = await ctx.db.insert("users", {
      fullName: args.fullName,
      email: args.email,
      passwordHash,
      role: args.role,
      matricNumber: args.matricNumber,
      staffId: args.staffId,
      departmentId: args.departmentId,
      phone: args.phone,
      createdAt: Date.now(),
    });

    return userId;
  },
});

// User login
export const login = mutation({
  args: {
    email: v.optional(v.string()),
    matricNumber: v.optional(v.string()),
    password: v.string(),
  },
  handler: async (ctx, args) => {
    let user = null;

    if (args.matricNumber) {
      // Student login using matric number (try uppercase and raw)
      const rawMatric = args.matricNumber.trim();
      const upperMatric = rawMatric.toUpperCase();

      user = await ctx.db
        .query("users")
        .withIndex("by_matric", (q) => q.eq("matricNumber", upperMatric))
        .unique();

      if (!user) {
        user = await ctx.db
          .query("users")
          .withIndex("by_matric", (q) => q.eq("matricNumber", rawMatric))
          .unique();
      }
    } else if (args.email) {
      // Admin/Lecturer login using email or staff ID
      const rawInput = args.email.trim();
      const lowerInput = rawInput.toLowerCase();

      // Try lookup by lowercase email
      user = await ctx.db
        .query("users")
        .withIndex("by_email", (q) => q.eq("email", lowerInput))
        .unique();

      // Fallback: Try lookup by staffId
      if (!user) {
        user = await ctx.db
          .query("users")
          .withIndex("by_staff", (q) => q.eq("staffId", rawInput))
          .unique();
      }

      // Fallback 2: Check if lecturer exists in lecturers table but missing from users table
      if (!user) {
        const lecturerRecord = await ctx.db
          .query("lecturers")
          .withIndex("by_email", (q) => q.eq("email", lowerInput))
          .unique();

        if (lecturerRecord) {
          const defaultHash = await hashPassword("password123");
          const newUserId = await ctx.db.insert("users", {
            fullName: lecturerRecord.name,
            email: lecturerRecord.email,
            passwordHash: defaultHash,
            role: "lecturer",
            departmentId: lecturerRecord.departmentId,
            phone: lecturerRecord.phone,
            createdAt: Date.now(),
          });
          await ctx.db.patch(lecturerRecord._id, { userId: newUserId });
          user = await ctx.db.get(newUserId);
        }
      }
    }

    if (!user) {
      return { success: false, error: "Invalid credentials" };
    }

    const inputHash = await hashPassword(args.password);
    if (user.passwordHash !== inputHash) {
      return { success: false, error: "Invalid credentials" };
    }

    // Create session token
    const token = generateToken();
    const expiresAt = Date.now() + 1000 * 60 * 60 * 24 * 30; // 30 days expiry

    await ctx.db.insert("sessions", {
      userId: user._id,
      token,
      expiresAt,
    });

    return {
      success: true,
      token,
      role: user.role,
      userId: user._id,
      fullName: user.fullName,
    };
  },
});

// User logout
export const logout = mutation({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    const session = await ctx.db
      .query("sessions")
      .withIndex("by_token", (q) => q.eq("token", args.token))
      .unique();

    if (session) {
      await ctx.db.delete(session._id);
    }

    return { success: true };
  },
});

// Retrieve logged-in user profile
export const me = query({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    const session = await ctx.db
      .query("sessions")
      .withIndex("by_token", (q) => q.eq("token", args.token))
      .unique();

    if (!session || session.expiresAt < Date.now()) {
      return null;
    }

    const user = await ctx.db.get(session.userId);
    if (!user) return null;

    let deptName = "Unknown";
    let deptCode = "N/A";
    if (user.departmentId) {
      const dept = await ctx.db.get(user.departmentId);
      if (dept) {
        deptName = dept.name;
        deptCode = dept.code;
      }
    }

    let levelName = "N/A";
    if (user.levelId) {
      const lvl = await ctx.db.get(user.levelId);
      if (lvl) {
        levelName = lvl.levelName;
      }
    }

    const { passwordHash, ...userProfile } = user;
    return {
      ...userProfile,
      departmentName: deptName,
      departmentCode: deptCode,
      levelName,
    };
  },
});

// Database Seeding script
export const seedUsers = mutation({
  args: {},
  handler: async (ctx) => {
    // 1. Check if admin exists
    const admin = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", "admin@hope.edu.ng"))
      .unique();

    if (!admin) {
      const hash = await hashPassword("password123");
      await ctx.db.insert("users", {
        fullName: "System Administrator",
        email: "admin@hope.edu.ng",
        passwordHash: hash,
        role: "admin",
        createdAt: Date.now(),
      });
    }

    // 2. Check if default lecturer exists
    const lecturer = await ctx.db
      .query("users")
      .withIndex("by_email", (q) => q.eq("email", "john.doe@hope.edu.ng"))
      .unique();

    if (!lecturer) {
      const hash = await hashPassword("password123");
      await ctx.db.insert("users", {
        fullName: "Dr. John Doe",
        email: "john.doe@hope.edu.ng",
        passwordHash: hash,
        role: "lecturer",
        staffId: "HTU/LCT/15/0032",
        phone: "0803 456 7890",
        createdAt: Date.now(),
      });
    }

    // 3. Check if default student exists
    const student = await ctx.db
      .query("users")
      .withIndex("by_matric", (q) => q.eq("matricNumber", "HTU/CSC/21/0456"))
      .unique();

    if (!student) {
      const hash = await hashPassword("password123");
      await ctx.db.insert("users", {
        fullName: "Daniel Johnson",
        email: "daniel.johnson@hope.edu.ng",
        passwordHash: hash,
        role: "student",
        matricNumber: "HTU/CSC/21/0456",
        phone: "0803 123 4567",
        createdAt: Date.now(),
      });
    }

    // 4. Check if numeric-format student exists (e.g. 032520019)
    const numericStudent = await ctx.db
      .query("users")
      .withIndex("by_matric", (q) => q.eq("matricNumber", "032520019"))
      .unique();

    if (!numericStudent) {
      const hash = await hashPassword("password123");
      await ctx.db.insert("users", {
        fullName: "Amina Bello",
        email: "amina.bello@hope.edu.ng",
        passwordHash: hash,
        role: "student",
        matricNumber: "032520019",
        phone: "0803 987 6543",
        createdAt: Date.now(),
      });
    }

    // 5. Seed Notices
    const existingNotices = await ctx.db.query("notices").first();
    if (!existingNotices) {
      const noticesData = [
        {
          title: "Department Meeting",
          content: "There will be a department meeting on 22nd May 2024 at 2:00 PM in the HOD's office. All faculty members are expected to attend.",
          category: "Department" as const,
          createdAt: Date.now() - 1000 * 60 * 60 * 2, // 2 hours ago
        },
        {
          title: "Exam Timetable Released",
          content: "Check the exam timetable for this semester. First Semester Examination starts June 10, 2024.",
          category: "Exams" as const,
          createdAt: Date.now() - 1000 * 60 * 60 * 24, // 1 day ago
        },
        {
          title: "New Course Registration",
          content: "Course registration for next semester begins on May 27. Make sure to complete all advisor approvals.",
          category: "Academic" as const,
          createdAt: Date.now() - 1000 * 60 * 60 * 24 * 3, // 3 days ago
        },
        {
          title: "Holiday Announcement",
          content: "The school will be closed on May 30 for youth day celebrations.",
          category: "General" as const,
          createdAt: Date.now() - 1000 * 60 * 60 * 24 * 5, // 5 days ago
        },
        {
          title: "Exam Supervision",
          content: "You are scheduled to supervise the examination on 25th May 2024. Report to the dean's office for details.",
          category: "Academic" as const,
          createdAt: Date.now() - 1000 * 60 * 60 * 24 * 2, // 2 days ago
        },
        {
          title: "Result Submission",
          content: "Submit all continuous assessment scores before 27th May 2024.",
          category: "Academic" as const,
          createdAt: Date.now() - 1000 * 60 * 60 * 24 * 4, // 4 days ago
        },
      ];

      for (const notice of noticesData) {
        await ctx.db.insert("notices", notice);
      }
    }

    // 6. Seed Exams
    const coursesList = await ctx.db.query("courses").collect();
    if (coursesList.length > 0) {
      const existingExams = await ctx.db.query("exams").first();
      if (!existingExams) {
        for (const c of coursesList) {
          let dateText = "10 JUN";
          let timeText = "9:00 AM - 12:00 PM";
          let venue = "Exam Hall 1";
          if (c.code.includes("301") || c.code.includes("201")) {
            dateText = "12 JUN";
            timeText = "1:00 PM - 4:00 PM";
            venue = "Exam Hall 2";
          } else if (c.code.includes("302")) {
            dateText = "14 JUN";
            venue = "Exam Hall 1";
          } else if (c.code.includes("303")) {
            dateText = "18 JUN";
            timeText = "1:00 PM - 4:00 PM";
            venue = "Exam Hall 3";
          }
          await ctx.db.insert("exams", {
            courseId: c._id,
            dateText,
            timeText,
            venue,
            levelId: c.levelId,
            session: "2023/2024 Session",
          });
        }
      }
    }

    // Sync all lecturers in lecturers table to users table so all 4 lecturers can log in
    const allLecturers = await ctx.db.query("lecturers").collect();
    for (const lec of allLecturers) {
      const cleanEmail = lec.email.trim().toLowerCase();
      const existingUser = await ctx.db
        .query("users")
        .withIndex("by_email", (q) => q.eq("email", cleanEmail))
        .unique();

      if (!existingUser) {
        const defaultHash = await hashPassword("password123");
        const newUserId = await ctx.db.insert("users", {
          fullName: lec.name,
          email: cleanEmail,
          passwordHash: defaultHash,
          role: "lecturer",
          departmentId: lec.departmentId,
          phone: lec.phone,
          createdAt: Date.now(),
        });
        await ctx.db.patch(lec._id, { userId: newUserId });
      } else if (!lec.userId) {
        await ctx.db.patch(lec._id, { userId: existingUser._id });
      }
    }

    // Seed in-app notifications
    const allUsers = await ctx.db.query("users").collect();
    for (const u of allUsers) {
      const existingNotif = await ctx.db
        .query("notifications")
        .withIndex("by_user", (q) => q.eq("userId", u._id))
        .first();

      if (!existingNotif) {
        if (u.role === "student") {
          await ctx.db.insert("notifications", {
            userId: u._id,
            title: "Welcome to Smart Timetable",
            message: "Your student dashboard has been successfully set up. You can now access schedules and notices.",
            isRead: false,
            createdAt: Date.now(),
          });
          await ctx.db.insert("notifications", {
            userId: u._id,
            title: "Timetable Release Notice",
            message: "The First Semester 2023/2024 academic timetable has been published.",
            isRead: false,
            createdAt: Date.now() - 1000 * 60 * 60, // 1 hour ago
          });
        } else if (u.role === "lecturer") {
          await ctx.db.insert("notifications", {
            userId: u._id,
            title: "Welcome to Smart Timetable",
            message: "Your teaching availability matrix and allocated courses are now active.",
            isRead: false,
            createdAt: Date.now(),
          });
        }
      }
    }

    return { success: true, message: "Standard admin, lecturer, student, notices, exams, and notifications seeded successfully." };
  },
});

// User password change endpoint
export const changePassword = mutation({
  args: {
    token: v.string(),
    oldPassword: v.string(),
    newPassword: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getUserIdFromToken(ctx, args.token);
    if (!userId) {
      throw new Error("Unauthenticated request");
    }
    const user = await ctx.db
      .query("users")
      .filter((q) => q.eq(q.field("_id"), userId))
      .unique();
    if (!user) {
      throw new Error("User record not found");
    }

    const oldHash = await hashPassword(args.oldPassword);
    if (user.passwordHash !== oldHash) {
      throw new Error("Incorrect current password");
    }

    const newHash = await hashPassword(args.newPassword);
    await ctx.db.patch(user._id, {
      passwordHash: newHash,
    });

    await ctx.db.insert("notifications", {
      userId: user._id,
      title: "Security Alert",
      message: "Your login password was successfully changed.",
      isRead: false,
      createdAt: Date.now(),
    });

    return { success: true };
  },
});
