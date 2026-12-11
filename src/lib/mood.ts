export interface MoodOption {
  id: string;
  emoji: string;
  label: string;
}

// Row 1 — How are you feeling right now?
export const CURRENT_MOODS: MoodOption[] = [
  { id: "happy", emoji: "😊", label: "Happy" },
  { id: "sad", emoji: "😔", label: "Sad" },
  { id: "tired", emoji: "😴", label: "Tired" },
  { id: "relaxed", emoji: "😌", label: "Relaxed" },
  { id: "angry", emoji: "😡", label: "Angry" },
  { id: "stressed", emoji: "😰", label: "Stressed" },
  { id: "romantic", emoji: "😍", label: "Romantic" },
  { id: "excited", emoji: "🤩", label: "Excited" },
  { id: "lonely", emoji: "😞", label: "Lonely" },
  { id: "emotional", emoji: "😭", label: "Emotional" },
  { id: "thoughtful", emoji: "🤔", label: "Thoughtful" },
  { id: "neutral", emoji: "😐", label: "Neutral" },
  { id: "bored", emoji: "😶", label: "Bored" },
];

// Row 2 — How do you want to feel after watching?
export const DESIRED_MOODS: MoodOption[] = [
  { id: "laugh", emoji: "😂", label: "Laugh" },
  { id: "fall-in-love", emoji: "❤️", label: "Fall in Love" },
  { id: "cry", emoji: "😭", label: "Cry" },
  { id: "scared", emoji: "😱", label: "Get Scared" },
  { id: "amazed", emoji: "🤯", label: "Be Amazed" },
  { id: "relax", emoji: "😌", label: "Relax" },
  { id: "motivated", emoji: "💪", label: "Feel Motivated" },
  { id: "excited", emoji: "🔥", label: "Feel Excited" },
  { id: "happier", emoji: "😊", label: "Feel Happier" },
  { id: "think", emoji: "🧠", label: "Think Deeply" },
  { id: "escape", emoji: "🌎", label: "Escape Reality" },
  { id: "suspense", emoji: "🎢", label: "Feel Suspense" },
  { id: "nostalgic", emoji: "✨", label: "Feel Nostalgic" },
];

export const moodLabel = (id: string): string =>
  [...CURRENT_MOODS, ...DESIRED_MOODS].find((m) => m.id === id)?.label ?? id;

export const moodEmoji = (id: string): string =>
  [...CURRENT_MOODS, ...DESIRED_MOODS].find((m) => m.id === id)?.emoji ?? "🎬";

// Human-readable explanation of a current+desired combination.
export function moodRecipe(current: string | null, desired: string | null): string {
  if (!current && !desired) return "Pick how you feel — and how you want to feel.";
  const c = current ? moodLabel(current) : null;
  const d = desired ? moodLabel(desired) : null;

  const map: Record<string, string> = {
    "sad|motivated": "Emotional stories with uplifting, inspiring endings.",
    "sad|happier": "Gentle, heartwarming films to lift you back up.",
    "sad|cry": "Cathartic tearjerkers that let it all out.",
    "stressed|relax": "Slow, soothing, low-stakes comfort watches.",
    "stressed|laugh": "Light comedies to melt the tension away.",
    "angry|relax": "Calming, meditative films to cool down.",
    "bored|amazed": "Mind-bending spectacles that reignite wonder.",
    "bored|excited": "High-octane thrill rides, zero dull moments.",
    "lonely|fall-in-love": "Warm romances that feel like company.",
    "romantic|fall-in-love": "Swoon-worthy love stories, all in.",
    "tired|relax": "Easy, gorgeous, no-effort viewing.",
    "happy|laugh": "Feel-good comedies to keep the good vibes rolling.",
    "thoughtful|think": "Cerebral, layered films that reward attention.",
    "excited|suspense": "Edge-of-your-seat thrillers to match your energy.",
  };
  const key = `${current}|${desired}`;
  if (map[key]) return map[key];

  if (c && d) return `Feeling ${c.toLowerCase()} → we'll help you ${d.toLowerCase()}.`;
  if (d) return `Picks to help you ${d!.toLowerCase()}.`;
  return `Comfort picks for when you feel ${c!.toLowerCase()}.`;
}
