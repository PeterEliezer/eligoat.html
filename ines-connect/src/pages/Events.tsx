import { addDoc, collection, limit, onSnapshot, orderBy, query, serverTimestamp } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { db } from '../lib/firebase';

interface EventItem {
  id: string;
  eventTitle: string;
  eventDate: number;
  eventLocation?: string;
  description?: string;
  createdAt: number;
}

export default function Events() {
  const [items, setItems] = useState<EventItem[]>([]);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    const q = query(collection(db, 'events'), orderBy('eventDate', 'asc'), limit(100));
    const unsub = onSnapshot(q, (snap) => {
      const rows = snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) })) as EventItem[];
      setItems(rows);
    });
    return unsub;
  }, []);

  const createEvent = async () => {
    if (!title.trim() || !date) return;
    await addDoc(collection(db, 'events'), {
      eventTitle: title.trim(),
      eventDate: new Date(date).getTime(),
      eventLocation: location.trim() || undefined,
      description: description.trim() || undefined,
      createdAt: serverTimestamp(),
    });
    setTitle('');
    setDate('');
    setLocation('');
    setDescription('');
  };

  return (
    <div className="grid gap-6">
      <div className="rounded-xl border border-stone-200 dark:border-stone-800 p-4 bg-white dark:bg-stone-950">
        <div className="grid gap-2 sm:grid-cols-2">
          <input className="h-10 rounded-md border border-stone-300 dark:border-stone-700 bg-transparent px-3" placeholder="Event title" value={title} onChange={(e)=>setTitle(e.target.value)} />
          <input className="h-10 rounded-md border border-stone-300 dark:border-stone-700 bg-transparent px-3" type="date" value={date} onChange={(e)=>setDate(e.target.value)} />
          <input className="h-10 rounded-md border border-stone-300 dark:border-stone-700 bg-transparent px-3" placeholder="Location" value={location} onChange={(e)=>setLocation(e.target.value)} />
          <input className="h-10 rounded-md border border-stone-300 dark:border-stone-700 bg-transparent px-3" placeholder="Description" value={description} onChange={(e)=>setDescription(e.target.value)} />
        </div>
        <button onClick={createEvent} className="mt-3 h-10 px-4 rounded-md bg-amber-600 text-white">Post Event</button>
      </div>

      <div className="grid gap-3">
        {items.map((e) => (
          <div key={e.id} className="rounded-xl border border-stone-200 dark:border-stone-800 p-4 bg-white dark:bg-stone-950">
            <div className="flex items-center justify-between">
              <div>
                <div className="font-semibold">{e.eventTitle}</div>
                <div className="text-sm text-stone-500">{e.eventLocation || 'On campus'}</div>
              </div>
              <div className="text-sm text-stone-600 dark:text-stone-300">{new Date(e.eventDate).toLocaleDateString()}</div>
            </div>
            {e.description && <p className="mt-2 text-sm">{e.description}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}
