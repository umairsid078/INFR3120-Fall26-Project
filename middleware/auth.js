// Check if the user is logged in
function requireLogin(req, res, next) {
    if (req.session.user) {
        next();
    } else {
        res.redirect('/users/login');
    }
}

module.exports = requireLogin;