import AsyncStorage from '@react-native-async-storage/async-storage';
import {Note} from '../types';

const NOTES_KEY = '@easynote_notes';

export async function getAllNotes(): Promise<Note[]> {
  try {
    const raw = await AsyncStorage.getItem(NOTES_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as Note[];
  } catch {
    return [];
  }
}

export async function saveNote(note: Note): Promise<void> {
  const all = await getAllNotes();
  const idx = all.findIndex(n => n.id === note.id);
  if (idx >= 0) {
    all[idx] = note;
  } else {
    all.unshift(note);
  }
  await AsyncStorage.setItem(NOTES_KEY, JSON.stringify(all));
}

export async function deleteNoteById(id: string): Promise<void> {
  const all = await getAllNotes();
  const filtered = all.filter(n => n.id !== id);
  await AsyncStorage.setItem(NOTES_KEY, JSON.stringify(filtered));
}

export async function getNoteById(id: string): Promise<Note | undefined> {
  const all = await getAllNotes();
  return all.find(n => n.id === id);
}

export async function clearAllNotes(): Promise<void> {
  await AsyncStorage.removeItem(NOTES_KEY);
}
