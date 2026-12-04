export type BookingAttachment = {
  id: string;
  name: string;
  kind: "image" | "video";
  mimeType: string;
  size: number;
};

type StoredBookingAttachment = BookingAttachment & { blob: Blob };

const DATABASE_NAME = "kaamconnect-booking-media";
const STORE_NAME = "attachments";

function openDatabase(): Promise<IDBDatabase> {
  if (typeof window === "undefined" || !window.indexedDB) {
    return Promise.reject(new Error("Attachment storage is unavailable in this browser."));
  }

  return new Promise((resolve, reject) => {
    const request = window.indexedDB.open(DATABASE_NAME, 1);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Could not open attachment storage."));
  });
}

function waitForTransaction(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error ?? new Error("Could not save attachments."));
    transaction.onabort = () => reject(transaction.error ?? new Error("Attachment saving was interrupted."));
  });
}

export async function saveBookingMedia(files: File[]): Promise<BookingAttachment[]> {
  if (files.length === 0) return [];

  const database = await openDatabase();
  const transaction = database.transaction(STORE_NAME, "readwrite");
  const completion = waitForTransaction(transaction);
  const store = transaction.objectStore(STORE_NAME);
  const attachments = files.map((file): BookingAttachment => {
    const attachment: BookingAttachment = {
      id: globalThis.crypto.randomUUID(),
      name: file.name,
      kind: file.type.startsWith("video/") ? "video" : "image",
      mimeType: file.type,
      size: file.size,
    };
    store.put({ ...attachment, blob: file } satisfies StoredBookingAttachment);
    return attachment;
  });

  try {
    await completion;
    return attachments;
  } finally {
    database.close();
  }
}

export async function loadBookingMedia(id: string): Promise<StoredBookingAttachment | null> {
  const database = await openDatabase();

  try {
    return await new Promise((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, "readonly");
      const request = transaction.objectStore(STORE_NAME).get(id) as IDBRequest<StoredBookingAttachment | undefined>;
      request.onsuccess = () => resolve(request.result ?? null);
      request.onerror = () => reject(request.error ?? new Error("Could not read attachment."));
    });
  } finally {
    database.close();
  }
}