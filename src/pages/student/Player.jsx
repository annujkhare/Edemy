import { useContext, useEffect, useState, useCallback } from "react";
import { AppContext } from "../../context/AppContext";
import YouTube from "react-youtube";
import { assets } from "../../assets/assets";
import { useParams } from "react-router-dom";
import humanizeDuration from "humanize-duration";
import * as courseService from "../../services/courseService";
import { getYouTubeId } from "../../utils/youtube";
import { toast } from "react-toastify";
import Rating from "../../components/student/Rating";
import Footer from "../../components/student/Footer";
import Loading from "../../components/student/Loading";

const Player = () => {
  const {
    enrolledCourses,
    enrolledLoaded,
    calculateChapterTime,
    userData,
    navigate,
    fetchUserEnrolledCourses,
    fetchAllCourses,
  } = useContext(AppContext);
  const userId = userData?._id;

  const { courseId } = useParams();
  const [courseData, setCourseData] = useState(null);
  const [progressData, setProgressData] = useState(null);
  const [openSections, setOpenSections] = useState({});
  const [playerData, setPlayerData] = useState(null);
  const [initialRating, setInitialRating] = useState(0);

  const getCourseData = useCallback(() => {
    const course = enrolledCourses.find((course) => course._id === courseId);

    if (course) {
      setCourseData(course);

      const userRating = course.courseRatings.find(
        (item) => item.userId === userData?._id,
      );

      if (userRating) {
        setInitialRating(userRating.rating);
      }
    }
  }, [enrolledCourses, courseId, userData?._id]);

  const toggleSection = (index) => {
    setOpenSections((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  useEffect(() => {
    if (enrolledCourses.length > 0) {
      getCourseData();
    }
  }, [enrolledCourses, getCourseData]);

  useEffect(() => {
    if (!enrolledLoaded) return;

    if (!userId) {
      navigate("/");
    } else if (!enrolledCourses.some((course) => course._id === courseId)) {
      toast.warn("Enroll in this course to start learning");
      navigate("/course/" + courseId);
    }
  }, [enrolledLoaded, userId, enrolledCourses, courseId, navigate]);

  const getCourseProgress = useCallback(async () => {
    if (!userId) return;

    try {
      setProgressData(await courseService.getCourseProgress(userId, courseId));
    } catch (error) {
      toast.error(error.message);
    }
  }, [userId, courseId]);

  const markLectureAsCompleted = async (lectureId) => {
    try {
      const { alreadyCompleted } = await courseService.markLectureComplete(
        userId,
        courseId,
        lectureId,
      );

      if (alreadyCompleted) {
        toast.info("Lecture already completed");
      } else {
        toast.success("Lecture marked as completed");
        getCourseProgress();
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleRate = async (rating) => {
    try {
      await courseService.rateCourse(userId, courseId, rating);
      toast.success("Rating added");
      await Promise.all([fetchUserEnrolledCourses(), fetchAllCourses()]);
    } catch (error) {
      toast.error(error.message);
    }
  };

  useEffect(() => {
    getCourseProgress();
  }, [getCourseProgress]);

  return courseData ? (
    <>
      <div className="p-4 sm:p-10 flex flex-col-reverse md:grid md:grid-cols-2 gap-10 md:px-36">
        <div className=" text-gray-800">
          <h2 className="text-xl font-semibold">Course Structure</h2>
          <div className="pt-5">
            {courseData &&
              courseData.courseContent.map((chapter, index) => (
                <div
                  key={index}
                  className="border border-gray-300 bg-white mb-2 rounded"
                >
                  <div
                    className="flex items-center justify-between px-4 py-3 cursor-pointer select-none"
                    onClick={() => toggleSection(index)}
                  >
                    <div className="flex items-center gap-2">
                      <img
                        src={assets.down_arrow_icon}
                        alt="arrow icon"
                        className={`transform transition-transform ${openSections[index] ? "rotate-180" : ""}`}
                      />
                      <p className="font-medium md:text-base text-sm">
                        {chapter.chapterTitle}
                      </p>
                    </div>
                    <p className="text-sm md:text-default">
                      {chapter.chapterContent.length} lectures -{" "}
                      {calculateChapterTime(chapter)}
                    </p>
                  </div>

                  <div
                    className={`overflow-hidden transition-all duration-300 ${openSections[index] ? "max-h-96" : "max-h-0"}`}
                  >
                    <ul className="list-disc md:pl-10 pl-4 pr-4 py-2 text-gray-600 border-t border-gray-300">
                      {chapter.chapterContent.map((lecture, i) => (
                        <li key={i} className="flex items-start gap-2 py-1">
                          <img
                            src={
                              progressData &&
                              progressData.lectureCompleted.includes(
                                lecture.lectureId,
                              )
                                ? assets.blue_tick_icon
                                : assets.play_icon
                            }
                            alt="bullet icon"
                            className="w-4 h-4 mt-1"
                          />
                          <div className="flex items-center justify-between w-full text-gray-800 text-xs md:text-default">
                            <p>{lecture.lectureTitle}</p>
                            <div className="flex gap-2">
                              {lecture.lectureUrl && (
                                <p
                                  onClick={() =>
                                    setPlayerData({
                                      ...lecture,
                                      chapter: index + 1,
                                      lecture: i + 1,
                                    })
                                  }
                                  className="text-blue-500 cursor-pointer"
                                >
                                  Watch
                                </p>
                              )}
                              <p>
                                {humanizeDuration(
                                  lecture.lectureDuration * 60 * 1000,
                                  { units: ["h", "m"] },
                                )}
                              </p>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
          </div>

          <div className=" flex items-center gap-2 py-3 mt-10">
            <h1 className="text-xl font-bold">Rate this Course:</h1>
            <Rating initialRating={initialRating} onRate={handleRate} />
          </div>
        </div>

        <div className="md:mt-10">
          {playerData ? (
            <div>
              <YouTube
                iframeClassName="w-full aspect-video"
                videoId={getYouTubeId(playerData.lectureUrl)}
              />
              <div className="flex justify-between items-center mt-1">
                <p className="text-xl ">
                  {playerData.chapter}.{playerData.lecture}{" "}
                  {playerData.lectureTitle}
                </p>
                <button
                  onClick={() => markLectureAsCompleted(playerData.lectureId)}
                  className="text-blue-600"
                >
                  {progressData &&
                  progressData.lectureCompleted.includes(playerData.lectureId)
                    ? "Completed"
                    : "Mark Complete"}
                </button>
              </div>
            </div>
          ) : (
            <img src={courseData ? courseData.courseThumbnail : ""} alt="" />
          )}
        </div>
      </div>
      <Footer />
    </>
  ) : (
    <Loading />
  );
};

export default Player;
