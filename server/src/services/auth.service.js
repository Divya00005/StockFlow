import bcrypt from 'bcryptjs';
import prisma from '../config/prisma.js';
import { signToken } from '../utils/jwt.js';

// ─── Auth Service ─────────────────────────────────────────────
// Contains all business logic for authentication.
// Controllers call these functions and handle the HTTP response.

const SALT_ROUNDS = 12; // bcrypt cost factor (higher = slower = more secure)

/**
 * Registers a new user.
 *
 * @param {object} data - { name, businessName, email, password }
 * @returns {{ user: object, token: string }}
 * @throws {Error} with a `statusCode` property on validation/conflict errors
 */
export async function registerUser({ name, businessName, email, password }) {
  // 1. Check for duplicate email (case-insensitive, already normalised by controller)
  const existing = await prisma.user.findUnique({ where: { email } });

  if (existing) {
    const err = new Error('An account with this email already exists.');
    err.statusCode = 409;
    throw err;
  }

  // 2. Hash the password — never store plain text
  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

  // 3. Create the user in PostgreSQL
  const user = await prisma.user.create({
    data: {
      name,
      businessName,
      email,
      password: hashedPassword,
    },
    // Return only safe fields — password hash is excluded
    select: {
      id: true,
      name: true,
      businessName: true,
      email: true,
      createdAt: true,
    },
  });

  // 4. Sign a JWT token with the minimum required payload
  const token = signToken({ userId: user.id });

  return { user, token };
}

/**
 * Logs in an existing user.
 *
 * @param {object} data - { email, password }
 * @returns {{ user: object, token: string }}
 * @throws {Error} with a `statusCode` property on auth failure
 */
export async function loginUser({ email, password }) {
  // 1. Find the user (we need the password hash, so no `select` exclusion here)
  const user = await prisma.user.findUnique({ where: { email } });

  // 2. Generic error — do not reveal whether the email exists
  const authError = new Error('Invalid email or password.');
  authError.statusCode = 401;

  if (!user) {
    throw authError;
  }

  // 3. Compare submitted password against stored bcrypt hash
  const passwordMatch = await bcrypt.compare(password, user.password);

  if (!passwordMatch) {
    throw authError;
  }

  // 4. Build a safe user object (strip the password hash before returning)
  const safeUser = {
    id: user.id,
    name: user.name,
    businessName: user.businessName,
    email: user.email,
    createdAt: user.createdAt,
  };

  // 5. Sign a JWT token
  const token = signToken({ userId: user.id });

  return { user: safeUser, token };
}
