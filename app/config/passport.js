var passport = require('passport'),
    mongoose = require('mongoose');

module.exports = function () {
    var User = mongoose.model('User');

    // Serialize sessions
    passport.serializeUser(function (user, done) {
        //saved to session req.session.passport.user
        done(null, user._id);
    });

    // Deserialize sessions
    passport.deserializeUser(function (id, done) {
        User.findOne({
            _id: id
        }, '-salt -password').exec(function (err, user) {
            //user object attaches to the request as req.user
            done(err, user);
        });
    });

    require('./strategies/local.js')();
};
