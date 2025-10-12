export async function openDownloadsDB() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open('downloads', 1);

    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      db.createObjectStore('downloads', { keyPath: 'id' });
    };
  });
} 