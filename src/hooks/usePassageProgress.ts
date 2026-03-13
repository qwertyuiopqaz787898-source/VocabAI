import { useState, useEffect } from 'react';
import { db, auth } from '../firebase';
import { collection, doc, onSnapshot, setDoc, query } from 'firebase/firestore';
import { useAuth } from './useAuth';

export interface PassageProgress {
  userId: string;
  passageId: number;
  score: number;
  totalQuestions: number;
  completed: boolean;
  updatedAt: number;
}

export function usePassageProgress() {
  const [progress, setProgress] = useState<Record<number, PassageProgress>>({});
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    if (!user) {
      setProgress({});
      setLoading(false);
      return;
    }

    const path = `users/${user.uid}/passageProgress`;
    const q = collection(db, path);

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const newProgress: Record<number, PassageProgress> = {};
      snapshot.docs.forEach((doc) => {
        const data = doc.data() as PassageProgress;
        newProgress[data.passageId] = data;
      });
      setProgress(newProgress);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching passage progress:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const saveProgress = async (passageId: number, score: number, totalQuestions: number) => {
    if (!user) return;

    const completed = score === totalQuestions;
    const progressData: PassageProgress = {
      userId: user.uid,
      passageId,
      score,
      totalQuestions,
      completed,
      updatedAt: Date.now(),
    };

    try {
      const docRef = doc(db, `users/${user.uid}/passageProgress`, passageId.toString());
      await setDoc(docRef, progressData);
    } catch (error) {
      console.error("Error saving passage progress:", error);
    }
  };

  return { progress, loading, saveProgress };
}
