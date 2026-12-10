import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import db from './db.js';

const scrypt = promisify(scryptCallback);

const hashPassword = async (password) => {
    const salt = randomBytes(16).toString('hex');
    const derivedKey = await scrypt(password, salt, 64);
    return `scrypt$${salt}$${derivedKey.toString('hex')}`;
};

const verifyPassword = async (password, storedHash) => {
    const [algorithm, salt, hash] = storedHash.split('$');
    if (algorithm !== 'scrypt' || !salt || !hash) {
        throw new Error('Unsupported password hash format.');
    }

    const expected = Buffer.from(hash, 'hex');
    const actual = await scrypt(password, salt, expected.length);
    return actual.length === expected.length && timingSafeEqual(actual, expected);
};

const getUserByEmail = async (email) => {
    const result = await db.query(
        `SELECT user_id, name, email, password_hash, role
         FROM public.app_user
         WHERE email = $1;`,
        [email]
    );
    return result.rows[0] || null;
};

const createUser = async (name, email, password) => {
    const passwordHash = await hashPassword(password);
    const result = await db.query(
        `INSERT INTO public.app_user (name, email, password_hash, role)
         VALUES ($1, $2, $3, 'user')
         RETURNING user_id, name, email, role;`,
        [name, email, passwordHash]
    );
    return result.rows[0];
};

const getAllUsers = async () => {
    const result = await db.query(
        `SELECT user_id, name, email, role
         FROM public.app_user
         ORDER BY name, email;`
    );
    return result.rows;
};

export { createUser, getAllUsers, getUserByEmail, verifyPassword };
