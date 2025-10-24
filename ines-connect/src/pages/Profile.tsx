import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { db, storage } from '../lib/firebase';
import { useAuthStore } from '../store/auth';
import type { Faculty, UserProfile } from '../types';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';

const FACULTIES: Faculty[] = [
  'Applied Economics',
  'Civil Engineering',
  'Computer Science and Engineering',
  'Statistics and Data Science',
  'Biotechnology',
  'Land Surveying',
  'Other',
];

export default function Profile() {
  const { user } = useAuthStore();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const run = async () => {
      if (!user) return;
      const refUser = doc(db, 'users', user.uid);
      const snap = await getDoc(refUser);
      setProfile((snap.data() as UserProfile) ?? null);
    };
    void run();
  }, [user]);

  const save = async () => {
    if (!user || !profile) return;
    setSaving(true);
    const refUser = doc(db, 'users', user.uid);
    const payload = {
      ...profile,
      displayNameLowercase: profile.displayName.toLowerCase(),
      updatedAt: serverTimestamp(),
    } as any;
    delete payload.uid;
    await setDoc(refUser, payload, { merge: true });
    setSaving(false);
  };

  const uploadPhoto = async (file: File) => {
    if (!user) return;
    const r = ref(storage, `profile_photos/${user.uid}.jpg`);
    await uploadBytes(r, file);
    const url = await getDownloadURL(r);
    setProfile((p) => (p ? { ...p, photoURL: url } : p));
    await updateDoc(doc(db, 'users', user.uid), { photoURL: url, updatedAt: serverTimestamp() });
  };

  if (!profile) return <div>Loading…</div>;

  return (
    <div className="grid gap-4">
      <div className="flex items-center gap-4">
        <img src={profile.photoURL || 'https://placehold.co/96x96'} className="h-20 w-20 rounded-full object-cover"/>
        <div>
          <div className="text-lg font-semibold">{profile.displayName}</div>
          <div className="text-sm text-stone-500">{profile.faculty || 'Student'}{profile.yearOfStudy ? ` • Year ${profile.yearOfStudy}` : ''}</div>
        </div>
      </div>

      <div className="grid gap-2">
        <label className="text-sm font-medium">Name</label>
        <input className="h-10 rounded-md border border-stone-300 dark:border-stone-700 bg-transparent px-3" value={profile.displayName} onChange={(e)=>setProfile({ ...(profile as UserProfile), displayName: e.target.value })} />

        <label className="text-sm font-medium mt-3">Faculty</label>
        <select className="h-10 rounded-md border border-stone-300 dark:border-stone-700 bg-transparent px-3" value={profile.faculty || ''} onChange={(e)=>setProfile({ ...(profile as UserProfile), faculty: e.target.value as Faculty })}>
          <option value="">Select faculty</option>
          {FACULTIES.map(f => <option key={f} value={f}>{f}</option>)}
        </select>

        <label className="text-sm font-medium mt-3">Year of study</label>
        <input type="number" min={1} max={5} className="h-10 rounded-md border border-stone-300 dark:border-stone-700 bg-transparent px-3" value={profile.yearOfStudy || ''} onChange={(e)=>setProfile({ ...(profile as UserProfile), yearOfStudy: Number(e.target.value) })} />

        <label className="text-sm font-medium mt-3">Bio</label>
        <textarea className="min-h-24 rounded-md border border-stone-300 dark:border-stone-700 bg-transparent p-3" value={profile.bio || ''} onChange={(e)=>setProfile({ ...(profile as UserProfile), bio: e.target.value })} />

        <div className="mt-3 flex items-center gap-3">
          <input type="file" accept="image/*" onChange={(e)=> e.target.files?.[0] && uploadPhoto(e.target.files[0])} />
          <button onClick={save} disabled={saving} className="h-10 px-4 rounded-md bg-amber-600 text-white disabled:opacity-50">{saving ? 'Saving…' : 'Save changes'}</button>
        </div>
      </div>
    </div>
  );
}
