import { read, write, clearAll } from "./storage";
import { getUsers } from "./authService";
import { seedCourses, seedEnrollments } from "../data/seed";

const storageError = () =>
  new Error(
    "Browser storage is full. Try a smaller thumbnail or reset demo data.",
  );

const discountedPrice = (course) =>
  course.coursePrice - (course.discount * course.coursePrice) / 100;

const allEnrollments = () => [...seedEnrollments, ...read("enrollments", [])];

const hydrateCourses = () => {
  const users = getUsers();
  const enrollments = allEnrollments();
  const ratingOverrides = read("ratings", {});

  return [...seedCourses, ...read("courses", [])].map((course) => {
    const overrides = ratingOverrides[course._id] || {};
    const educator = users.find((user) => user.id === course.educator);

    return {
      ...course,
      educator: educator
        ? {
            _id: educator.id,
            name: educator.fullName,
            imageUrl: educator.imageUrl,
          }
        : { _id: course.educator, name: "Unknown Educator", imageUrl: "" },
      courseRatings: [
        ...course.courseRatings.filter((r) => !(r.userId in overrides)),
        ...Object.entries(overrides).map(([userId, rating]) => ({
          userId,
          rating,
        })),
      ],
      enrolledStudents: enrollments
        .filter((e) => e.courseId === course._id)
        .map((e) => e.studentId),
    };
  });
};

export const getAllCourses = async () =>
  hydrateCourses().filter((course) => course.isPublished);

export const getCourseById = async (courseId) => {
  const course = hydrateCourses().find((c) => c._id === courseId);
  if (!course) throw new Error("Course not found");
  return course;
};

export const getEnrolledCourses = async (userId) => {
  const courses = hydrateCourses();
  return allEnrollments()
    .filter((e) => e.studentId === userId)
    .map((e) => courses.find((c) => c._id === e.courseId))
    .filter(Boolean);
};

export const enrollInCourse = async (userId, courseId) => {
  if (!userId) throw new Error("Please sign in first");
  if (!hydrateCourses().some((c) => c._id === courseId)) {
    throw new Error("Course not found");
  }
  if (
    allEnrollments().some(
      (e) => e.studentId === userId && e.courseId === courseId,
    )
  ) {
    throw new Error("Already enrolled");
  }

  const stored = read("enrollments", []);
  const entry = {
    courseId,
    studentId: userId,
    purchaseDate: new Date().toISOString(),
  };
  if (!write("enrollments", [...stored, entry])) throw storageError();
};

const progressKey = (userId, courseId) => `${userId}:${courseId}`;

export const getCourseProgress = async (userId, courseId) => ({
  courseId,
  lectureCompleted: read("progress", {})[progressKey(userId, courseId)] || [],
});

export const markLectureComplete = async (userId, courseId, lectureId) => {
  const progress = read("progress", {});
  const key = progressKey(userId, courseId);
  const completed = progress[key] || [];

  if (completed.includes(lectureId)) {
    return { alreadyCompleted: true };
  }
  if (!write("progress", { ...progress, [key]: [...completed, lectureId] })) {
    throw storageError();
  }
  return { alreadyCompleted: false };
};

export const rateCourse = async (userId, courseId, rating) => {
  if (!(rating >= 1 && rating <= 5)) throw new Error("Invalid rating");
  if (
    !allEnrollments().some(
      (e) => e.studentId === userId && e.courseId === courseId,
    )
  ) {
    throw new Error("Enroll in the course before rating it");
  }

  const ratings = read("ratings", {});
  const updated = {
    ...ratings,
    [courseId]: { ...(ratings[courseId] || {}), [userId]: rating },
  };
  if (!write("ratings", updated)) throw storageError();
};

export const getEducatorCourses = async (educatorId) =>
  hydrateCourses().filter((course) => course.educator._id === educatorId);

export const getEnrolledStudents = async (educatorId) => {
  const courses = hydrateCourses().filter((c) => c.educator._id === educatorId);
  const users = getUsers();

  return allEnrollments()
    .map((enrollment) => {
      const course = courses.find((c) => c._id === enrollment.courseId);
      const student = users.find((u) => u.id === enrollment.studentId);
      if (!course || !student) return null;
      return {
        student: {
          _id: student.id,
          name: student.fullName,
          imageUrl: student.imageUrl,
        },
        courseTitle: course.courseTitle,
        purchaseDate: enrollment.purchaseDate,
      };
    })
    .filter(Boolean)
    .sort((a, b) => new Date(b.purchaseDate) - new Date(a.purchaseDate));
};

export const getEducatorDashboard = async (educatorId) => {
  const courses = await getEducatorCourses(educatorId);
  const enrolledStudentsData = await getEnrolledStudents(educatorId);

  return {
    totalCourses: courses.length,
    totalEarnings: courses.reduce(
      (sum, course) =>
        sum + course.enrolledStudents.length * discountedPrice(course),
      0,
    ),
    enrolledStudentsData,
  };
};

export const createCourse = async (
  educatorId,
  courseData,
  thumbnailDataUrl,
) => {
  const course = {
    ...courseData,
    courseContent: courseData.courseContent.map((chapter) => {
      const { collapsed, ...rest } = chapter;
      return rest;
    }),
    _id: `course_${Date.now().toString(36)}`,
    educator: educatorId,
    courseThumbnail: thumbnailDataUrl,
    isPublished: true,
    courseRatings: [],
    createdAt: new Date().toISOString(),
  };

  if (!write("courses", [...read("courses", []), course])) throw storageError();
  return course;
};

export const resetDemoData = () => clearAll();
