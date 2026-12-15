var jwt             = require('jsonwebtoken'),
    errors          = require('../errors'),
    logger          = require('../logger'),
    config          = require('../config'),
    auth;

var TOKEN_EXPIRY = config.authTokenExpiry || '12h';


function normalizeID(value) {
    return value === undefined || value === null ? '' : value.toString();
}


function disableCaching(res) {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.setHeader('Pragma', 'no-cache');
}


function rejectAuthentication(res, message) {
    disableCaching(res);
    return res.status(401).json({
        success: false,
        message: message || "User's session has expired. Please re-login!"
    });
}


function destroyInvalidSession(req, res, message) {
    var respond = function () {
        return rejectAuthentication(res, message);
    };

    if (req.session && typeof req.session.destroy === 'function') {
        return req.session.destroy(function (err) {
            if (err) {
                logger.error('Unable to destroy invalid authentication session: ' + JSON.stringify(err));
            }
            respond();
        });
    }

    return respond();
}


function serverSessionMatchesUser(req) {
    if (!req.user || !req.session || !req.session.userID || !req.session.clientID ||
        !req.session.authNonce) {
        return false;
    }

    var userClientID = req.user.client && req.user.client.clientID;

    return normalizeID(req.user._id) === normalizeID(req.session.userID) &&
        normalizeID(userClientID) === normalizeID(req.session.clientID);
}


function tokenMatchesSession(decoded, req) {
    return decoded && decoded.sub && decoded.clientID && decoded.sessionNonce &&
        normalizeID(decoded.sub) === normalizeID(req.session.userID) &&
        normalizeID(decoded.clientID) === normalizeID(req.session.clientID) &&
        normalizeID(decoded.sessionNonce) === normalizeID(req.session.authNonce);
}


function skipChangedSessionLogout(res) {
    disableCaching(res);
    return res.status(200).json({
        message: 'Logout was not applied because the browser session changed.',
        sessionChanged: true
    });
}


auth = {

    createToken: function (user, sessionNonce) {
        if (!user || !user._id || !user.client || !user.client.clientID || !sessionNonce) {
            throw new Error('Missing identity required to create authentication token');
        }
        return jwt.sign({
            sub: normalizeID(user._id),
            clientID: normalizeID(user.client.clientID),
            sessionNonce: normalizeID(sessionNonce)
        }, config.secret, {algorithm: 'HS256', expiresIn: TOKEN_EXPIRY});
    },

    verifySessionTimeOut : function (req, res, next) {
        if (!serverSessionMatchesUser(req)) {
            return destroyInvalidSession(req, res, "User's session has expired. Please re-login!");
        } else {
            next();
        }
    },

    verifyToken :   function (req, res, next) {
        var token = req.headers['x-access-token'];

        disableCaching(res);

        if (!serverSessionMatchesUser(req)) {
            return destroyInvalidSession(req, res, "User's session has expired. Please re-login!");
        }

        if (!token) {
            return rejectAuthentication(res, 'Authentication Failed.');
        }

        jwt.verify(token, config.secret, {algorithms: ['HS256']}, function (err, decoded) {
            if (err) {
                return rejectAuthentication(res, 'Failed to authenticate token.');
            }

            if (!tokenMatchesSession(decoded, req)) {
                logger.error('Authentication identity mismatch. tokenUserID=' + normalizeID(decoded && decoded.sub) +
                    ' sessionUserID=' + normalizeID(req.session && req.session.userID) +
                    ' passportUserID=' + normalizeID(req.user && req.user._id) +
                    ' tokenClientID=' + normalizeID(decoded && decoded.clientID) +
                    ' sessionClientID=' + normalizeID(req.session && req.session.clientID) +
                    ' sessionNonceMatches=' + Boolean(decoded && req.session &&
                        normalizeID(decoded.sessionNonce) === normalizeID(req.session.authNonce)));
                return rejectAuthentication(res, 'Authentication session mismatch. Please re-login.');
            }

            req.decoded = decoded;
            next();
        });
    },

    authorizeSignout: function (req, res, next) {
        var token = req.headers['x-access-token'];

        disableCaching(res);

        // With no live authenticated session, signout remains idempotent and
        // the controller can clear any stale session cookie.
        if (!req.user && (!req.session || !req.session.userID)) {
            return next();
        }

        if (!serverSessionMatchesUser(req)) {
            return destroyInvalidSession(req, res, "User's session has expired. Please re-login!");
        }

        // Never let an older tab destroy a newer tab's shared server session.
        // Expired (but correctly signed) tokens may still sign out their own
        // matching session.
        if (!token) {
            return skipChangedSessionLogout(res);
        }

        jwt.verify(token, config.secret, {
            algorithms: ['HS256'],
            ignoreExpiration: true
        }, function (err, decoded) {
            if (err || !tokenMatchesSession(decoded, req)) {
                return skipChangedSessionLogout(res);
            }
            next();
        });
    },

    verifyAccess: function (role) {

        return function (req, res, next) {
            var access = req.session.rols;
            if (!access || access.indexOf(role) < 0) {

                throw new errors.UnAuthorizationError('You are not authorized to access this resource');
            } else {
                next();
            }
        }
    }
};


module.exports = auth;
