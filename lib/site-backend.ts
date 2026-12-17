
import { createHash, randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { MongoClient } from 'mongodb';

type Account = { _id: string; name: string; passwordHash: string; role: 'admin' | 'user'; disabledAt?: Date };
type Session = { _id: string; email: string; expiresAt: Date };
type Attempt = { _id: string; count: number; expiresAt: Date };
type Announcement = { _id: string; title: string; body: string; updatedAt: Date };

let connection: Promise<MongoClient> | undefined;
export async function database() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error('MONGODB_URI is required.');
  connection ??= new MongoClient(uri).connect().catch((error) => {
    connection = undefined;
    throw error;
  });
  return (await connection).db();
}

function hashPassword(password: string) {
  const salt = randomBytes(16).toString('hex');
  return salt + ':' + scryptSync(password, salt, 64).toString('hex');
}

function verifyPassword(password: string, saved: string) {
  const [salt, digest] = saved.split(':');
  return timingSafeEqual(Buffer.from(digest, 'hex'), scryptSync(password, salt, 64));
}

const fallbackHash = hashPassword(randomBytes(32).toString('hex'));
const sessionMinutes = 60 * 12;
const tokenId = (token: string) => createHash('sha256').update(token).digest('hex');
const accountData = (account: Account) => ({
  id: account._id, email: account._id, name: account.name, fullName: account.name,
  role: account.role, isAdmin: account.role === 'admin', isAuthenticated: true,
});

function adminEmail() {
  return process.env.SITE_ADMIN_EMAIL?.trim().toLowerCase();
}

async function initializeAdmin(email: string) {
  const password = process.env.SITE_ADMIN_PASSWORD;
  if (!password || email !== adminEmail()) return;
  const accounts = (await database()).collection<Account>('site_accounts');
  if (await accounts.findOne({_id: email, role: 'admin'})) return;
  await accounts.updateOne({_id: email}, {$setOnInsert: {
    name: 'Site administrator', passwordHash: hashPassword(password), role: 'admin',
  }}, {upsert: true});
}

export async function authenticate(email: string, password: string) {
  const db = await database();
  const attempts = db.collection<Attempt>('site_login_attempts');
  const minute = Math.floor(Date.now() / 600_000);
  const key = minute + ':' + email;
  await attempts.createIndex({expiresAt: 1}, {expireAfterSeconds: 0});
  const attempt = await attempts.findOneAndUpdate({_id: key}, {
    $inc: {count: 1}, $setOnInsert: {expiresAt: new Date((minute + 1) * 600_000)},
  }, {upsert: true, returnDocument: 'after'});
  if (!attempt || attempt.count > 10) return {limited: true, account: null};
  await initializeAdmin(email);
  const account = await db.collection<Account>('site_accounts').findOne({_id: email});
  const matches = verifyPassword(password, account?.passwordHash ?? fallbackHash);
  if (!matches || !account || account.disabledAt) return {limited: false, account: null};
  await attempts.deleteOne({_id: key});
  return {limited: false, account};
}

export async function register(email: string, name: string, password: string) {
  if (email === adminEmail()) return null;
  const accounts = (await database()).collection<Account>('site_accounts');
  const account: Account = {_id: email, name, passwordHash: hashPassword(password), role: 'user'};
  const result = await accounts.updateOne({_id: email}, {$setOnInsert: account}, {upsert: true});
  return result.upsertedCount === 1 ? account : null;
}

export async function startSession(account: Account) {
  const token = randomBytes(32).toString('base64url');
  const maxAge = sessionMinutes * 60;
  const sessions = (await database()).collection<Session>('site_sessions');
  await sessions.createIndex({expiresAt: 1}, {expireAfterSeconds: 0});
  await sessions.insertOne({_id: tokenId(token), email: account._id, expiresAt: new Date(Date.now() + maxAge * 1000)});
  return {token, maxAge, user: accountData(account)};
}

export async function sessionUser(token: string | undefined) {
  if (!token || !/^[\w-]{43}$/.test(token)) return null;
  const db = await database();
  const session = await db.collection<Session>('site_sessions').findOne({_id: tokenId(token), expiresAt: {$gt: new Date()}});
  if (!session) return null;
  const account = await db.collection<Account>('site_accounts').findOne({_id: session.email});
  return account && !account.disabledAt ? accountData(account) : null;
}

export async function endSession(token: string | undefined) {
  if (token && /^[\w-]{43}$/.test(token)) {
    await (await database()).collection<Session>('site_sessions').deleteOne({_id: tokenId(token)});
  }
}

export async function getAnnouncement() {
  return (await database()).collection<Announcement>('site_content').findOne({_id: 'announcement'});
}

export async function saveAnnouncement(title: string, body: string) {
  const content = (await database()).collection<Announcement>('site_content');
  if (!title && !body) {
    await content.deleteOne({_id: 'announcement'});
    return;
  }
  await content.updateOne({_id: 'announcement'}, {$set: {title, body, updatedAt: new Date()}}, {upsert: true});
}

export async function listAccounts(after: string) {
  const accounts = (await database()).collection<Account>('site_accounts');
  const filter = after ? {role: 'user' as const, _id: {$gt: after}} : {role: 'user' as const};
  const rows = await accounts.find(filter, {projection: {passwordHash: 0}}).sort({_id: 1}).limit(51).toArray();
  const users = rows.slice(0, 50).map((row) => ({email: row._id, name: row.name, suspended: Boolean(row.disabledAt)}));
  return {users, next: rows.length > 50 ? users[49].email : null};
}

export async function setAccountSuspended(email: string, suspended: boolean) {
  const db = await database();
  const result = await db.collection<Account>('site_accounts').updateOne(
    {_id: email, role: 'user'},
    suspended ? {$set: {disabledAt: new Date()}} : {$unset: {disabledAt: ''}},
  );
  if (suspended && result.matchedCount) await db.collection<Session>('site_sessions').deleteMany({email});
  return result.matchedCount > 0;
}

type WorkRecord = {
  _id: string;
  owner: string;
  title: string;
  detail: string;
  status: "Submitted" | "Reviewed";
  createdAt: Date;
};

export async function appendRecord(owner: string, title: string, detail: string) {
  const items = (await database()).collection<WorkRecord>("site_records");
  await items.insertOne({ _id: randomBytes(16).toString("hex"), owner, title, detail,
    status: "Submitted", createdAt: new Date() });
}

export async function readRecords(owner: string, admin: boolean) {
  const items = (await database()).collection<WorkRecord>("site_records");
  const records = await items.find(admin ? {} : { owner }).sort({ createdAt: -1 }).limit(100).toArray();
  return records.map(({ _id, ...record }) => ({ id: _id, ...record }));
}

export async function markReviewed(id: string) {
  const items = (await database()).collection<WorkRecord>("site_records");
  const result = await items.updateOne({ _id: id }, { $set: { status: "Reviewed" } });
  return result.matchedCount > 0;
}
