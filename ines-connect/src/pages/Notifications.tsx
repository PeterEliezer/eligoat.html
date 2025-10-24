import { collection, limit, onSnapshot, orderBy, query, updateDoc, doc, where } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { db } from '../lib/firebase';
import type { NotificationItem } from '../types';
import { useAuthStore } from '../store/auth';

export default function Notifications() {
  const [items, setItems] = useState<NotificationItem[]>([]);
  const { user } = useAuthStore();

  useEffect(() => {
    if (!user) return;
    const qy = query(
      collection(db, 'notifications'),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    const unsub = onSnapshot(qy, (snap) => {
      const rows = snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) })) as NotificationItem[];
      setItems(rows);
    });
    return unsub;
  }, [user]);

  const markRead = async (id: string) => {
    await updateDoc(doc(db, 'notifications', id), { read: true });
  };

  return (
    <div className="grid gap-3">
      {items.map((n) => (
        <div key={n.id} className={`rounded-xl border p-4 ${n.read ? 'opacity-70' : ''}`}>
          <div className="text-sm text-stone-500">{new Date(n.createdAt || Date.now()).toLocaleString()}</div>
          <div className="mt-1">{n.message}</div>
          {!n.read && (
            <button onClick={() => markRead(n.id)} className="mt-2 text-sm text-amber-600">Mark as read</button>
          )}
        </div>
      ))}
      {items.length === 0 && <p className="text-stone-500">No notifications yet.</p>}
    </div>
  );
}
