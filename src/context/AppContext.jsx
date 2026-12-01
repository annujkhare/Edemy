import PropTypes from "prop-types";
import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import humanizeDuration from "humanize-duration";
import { useAuth } from "../hooks/useAuth";
import { getAllCourses, getEnrolledCourses } from "../services/courseService";

export const AppContext = createContext(null);

export const AppContextProvider = ({ children }) => {
  const currency = import.meta.env.VITE_CURRENCY || "$";

  const navigate = useNavigate();
  const { user } = useAuth();
  const userId = user?.id;

  const [allCourses, setAllCourses] = useState([]);
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [enrolledLoaded, setEnrolledLoaded] = useState(false);

  const isEducator = user?.role === "educator";

  // Fetch All Courses
  const fetchAllCourses = useCallback(async () => {
    try {
      setAllCourses(await getAllCourses());
    } catch (error) {
      toast.error(error.message);
    }
  }, []);

  // Fetch User Enrolled Courses (most recent first)
  const fetchUserEnrolledCourses = useCallback(async () => {
    if (!userId) {
      setEnrolledCourses([]);
      setEnrolledLoaded(true);
      return;
    }

    try {
      const courses = await getEnrolledCourses(userId);
      setEnrolledCourses([...courses].reverse());
    } catch (error) {
      toast.error(error.message);
    } finally {
      setEnrolledLoaded(true);
    }
  }, [userId]);

  // Calculate Course Chapter Time
  const calculateChapterTime = (chapter) => {
    let time = 0;

    chapter.chapterContent.forEach((lecture) => {
      time += Number(lecture.lectureDuration) || 0;
    });

    return humanizeDuration(time * 60 * 1000, {
      units: ["h", "m"],
    });
  };

  // Calculate Course Duration
  const calculateCourseDuration = (course) => {
    let time = 0;

    course.courseContent.forEach((chapter) => {
      chapter.chapterContent.forEach((lecture) => {
        time += Number(lecture.lectureDuration) || 0;
      });
    });

    return humanizeDuration(time * 60 * 1000, {
      units: ["h", "m"],
    });
  };

  // Calculate Rating
  const calculateRating = (course) => {
    if (course.courseRatings.length === 0) {
      return 0;
    }

    let totalRating = 0;

    course.courseRatings.forEach((rating) => {
      totalRating += rating.rating;
    });

    return Math.floor(totalRating / course.courseRatings.length);
  };

  // Calculate Number of Lectures
  const calculateNoOfLectures = (course) => {
    let totalLectures = 0;

    course.courseContent.forEach((chapter) => {
      if (Array.isArray(chapter.chapterContent)) {
        totalLectures += chapter.chapterContent.length;
      }
    });

    return totalLectures;
  };

  // Fetch All Courses on Mount
  useEffect(() => {
    fetchAllCourses();
  }, [fetchAllCourses]);

  // Reload enrolled courses whenever the signed-in user changes
  useEffect(() => {
    setEnrolledLoaded(false);
    fetchUserEnrolledCourses();
  }, [fetchUserEnrolledCourses]);

  // Same shape the pages used to get from the backend's /api/user/data
  const userData = useMemo(
    () =>
      user
        ? {
            ...user,
            _id: user.id,
            name: user.fullName,
            enrolledCourses: enrolledCourses.map((course) => course._id),
          }
        : null,
    [user, enrolledCourses],
  );

  // Context Values
  const value = {
    currency,
    navigate,
    userData,
    allCourses,
    fetchAllCourses,
    enrolledCourses,
    enrolledLoaded,
    fetchUserEnrolledCourses,
    calculateChapterTime,
    calculateCourseDuration,
    calculateRating,
    calculateNoOfLectures,
    isEducator,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

// PropTypes
AppContextProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

// Default Export
export default AppContext;
