import {
    createUser,
    getUserByEmail,
    verifyPassword
} from '../models/users.js';

const showRegisterForm = (req, res) => {
    res.render('register', { title: 'Create Account' });
};

const processRegistration = async (req, res) => {
    const name = typeof req.body.name === 'string' ? req.body.name.trim() : '';
    const email = typeof req.body.email === 'string'
        ? req.body.email.trim().toLowerCase()
        : '';
    const password = req.body.password;
    let error;

    if (!name || !email || typeof password !== 'string' || !password) {
        error = 'Name, email, and password are required.';
    } else if (name.length > 150) {
        error = 'Name must be 150 characters or fewer.';
    } else if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        error = 'Enter a valid email address (254 characters or fewer).';
    } else if (password.length < 8) {
        error = 'Password must be at least 8 characters long.';
    } else if (password.length > 128) {
        error = 'Password must be 128 characters or fewer.';
    }

    if (error) {
        return res.status(400).render('register', {
            title: 'Create Account',
            formData: { name: name || '', email: email || '' },
            error
        });
    }

    try {
        await createUser(name, email, password);
        req.flash('success', 'Account created. Please log in.');
        res.redirect('/login');
    } catch (databaseError) {
        if (databaseError.code === '23505') {
            return res.status(400).render('register', {
                title: 'Create Account',
                formData: { name, email },
                error: 'An account with that email already exists.'
            });
        }
        throw databaseError;
    }
};

const showLoginForm = (req, res) => {
    res.render('login', { title: 'Log In' });
};

const processLogin = async (req, res, next) => {
    const email = typeof req.body.email === 'string'
        ? req.body.email.trim().toLowerCase()
        : '';
    const password = req.body.password;
    if (!email || typeof password !== 'string') {
        return res.status(400).render('login', {
            title: 'Log In',
            email: email || '',
            error: 'Email and password are required.'
        });
    }

    const user = await getUserByEmail(email);
    const isValid = user && await verifyPassword(password, user.password_hash);
    if (!isValid) {
        return res.status(401).render('login', {
            title: 'Log In',
            email,
            error: 'Email or password is incorrect.'
        });
    }

    req.session.regenerate((error) => {
        if (error) return next(error);
        req.session.user = {
            id: user.user_id,
            name: user.name,
            email: user.email,
            role: user.role
        };
        req.flash('success', 'You are now logged in.');
        res.redirect('/dashboard');
    });
};

const processLogout = (req, res, next) => {
    req.session.destroy((error) => {
        if (error) return next(error);
        res.clearCookie('connect.sid');
        res.redirect('/');
    });
};

const showDashboard = (req, res) => {
    res.render('dashboard', { title: 'Dashboard' });
};

export {
    showRegisterForm,
    processRegistration,
    showLoginForm,
    processLogin,
    processLogout,
    showDashboard
};
