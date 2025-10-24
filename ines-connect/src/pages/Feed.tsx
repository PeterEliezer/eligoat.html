import { useEffect, useMemo, useState } from 'react';
import { addDoc, collection, limit, onSnapshot, orderBy, query, serverTimestamp } from 'firebase/firestore';
import { db, storage } from '../lib/firebase';
import { useAuthStore } from '../store/auth';
import type { Post } from '../types';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import PostCard from '../components/PostCard';

export default function Feed() {
  const { user } = useAuthStore();
  const [content, setContent] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);

  useEffect(() => {
    const q = query(collection(db, 'posts'), orderBy('createdAt', 'desc'), limit(50));
    const unsub = onSnapshot(q, (snap) => {
      const rows = snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) })) as Post[];
      setPosts(rows);
    });
    return unsub;
  }, []);

  const canPost = useMemo(() => content.trim().length > 0 || !!imageFile, [content, imageFile]);

  const submit = async () => {
    if (!user) return;
    let imageURL: string | undefined;
    if (imageFile) {
      const r = ref(storage, `post_images/${user.uid}/${Date.now()}-${imageFile.name}`);
      await uploadBytes(r, imageFile);
      imageURL = await getDownloadURL(r);
    }
    await addDoc(collection(db, 'posts'), {
      authorId: user.uid,
      content: content.trim(),
      imageURL,
      type: imageURL ? 'image' : 'text',
      likeCount: 0,
      commentCount: 0,
      createdAt: serverTimestamp(),
    });
    setContent('');
    setImageFile(null);
  };

  return (
    <div className="grid gap-6">
      <div className="rounded-xl border border-stone-200 dark:border-stone-800 p-4 bg-white dark:bg-stone-950">
        <textarea
          className="w-full min-h-24 resize-y rounded-md border border-stone-300 dark:border-stone-700 bg-transparent p-3"
          placeholder="Share an idea, ask a question, or announce an event…"
          value={content}
          onChange={(e) => setContent(e.target.value)}
        />
        <div className="mt-3 flex items-center justify-between">
          <input type="file" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] || null)} />
          <button disabled={!canPost} onClick={submit} className="h-10 px-4 rounded-md bg-amber-600 text-white disabled:opacity-50">Post</button>
        </div>
      </div>

      <div className="grid gap-4">
        {posts.map((p) => (
          <PostCard key={p.id} post={p} />
        ))}
      </div>
    </div>
  );
}
