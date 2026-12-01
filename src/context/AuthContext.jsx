import PropTypes from "prop-types";
import { createContext, useCallback, useMemo, useState } from "react";
import * as authService from "../services/authService";

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => authService.getSessionUser());
  const [showSignIn, setShowSignIn] = useState(false);

  const openSignIn = useCallback(() => setShowSignIn(true), []);
  const closeSignIn = useCallback(() => setShowSignIn(false), []);

  const signIn = useCallback(async (credentials) => {
    const signedInUser = await authService.signIn(credentials);
    setUser(signedInUser);
    setShowSignIn(false);
    return signedInUser;
  }, []);

  const signOut = useCallback(async () => {
    await authService.signOut();
    setUser(null);
  }, []);

  const becomeEducator = useCallback(async () => {
    if (!user) return null;
    const updated = await authService.becomeEducator(user.id);
    setUser(updated);
    return updated;
  }, [user]);

  const value = useMemo(
    () => ({
      user,
      showSignIn,
      openSignIn,
      closeSignIn,
      signIn,
      signOut,
      becomeEducator,
    }),
    [
      user,
      showSignIn,
      openSignIn,
      closeSignIn,
      signIn,
      signOut,
      becomeEducator,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

AuthProvider.propTypes = {
  children: PropTypes.node.isRequired,
};
