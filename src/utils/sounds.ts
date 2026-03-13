// Web Audio API based sound generator for UI feedback
let audioCtx: AudioContext | null = null;

function getAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  return audioCtx;
}

function playTone(frequency: number, type: OscillatorType, duration: number, vol: number = 0.1) {
  try {
    const ctx = getAudioContext();
    if (ctx.state === 'suspended') ctx.resume();
    
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();
    
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);
    
    gainNode.gain.setValueAtTime(vol, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration);
    
    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    oscillator.start();
    oscillator.stop(ctx.currentTime + duration);
  } catch (e) {
    console.warn("Audio play failed", e);
  }
}

export const sounds = {
  pop: () => playTone(600, 'sine', 0.1, 0.1),
  click: () => playTone(800, 'sine', 0.05, 0.05),
  tap: () => playTone(400, 'triangle', 0.05, 0.05),
  success: () => {
    playTone(523.25, 'sine', 0.1, 0.1); // C5
    setTimeout(() => playTone(659.25, 'sine', 0.2, 0.1), 100); // E5
  },
  error: () => {
    playTone(300, 'square', 0.1, 0.05);
    setTimeout(() => playTone(250, 'square', 0.2, 0.05), 100);
  },
  swoosh: () => playTone(200, 'triangle', 0.2, 0.05),
  celebration: () => {
    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    notes.forEach((freq, i) => {
      setTimeout(() => playTone(freq, 'sine', 0.2, 0.1), i * 100);
    });
  }
};
