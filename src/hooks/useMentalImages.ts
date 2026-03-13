import { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';

export interface MentalImage {
  id: string;
  word: string;
  meaning: string;
  imageUrl: string;
  createdAt: any;
}

export function useMentalImages() {
  const [images, setImages] = useState<MentalImage[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'mentalImages'), orderBy('createdAt', 'desc'));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const newImages = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as MentalImage[];
      setImages(newImages);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return { images, loading };
}
