var jwt = require('jsonwebtoken'),
    errors = require('../errors'),
    logger = require('../logger'),
    mongoose = require('mongoose'),
    _ = require('lodash'),
    matchapp;


matchapp = {

    bulidMatchCond: function () {
        return function (req, res, next) {
            req.matchCondObj = {};
            var regionIds = [];
            if (!_.isEmpty(req.session.choosedRegion) && req.session.choosedRegion.indexOf('All') <= -1) {
                req.session.choosedRegion.forEach(function (id) {
                    regionIds.push(mongoose.Types.ObjectId(id));
                })
                req.matchCondObj = {
                    clientID: mongoose.Types.ObjectId(req.session.clientID),
                    region: {$in: regionIds}
                }
            } else {
                if (req.session.isAdmin == false && req.session.fireMan != true) {
                    req.session.availableRegion.forEach(function (id) {
                        regionIds.push(mongoose.Types.ObjectId(id));
                    })
                    req.matchCondObj = {
                        clientID: mongoose.Types.ObjectId(req.session.clientID),
                        region: {$in: regionIds}
                    }
                } else {
                    req.matchCondObj = {clientID: mongoose.Types.ObjectId(req.session.clientID)};
                }
            }
            next();
        }
    }
}


module.exports = matchapp;