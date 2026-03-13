import { useState, useEffect } from 'react';
import { db, auth } from '../firebase';
import { doc, onSnapshot, updateDoc, setDoc, getDoc } from 'firebase/firestore';

export function useUserRewards() {
  const [rewards, setRewards] = useState({ points: 0, badges: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth.currentUser) {
      setLoading(false);
      return;
    }

    const userId = auth.currentUser.uid;
    const rewardRef = doc(db, 'users', userId, 'rewards', 'current');

    const unsubscribe = onSnapshot(rewardRef, (doc) => {
      if (doc.exists()) {
        setRewards(doc.data() as any);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const addPoints = async (points: number) => {
    if (!auth.currentUser) return;
    const userId = auth.currentUser.uid;
    const rewardRef = doc(db, 'users', userId, 'rewards', 'current');
    
    const docSnap = await getDoc(rewardRef);
    if (docSnap.exists()) {
      await updateDoc(rewardRef, {
        points: docSnap.data().points + points,
        updatedAt: Date.now()
      });
    } else {
      await setDoc(rewardRef, {
        userId,
        points,
        badges: [],
        updatedAt: Date.now()
      });
    }
  };

  return { rewards, addPoints, loading };
}
