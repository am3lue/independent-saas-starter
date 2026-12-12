import { promises as fs } from 'fs';
import path from 'path';
import { randomUUID } from 'crypto';

const STORAGE_ROOT = path.join(process.cwd(), '.sim-storage');

interface StoredFile {
  key: string;
  originalName: string;
  mimeType: string;
  size: number;
  metadata: Record<string, string>;
  uploadedAt: Date;
  path: string;
}

const fileIndex: Map<string, StoredFile> = new Map();

async function ensureStorageDir(): Promise<void> {
  try {
    await fs.mkdir(STORAGE_ROOT, { recursive: true });
  } catch {
    // Ignore
  }
}

function generateKey(originalName: string, prefix?: string): string {
  const ext = path.extname(originalName);
  const base = path.basename(originalName, ext).replace(/[^a-zA-Z0-9-_]/g, '_');
  const uuid = randomUUID().slice(0, 8);
  return `${prefix ? `${prefix}/` : ''}${Date.now()}_${uuid}_${base}${ext}`;
}

export const storageSimulation = {
  async upload(params: {
    key?: string;
    body: Buffer | Uint8Array | string;
    originalName: string;
    mimeType: string;
    metadata?: Record<string, string>;
    prefix?: string;
  }): Promise<{ key: string; url: string; size: number }> {
    await ensureStorageDir();

    const key = params.key || generateKey(params.originalName, params.prefix);
    const filePath = path.join(STORAGE_ROOT, key);
    await fs.mkdir(path.dirname(filePath), { recursive: true });

    const buffer = Buffer.isBuffer(params.body) ? params.body : Buffer.from(params.body);
    await fs.writeFile(filePath, buffer);

    const stored: StoredFile = {
      key,
      originalName: params.originalName,
      mimeType: params.mimeType,
      size: buffer.length,
      metadata: params.metadata || {},
      uploadedAt: new Date(),
      path: filePath,
    };

    fileIndex.set(key, stored);
    console.log(`📁 [SIM] File uploaded: ${key} (${buffer.length} bytes)`);

    return {
      key,
      url: `/sim-storage/${key}`,
      size: buffer.length,
    };
  },

  async download(key: string): Promise<{ body: Buffer; metadata: StoredFile } | null> {
    const stored = fileIndex.get(key);
    if (!stored) return null;

    try {
      const body = await fs.readFile(stored.path);
      return { body, metadata: stored };
    } catch {
      return null;
    }
  },

  async delete(key: string): Promise<boolean> {
    const stored = fileIndex.get(key);
    if (!stored) return false;

    try {
      await fs.unlink(stored.path);
      fileIndex.delete(key);
      console.log(`📁 [SIM] File deleted: ${key}`);
      return true;
    } catch {
      return false;
    }
  },

  async list(prefix?: string): Promise<StoredFile[]> {
    return Array.from(fileIndex.values())
      .filter(f => !prefix || f.key.startsWith(prefix))
      .sort((a, b) => b.uploadedAt.getTime() - a.uploadedAt.getTime());
  },

  async getMetadata(key: string): Promise<StoredFile | null> {
    return fileIndex.get(key) || null;
  },

  async exists(key: string): Promise<boolean> {
    return fileIndex.has(key);
  },

  getStorageRoot(): string {
    return STORAGE_ROOT;
  },

  clear(): void {
    fileIndex.clear();
  },
};