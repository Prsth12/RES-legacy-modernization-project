var  _                  = require('lodash'),
    passport            = require('./passport'),
    getGlobbedFiles;


module.exports = _.extend(
    require('./env/all'),
    require('./env/' + process.env.NODE_ENV) || {}
);

var mongodb             = require('./mongodb');


module.exports.passport = passport;
module.exports.mongodb = mongodb;


