import { collection, onSnapshot, orderBy, query, where } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { db } from '../lib/firebase';
import type { Conversation } from '../types';
import { Link } from 'react-router-dom';
import { useAuthStore } from '../store/auth';

export default function Chat() {
  const { user } = useAuthStore();
  const [conversations, setConversations] = useState<Conversation[]>([]);

  useEffect(() => {
    if (!user) return;
    const qy = query(
      collection(db, 'conversations'),
      where('members', 'array-contains', user.uid),
      orderBy('lastMessageAt', 'desc')
    );
    const unsub = onSnapshot(qy, (snap) => {
      const rows = snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) })) as Conversation[];
      setConversations(rows);
    });
    return unsub;
  }, [user]);

  return (
    <div className="grid gap-4">
      {conversations.map((c) => (
        <Link key={c.id} to={`/chat/${c.id}`} className="rounded-xl border border-stone-200 dark:border-stone-800 p-4 bg-white dark:bg-stone-950 block">
          <div className="font-semibold">Chat</div>
          <div className="text-sm text-stone-500">{new Date(c.lastMessageAt || c.createdAt).toLocaleString()}</div>
        </Link>
      ))}
      {conversations.length === 0 && (
        <p className="text-stone-500">No conversations yet. Find students on Explore and start chatting.</p>
      )}
    </div>
  );
}
