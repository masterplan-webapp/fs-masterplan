import React, { useState, useEffect, useCallback, createContext, useContext } from 'react';
import { TRANSLATIONS } from './constants';
import { LanguageCode, Translations, LanguageContextType, Theme, ThemeContextType, AuthContextType, User } from './types';
import { auth } from './firebase';
// Fix: Updated firebase/auth imports to pre-v9 compat syntax.
// FIX: Using Firebase v9 compat libraries to fix type errors.
import firebase from 'firebase/compat/app';
import 'firebase/compat/auth';


// --- Language Context ---
const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{children: React.ReactNode}> = ({ children }) => {
    const [language, setLanguage] = useState<LanguageCode>('pt-BR');

    useEffect(() => {
        const savedLang = localStorage.getItem('language') as LanguageCode | null;
        if (savedLang && TRANSLATIONS[savedLang]) {
            setLanguage(savedLang);
        } else {
            setLanguage('pt-BR'); // Default language
        }
    }, []);

    const setLang = useCallback((lang: LanguageCode) => {
        setLanguage(lang);
        localStorage.setItem('language', lang);
    }, []);

    const t = useCallback((key: string, substitutions?: Record<string, string>): string => {
        let translation = TRANSLATIONS[language]?.[key] || TRANSLATIONS['en-US']?.[key] || key;
        if (substitutions) {
            Object.entries(substitutions).forEach(([subKey, subValue]) => {
                translation = translation.replace(`{${subKey}}`, subValue);
            });
        }
        return translation;
    }, [language]);
    

    return (
        <LanguageContext.Provider value={{ language, setLang, t }}>
            {children}
        </LanguageContext.Provider>
    );
};

export const useLanguage = (): LanguageContextType => {
    const context = useContext(LanguageContext);
    if (context === undefined) {
        throw new Error('useLanguage must be used within a LanguageProvider');
    }
    return context;
};

// --- Theme Context ---
const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{children: React.ReactNode}> = ({ children }) => {
    const theme: Theme = 'dark'; // Hardcode theme to 'dark'

    // Provide a dummy function to match the type, but it does nothing.
    const toggleTheme = useCallback(() => {}, []);

    return (
        <ThemeContext.Provider value={{ theme, toggleTheme }}>
            {children}
        </ThemeContext.Provider>
    );
};

export const useTheme = (): ThemeContextType => {
    const context = useContext(ThemeContext);
    if (context === undefined) {
        throw new Error('useTheme must be used within a ThemeProvider');
    }
    return context;
};

// --- Auth Context ---
const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{children: React.ReactNode}> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);
    
    const formatUser = (firebaseUser: firebase.User): User => {
        return {
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            displayName: firebaseUser.displayName,
            photoURL: firebaseUser.photoURL
        };
    };

    const signInWithGoogle = async () => {
        const provider = new firebase.auth.GoogleAuthProvider();
        try {
            const result = await auth.signInWithPopup(provider);
            if (result.user) {
                setUser(formatUser(result.user));
            }
        } catch (error) {
            console.error("Authentication Error", error);
            // Re-throw the error to be caught by the UI component
            throw error;
        }
    };

    const signInWithEmail = async (email: string, password: string) => {
        try {
            const result = await auth.signInWithEmailAndPassword(email, password);
             if (result.user) {
                setUser(formatUser(result.user));
            }
        } catch (error) {
            console.error("Email Sign-In Error", error);
            throw error;
        }
    };

    const signUpWithEmail = async (displayName: string, email: string, password: string) => {
        try {
            const result = await auth.createUserWithEmailAndPassword(email, password);
            if (result.user) {
                await result.user.updateProfile({ displayName });
                setUser(formatUser(result.user));
            }
        } catch (error) {
            console.error("Email Sign-Up Error", error);
            throw error;
        }
    };


    const signOut = async () => {
        await auth.signOut();
        setUser(null);
    };
    
    const updateUser = async (newDetails: Partial<User>) => {
        if (auth.currentUser) {
            try {
                await auth.currentUser.updateProfile(newDetails);
                // The onAuthStateChanged listener will automatically pick up the change and update the state
                setUser(prevUser => prevUser ? { ...prevUser, ...newDetails } : null);
            } catch (error) {
                console.error("Error updating profile: ", error);
            }
        }
    };
    
    useEffect(() => {
       const unsubscribe = auth.onAuthStateChanged((firebaseUser) => {
           if (firebaseUser) {
               if(firebaseUser) {
                   setUser(formatUser(firebaseUser));
               }
           } else {
               setUser(null);
           }
           setLoading(false);
       });
       
       return () => unsubscribe();
    },[]);

    return (
        <AuthContext.Provider value={{ user, signInWithGoogle, signInWithEmail, signUpWithEmail, signOut, loading, updateUser }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = (): AuthContextType => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};