import { initializeApp } from "firebase/app";
import { 
  getAuth, 
  signInWithPopup, 
  GoogleAuthProvider, 
  onAuthStateChanged, 
  signOut,
  User 
} from "firebase/auth";
import firebaseConfig from "../firebase-applet-config.json";

// Initialize the single Firebase instance safely
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

const provider = new GoogleAuthProvider();
// We add Google Keep API scopes and Google Tasks scopes
provider.addScope("https://www.googleapis.com/auth/keep");
provider.addScope("https://www.googleapis.com/auth/tasks");
provider.addScope("https://www.googleapis.com/auth/tasks.readonly");

let isSigningIn = false;
let cachedAccessToken: string | null = null;

/**
 * Initializes the Firebase authentication listener.
 * Returns an unsubscribe function.
 */
export const initAuth = (
  onAuthSuccess: (user: User, token: string) => void,
  onAuthFailure: () => void
) => {
  return onAuthStateChanged(auth, async (user) => {
    if (user) {
      if (cachedAccessToken) {
        onAuthSuccess(user, cachedAccessToken);
      } else if (!isSigningIn) {
        // Logged in but token is not in cache (e.g. reload). We ask user to sign-in popup again to renew credentials
        cachedAccessToken = null;
        onAuthFailure();
      }
    } else {
      cachedAccessToken = null;
      onAuthFailure();
    }
  });
};

/**
 * Triggers the pop-up authentication with Google, asking for Google Keep access.
 */
export const googleSignIn = async (): Promise<{ user: User; accessToken: string } | null> => {
  try {
    isSigningIn = true;
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error("Não foi possível obter o token de acesso OAuth do Google.");
    }
    cachedAccessToken = credential.accessToken;
    return { user: result.user, accessToken: cachedAccessToken };
  } catch (error: any) {
    console.error("Erro no Google Sign-In:", error);
    throw error;
  } finally {
    isSigningIn = false;
  }
};

/**
 * Signs the active user out and cleans the local cache.
 */
export const logoutKeep = async () => {
  await signOut(auth);
  cachedAccessToken = null;
};

/**
 * Direct interface for Google Keep Note
 */
export interface KeepNote {
  name: string;
  title: string;
  body?: {
    text?: {
      text?: string;
    };
  };
  color?: string;
  trashTime?: string;
}

/**
 * List Google Keep notes of the authenticated user.
 * GET https://keep.googleapis.com/v1/notes
 */
export const fetchKeepNotes = async (accessToken: string): Promise<KeepNote[]> => {
  const url = "https://keep.googleapis.com/v1/notes";
  const response = await fetch(url, {
    method: "GET",
    headers: {
      "Authorization": `Bearer ${accessToken}`,
      "Accept": "application/json"
    }
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const message = errorData?.error?.message || `HTTP ${response.status} ${response.statusText}`;
    throw new Error(message);
  }

  const data = await response.json();
  return data.notes || [];
};

/**
 * Create a new text note in Google Keep.
 * POST https://keep.googleapis.com/v1/notes
 */
export const createKeepNote = async (
  accessToken: string,
  title: string,
  text: string
): Promise<KeepNote> => {
  const url = "https://keep.googleapis.com/v1/notes";
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${accessToken}`,
      "Content-Type": "application/json",
      "Accept": "application/json"
    },
    body: JSON.stringify({
      title: title,
      body: {
        text: {
          text: text
        }
      }
    })
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const message = errorData?.error?.message || `HTTP ${response.status} ${response.statusText}`;
    throw new Error(message);
  }

  return await response.json();
};

/**
 * Delete a note in Google Keep.
 * DELETE https://keep.googleapis.com/v1/{name}
 */
export const deleteKeepNote = async (accessToken: string, noteName: string): Promise<void> => {
  const url = `https://keep.googleapis.com/v1/${noteName}`;
  const response = await fetch(url, {
    method: "DELETE",
    headers: {
      "Authorization": `Bearer ${accessToken}`,
      "Accept": "application/json"
    }
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const message = errorData?.error?.message || `HTTP ${response.status} ${response.statusText}`;
    throw new Error(message);
  }
};
