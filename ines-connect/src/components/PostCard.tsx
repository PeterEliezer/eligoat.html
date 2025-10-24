import { doc, getDoc, increment, setDoc, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useAuthStore } from '../store/auth';
import type { Post } from '../types';
import { useEffect, useMemo, useState } from 'react';
import { notifyLike } from '../lib/notifications';
import Comments from './Comments';

function toMillis(v: any): number {
  if (!v) return Date.now();
  if (typeof v === 'number') return v;
  if (typeof v.toMillis === 'function') return v.toMillis();
  return Date.now();
}

export default function PostCard({ post }: { post: Post }) {
  const { user } = useAuthStore();
  const [liked, setLiked] = useState(false);
  const created = useMemo(() => new Date(toMillis(post.createdAt)).toLocaleString(), [post.createdAt]);

  useEffect(() => {
    const run = async () => {
      if (!user) return;
      const likeRef = doc(db, 'posts', post.id, 'likes', user.uid);
      const snap = await getDoc(likeRef);
      setLiked(snap.exists());
    };
    void run();
  }, [user, post.id]);

  const toggleLike = async () => {
    if (!user) return;
    const likeRef = doc(db, 'posts', post.id, 'likes', user.uid);
    const snap = await getDoc(likeRef);
    if (snap.exists()) {
      await updateDoc(doc(db, 'posts', post.id), { likeCount: increment(-1) });
      await updateDoc(likeRef, { removedAt: Date.now() });
    } else {
      await setDoc(likeRef, { createdAt: Date.now() });
      await updateDoc(doc(db, 'posts', post.id), { likeCount: increment(1) });
      if (post.authorId !== user.uid) {
        await notifyLike(post.authorId, post.id);
      }
    }
    setLiked((v) => !v);
  };

  return (
    <article className="rounded-xl border border-stone-200 dark:border-stone-800 p-4 bg-white dark:bg-stone-950">
      <div className="text-sm text-stone-500">{created}</div>
      <p className="mt-2 whitespace-pre-wrap">{post.content}</p>
      {post.imageURL && <img src={post.imageURL} className="mt-2 rounded-lg max-h-[400px] object-cover" alt="post image" />}
      <div className="mt-3 flex items-center gap-4 text-sm">
        <button onClick={toggleLike} className={`hover:text-amber-600 ${liked ? 'text-amber-600' : ''}`}>{liked ? '❤️ Liked' : '🤍 Like'} {post.likeCount || 0}</button>
        <a href={`#comments-${post.id}`} className="hover:text-amber-600">💬 {post.commentCount || 0}</a>
      </div>
      <Comments postId={post.id} postAuthorId={post.authorId} />
    </article>
  );
}
