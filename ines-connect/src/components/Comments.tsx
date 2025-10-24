import { addDoc, collection, increment, onSnapshot, orderBy, query, serverTimestamp, updateDoc, doc } from 'firebase/firestore';
import { useEffect, useMemo, useState } from 'react';
import { db } from '../lib/firebase';
import { useAuthStore } from '../store/auth';
import type { Comment } from '../types';
import { notifyComment } from '../lib/notifications';

function toMillis(v: any): number {
  if (!v) return Date.now();
  if (typeof v === 'number') return v;
  if (typeof v.toMillis === 'function') return v.toMillis();
  return Date.now();
}

export default function Comments({ postId, postAuthorId }: { postId: string; postAuthorId: string }) {
  const { user } = useAuthStore();
  const [items, setItems] = useState<Comment[]>([]);
  const [text, setText] = useState('');
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const q = query(collection(db, 'posts', postId, 'comments'), orderBy('createdAt', 'asc'));
    const unsub = onSnapshot(q, (snap) => {
      setItems(snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) })) as Comment[]);
    });
    return unsub;
  }, [postId]);

  const roots = useMemo(() => items.filter((c) => !c.parentId), [items]);
  const repliesFor = (id: string) => items.filter((c) => c.parentId === id);

  const submit = async (parentId?: string) => {
    if (!user || !text.trim()) return;
    await addDoc(collection(db, 'posts', postId, 'comments'), {
      authorId: user.uid,
      content: text.trim(),
      parentId: parentId || null,
      createdAt: serverTimestamp(),
    });
    await updateDoc(doc(db, 'posts', postId), { commentCount: increment(1) });
    if (postAuthorId !== user.uid) await notifyComment(postAuthorId, postId);
    setText('');
  };

  if (!open) return (
    <button id={`comments-${postId}`} onClick={() => setOpen(true)} className="mt-2 text-sm text-stone-600 dark:text-stone-300">View comments</button>
  );

  return (
    <div className="mt-3">
      <div className="flex gap-2">
        <input value={text} onChange={(e)=>setText(e.target.value)} className="flex-1 h-9 rounded-md border border-stone-300 dark:border-stone-700 bg-transparent px-3" placeholder="Add a comment" />
        <button onClick={() => submit()} className="h-9 px-3 rounded-md bg-stone-900 text-white dark:bg-white dark:text-stone-900">Comment</button>
      </div>
      <div className="mt-3 grid gap-3">
        {roots.map((c) => (
          <div key={c.id} className="text-sm">
            <div className="text-stone-600 dark:text-stone-300">{c.content}</div>
            <div className="text-xs text-stone-500">{new Date(toMillis(c.createdAt)).toLocaleString()}</div>
            <div className="ml-4 mt-2 grid gap-2">
              {repliesFor(c.id).map((r) => (
                <div key={r.id} className="text-sm text-stone-600 dark:text-stone-300">↳ {r.content}</div>
              ))}
              <ReplyBox onSubmit={() => submit(c.id)} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ReplyBox({ onSubmit }: { onSubmit: (text: string) => void }) {
  const [t, setT] = useState('');
  return (
    <div className="flex gap-2">
      <input value={t} onChange={(e)=>setT(e.target.value)} className="flex-1 h-8 rounded-md border border-stone-300 dark:border-stone-700 bg-transparent px-3" placeholder="Reply" />
      <button onClick={()=>{ if(t.trim()){ onSubmit(t.trim()); setT(''); } }} className="h-8 px-2 rounded-md border text-xs">Reply</button>
    </div>
  );
}
