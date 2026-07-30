import { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, GithubAuthProvider } from 'firebase/auth';
import { auth, googleProvider, githubProvider } from './firebase';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [githubAccessToken, setGithubAccessToken] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (!currentUser) {
        setGithubAccessToken(null);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const loginWithGoogle = async () => {
    try {
      setGithubAccessToken(null);
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error("Google login xatosi:", error);
    }
  };

  const loginWithGitHub = async () => {
    try {
      const result = await signInWithPopup(auth, githubProvider);
      const credential = GithubAuthProvider.credentialFromResult(result);
      const token = credential?.accessToken || null;
      setGithubAccessToken(token);
    } catch (error) {
      console.error("GitHub login xatosi:", error);
    }
  };

  const logout = async () => {
    try {
      setGithubAccessToken(null);
      await signOut(auth);
    } catch (error) {
      console.error("Chiqish xatosi:", error);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, githubAccessToken, loginWithGoogle, loginWithGitHub, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}