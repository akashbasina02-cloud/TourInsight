import fs from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_FILE = process.env.DATA_FILE || path.join(__dirname, '..', 'data', 'database.json');
const EMPTY = {
  User: [], Trip: [], TripStop: [], Feedback: [], Guide: [], GuideReview: [], OfflinePack: [], Place: [], DestinationImage: [],
  PasswordReset: [],
};
let writeChain = Promise.resolve();

function validateDb(parsed) {
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('Invalid database shape');
  }
  for (const key of Object.keys(EMPTY)) {
    if (Object.hasOwn(parsed, key) && !Array.isArray(parsed[key])) {
      throw new Error('Invalid database collection');
    }
  }
  return { ...structuredClone(EMPTY), ...parsed };
}

export async function readDb() {
  let raw;
  try {
    raw = await fs.readFile(DATA_FILE, 'utf8');
  } catch (err) {
    if (err.code === 'ENOENT') return structuredClone(EMPTY);
    throw new Error('Could not read local database', { cause: err });
  }
  try {
    return validateDb(JSON.parse(raw));
  } catch (err) {
    // Fail closed. A corrupt or truncated file is not an empty database.
    throw new Error('Invalid local database; refusing to overwrite it', { cause: err });
  }
}

async function persistDb(db) {
  const tmp = `${DATA_FILE}.${randomUUID()}.tmp`;
  try {
    await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
    await fs.writeFile(tmp, JSON.stringify(validateDb(db), null, 2), { flag: 'wx', mode: 0o600 });
    await fs.rename(tmp, DATA_FILE);
  } catch (err) {
    await fs.rm(tmp, { force: true }).catch(() => {});
    throw new Error('Could not persist local database', { cause: err });
  }
}

function serialize(fn) {
  const pending = writeChain.then(fn);
  // Report each failure to its caller, but do not poison future writes.
  writeChain = pending.catch(() => {});
  return pending;
}

export async function mutateDb(fn) {
  // Serialize the entire read-modify-write transaction, not merely the final
  // write. This avoids lost updates between simultaneous requests.
  return serialize(async () => {
    const db = await readDb();
    const result = await fn(db);
    await persistDb(db);
    return result;
  });
}

export function publicUser(user) {
  if (!user) return null;
  const { password_hash, otp_code_hash, otp_expires_at, ...safe } = user;
  return safe;
}
