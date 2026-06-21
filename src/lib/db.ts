import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { Song } from './types';

interface SongScriptionDB extends DBSchema {
  songs: {
    key: string;
    value: Song;
    indexes: {
      createdAt: number;
      lastPracticedAt: number;
      difficulty: string;
      genre: string;
    };
  };
  // raw .mid files kept separately so listing songs never loads the binaries
  files: {
    key: string;
    value: { id: string; data: ArrayBuffer };
  };
}

let dbPromise: Promise<IDBPDatabase<SongScriptionDB>> | null = null;

function getDB() {
  if (!dbPromise) {
    dbPromise = openDB<SongScriptionDB>('songscription', 1, {
      upgrade(db) {
        const songs = db.createObjectStore('songs', { keyPath: 'id' });
        songs.createIndex('createdAt', 'createdAt');
        songs.createIndex('lastPracticedAt', 'lastPracticedAt');
        songs.createIndex('difficulty', 'difficulty');
        songs.createIndex('genre', 'genre');
        db.createObjectStore('files', { keyPath: 'id' });
      },
    });
  }
  return dbPromise;
}

export async function getAllSongs(): Promise<Song[]> {
  const db = await getDB();
  const songs = await db.getAllFromIndex('songs', 'createdAt');
  return songs.reverse(); // newest first
}

export async function getSong(id: string): Promise<Song | undefined> {
  return (await getDB()).get('songs', id);
}

export async function putSong(song: Song, file?: ArrayBuffer): Promise<void> {
  const db = await getDB();
  const tx = db.transaction(['songs', 'files'], 'readwrite');
  await tx.objectStore('songs').put(song);
  if (file) await tx.objectStore('files').put({ id: song.id, data: file });
  await tx.done;
}

export async function updateSong(id: string, patch: Partial<Song>): Promise<Song | undefined> {
  const db = await getDB();
  const existing = await db.get('songs', id);
  if (!existing) return undefined;
  const updated = { ...existing, ...patch };
  await db.put('songs', updated);
  return updated;
}

export async function deleteSong(id: string): Promise<void> {
  const db = await getDB();
  const tx = db.transaction(['songs', 'files'], 'readwrite');
  await tx.objectStore('songs').delete(id);
  await tx.objectStore('files').delete(id);
  await tx.done;
}

export async function getFile(id: string): Promise<ArrayBuffer | undefined> {
  const rec = await (await getDB()).get('files', id);
  return rec?.data;
}

export async function songCount(): Promise<number> {
  return (await getDB()).count('songs');
}

/** bulk-insert songs in one transaction (used for demo/mock seeding) */
export async function putManySongs(songs: Song[]): Promise<void> {
  const db = await getDB();
  const tx = db.transaction('songs', 'readwrite');
  for (const s of songs) tx.store.put(s);
  await tx.done;
}

/** wipe the whole library (songs + files) */
export async function clearAllSongs(): Promise<void> {
  const db = await getDB();
  const tx = db.transaction(['songs', 'files'], 'readwrite');
  await tx.objectStore('songs').clear();
  await tx.objectStore('files').clear();
  await tx.done;
}
