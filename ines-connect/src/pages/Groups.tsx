import { addDoc, collection, doc, limit, onSnapshot, orderBy, query, serverTimestamp, setDoc } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { db } from '../lib/firebase';
import { useAuthStore } from '../store/auth';

interface Group {
  id: string;
  name: string;
  description?: string;
  faculty?: string;
  createdAt: number;
}

export default function Groups() {
  const { user } = useAuthStore();
  const [groups, setGroups] = useState<Group[]>([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [faculty, setFaculty] = useState('');

  useEffect(() => {
    const q = query(collection(db, 'groups'), orderBy('createdAt', 'desc'), limit(100));
    const unsub = onSnapshot(q, (snap) => {
      setGroups(snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) })) as Group[]);
    });
    return unsub;
  }, []);

  const createGroup = async () => {
    if (!name.trim()) return;
    await addDoc(collection(db, 'groups'), {
      name: name.trim(),
      description: description.trim() || undefined,
      faculty: faculty.trim() || undefined,
      createdAt: serverTimestamp(),
    });
    setName('');
    setDescription('');
    setFaculty('');
  };

  const join = async (groupId: string) => {
    if (!user) return;
    await setDoc(doc(db, 'groups', groupId, 'members', user.uid), { joinedAt: serverTimestamp() });
  };

  return (
    <div className="grid gap-6">
      <div className="rounded-xl border border-stone-200 dark:border-stone-800 p-4 bg-white dark:bg-stone-950">
        <div className="grid sm:grid-cols-3 gap-2">
          <input className="h-10 rounded-md border border-stone-300 dark:border-stone-700 bg-transparent px-3" placeholder="Group name" value={name} onChange={(e)=>setName(e.target.value)} />
          <input className="h-10 rounded-md border border-stone-300 dark:border-stone-700 bg-transparent px-3" placeholder="Faculty (optional)" value={faculty} onChange={(e)=>setFaculty(e.target.value)} />
          <input className="h-10 rounded-md border border-stone-300 dark:border-stone-700 bg-transparent px-3" placeholder="Description" value={description} onChange={(e)=>setDescription(e.target.value)} />
        </div>
        <button onClick={createGroup} className="mt-3 h-10 px-4 rounded-md bg-amber-600 text-white">Create Group</button>
      </div>

      <div className="grid gap-3">
        {groups.map((g) => (
          <div key={g.id} className="rounded-xl border border-stone-200 dark:border-stone-800 p-4 bg-white dark:bg-stone-950">
            <div className="font-semibold">{g.name}</div>
            {g.faculty && <div className="text-sm text-stone-500">{g.faculty}</div>}
            {g.description && <p className="text-sm mt-1">{g.description}</p>}
            <button onClick={() => join(g.id)} className="mt-2 text-sm text-amber-600">Join</button>
          </div>
        ))}
      </div>
    </div>
  );
}
