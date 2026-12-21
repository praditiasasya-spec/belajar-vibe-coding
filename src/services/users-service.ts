import { eq } from "drizzle-orm";
import { getDb } from "../db";
import { sessions, users } from "../db/schema";

export interface RegisterUserInput {
  name: string;
  email: string;
  password: string;
}

export interface LoginUserInput {
  email: string;
  password: string;
}

export class EmailAlreadyExistsError extends Error {
  constructor(message = "Email sudah terdaftar") {
    super(message);
    this.name = "EmailAlreadyExistsError";
  }
}

export class InvalidCredentialsError extends Error {
  constructor(message = "Email atau password salah") {
    super(message);
    this.name = "InvalidCredentialsError";
  }
}

function hasDuplicateEntryCode(value: unknown): boolean {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const record = value as { code?: unknown; errno?: unknown };
  return record.code === "ER_DUP_ENTRY" || record.errno === 1062;
}

function isDuplicateEntryError(error: unknown): boolean {
  if (hasDuplicateEntryCode(error)) {
    return true;
  }
  if (typeof error === "object" && error !== null && "cause" in error) {
    return hasDuplicateEntryCode((error as { cause?: unknown }).cause);
  }
  return false;
}

export async function registerUser(input: RegisterUserInput): Promise<void> {
  const name = input.name.trim();
  const email = input.email.trim();
  const db = getDb();

  const [existingUser] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (existingUser) {
    throw new EmailAlreadyExistsError();
  }

  const hashedPassword = await Bun.password.hash(input.password, {
    algorithm: "bcrypt",
  });

  try {
    await db.insert(users).values({
      name,
      email,
      password: hashedPassword,
    });
  } catch (error) {
    if (isDuplicateEntryError(error)) {
      throw new EmailAlreadyExistsError();
    }
    throw error;
  }
}

export async function loginUser(input: LoginUserInput): Promise<string> {
  const email = input.email.trim();
  const db = getDb();

  const [user] = await db
    .select({ id: users.id, password: users.password })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (!user) {
    throw new InvalidCredentialsError();
  }

  const isPasswordValid = await Bun.password.verify(
    input.password,
    user.password,
  );

  if (!isPasswordValid) {
    throw new InvalidCredentialsError();
  }

  const token = crypto.randomUUID();
  await db.insert(sessions).values({
    token,
    userId: user.id,
  });

  return token;
}
