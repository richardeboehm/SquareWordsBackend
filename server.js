import express from 'express';
import session from 'express-session';
import connect from 'connect-pg-simple'

import * as auth from './routes/auth.js'
import pool from './utils/db.js'
import * as middleware from './utils/middleware.js'


const app = express();

const pgSession = connect(session);

app.use(express.json());
app.use(
    session({
        store: new pgSession({
            pool: pool,
            tableName: 'user_sessions',
            createTableIfMissing: true
        }),
        secret: 'password',
        resave: false,
        saveUninitialized: false,
        rolling: true,
        cookie: {
            httpOnly: true,
            secure: false,
            maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        }
    })
);

app.post('/signup', async (req, res) => {
    res.send(await auth.signUp(req.body.username, req.body.email, req.body.password));
});

app.post('/login', async (req, res) => {
    const result = await auth.login(req.body.username, req.body.password);

    if (result.success) {
        req.session.regenerate((err) => {
            if (err) {
                res.send({
                    'success': false,
                    'error': 'Internal server error -- try again'
                })
            } else {
                req.session.userId = result.userId;
                res.send(result);
            }
        });
    } else {
        res.send(result);
    }
});

app.post('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            res.send({
                'success': false,
                'error': 'Internal server error -- try again'
            })
        } else {
            res.clearCookie('connect.sid');
            res.send({
                'success': true
            })
        }
    });
});

app.post('/games', middleware.requireAuth, (req, res) => {
    res.send({ 'success': true })
});

app.listen(8000, () => {
    console.log('SquareWords server started...')
});