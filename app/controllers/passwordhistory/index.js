var _ = require('lodash'),
    asyn = require('async'),
    logger = require('../../logger'),
    mongoose = require('mongoose'),
    Client = mongoose.model('Client'),
    PasswordHistory = mongoose.model('PasswordHistory'),
    crypto = require('crypto');

module.exports = {
    checkPasswordHistory: function (clientID, userID, password, callback) {
        asyn.waterfall([
            function (callback1) {
                PasswordHistory.aggregate([
                    {
                        $match: {
                            clientID: mongoose.Types.ObjectId(clientID), userID: mongoose.Types.ObjectId(userID)
                        }
                    },
                    {
                        $unwind: "$histories"
                    },
                    {
                        $sort: {
                            "histories.updated": -1
                        }
                    },
                    {
                        $limit: 24
                    }
                ]).exec(function (err, histories) {
                    if (err || _.isEmpty(histories)) {
                        logger.error('Error occurred during password aggregate for clientID ' + clientID + ' and userID ' + userID + 'info ' + JSON.stringify(err));
                        callback1('Histories not found', null);
                    } else {
                        callback1(null, histories)
                    }
                });
            },

            function (histories, callback) {
                Client.findOne({_id: mongoose.Types.ObjectId(clientID)}, {settings: 1}, function (err, settings) {
                    if (err) {
                        logger.error('Error occurred during password history settings for clientID ' + clientID + ' and userID ' + userID + 'info ' + JSON.stringify(err));
                        callback('Histories not found', null);
                    } else {
                        callback(null, histories, settings)
                    }
                })
            },

            function (histories, settings, callback2) {

                var historyNumber = _.isEmpty(settings.settings) ? 0 : settings.settings.history;

                var historyInfo = {
                    hasHistory: false
                };

                var dbUpdateData = {
                    matchCond: {
                        clientID: clientID, userID: userID
                    },
                    updateCond: {
                        $push: {
                            histories: {
                                $each: [],
                                $sort: {updated: -1},
                                $slice: 24
                            }
                        }
                    }
                };

                for (var i = 0; i < histories.length; i++) {
                    if (histories[i].histories.password === crypto.pbkdf2Sync(password, histories[i].histories.salt, 10000, 64).toString('base64')) {
                        if (i > (historyNumber - 1)) {
                            dbUpdateData.matchCond["histories._id"] = histories[i].histories._id;
                            dbUpdateData["updateCond"] = {
                                $set: {
                                    "updated": new Date(),
                                    "updatedBy": userID,
                                    "histories.$.updated": new Date(),
                                    "histories.$.updatedBy": userID
                                }
                            };
                            historyInfo = {
                                hasHistory: true,
                                password: histories[i].histories.password,
                                salt: histories[i].histories.salt
                            };
                            break;
                        } else {
                            callback2("Password history found, Please try again with different password.", null);
                            break;
                        }
                    }
                }
                callback2(null, histories, dbUpdateData, historyInfo)
            },

            function (histories, dbUpdateData, historyInfo, callback3) {
                if (!historyInfo.hasHistory) {
                    var pHSalt = new Buffer(crypto.randomBytes(16).toString('base64'), 'base64').toString();
                    try {
                        historyInfo = {
                            hasHistory: false,
                            password: crypto.pbkdf2Sync(password, pHSalt, 10000, 64).toString('base64'),
                            salt: pHSalt,
                            created: new Date(),
                            createdBy: userID,
                            updated: new Date(),
                            updatedBy: userID
                        };
                    } catch (e) {
                        logger.error('Error occurred during password history update for clientID ' + clientID + ' and userID ' + userID + 'info ' + JSON.stringify(e));
                        callback3(e, null);
                    }
                    dbUpdateData["updateCond"]["$set"] = {
                        "updated": new Date(),
                        "updatedBy": userID
                    };
                    dbUpdateData["updateCond"]["$push"]["histories"]["$each"] = [historyInfo];
                }
                PasswordHistory.updateOne(dbUpdateData.matchCond, dbUpdateData.updateCond, function (err, updated) {
                    if (err) {
                        logger.error('Error occurred during password history update for clientID ' + clientID + ' and userID ' + userID + 'info ' + JSON.stringify(err));
                        callback3(err, null);
                    } else {
                        callback3(null, historyInfo);
                    }
                })
            }
        ], function (err, result) {
            callback(err, result);
        })
    },

    insertPasswordHistory: function (user, callback) {
        try {
            var passwordHistory = new PasswordHistory();
            passwordHistory.clientID = user.client.clientID;
            passwordHistory.userID = user._id;
            passwordHistory.created = new Date();
            passwordHistory.updated = new Date();
            passwordHistory.createdBy = user._id;
            passwordHistory.updatedBy = user._id;
            passwordHistory.histories = [{
                _id: mongoose.Types.ObjectId(),
                created: new Date(),
                createdBy: user._id,
                updated: new Date(),
                updatedBy: user._id,
                password: user.password,
                salt: user.salt
            }];
        } catch (e) {
            logger.error("User password history tracking initialization failed " + user._id + " stack" + JSON.stringify(err));
            callback(e, null);
        }
        passwordHistory.save(function (err, history) {
            callback(err, history);
        });
    }
};