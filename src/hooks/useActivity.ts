import { useState, useEffect } from 'react';

export function useActivity() {
  const [activity, setActivity] = useState<Record<string, number>>(() => {
    const saved = localStorage.getItem('vocabai_activity');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return {};
      }
    }
    return {};
  });

  useEffect(() => {
    localStorage.setItem('vocabai_activity', JSON.stringify(activity));
  }, [activity]);

  const logReview = () => {
    const today = new Date().toISOString().split('T')[0];
    setActivity((prev) => ({
      ...prev,
      [today]: (prev[today] || 0) + 1,
    }));
  };

  const getTodayScore = () => {
    const today = new Date().toISOString().split('T')[0];
    return activity[today] || 0;
  };

  return { activity, logReview, getTodayScore };
}
