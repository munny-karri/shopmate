const authorizeRoles = (...roles) => {
    if (roles.length === 1 && Array.isArray(roles[0])) {
        roles = roles[0];
    }
    return (req, res, next) => {
        if(!req.user || !roles.includes(req.user.role)){
            return res.status(403).json({
                message: 'Access denied'
            });
        }
        next();
    };
};
module.exports = authorizeRoles;

