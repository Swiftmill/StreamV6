import bcrypt from 'bcrypt';
import { nanoid } from 'nanoid';
import { readJson, writeJson, resolveDataPath } from './fileStore.js';
import { logAudit } from './audit.js';
import { createUserSchema, updateUserSchema, userSchema } from './validators.js';

const USERS_FILE = resolveDataPath('users/users.json');
const ADMIN_FILE = resolveDataPath('users/admin.json');

async function loadUsers() {
  return readJson(USERS_FILE, []);
}

async function saveUsers(users) {
  await writeJson(USERS_FILE, users);
}

export async function getAllUsers() {
  const users = await loadUsers();
  const admin = await readJson(ADMIN_FILE, null);
  return [admin, ...users].filter(Boolean);
}

export async function findUser(username) {
  const users = await loadUsers();
  const admin = await readJson(ADMIN_FILE, null);
  if (admin && admin.username === username) {
    return admin;
  }
  return users.find((u) => u.username === username) || null;
}

export async function createUser({ username, password, role }, actor = 'system') {
  const payload = createUserSchema.parse({ username, password, role });
  const existing = await findUser(payload.username);
  if (existing) {
    throw new Error('Username already exists');
  }
  const passHash = await bcrypt.hash(payload.password, 10);
  const newUser = userSchema.parse({
    username: payload.username,
    role: payload.role,
    passHash,
    disabled: false
  });
  const users = await loadUsers();
  users.push(newUser);
  await saveUsers(users);
  await logAudit({
    actor,
    action: 'user.create',
    target: payload.username,
    details: { role: payload.role }
  });
  return newUser;
}

export async function updateUser(username, updates, actor) {
  const parsed = updateUserSchema.parse(updates);
  const admin = await readJson(ADMIN_FILE, null);
  if (admin && admin.username === username) {
    if (parsed.role && parsed.role !== 'admin') {
      throw new Error('Cannot downgrade primary admin');
    }
    if (parsed.disabled) {
      throw new Error('Cannot disable primary admin');
    }
  }
  const users = await loadUsers();
  const index = users.findIndex((u) => u.username === username);
  if (index === -1) {
    throw new Error('User not found');
  }
  const user = users[index];
  if (parsed.password) {
    user.passHash = await bcrypt.hash(parsed.password, 10);
  }
  if (parsed.role) {
    user.role = parsed.role;
  }
  if (parsed.disabled !== undefined) {
    user.disabled = parsed.disabled;
  }
  users[index] = userSchema.parse(user);
  await saveUsers(users);
  await logAudit({
    actor,
    action: 'user.update',
    target: username,
    details: parsed
  });
  return users[index];
}

export async function toggleUser(username, disabled, actor) {
  return updateUser(username, { disabled }, actor);
}

export async function resetPassword(username, password, actor) {
  return updateUser(username, { password }, actor);
}

export async function authenticate(username, password) {
  const user = await findUser(username);
  if (!user || user.disabled) {
    return null;
  }
  const match = await bcrypt.compare(password, user.passHash);
  if (!match) {
    return null;
  }
  return user;
}

export async function ensureAdminAccount() {
  const admin = await readJson(ADMIN_FILE, null);
  if (!admin) {
    const defaultPass = nanoid(12);
    const passHash = await bcrypt.hash(defaultPass, 10);
    const adminUser = {
      username: 'admin',
      role: 'admin',
      passHash,
      disabled: false
    };
    await writeJson(ADMIN_FILE, adminUser);
    await logAudit({
      actor: 'system',
      action: 'admin.bootstrap',
      target: 'admin',
      details: { generated: true }
    });
    console.warn(`Default admin created. Username: admin Password: ${defaultPass}`);
  }
}
