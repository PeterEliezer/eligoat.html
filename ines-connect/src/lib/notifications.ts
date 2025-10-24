import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from './firebase';

export async function notifyLike(receiverUserId: string, postId: string) {
  await addDoc(collection(db, 'notifications'), {
    userId: receiverUserId,
    type: 'like',
    refId: postId,
    message: 'Someone liked your post',
    createdAt: serverTimestamp(),
    read: false,
  });
}

export async function notifyComment(receiverUserId: string, postId: string) {
  await addDoc(collection(db, 'notifications'), {
    userId: receiverUserId,
    type: 'comment',
    refId: postId,
    message: 'New comment on your post',
    createdAt: serverTimestamp(),
    read: false,
  });
}

export async function notifyMessage(receiverUserId: string, conversationId: string) {
  await addDoc(collection(db, 'notifications'), {
    userId: receiverUserId,
    type: 'message',
    refId: conversationId,
    message: 'New message received',
    createdAt: serverTimestamp(),
    read: false,
  });
}
