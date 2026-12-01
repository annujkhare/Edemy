import { assets, dummyCourses } from "../assets/assets";

const VIDEO_IDS = [
  "PkZNo7MFNFg",
  "rfscVS0vtbw",
  "pQN-pnXPaVg",
  "G3e-cpL7ofc",
  "i_LwzRVP7bg",
  "qz0aGYrrlhU",
];

const COURSE_IDS = [
  "course_js",
  "course_python",
  "course_webdev",
  "course_datascience",
];

const THUMBNAILS = [
  assets.course_1_thumbnail,
  assets.course_2_thumbnail,
  assets.course_3_thumbnail,
  assets.course_4_thumbnail,
];

export const DEMO_EDUCATOR_EMAIL = "educator@demo.com";
export const DEMO_STUDENT_EMAIL = "student@demo.com";

export const seedUsers = [
  {
    id: "u_educator",
    fullName: "Demo Educator",
    email: DEMO_EDUCATOR_EMAIL,
    imageUrl: assets.profile_img,
    role: "educator",
  },
  {
    id: "u_student",
    fullName: "Demo Student",
    email: DEMO_STUDENT_EMAIL,
    imageUrl: assets.profile_img2,
    role: "student",
  },
  {
    id: "u_donald",
    fullName: "Donald Jackman",
    email: "donald@demo.com",
    imageUrl: assets.profile_img_1,
    role: "student",
  },
  {
    id: "u_richard",
    fullName: "Richard Nelson",
    email: "richard@demo.com",
    imageUrl: assets.profile_img_2,
    role: "student",
  },
  {
    id: "u_james",
    fullName: "James Washington",
    email: "james@demo.com",
    imageUrl: assets.profile_img_3,
    role: "student",
  },
];

let videoCursor = 0;

export const seedCourses = dummyCourses.map((course, index) => ({
  ...course,
  _id: COURSE_IDS[index],
  courseThumbnail: THUMBNAILS[index],
  educator: "u_educator", // educator user id, resolved to an object by the service
  createdAt: new Date(2026, 8, 1 + index * 6).toISOString(),
  courseContent: course.courseContent.map((chapter) => ({
    ...chapter,
    chapterContent: chapter.chapterContent.map((lecture) => ({
      ...lecture,
      // dummy durations were 600-900 (read as minutes => 10-15 hours per lecture)
      lectureDuration: Math.max(5, Math.round(lecture.lectureDuration / 60)),
      lectureUrl: `https://youtu.be/${VIDEO_IDS[videoCursor++ % VIDEO_IDS.length]}`,
    })),
  })),
}));

const date = (month, day) => new Date(2026, month, day).toISOString();

export const seedEnrollments = [
  { courseId: "course_js", studentId: "u_donald", purchaseDate: date(8, 10) },
  {
    courseId: "course_python",
    studentId: "u_donald",
    purchaseDate: date(8, 14),
  },
  {
    courseId: "course_webdev",
    studentId: "u_richard",
    purchaseDate: date(8, 20),
  },
  { courseId: "course_js", studentId: "u_james", purchaseDate: date(9, 2) },
  {
    courseId: "course_datascience",
    studentId: "u_james",
    purchaseDate: date(9, 5),
  },
  { courseId: "course_js", studentId: "u_student", purchaseDate: date(9, 12) },
];
