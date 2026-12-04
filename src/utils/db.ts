import { openDB, type DBSchema } from 'idb';

export interface Bg {
  id: string,
  blob: Blob,
  name: string,
  date: number
}

interface BgDB extends DBSchema {
  backgrounds: {
    key: string,
    value: Bg,
    indexes: {
      selectedAt: number,
    }
  }
}

export const dbPromise = openDB<BgDB>('bgDb', 2, {
  upgrade: (db)=> db.createObjectStore('backgrounds', { keyPath: 'id' }).createIndex('selectedAt', 'date')
})

export const createBg = (file: File)=> {
  return {
    id: crypto.randomUUID(),
    blob: file,
    name: file.name,
    date: Date.now(),
  }
}
export const addBgFromBg = async (bg: Bg)=> {
  const db = await dbPromise;
  return await db.add('backgrounds', bg);
}
export const addBgFromFile = async (file: File)=> {
  const db = await dbPromise;
  return await db.add('backgrounds', createBg(file));
}
export const putBg = async (bg: Bg)=> {
  const db = await dbPromise;
  return await db.put('backgrounds', bg);
}
export const getAllBg = async ()=> {
  const db = await dbPromise;
  const bgs = await db.getAllFromIndex('backgrounds', 'selectedAt');
  return bgs;
}
export const deleteBg = async (key: BgDB['backgrounds']['key'])=> {
  const db = await dbPromise;
  await db.delete('backgrounds', key);
}
export const getBg = async (key: BgDB['backgrounds']['key'])=> {
  const db = await dbPromise;
  const bg = await db.get('backgrounds', key);
  return bg;
}