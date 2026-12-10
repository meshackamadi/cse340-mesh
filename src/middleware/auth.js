const requireLogin = (req, res, next) => {
    if (req.session.user) {
        return next();
    }
    req.flash('error', 'Please log in to continue.');
    res.redirect('/login');
};

const requireRole = (role) => (req, res, next) => {
    if (req.session.user?.role === role) {
        return next();
    }
    req.flash('error', 'You do not have permission to access that page.');
    res.redirect('/dashboard');
};

const exposeCurrentUser = (req, res, next) => {
    res.locals.currentUser = req.session.user || null;
    next();
};

export { requireLogin, requireRole, exposeCurrentUser };
