export interface Flashcard {
  id: string;
  word: string;
  meaning: string;
  example: string;
  imageUrl?: string;
  interval: number;
  repetition: number;
  efactor: number;
  dueDate: number;
}

// SuperMemo-2 Algorithm implementation for Spaced Repetition
export function calculateNextReview(
  quality: number, // 0-5 (0: complete blackout, 5: perfect response)
  card: Flashcard,
): Partial<Flashcard> {
  let { interval, repetition, efactor } = card;

  if (quality >= 3) {
    if (repetition === 0) {
      interval = 1;
    } else if (repetition === 1) {
      interval = 6;
    } else {
      interval = Math.round(interval * efactor);
    }
    repetition += 1;
  } else {
    repetition = 0;
    interval = 1;
  }

  efactor = efactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
  if (efactor < 1.3) efactor = 1.3;

  const now = new Date();
  const nextReviewDate = new Date(
    now.getTime() + interval * 24 * 60 * 60 * 1000,
  );

  return {
    interval,
    repetition,
    efactor,
    dueDate: nextReviewDate.getTime(),
  };
}
