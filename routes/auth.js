import * as argon2 from 'argon2';

import pool from '../utils/db.js';

async function signUp(username, email, password) {

    const hash = await argon2.hash(password);

    try {
        const result = await pool.query(`
        INSERT INTO users(username, email, password_hash)
        VALUES($1, $2, $3)
        RETURNING username
        `, [username, email, hash]);

        return {
            'success': true,
            'username': result.rows[0].username
        }
    } catch (e) {
        if (e.code === '23505') {
            return {
                'success': false,
                'error': 'Email or username already in use'
            }
        }
        return {
            'success': false,
            'error': 'Internal server error -- try again'
        }
    }
}

async function login(username, password) {

    const user = await pool.query(`
        SELECT password_hash, id FROM users
        WHERE username = $1
        `, [username]);

    if (user.rowCount == 0) {
        return {
            'success': false,
            'error': 'Username not found'
        }
    }

    if (await argon2.verify(user.rows[0].password_hash, password)) {
        return {
            'success': true,
            'userId': user.rows[0].id
        }
    } else {
        return {
            'success': false,
            'error': 'Password invalid'
        }
    }
}

export {
    signUp,
    login,
};