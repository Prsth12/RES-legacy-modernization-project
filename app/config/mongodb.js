var config          = require('../config'),
    mongoose        = require('mongoose'),
    path            = require('path');


module.exports = function () {
    mongoose.Promise = require('bluebird');
    var db = mongoose.connect(config.db, {useMongoClient: true});

    config.getGlobbedFiles('./app/models/**/*.js').forEach(function (modelPath) {
        require(path.resolve(modelPath));
    });

    return db;
};