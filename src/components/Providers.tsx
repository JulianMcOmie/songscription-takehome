'use client';

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import type { Song } from '@/lib/types';
import { getAllSongs, putSong, updateSong as dbUpdate, deleteSong as dbDelete, putManySongs, clearAllSongs } from '@/lib/db';
import { seedIfEmpty } from '@/lib/seed';
import { generateMockSongs } from '@/lib/mockSongs';
import { parseMidi } from '@/lib/midi';
import { makeSong } from '@/lib/song';
import { playSong, stopSong, unlock, pause, resume } from '@/lib/audio';
import UploadOverlay from './UploadOverlay';
import FloatingNotes from './FloatingNotes';

const TRANSCRIBE_MS = 4500;

export type UploadStatus = 'idle' | 'working' | 'error';

interface AppCtx {
  songs: Song[];
  loading: boolean;
  refresh: () => Promise<void>;
  patch: (id: string, patch: Partial<Song>) => Promise<void>;
  remove: (id: string) => Promise<void>;
  markPracticed: (id: string) => Promise<void>;
  toggleSaved: (id: string) => Promise<void>;
  // audio (single song at a time)
  activeId: string | null;
  play: (song: Song, opts?: { from?: number; until?: number }) => void;
  stop: () => void;
  // upload
  uploadStatus: UploadStatus;
  uploadName: string | null;
  uploadError: string | null;
  startUpload: (file: File) => void;
  retryUpload: () => void;
  cancelUpload: () => void;
}

const Ctx = createContext<AppCtx | null>(null);

export function useApp(): AppCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error('useApp must be used within <Providers>');
  return c;
}

export default function Providers({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [songs, setSongs] = useState<Song[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeId, setActiveId] = useState<string | null>(null);
  const lastPlay = useRef<{ song: Song; opts?: { from?: number; until?: number } } | null>(null);

  const [uploadStatus, setUploadStatus] = useState<UploadStatus>('idle');
  const [uploadName, setUploadName] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const lastFile = useRef<File | null>(null);
  const pendingNav = useRef<string | null>(null);

  // pause audio when the tab is hidden; resume when it's visible again
  useEffect(() => {
    const onVis = () => (document.hidden ? pause() : resume());
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  // keep the transcribing overlay up until the new song's page is actually active
  useEffect(() => {
    if (pendingNav.current && pathname === `/song/${pendingNav.current}`) {
      pendingNav.current = null;
      setUploadStatus('idle');
      setUploadName(null);
    }
  }, [pathname]);

  const refresh = useCallback(async () => {
    setSongs(await getAllSongs());
  }, []);

  // dev/demo helpers exposed on window: songscription.seedMock(300) / .reset()
  useEffect(() => {
    (window as unknown as { songscription?: unknown }).songscription = {
      async seedMock(n = 300) {
        await putManySongs(generateMockSongs(n));
        await refresh();
        return `seeded ${n} mock songs`;
      },
      async reset() {
        await clearAllSongs();
        await seedIfEmpty();
        await refresh();
        return 'reset to sample songs';
      },
    };
  }, [refresh]);

  useEffect(() => {
    (async () => {
      await seedIfEmpty();
      await refresh();
      setLoading(false);
    })();
  }, [refresh]);

  const patch = useCallback(async (id: string, p: Partial<Song>) => {
    await dbUpdate(id, p);
    setSongs((prev) => prev.map((s) => (s.id === id ? { ...s, ...p } : s)));
  }, []);

  const remove = useCallback(async (id: string) => {
    await dbDelete(id);
    setSongs((prev) => prev.filter((s) => s.id !== id));
  }, []);

  const markPracticed = useCallback(
    async (id: string) => {
      setSongs((prev) => {
        const s = prev.find((x) => x.id === id);
        if (!s) return prev;
        // mock "practiced a bit more" — nudge progress forward
        const progress = Math.min(1, +(s.progress + 0.12).toFixed(3));
        dbUpdate(id, { progress, lastPracticedAt: Date.now() });
        return prev.map((x) => (x.id === id ? { ...x, progress, lastPracticedAt: Date.now() } : x));
      });
    },
    [],
  );

  const toggleSaved = useCallback(
    async (id: string) => {
      const s = songs.find((x) => x.id === id);
      if (!s) return;
      await patch(id, { saved: !s.saved });
    },
    [songs, patch],
  );

  const unlockedRef = useRef(false);

  const play = useCallback((song: Song, opts?: { from?: number; until?: number }) => {
    lastPlay.current = { song, opts };
    setActiveId(song.id);
    // only start audio once the context is unlocked (after a user gesture);
    // the visual roll animates regardless
    if (unlockedRef.current) void playSong(song.id, song.notes, { from: opts?.from ?? 0, until: opts?.until, loop: true });
  }, []);

  const stop = useCallback(() => {
    stopSong();
    setActiveId(null);
  }, []);

  // browsers block audio until a user gesture — unlock on the first one and
  // (re)start whatever was meant to be playing so the hero actually sounds
  useEffect(() => {
    const onGesture = () => {
      if (unlockedRef.current) return;
      unlockedRef.current = true;
      unlock().then(() => {
        const lp = lastPlay.current;
        if (lp) void playSong(lp.song.id, lp.song.notes, { from: lp.opts?.from ?? 0, until: lp.opts?.until, loop: true });
      });
      window.removeEventListener('pointerdown', onGesture);
      window.removeEventListener('keydown', onGesture);
    };
    window.addEventListener('pointerdown', onGesture);
    window.addEventListener('keydown', onGesture);
    window.addEventListener('touchstart', onGesture);
    return () => {
      window.removeEventListener('pointerdown', onGesture);
      window.removeEventListener('keydown', onGesture);
      window.removeEventListener('touchstart', onGesture);
    };
  }, []);

  const startUpload = useCallback(
    async (file: File) => {
      lastFile.current = file;
      setUploadName(file.name);
      setUploadError(null);
      setUploadStatus('working');
      stopSong();
      setActiveId(null);

      const name = file.name.toLowerCase();
      const started = Date.now();
      try {
        if (!name.endsWith('.mid') && !name.endsWith('.midi')) {
          throw new Error('Please upload a MIDI (.mid) file — it stands in for a transcribed song.');
        }
        const buf = await file.arrayBuffer();
        const parsed = parseMidi(buf, file.name);
        const song = makeSong(parsed);
        // keep the "transcribing" animation up for a beat even if parsing is instant
        const elapsed = Date.now() - started;
        if (elapsed < TRANSCRIBE_MS) await new Promise((r) => setTimeout(r, TRANSCRIBE_MS - elapsed));
        await putSong(song, buf);
        await refresh();
        // navigate now but keep the overlay up until the new page is active
        // (cleared by the pathname effect) so it doesn't flash an empty frame
        pendingNav.current = song.id;
        router.push(`/song/${song.id}`);
      } catch (err) {
        // hold the animation briefly so the failure doesn't flash
        const elapsed = Date.now() - started;
        if (elapsed < 1200) await new Promise((r) => setTimeout(r, 1200 - elapsed));
        setUploadError(err instanceof Error ? err.message : 'Something went wrong while transcribing.');
        setUploadStatus('error');
      }
    },
    [refresh, router],
  );

  const retryUpload = useCallback(() => {
    if (lastFile.current) startUpload(lastFile.current);
  }, [startUpload]);

  const cancelUpload = useCallback(() => {
    setUploadStatus('idle');
    setUploadError(null);
    setUploadName(null);
  }, []);

  // global drag-and-drop: drop a file anywhere to upload
  const [dragging, setDragging] = useState(false);
  useEffect(() => {
    let depth = 0;
    const onOver = (e: DragEvent) => {
      if (e.dataTransfer?.types?.includes('Files')) e.preventDefault();
    };
    const onEnter = (e: DragEvent) => {
      if (e.dataTransfer?.types?.includes('Files')) {
        depth++;
        setDragging(true);
      }
    };
    const onLeave = () => {
      depth = Math.max(0, depth - 1);
      if (depth === 0) setDragging(false);
    };
    const onDrop = (e: DragEvent) => {
      e.preventDefault();
      depth = 0;
      setDragging(false);
      const file = e.dataTransfer?.files?.[0];
      if (file) startUpload(file);
    };
    window.addEventListener('dragover', onOver);
    window.addEventListener('dragenter', onEnter);
    window.addEventListener('dragleave', onLeave);
    window.addEventListener('drop', onDrop);
    return () => {
      window.removeEventListener('dragover', onOver);
      window.removeEventListener('dragenter', onEnter);
      window.removeEventListener('dragleave', onLeave);
      window.removeEventListener('drop', onDrop);
    };
  }, [startUpload]);

  const value: AppCtx = {
    songs,
    loading,
    refresh,
    patch,
    remove,
    markPracticed,
    toggleSaved,
    activeId,
    play,
    stop,
    uploadStatus,
    uploadName,
    uploadError,
    startUpload,
    retryUpload,
    cancelUpload,
  };

  return (
    <Ctx.Provider value={value}>
      <FloatingNotes />
      {children}
      {dragging && uploadStatus === 'idle' && <DropHint />}
      {uploadStatus !== 'idle' && <UploadOverlay />}
    </Ctx.Provider>
  );
}

function DropHint() {
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 180,
        pointerEvents: 'none',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(5,6,8,.6)',
        backdropFilter: 'blur(3px)',
      }}
    >
      <div
        style={{
          border: '2px dashed oklch(0.82 0.15 245/ 0.7)',
          borderRadius: 18,
          padding: '40px 60px',
          color: '#f4f4f5',
          font: "700 20px 'Archivo',sans-serif",
          background: 'rgba(10,12,14,.6)',
        }}
      >
        Drop to transcribe ♪
      </div>
    </div>
  );
}
