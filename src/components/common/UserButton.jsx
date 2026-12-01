import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth";
import { resetDemoData } from "../../services/courseService";

const UserButton = () => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const onMouseDown = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onMouseDown);
    return () => document.removeEventListener("mousedown", onMouseDown);
  }, []);

  if (!user) return null;

  const handleSignOut = async () => {
    setOpen(false);
    await signOut();
    navigate("/");
  };

  const handleReset = () => {
    if (
      window.confirm(
        "Reset all demo data (accounts, enrollments, progress, new courses)?",
      )
    ) {
      resetDemoData();
      window.location.assign("/");
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="Account menu"
        className="block h-8 w-8 overflow-hidden rounded-full"
      >
        {user.imageUrl ? (
          <img
            src={user.imageUrl}
            alt=""
            className="h-full w-full object-cover"
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center bg-blue-600 text-sm font-medium text-white">
            {user.fullName.charAt(0).toUpperCase()}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-60 rounded-md border border-gray-200 bg-white p-2 text-left text-sm text-gray-600 shadow-custom-card">
          <div className="border-b border-gray-200 px-3 pb-2">
            <p className="truncate font-medium text-gray-800">
              {user.fullName}
            </p>
            <p className="truncate text-xs text-gray-500">{user.email}</p>
            <p className="mt-1 text-xs capitalize text-blue-600">{user.role}</p>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            className="mt-1 block w-full rounded px-3 py-2 text-left hover:bg-gray-100"
          >
            Sign out
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="block w-full rounded px-3 py-2 text-left text-red-500 hover:bg-gray-100"
          >
            Reset demo data
          </button>
        </div>
      )}
    </div>
  );
};

export default UserButton;
