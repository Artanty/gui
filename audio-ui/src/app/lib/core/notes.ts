const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const;
const WHITE_PITCH_CLASSES = new Set([0, 2, 4, 5, 7, 9, 11]);

/** "C4" -> 60, "A4" -> 69, "F#5" -> 78. */
export function noteToNoteNum(note: string): number {
  const match = /^([A-Ga-g])([#b]?)(-?\d+)$/.exec(note.trim());
  if (!match) throw new Error(`[audio-ui] invalid note name: ${note}`);
  let index = NOTE_NAMES.indexOf(match[1].toUpperCase() as (typeof NOTE_NAMES)[number]);
  if (match[2] === '#') index += 1;
  if (match[2] === 'b') index -= 1;
  const octave = Number(match[3]);
  return (octave + 1) * 12 + ((index % 12) + 12) % 12;
}

/** 60 -> "C4". */
export function noteNumToNote(noteNum: number): string {
  const octave = Math.floor(noteNum / 12) - 1;
  const name = NOTE_NAMES[((noteNum % 12) + 12) % 12];
  return `${name}${octave}`;
}

export function isWhiteKey(noteNum: number): boolean {
  return WHITE_PITCH_CLASSES.has(((noteNum % 12) + 12) % 12);
}

/** "C4"/60 -> 60 — accepts note names or MIDI numbers. */
export function coerceNote(note: string | number): number {
  return typeof note === 'number' ? note : noteToNoteNum(note);
}

export function createNoteNumSet(notes: (string | number)[]): Set<number> {
  return new Set(notes.map(coerceNote));
}

export function isNoteOn(noteSet: Set<number>, note: number): boolean {
  return noteSet.has(note);
}
