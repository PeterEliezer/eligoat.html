import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { db } from './firebase';

export function getTwoPartyConversationId(a: string, b: string): string {
  return [a, b].sort().join('__');
}

export async function ensureTwoPartyConversation(a: string, b: string) {
  const id = getTwoPartyConversationId(a, b);
  const ref = doc(db, 'conversations', id);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    await setDoc(ref, { members: [a, b], createdAt: serverTimestamp(), lastMessageAt: serverTimestamp() });
  }
  return id;
}

export async function updateConversationActivity(conversationId: string) {
  await updateDoc(doc(db, 'conversations', conversationId), { lastMessageAt: serverTimestamp() });
}
