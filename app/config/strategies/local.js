var passport = require('passport'),
    LocalStrategy = require('passport-local').Strategy,
    mongoose = require('mongoose'),
    logger = require('../../logger'),
    User = mongoose.model('User');

function escapeRegExp(value) {
    return String(value || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

module.exports = function () {
    // Use local strategy
    passport.use(new LocalStrategy({
            usernameField: 'username',
            passwordField: 'password'
        },
        function (username, password, done) {
            var uname = new RegExp("^" + escapeRegExp(username) + "$", "i");
            User.find({
                username: {$regex: uname}
            }).exec(function (err, users) {
                if (err) {
                    return done(err);
                }
                if (!users || !users.length) {
                    return done(null, false, {
                        message: 'Unknown user or invalid password'
                    });
                }

                var exactMatches = users.filter(function (matchedUser) {
                        return matchedUser.username === username;
                    }),
                    user = exactMatches.length === 1 ? exactMatches[0] :
                        (users.length === 1 ? users[0] : null);

                // A case-insensitive duplicate must never be resolved with an
                // arbitrary findOne result. Require the user to enter the exact
                // stored username when such legacy duplicates exist.
                if (!user) {
                    logger.error("Ambiguous case-insensitive username during signin for " + username);
                    return done(null, false, {
                        message: 'Unknown user or invalid password'
                    });
                }

                var toDayDate = new Date();
                var msg = 'Unknown user or invalid password';
                var pwdStatus = {
                    attempts: 1,
                    attemptTime: new Date(),
                    status: 'Locking'
                };
                if (user.pwdStatus) {
                    var attemptTime = user.pwdStatus.attemptTime || new Date();
                    var reTryAttemptTime = attemptTime.setMinutes(attemptTime.getMinutes() + 15);
                    if (toDayDate < reTryAttemptTime) {
                        var attempts = user.pwdStatus.attempts || 0;
                        pwdStatus = {
                            attempts: attempts + 1,
                            attemptTime: new Date(),
                            status: (attempts + 1) >= 3 ? (msg = 'Your account is now locked out. Please wait 15 minutes and try again.', 'Locked') : 'Locking'
                        };
                    }
                }
                if (!user.authenticate(password)) {
                    User.updateOne({_id: user._id}, {$set: {pwdStatus: pwdStatus}}, function (err, pwdStatus) {
                        if (err) {
                            logger.error("Error occurred during signin with update users invalid pwd attempts for" + username + " stack" + JSON.stringify(err));
                        }
                    });
                    return done(null, false, {
                        message: msg
                    });
                }
                if((pwdStatus.status == 'Locked') && (pwdStatus.attempts != 3)){
                    return done(null, false, {
                        message: 'Your account is now locked out. Please wait 15 minutes and try again.'
                    });
                }
                if (!user.isEmailAddrVerified) {
                    return done(null, false, {
                        message: 'Email address not verified'
                    });
                }
                if (user.status !== 'Active') {
                    return done(null, false, {
                        message: 'Your account was deactivated. Please contact your administrator'
                    });
                }

                return done(null, user);
            });
        }
    ));
};
