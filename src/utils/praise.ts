export const EFFORT_PRAISE_MESSAGES: string[] = [
  'I love how you broke that word into chunks!',
  'Great strategy using your listening tool!',
  'Your brain is building stronger word pathways every time you try!',
  'Awesome persistence—you stuck with that tricky pattern!',
  'Way to use your eyes, ears, and fingers together!',
  'Look at how carefully you checked each sound!',
];

export function pickEffortPraise(index: number = 0): string {
  return EFFORT_PRAISE_MESSAGES[Math.abs(index) % EFFORT_PRAISE_MESSAGES.length];
}
