var express = require('express');
var router = express.Router();
const User = require('../models/user');
const bcrypt = require('bcryptjs');


// Display registration page
router.get('/register', function(req, res) {
    res.render('register', { error: '' });
});

// Register a new user
router.post('/register', async function(req, res, next) {
    try {
        const { firstName, lastName, email, username, password } = req.body;

        if (!firstName || !lastName || !email || !username || !password) {
            return res.render('register', { error: 'Please fill in all fields.' });
        }
        if (password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) {
            return res.render('register', { error: 'Password must be at least 8 characters and no more than 72 bytes.' });
        }
        const existingUser = await User.findOne({ username: username });

        if (existingUser) {
            return res.render('register', { error: 'Username already exists.' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = new User({
            firstName: firstName,
            lastName: lastName,
            email: email,
            username: username,
            password: hashedPassword
        });

        await user.save();
        res.redirect('/users/login');
    } catch (err) {
        next(err);
    }
});

// Display login page
router.get('/login', function(req, res) {
    res.render('login', { error: '' });
});

// Login user
router.post('/login', async function(req, res, next) {
    try {
        const user = await User.findOne({
            username: req.body.username
        });

        if (!user || !(await bcrypt.compare(req.body.password, user.password))) {
            return res.render('login', { error: 'Invalid username or password.' });
        }

        req.session.regenerate(function(err) {
            if (err) {
                return next(err);
            }

            req.session.user = user.username;
            res.redirect('/');
        });
    } catch (err) {
        next(err);
    }
});

// Logout user
router.post('/logout', function(req, res, next) {
    req.session.destroy(function(err) {
        if (err) {
            return next(err);
        }

        res.clearCookie('connect.sid');
        res.redirect('/');
    });
});

module.exports = router;