import { collection, getDocs, limit, orderBy, query, where } from 'firebase/firestore';
import { useEffect, useMemo, useState } from 'react';
import { db } from '../lib/firebase';
import type { UserProfile } from '../types';
import { useAuthStore } from '../store/auth';
import { ensureTwoPartyConversation } from '../lib/chat';
import { useNavigate } from 'react-router-dom';
import { currentInstitution } from '../config/institution';

export default function Explore() {
  const [qText, setQText] = useState('');
  const [users, setUsers] = useState<UserProfile[]>([]);
  const { user } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    const run = async () => {
      const qy = query(
        collection(db, 'users'),
        where('institution', '==', currentInstitution.code),
        orderBy('displayNameLowercase'),
        limit(50)
      );
      const snap = await getDocs(qy);
      setUsers(snap.docs.map((d) => d.data() as UserProfile));
    };
    void run();
  }, []);

  const filtered = useMemo(() => {
    const ql = qText.trim().toLowerCase();
    if (!ql) return users;
    return users.filter((u) =>
      u.displayNameLowercase?.includes(ql) ||
      u.bio?.toLowerCase().includes(ql) ||
      (u.faculty && u.faculty.toLowerCase().includes(ql))
    );
  }, [qText, users]);

  return (
    <div className="grid gap-4">
      <div className="flex items-center gap-3">
        <input
          className="h-10 w-full max-w-md rounded-md border border-stone-300 dark:border-stone-700 bg-transparent px-3"
          placeholder="Search students by name, faculty, or interests…"
          value={qText}
          onChange={(e) => setQText(e.target.value)}
        />
      </div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((u) => (
          <div key={u.uid} className="rounded-xl border border-stone-200 dark:border-stone-800 p-4 bg-white dark:bg-stone-950">
            <div className="flex items-center gap-3">
              <img src={u.photoURL || 'https://placehold.co/64x64'} className="h-12 w-12 rounded-full object-cover"/>
              <div>
                <div className="font-semibold">{u.displayName}</div>
                <div className="text-sm text-stone-500">{u.faculty || 'Student'}{u.yearOfStudy ? ` • Year ${u.yearOfStudy}` : ''}</div>
              </div>
            </div>
            {u.bio && <p className="mt-2 text-sm text-stone-600 dark:text-stone-300">{u.bio}</p>}
            <button
              className="mt-3 h-9 px-3 rounded-md border border-stone-300 dark:border-stone-700 text-sm"
              onClick={async () => {
                if (!user) return;
                const id = await ensureTwoPartyConversation(user.uid, u.uid);
                navigate(`/chat/${id}`);
              }}
            >
              Message
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
