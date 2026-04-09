import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from 'react';
import {Note, SortOrder} from '../types';
import {
  getAllNotes,
  saveNote,
  deleteNoteById,
  getNoteById,
} from '../storage/noteStorage';
import {generateId} from '../utils/noteUtils';
import {stripHtml} from '../utils/noteUtils';

interface NotesContextType {
  notes: Note[];
  trash: Note[];
  isLoading: boolean;
  createNote: () => Promise<Note>;
  updateNote: (note: Note) => Promise<void>;
  deleteNote: (id: string) => Promise<void>;
  restoreNote: (id: string) => Promise<void>;
  permanentDeleteNote: (id: string) => Promise<void>;
  emptyTrash: () => Promise<void>;
  duplicateNote: (id: string) => Promise<Note | null>;
  togglePin: (id: string) => Promise<void>;
  toggleLock: (id: string) => Promise<void>;
  getNoteById: (id: string) => Note | undefined;
  refreshNotes: () => Promise<void>;
  sortOrder: SortOrder;
  setSortOrder: (order: SortOrder) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  filteredNotes: Note[];
}

const NotesContext = createContext<NotesContextType>({} as NotesContextType);

export function NotesProvider({children}: {children: React.ReactNode}) {
  const [allNotes, setAllNotes] = useState<Note[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [sortOrder, setSortOrder] = useState<SortOrder>('updatedAt');
  const [searchQuery, setSearchQuery] = useState('');

  const refreshNotes = useCallback(async () => {
    const stored = await getAllNotes();
    setAllNotes(stored);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    refreshNotes();
  }, [refreshNotes]);

  const notes = React.useMemo(() => {
    return allNotes.filter(n => !n.isDeleted);
  }, [allNotes]);

  const trash = React.useMemo(() => {
    return allNotes.filter(n => n.isDeleted);
  }, [allNotes]);

  const filteredNotes = React.useMemo(() => {
    let result = notes;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        n =>
          n.title.toLowerCase().includes(q) ||
          n.contentPlain.toLowerCase().includes(q),
      );
    }

    return [...result].sort((a, b) => {
      if (sortOrder === 'pinned') {
        if (a.isPinned && !b.isPinned) return -1;
        if (!a.isPinned && b.isPinned) return 1;
        return b.updatedAt - a.updatedAt;
      }
      if (sortOrder === 'alphabetical') {
        return a.title.localeCompare(b.title);
      }
      if (sortOrder === 'createdAt') {
        return b.createdAt - a.createdAt;
      }
      // default: updatedAt, pinned always first
      if (a.isPinned && !b.isPinned) return -1;
      if (!a.isPinned && b.isPinned) return 1;
      return b.updatedAt - a.updatedAt;
    });
  }, [notes, searchQuery, sortOrder]);

  const createNote = useCallback(async (): Promise<Note> => {
    const now = Date.now();
    const note: Note = {
      id: generateId(),
      title: '',
      content: '',
      contentPlain: '',
      createdAt: now,
      updatedAt: now,
      isPinned: false,
      isLocked: false,
      isDeleted: false,
      wordCount: 0,
      charCount: 0,
    };
    await saveNote(note);
    setAllNotes(prev => [note, ...prev]);
    return note;
  }, []);

  const updateNote = useCallback(async (note: Note) => {
    const plain = stripHtml(note.content);
    const updated: Note = {
      ...note,
      contentPlain: plain,
      wordCount: plain.trim() ? plain.trim().split(/\s+/).length : 0,
      charCount: plain.length,
      updatedAt: Date.now(),
    };
    await saveNote(updated);
    setAllNotes(prev => prev.map(n => (n.id === updated.id ? updated : n)));
  }, []);

  const deleteNote = useCallback(async (id: string) => {
    const now = Date.now();
    setAllNotes(prev =>
      prev.map(n =>
        n.id === id ? {...n, isDeleted: true, deletedAt: now} : n,
      ),
    );
    const existing = allNotes.find(n => n.id === id);
    if (existing) {
      await saveNote({...existing, isDeleted: true, deletedAt: now});
    }
  }, [allNotes]);

  const restoreNote = useCallback(async (id: string) => {
    setAllNotes(prev =>
      prev.map(n =>
        n.id === id ? {...n, isDeleted: false, deletedAt: undefined} : n,
      ),
    );
    const existing = allNotes.find(n => n.id === id);
    if (existing) {
      await saveNote({...existing, isDeleted: false, deletedAt: undefined});
    }
  }, [allNotes]);

  const permanentDeleteNote = useCallback(async (id: string) => {
    await deleteNoteById(id);
    setAllNotes(prev => prev.filter(n => n.id !== id));
  }, []);

  const emptyTrash = useCallback(async () => {
    const trashNotes = allNotes.filter(n => n.isDeleted);
    await Promise.all(trashNotes.map(n => deleteNoteById(n.id)));
    setAllNotes(prev => prev.filter(n => !n.isDeleted));
  }, [allNotes]);

  const duplicateNote = useCallback(
    async (id: string): Promise<Note | null> => {
      const source = allNotes.find(n => n.id === id);
      if (!source) return null;
      const now = Date.now();
      const copy: Note = {
        ...source,
        id: generateId(),
        title: source.title ? `${source.title} (copia)` : '',
        createdAt: now,
        updatedAt: now,
        isPinned: false,
        isDeleted: false,
        deletedAt: undefined,
      };
      await saveNote(copy);
      setAllNotes(prev => [copy, ...prev]);
      return copy;
    },
    [allNotes],
  );

  const togglePin = useCallback(
    async (id: string) => {
      const note = allNotes.find(n => n.id === id);
      if (!note) return;
      const updated = {...note, isPinned: !note.isPinned, updatedAt: Date.now()};
      await saveNote(updated);
      setAllNotes(prev => prev.map(n => (n.id === id ? updated : n)));
    },
    [allNotes],
  );

  const toggleLock = useCallback(
    async (id: string) => {
      const note = allNotes.find(n => n.id === id);
      if (!note) return;
      const updated = {
        ...note,
        isLocked: !note.isLocked,
        updatedAt: Date.now(),
      };
      await saveNote(updated);
      setAllNotes(prev => prev.map(n => (n.id === id ? updated : n)));
    },
    [allNotes],
  );

  const getNote = useCallback(
    (id: string) => allNotes.find(n => n.id === id),
    [allNotes],
  );

  return (
    <NotesContext.Provider
      value={{
        notes,
        trash,
        isLoading,
        createNote,
        updateNote,
        deleteNote,
        restoreNote,
        permanentDeleteNote,
        emptyTrash,
        duplicateNote,
        togglePin,
        toggleLock,
        getNoteById: getNote,
        refreshNotes,
        sortOrder,
        setSortOrder,
        searchQuery,
        setSearchQuery,
        filteredNotes,
      }}>
      {children}
    </NotesContext.Provider>
  );
}

export function useNotes() {
  return useContext(NotesContext);
}
