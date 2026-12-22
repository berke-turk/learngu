export type Storage = { read(): Promise<string | null>; write(data: string): Promise<void> };

const open = () =>
  new Promise<IDBDatabase>((resolve, reject) => {
    const req = indexedDB.open("learngu", 1);
    req.onupgradeneeded = () => req.result.createObjectStore("db");
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
let conn: Promise<IDBDatabase> | null = null;

export const idbStorage: Storage = {
  async read() {
    const idb = await (conn ??= open());
    return new Promise((resolve, reject) => {
      const req = idb.transaction("db").objectStore("db").get("snapshot");
      req.onsuccess = () => resolve((req.result as string | undefined) ?? null);
      req.onerror = () => reject(req.error);
    });
  },
  async write(data) {
    const idb = await (conn ??= open());
    return new Promise((resolve, reject) => {
      const tx = idb.transaction("db", "readwrite");
      tx.objectStore("db").put(data, "snapshot");
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
  },
};
