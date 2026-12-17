
import { NextRequest, NextResponse } from 'next/server';
import { appendRecord, readRecords, markReviewed, authenticate, endSession, getAnnouncement, listAccounts, register, saveAnnouncement, setAccountSuspended, sessionUser, startSession } from '@/lib/site-backend';

export const runtime = 'nodejs';
const cookie = 'domain_session_livecattleauct_com';
type Params = { params: Promise<{ operation: string }> };
const response = (body: unknown, status = 200) => NextResponse.json(body, {status, headers: {'Cache-Control': 'no-store'}});

function sameOrigin(request: NextRequest) {
  const origin = request.headers.get('origin');
  if (!origin) return true;
  try {
    return new URL(origin).host === (request.headers.get('host') || request.nextUrl.host);
  } catch {
    return false;
  }
}

export async function GET(request: NextRequest, context: Params) {
  const {operation} = await context.params;
  try {
    if (operation === 'records') {
      const member = await sessionUser(request.cookies.get(cookie)?.value);
      if (!member) return response({error: 'Sign in to view records.'}, 401);
      return response({records: await readRecords(member.email, member.isAdmin)});
    }
    if (operation === 'users') {
      if ((await sessionUser(request.cookies.get(cookie)?.value))?.role !== 'admin') return response({error: 'Administrator access required.'}, 403);
      const after = request.nextUrl.searchParams.get('after') ?? '';
      if (after.length > 254) return response({error: 'Invalid cursor.'}, 400);
      return response(await listAccounts(after));
    }
    if (operation === 'session') return response({user: await sessionUser(request.cookies.get(cookie)?.value)});
    if (operation === 'announcement') return response({announcement: await getAnnouncement()});
    return response({error: 'Unknown operation.'}, 404);
  } catch {
    return response({error: 'The database is unavailable.'}, 503);
  }
}

export async function POST(request: NextRequest, context: Params) {
  if (!sameOrigin(request)) return response({error: 'Origin rejected.'}, 403);
  const {operation} = await context.params;
  const token = request.cookies.get(cookie)?.value;
  try {
    if (operation === 'logout') {
      await endSession(token);
      const result = response({ok: true});
      result.cookies.delete(cookie);
      return result;
    }
    const input = await request.json().catch(() => null);
    if (!input || typeof input !== 'object') return response({error: 'Invalid request.'}, 400);
    if (operation === 'records' || operation === 'review-record') {
      const member = await sessionUser(token);
      if (!member) return response({error: 'Sign in to update records.'}, 401);
      if (operation === 'review-record') {
        if (!member.isAdmin) return response({error: 'Administrator access required.'}, 403);
        if (typeof input.id !== 'string' || !/^[a-f0-9]{32}$/.test(input.id)) {
          return response({error: 'Invalid record.'}, 400);
        }
        return (await markReviewed(input.id)) ? response({ok: true}) : response({error: 'Record not found.'}, 404);
      }
      const title = typeof input.title === 'string' ? input.title.trim() : '';
      const detail = typeof input.detail === 'string' ? input.detail.trim() : '';
      if (!title || title.length > 120 || !detail || detail.length > 2000) {
        return response({error: 'Enter a title and details within the field limits.'}, 400);
      }
      await appendRecord(member.email, title, detail);
      return response({ok: true}, 201);
    }
    if (operation === 'users') {
      if ((await sessionUser(token))?.role !== 'admin') return response({error: 'Administrator access required.'}, 403);
      if (typeof input.email !== 'string' || input.email.length > 254 || typeof input.suspended !== 'boolean') return response({error: 'Invalid account update.'}, 400);
      const changed = await setAccountSuspended(input.email.trim().toLowerCase(), input.suspended);
      return changed ? response({ok: true}) : response({error: 'User account not found.'}, 404);
    }
    if (operation === 'announcement') {
      if ((await sessionUser(token))?.role !== 'admin') return response({error: 'Administrator access required.'}, 403);
      if (typeof input.title !== 'string' || input.title.length > 120 || typeof input.body !== 'string' || input.body.length > 2000) {
        return response({error: 'Invalid announcement.'}, 400);
      }
      await saveAnnouncement(input.title.trim(), input.body.trim());
      return response({ok: true});
    }
    if (operation !== 'login' && operation !== 'signup') return response({error: 'Unknown operation.'}, 404);
    const email = typeof input.email === 'string' ? input.email.trim().toLowerCase() : '';
    const password = typeof input.password === 'string' ? input.password : '';
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !password || password.length > 128) {
      return response({error: 'Enter a valid email and password.'}, 400);
    }
    let account;
    if (operation === 'signup') {
      const name = typeof input.name === 'string' ? input.name.trim() : '';
      if (!name || name.length > 100 || password.length < 8) return response({error: 'Enter a name and a password of at least eight characters.'}, 400);
      account = await register(email, name, password);
      if (!account) return response({error: 'Unable to create this account.'}, 409);
    } else {
      const login = await authenticate(email, password);
      if (login.limited) return response({error: 'Too many attempts. Try again later.'}, 429);
      account = login.account;
      if (!account) return response({error: 'Invalid email or password.'}, 401);
    }
    if (token) await endSession(token);
    const session = await startSession(account);
    const result = response({user: session.user, success: true, isAdmin: session.user.isAdmin});
    result.cookies.set(cookie, session.token, {
      httpOnly: true, sameSite: 'lax', maxAge: session.maxAge, path: '/',
      secure: request.nextUrl.protocol === 'https:' || process.env.SITE_SECURE_COOKIES === 'true',
    });
    return result;
  } catch {
    return response({error: 'Unable to complete the request.'}, 503);
  }
}
