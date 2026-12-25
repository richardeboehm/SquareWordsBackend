function requireAuth(req, res, next) {
    const userId = req.session.userId

    if (!userId) {
        return res.status(401).send({
            'success': false,
            'error': 'Please log in'
        });
    }

    next();
}

export {
    requireAuth
};