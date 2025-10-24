import { useAuthStore } from '../store/auth';
import { googleProvider, auth } from '../lib/firebase';
import { signInWithPopup, signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { useState } from 'react';

export default function Login() {
  const { user } = useAuthStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const signInGoogle = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (e: any) {
      setError(e.message);
    }
  };

  const emailSignIn = async () => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (e: any) {
      setError(e.message);
    }
  };

  const emailRegister = async () => {
    try {
      await createUserWithEmailAndPassword(auth, email, password);
    } catch (e: any) {
      setError(e.message);
    }
  };

  if (user) {
    return (
      <div className="min-h-dvh grid place-items-center p-8">
        <div className="text-center">
          <p>Signed in. You can close this tab or go back.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh grid place-items-center p-6 bg-gradient-to-b from-amber-50 to-white dark:from-stone-900 dark:to-stone-950">
      <div className="w-full max-w-md rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-950 p-6 shadow-sm">
        <h1 className="text-2xl font-bold mb-2"><span className="text-amber-600">INES</span> Connect</h1>
        <p className="text-sm text-stone-500 mb-6">Connect, share, and collaborate at INES‑Ruhengeri.</p>
        {!!error && <p className="text-red-600 text-sm mb-3">{error}</p>}
        <div className="grid gap-3">
          <button onClick={signInGoogle} className="h-10 rounded-md bg-stone-900 text-white dark:bg-white dark:text-stone-900">Continue with Google</button>
          <div className="grid gap-2">
            <input className="h-10 rounded-md border border-stone-300 dark:border-stone-700 bg-transparent px-3" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
            <input className="h-10 rounded-md border border-stone-300 dark:border-stone-700 bg-transparent px-3" placeholder="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
            <div className="flex gap-2">
              <button onClick={emailSignIn} className="h-9 px-3 rounded-md border border-stone-300 dark:border-stone-700">Sign in</button>
              <button onClick={emailRegister} className="h-9 px-3 rounded-md border border-stone-300 dark:border-stone-700">Register</button>
            </div>
          </div>
        </div>
        <p className="text-xs text-stone-500 mt-6">By continuing, you agree to our community rules.</p>
      </div>
    </div>
  );
}
