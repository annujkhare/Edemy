export const getYouTubeId = (url = "") => {
  const match = url.match(/(?:youtu\.be\/|[?&]v=|embed\/|shorts\/)([\w-]{11})/);
  if (match) return match[1];
  return url.trim().split("?")[0].split("/").pop();
};
