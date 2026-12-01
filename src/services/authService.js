import { read, write, remove } from "./storage";
import { seedUsers } from "../data/seed";

export const getUsers = () => {
  const roles = read("roles", {});
  return [...seedUsers, ...read("users", [])].map((user) =>
    roles[user.id] ? { ...user, role: roles[user.id] } : user,
  );
};

export const getSessionUser = () => {
  const id = read("session", null);
  return id ? getUsers().find((user) => user.id === id) || null : null;
};

export const signIn = async ({ email, name }) => {
  const cleanEmail = (email || "").trim().toLowerCase();

  if (!/^\S+@\S+\.\S+$/.test(cleanEmail)) {
    throw new Error("Please enter a valid email address");
  }

  const existing = getUsers().find((user) => user.email === cleanEmail);

  if (existing) {
    write("session", existing.id);
    return existing;
  }

  const user = {
    id: `u_${Date.now().toString(36)}`,
    fullName: (name || "").trim() || cleanEmail.split("@")[0],
    email: cleanEmail,
    imageUrl: "",
    role: "student",
  };

  if (!write("users", [...read("users", []), user])) {
    throw new Error("Could not save your account (browser storage is full)");
  }
  write("session", user.id);
  return user;
};

export const signOut = async () => {
  remove("session");
};

export const becomeEducator = async (userId) => {
  write("roles", { ...read("roles", {}), [userId]: "educator" });
  return getUsers().find((user) => user.id === userId) || null;
};
