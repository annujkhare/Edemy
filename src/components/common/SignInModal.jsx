import { useState } from "react";
import { toast } from "react-toastify";
import { assets } from "../../assets/assets";
import { useAuth } from "../../hooks/useAuth";
import { DEMO_EDUCATOR_EMAIL, DEMO_STUDENT_EMAIL } from "../../data/seed";

const SignInModal = () => {
  const { showSignIn, closeSignIn, signIn } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");

  if (!showSignIn) return null;

  const handleSignIn = async (credentials) => {
    try {
      const user = await signIn(credentials);
      toast.success(`Welcome, ${user.fullName}!`);
      setName("");
      setEmail("");
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleSignIn({ name, email });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-gray-800/50 px-4"
      onMouseDown={(e) => e.target === e.currentTarget && closeSignIn()}
    >
      <div className="relative w-full max-w-sm rounded-lg bg-white p-6 text-gray-700 shadow-custom-card">
        <img
          onClick={closeSignIn}
          src={assets.cross_icon}
          alt="Close"
          className="absolute right-4 top-4 w-4 cursor-pointer"
        />
        <h2 className="text-xl font-semibold text-gray-800">
          Sign in to Edemy
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          Demo mode: accounts are stored in this browser only.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 flex flex-col gap-3">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full name (optional)"
            className="rounded border border-gray-400 px-3 py-2 outline-none"
          />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email address"
            required
            className="rounded border border-gray-400 px-3 py-2 outline-none"
          />
          <button
            type="submit"
            className="rounded bg-blue-600 py-2.5 font-medium text-white"
          >
            Continue
          </button>
        </form>

        <div className="my-4 flex items-center gap-3 text-xs text-gray-400">
          <div className="h-px flex-1 bg-gray-300" />
          or try a demo account
          <div className="h-px flex-1 bg-gray-300" />
        </div>

        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => handleSignIn({ email: DEMO_STUDENT_EMAIL })}
            className="flex-1 rounded border border-blue-600 py-2 text-sm text-blue-600"
          >
            Demo Student
          </button>
          <button
            type="button"
            onClick={() => handleSignIn({ email: DEMO_EDUCATOR_EMAIL })}
            className="flex-1 rounded border border-blue-600 py-2 text-sm text-blue-600"
          >
            Demo Educator
          </button>
        </div>
      </div>
    </div>
  );
};

export default SignInModal;
