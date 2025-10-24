import { addDoc, collection, doc, getDoc, limit, onSnapshot, orderBy, query, serverTimestamp } from 'firebase/firestore';
import { useEffect, useRef, useState } from 'react';
import { db } from '../lib/firebase';
import type { Message } from '../types';
import { useParams } from 'react-router-dom';
import { useAuthStore } from '../store/auth';
import { notifyMessage } from '../lib/notifications';
import { updateConversationActivity } from '../lib/chat';

export default function Conversation() {
  const { id } = useParams();
  const { user } = useAuthStore();
  const [messages, setMessages] = useState<Message[]>([]);
  const [otherUserId, setOtherUserId] = useState<string | null>(null);
  const [text, setText] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!id) return;
    (async () => {
      const snap = await getDoc(doc(db, 'conversations', id));
      const members = (snap.data()?.members || []) as string[];
      if (members && user) {
        setOtherUserId(members.find((m) => m !== user.uid) || null);
      }
    })();
    const q = query(collection(db, 'conversations', id, 'messages'), orderBy('createdAt', 'asc'), limit(200));
    const unsub = onSnapshot(q, (snap) => {
      const rows = snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) })) as Message[];
      setMessages(rows);
      setTimeout(() => endRef.current?.scrollIntoView({ behavior: 'smooth' }), 0);
    });
    return unsub;
  }, [id, user]);

  const send = async () => {
    if (!user || !id || !text.trim()) return;
    await addDoc(collection(db, 'conversations', id, 'messages'), {
      senderId: user.uid,
      text: text.trim(),
      createdAt: serverTimestamp(),
    });
    await updateConversationActivity(id);
    if (otherUserId) await notifyMessage(otherUserId, id);
    setText('');
  };

  return (
    <div className="grid gap-3">
      <div className="rounded-xl border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-950 p-3 h-[60vh] overflow-y-auto">
        {messages.map((m) => (
          <div key={m.id} className={`my-1 flex ${m.senderId === user?.uid ? 'justify-end' : 'justify-start'}`}>
            <div className={`px-3 py-2 rounded-lg max-w-[70%] ${m.senderId === user?.uid ? 'bg-amber-600 text-white' : 'bg-stone-200 dark:bg-stone-800'}`}>
              {m.text}
            </div>
          </div>
        ))}
        <div ref={endRef} />
      </div>
      <div className="flex gap-2">
        <input value={text} onChange={(e) => setText(e.target.value)} className="flex-1 h-10 rounded-md border border-stone-300 dark:border-stone-700 bg-transparent px-3" placeholder="Type a message" />
        <button onClick={send} className="h-10 px-4 rounded-md bg-amber-600 text-white">Send</button>
      </div>
    </div>
  );
}
