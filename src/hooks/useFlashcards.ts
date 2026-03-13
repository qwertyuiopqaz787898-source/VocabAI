import { useState, useEffect } from "react";
import { Flashcard } from "../utils/srs";
import { db } from "../firebase";
import { useAuth } from "./useAuth";
import { 
  collection, 
  doc, 
  setDoc, 
  updateDoc, 
  onSnapshot,
  query,
  deleteDoc
} from "firebase/firestore";

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: any;
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null, user: any) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: user?.uid,
      email: user?.email,
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export function useFlashcards() {
  const { user } = useAuth();
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setFlashcards([]);
      setLoading(false);
      return;
    }

    const path = `users/${user.uid}/flashcards`;
    const q = query(collection(db, path));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const cards: Flashcard[] = [];
      snapshot.forEach((doc) => {
        cards.push({ id: doc.id, ...doc.data() } as Flashcard);
      });
      setFlashcards(cards);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, path, user);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const addCards = async (
    newCards: Omit<
      Flashcard,
      "id" | "interval" | "repetition" | "efactor" | "dueDate"
    >[],
  ) => {
    if (!user) return;
    
    const now = Date.now();
    const path = `users/${user.uid}/flashcards`;

    for (const card of newCards) {
      const newId = Math.random().toString(36).substring(2, 15);
      const cardData = {
        ...card,
        userId: user.uid,
        interval: 0,
        repetition: 0,
        efactor: 2.5,
        dueDate: now,
        createdAt: now,
      };

      try {
        await setDoc(doc(db, path, newId), cardData);
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `${path}/${newId}`, user);
      }
    }
  };

  const updateCard = async (id: string, updates: Partial<Flashcard>) => {
    if (!user) return;
    const path = `users/${user.uid}/flashcards`;
    try {
      await updateDoc(doc(db, path, id), updates);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `${path}/${id}`, user);
    }
  };

  const getDueCards = () => {
    const now = Date.now();
    return flashcards.filter((card) => card.dueDate <= now);
  };

  return { flashcards, addCards, updateCard, getDueCards, loading };
}

