import { SignJWT, jwtVerify } from 'jose';
import bcrypt from 'bcryptjs';

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || 'tradeiq-pro-secret-key-2026');

export interface StoredUser {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  passwordHash: string;
  createdAt: string;
}

// In-memory user store (persists across warm serverless invocations)
// For production, replace with a database (MongoDB Atlas, Supabase, etc.)
const users = new Map<string, StoredUser>();

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function createToken(userId: string, email: string): Promise<string> {
  return new SignJWT({ sub: userId, email })
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime('7d')
    .setIssuedAt()
    .sign(JWT_SECRET);
}

export async function verifyToken(token: string): Promise<{ sub: string; email: string } | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload as any;
  } catch { return null; }
}

export function getUserFromRequest(request: Request): Promise<{ sub: string; email: string } | null> {
  const auth = request.headers.get('authorization');
  if (!auth?.startsWith('Bearer ')) return Promise.resolve(null);
  return verifyToken(auth.slice(7));
}

export async function registerUser(email: string, password: string, fullName: string, phone: string) {
  // Check if email already exists
  const allUsers = Array.from(users.values());
  const exists = allUsers.find(u => u.email.toLowerCase() === email.toLowerCase().trim());
  if (exists) {
    throw new Error('An account with this email already exists');
  }
  if (password.length < 8) throw new Error('Password must be at least 8 characters');
  if (!email.includes('@')) throw new Error('Invalid email address');

  const user: StoredUser = {
    id: crypto.randomUUID(),
    email: email.toLowerCase().trim(),
    fullName: fullName.trim(),
    phone: phone.trim(),
    passwordHash: await hashPassword(password),
    createdAt: new Date().toISOString(),
  };
  users.set(user.id, user);

  const token = await createToken(user.id, user.email);
  const { passwordHash, ...safeUser } = user;
  return { user: safeUser, token };
}

export async function loginUser(email: string, password: string) {
  const allUsers = Array.from(users.values());
  const foundUser = allUsers.find(u => u.email.toLowerCase() === email.toLowerCase().trim()) || null;
  if (!foundUser) throw new Error('Invalid email or password');

  const valid = await verifyPassword(password, foundUser.passwordHash);
  if (!valid) throw new Error('Invalid email or password');

  const token = await createToken(foundUser.id, foundUser.email);
  const { passwordHash, ...safeUser } = foundUser;
  return { user: safeUser, token };
}

export function getUser(userId: string) {
  const user = users.get(userId);
  if (!user) return null;
  const { passwordHash, ...safeUser } = user;
  return safeUser;
}
