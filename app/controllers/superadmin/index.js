var _ = require('lodash'),
    errorHandler = require('../errors.server.controller.js'),
    mongoose = require('mongoose'),
    mailer = require('../email.server.controller'),
    config = require('../../config'),
    Client = mongoose.model('Client'),
    crypto = require('crypto'),
    logger = require('../../logger'),
    User = mongoose.model('User'),
    moment = require('moment'),
    Activity = require('../activity.server.controller'),
    BTController = require('../payment/braintree.controller'),
    Async = require('async'),
    passwordHistory= require('../passwordhistory'),
    Settings = mongoose.model('Settings'),
    SupportTicket = mongoose.model('SupportTicket'),
    Participant  = mongoose.model('Participant'),
    ReleaseNotes = mongoose.model('ReleaseNotes'),
    Urinalysis   = mongoose.model('Urinalysis'),
    Attendance   = mongoose.model('Attendance'),
    Initiative   = mongoose.model('Initiative'),
    Supplier     = mongoose.model('Supplier'),
    DocumentMapping = mongoose.model('DocumentMapping'),
    Caseplan     = mongoose.model('Caseplan'),
    Excel               = require("exceljs"),
    path                = require("path"),
    XLSX                = require("xlsx"),
    fs                  = require("fs"),
    multer              = require('multer'),
    async               = require("async");

module.exports = {

    getAllClients: function (req, res) {
        Client.aggregate([
            {
                $lookup: {
                    "from": "plans",
                    "localField": "planID",
                    "foreignField": "_id",
                    "as": "plan"
                }
            },
            {
                $unwind: {
                    path: "$plan",
                    preserveNullAndEmptyArrays: true // optional
                }
            },
            /*{
                $lookup: {
                    "from": "participants",
                    "localField": "_id",
                    "foreignField": "clientID",
                    "as": "participants"
                }
            },
            {
                $unwind: {
                    path: "$participants",
                    preserveNullAndEmptyArrays: true // optional
                }
            },
            {
                $group: {
                    _id: "$_id",
                    totalParticipants: {$push: "$participants._id"},
                    clientName: {$first: "$clientName"},
                    created: {$first: "$created"},
                    expiryDate: {$first: "$expiryDate"},
                    plan: {$first: "$plan.price"},
                    numbParticipants: {$first: "$numbParticipants"}
                }
            },*/
            {
                $lookup: {
                    "from": "users",
                    "localField": "_id",
                    "foreignField": "client.clientID",
                    "as": "users"
                }
            },
            {
                $project: {
                    _id: 1,
                    clientName: 1,
                    created: {$dateToString: {format: "%m-%d-%Y", date: "$created"}},
                    expiryDate: {$dateToString: {format: "%m-%d-%Y", date: "$expiryDate"}},
                    plan: "$plan.price",
                    totalUsers: {
                        $filter:{
                            input: "$users",
                            as: "user",
                            cond:{$ne: ["$$user.fireMan", true]}
                        }
                    },
                    totalactiveuser:{
                        $filter:{
                            input: "$users",
                            as: "user",
                            cond:{$and:[{$eq: ["$$user.status", 'Active']},{$ne: ["$$user.fireMan", true]}]}
                        }
                    },
                    users: {
                        $filter: {
                            input: "$users",
                            as: "user",
                            cond: {$eq: ["$$user.isAdmin", true]}
                        }
                    }
                }
            },
            {
                $project: {
                    _id: 1,
                    clientName: 1,
                    created: 1,
                    expiryDate: 1,
                    plan: 1,
                    user: {$arrayElemAt: ["$users", 0]},
                    totalUsers: {$size: "$totalUsers"},
                    totalactiveuser:{$size: "$totalactiveuser"},
                }
            },
            {
                $project: {
                    _id: 1,
                    clientName: 1,
                    created: 1,
                    expiryDate: 1,
                    plan: 1,
                    firstName: "$user.firstName",
                    lastName: "$user.lastName",
                    email: "$user.email",
                    phone: "$user.phone",
                    totalUsers: 1,
                    totalactiveuser:1,
                    address: "$user.address",
                    status: "$user.status",
                }
            }
        ]).exec(function (err, docs) {
            if (err) {
                logger.error('Error occurred at getAllClients for clientID ' + req.session.clientID + ' and userID ' + req.session.userID + ' ' + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(docs);
            }
        });
    },

    getClients: function (req, res) {
        Client.aggregate([
            {
                $lookup: {
                    "from": "users",
                    "localField": "_id",
                    "foreignField": "client.clientID",
                    "as": "users"
                }
            },
            {
                $project: {
                    _id: 1,
                    clientName: 1,
                    created: 1,
                    expiryDate: 1,
                    plan: 1,
                    users: {
                        $filter: {
                            input: "$users",
                            as: "user",
                            cond: {$eq: ["$$user.isAdmin", true]}
                        }
                    }
                }
            },
            {
                $project: {
                    _id: 1,
                    clientName: 1,
                    created: 1,
                    expiryDate: 1,
                    plan: 1,
                    user: {$arrayElemAt: ["$users", 0]},
                }
            },
            {
                $project: {
                    _id: 1,
                    clientName: 1,
                    created: {$dateToString: {format: "%m-%d-%Y", date: "$created"}},
                    expiryDate: {$dateToString: {format: "%m-%d-%Y", date: "$expiryDate"}},
                    plan: 1,
                    userID: "$user._id",
                    email: "$user.email",
                    status: "$user.status",
                    roles: "$user.client.roles",
                }
            }
        ]).exec(function (err, docs) {
            if (err) {
                logger.error('Error occurred at getClients for clientID ' + req.session.clientID + ' and userID ' + req.session.userID + ' ' + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(docs);
            }
        });
    },

    getExcelDownload: function (req, res) {
        getAllData(req, function (err, docs) {
            if (err) {
                logger.error("Error occurred during getExcelDownload for ClientID- " + req.params.clientID + " and UserID- " + req.session.userID + " and participantID- " + req.params.participantID + " Stack" + JSON.stringify(err));
                return res.status(400).send({message: errorHandler.getErrorMessage(err)});
            } else {
                res.status(200).json(docs);
            }
        })
    },

    updateFireman: function (req, res) {
        User.update({_id: mongoose.Types.ObjectId("5f7c826ef878bf043a5d9d85")}, {
            $set: {
                client: req.body
            }
        }, function (err, doc) {
            if (err) {
                logger.error("Error at updateFireman on updating firemanID for clientID " + req.body._id + "error " + JSON.stringify(err));
                return res.status(400).send({message: "Error occurred during firemanID set."});
            } else {
                res.status(200).send({message: "success"});
            }
        });
    },

    getSupportTickets: function (req, res) {
        SupportTicket.aggregate([
            {
                $lookup: {
                    "from": "clients",
                    "localField": "clientID",
                    "foreignField": "_id",
                    "as": "client"
                }
            },
            {
                $unwind: {
                    path: "$client",
                    preserveNullAndEmptyArrays: true // optional
                }
            },
            {
                $lookup: {
                    "from": "users",
                    "localField": "userID",
                    "foreignField": "_id",
                    "as": "user"
                }
            },
            {
                $unwind: {
                    path: "$user",
                    preserveNullAndEmptyArrays: true // optional
                }
            },
            {
                $project: {
                    supportTicket: 1,
                    clientName: "$client.clientName",
                    email: "$user.email",
                    phone: 1,
                    userName: "$user.displayName",
                    created: {$dateToString: {format: "%m-%d-%Y", date: "$created"}}
                }
            }
        ]).exec(function (err, docs) {
            if (err) {
                logger.error('Error occurred at getSupportTickets for clientID ' + req.session.clientID + ' and userID ' + req.session.userID + ' ' + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(docs);
            }
        });
    },

    getSupportTicketById: function (req, res) {
        SupportTicket.aggregate([
            {
                $match: {_id: mongoose.Types.ObjectId(req.params.supportID)}
            },
            {
                $lookup: {
                    "from": "clients",
                    "localField": "clientID",
                    "foreignField": "_id",
                    "as": "client"
                }
            },
            {
                $unwind: {
                    path: "$client",
                    preserveNullAndEmptyArrays: true // optional
                }
            },
            {
                $lookup: {
                    "from": "users",
                    "localField": "userID",
                    "foreignField": "_id",
                    "as": "user"
                }
            },
            {
                $unwind: {
                    path: "$user",
                    preserveNullAndEmptyArrays: true // optional
                }
            },
            {
                $project: {
                    supportTicket: 1,
                    clientName: "$client.clientName",
                    email: "$user.email",
                    phone: 1,
                    userName: "$user.displayName",
                    created: {$dateToString: {format: "%m-%d-%Y", date: "$created"}},
                    description: 1,
                    fileID: 1,
                    fileName: 1
                }
            }
        ]).exec(function (err, doc) {
            if (err) {
                logger.error('Error occurred at getSupportTicketById for clientID ' + req.session.clientID + ' and userID ' + req.session.userID + ' ' + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(doc[0]);
            }
        });
    },

    pwdResetByClientID: function (req, res, next) {
        var buf = crypto.randomBytes(10);
        var passwordReset = buf.toString('hex');
        if (passwordReset) {
            Async.waterfall([
                function (callback1) {
                    User.findOne({
                        "client.clientID": req.params.clientID,
                        isAdmin: true
                    }, function (err, user) {
                        if (!err && user) {
                            passwordHistory.checkPasswordHistory(mongoose.Types.ObjectId(user.client.clientID), mongoose.Types.ObjectId(user._id), passwordReset, function (err, passwordHistory) {
                                if (err) {
                                    logger.error("Error on reset password for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                                    return res.status(400).send({
                                        message: errorHandler.getErrorMessage(err)
                                    });
                                } else {
                                    if (!_.isEmpty(passwordHistory)) {
                                        user.password = passwordHistory.password;
                                        user.salt = passwordHistory.salt;
                                        user.noHash = '1';
                                        user.save(function (err) {
                                            if (err) {
                                                logger.error("Error on reset password for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                                                return res.status(400).send(err);
                                            } else {
                                                callback1(err, user);
                                            }
                                        })
                                    } else {
                                        return res.status(400).json({
                                            "status": "error",
                                            "message": "Unable to reset password"
                                        });
                                    }
                                }
                            });
                        } else {
                            return res.status(400).send({
                                message: 'Unable to reset password'
                            });
                        }
                    });
                },
                function (user, callback2) {
                    if (_.isEmpty(user)) {
                        return res.status(400).json({message: "Unable to reset password"});
                    }
                    var emailObj = {
                        fromaddress: 'support@munission.co',
                        toaddress: user.email,
                        firstName: user.firstName,
                        lastName: user.lastName,
                        resetpassword: passwordReset,
                        subject: 'Your RES application password has been reset'
                    };
                    mailer.sendEmail('RESET_PASSWORD_VIA_SUPPORT', emailObj, user.client.clientID, user._id);
                    callback2(null,user);
                },
            ], function (err,user) {
                if (err) {
                    return res.status(400).json({message: "Unable to reset password"});
                } else {
                    return res.status(200).json({message: "Password reset successfully"});
                }
            });
        }
    },
       getClientById: function (req, res) {
           Participant.count({"clientID" : mongoose.Types.ObjectId(req.params.clientId)}).exec(function (error, prcntCount) {
               if (error) {
                   logger.error('Error occurred at getClientById Participant count for clientID ' + req.session.clientID + ' and userID ' + req.session.userID + ' ' + JSON.stringify(err));
                   return res.status(400).send({
                       message: errorHandler.getErrorMessage(error)
                   });
               } else {
                   Client.aggregate([
                       {
                           $match: {_id: mongoose.Types.ObjectId(req.params.clientId)}
                       },
                       {
                           $project: {
                               clientName: 1,
                               expiryDate: 1,
                               numbParticipants: 1,
                               numOfUsers:1
                           }
                       },
                       {
                           $lookup: {
                               "from": "users",
                               "localField": "_id",
                               "foreignField": "client.clientID",
                               "as": "users"
                           }
                       },
                       {
                           $project: {
                               clientName: 1,
                               expiryDate: 1,
                               numbParticipants: 1,
                               numOfUsers:1,
                               totalUsers: {
                                   $filter:{
                                       input: "$users",
                                       as: "user",
                                       cond:{$ne: ["$$user.fireMan", true]}
                                   }
                               },
                               users:1
                           }
                       },
                       {
                           $unwind: "$users"
                       },
                       {
                           $match: {
                               "users.isAdmin": true
                           }
                       },
                       {
                           $project: {
                               clientName: 1,
                               "email": "$users.email",
                               expiryDate: 1,
                               numbParticipants: 1,
                               numOfUsers:1,
                               totalUsers:{"$size":"$totalUsers"}
                           }
                       }

                   ]).exec(function (err, doc) {
                       if (err) {
                           logger.error('Error occurred at getClientById for clientID ' + req.session.clientID + ' and userID ' + req.session.userID + ' ' + JSON.stringify(err));
                           return res.status(400).send({
                               message: errorHandler.getErrorMessage(err)
                           });
                       } else {
                           doc[0].totalParticipants = prcntCount;
                           res.status(200).json(doc[0]);
                       }
                   });
               }
           })
    },

    clientUpdate: function (req, res) {

        var expiryDate = moment(new Date(req.body.expiryDate)).startOf('day').toDate();
        var suspensionDate = moment(expiryDate).add(10, 'days').toDate();
        var terminationDate = moment(expiryDate).add(60, 'days').toDate();

        Async.waterfall([
            function (callback) {
                var adminEmail = req.body.email;
                var re = /\S+@\S+\.\S+/;
                if (re.test(adminEmail) === false) {
                    callback('Invalid Admin user email id.');
                } else {
                    Client.aggregate([
                        {
                            $match: {
                                _id: mongoose.Types.ObjectId(req.body._id)
                            }
                        },
                        {
                            $project: {
                                subscriptionID: 1,
                                status:1,
                                expiryDate: 1
                            }
                        },
                        {
                            $lookup: {
                                "from": "users",
                                "localField": "_id",
                                "foreignField": "client.clientID",
                                "as": "users"
                            }
                        },
                        {
                            $unwind: "$users"
                        },
                        {
                            $match: {
                                "users.isAdmin": true
                            }
                        },
                        {
                            $project: {
                                "email": "$users.email",
                                expiryDate: 1,
                                status:1,
                                subscriptionID: 1
                            }
                        },
                        {
                            $lookup: {
                                "from": "roles",
                                "localField": "_id",
                                "foreignField": "clientID",
                                "as": "roles"
                            }
                        },
                        {
                            $unwind: {
                                path: "$roles",
                                preserveNullAndEmptyArrays: true
                            }
                        },
                        {
                            $match: {
                                "roles.roleName": 'SUPERADMIN'
                            }
                        },
                        {
                            $project: {
                                email: 1,
                                status:1,
                                expiryDate: {$dateToString: {format: "%m-%d-%Y", date: "$expiryDate"}},
                                subscriptionID: 1,
                                "adminRoleID": "$roles._id"
                            }
                        }
                    ]).exec(function (err, doc) {
                        if (err) {
                            callback("Something went wrong while retrieving client info!");
                        } else {
                            if (doc.length > 0) {
                                callback(null, doc[0]);
                            } else {
                                callback("Not able to find client details");
                            }
                        }
                    });
                }
            },
            function (doc, callback) {
                var oldExpiry = moment(new Date(doc.expiryDate)).startOf('day').toDate();
                if (moment(expiryDate).isSame(oldExpiry) === false) {
                    if (expiryDate < moment(new Date()).startOf('day').toDate()) {
                        callback('Expiry date should be greater than current date.');
                    } /*else if (doc.subscriptionID && doc.subscriptionID !== '') {
                        BTController.findSubscription(doc.subscriptionID, function (err, result) {
                            if (err) {
                                callback('Not able to verify that this client has no active subscription in BT!');
                            } else {
                                if (result.status === 'Active' || result.status === 'Pending') {
                                    callback("You can't change expiry date for whose subscription is active or pending in BT. ");
                                } else {
                                    callback(null, doc);
                                }
                            }
                        });
                    }*/ else {
                        callback(null, doc);
                    }
                } else {
                    callback(null, doc);
                }
            },
            function (doc, callback) {
                var uname = new RegExp("^" + req.body.email + "$", "i");
                User.findOne({
                    "username": {$regex: uname},
                    "client.clientID": {$ne: mongoose.Types.ObjectId(doc._id)}
                }).exec(function (err, user) {
                    if (err) {
                        logger.error("Error occurred during validate user details for clientUpdate" + req.body.email + " stack" + JSON.stringify(err));
                        callback("Error when updating user email");
                    } else {
                        if (user) {
                            logger.error("Error at clientUpdate - User already exists with this email address - " + req.body.email);
                            callback("User already exists with this email address");
                        } else {
                            User.update({
                                "client.clientID": mongoose.Types.ObjectId(req.body._id),
                                "isAdmin": true
                            }, {
                                $set: {
                                    email: req.body.email,
                                    username: req.body.email,
                                    "client.roles.0": doc.adminRoleID
                                }
                            }, function (err, data) {
                                if (err) {
                                    logger.error("Error at clientUpdate on updating admin user email for clientID " + req.body._id + "error " + JSON.stringify(err));
                                    callback("Error when updating user email");
                                } else {
                                    callback(null,doc);
                                }
                            });
                        }
                    }
                });
            },
            function (doc,callback) {
                var oldExpiry = moment(new Date(doc.expiryDate)).startOf('day').toDate();
                if (moment(expiryDate).isSame(oldExpiry) === false && expiryDate > moment(new Date()).startOf('day').toDate()) {
                    doc.status = 'Active';
                }
                Client.update({_id: mongoose.Types.ObjectId(req.body._id)}, {
                    $set: {
                        expiryDate: expiryDate,
                        suspensionDate: suspensionDate,
                        terminationDate: terminationDate,
                        numbParticipants: req.body.numbParticipants,
                        numOfUsers:req.body.numOfUsers,
                        status: doc.status
                    }
                }, function (err, doc) {
                    if (err) {
                        logger.error("Error at clientUpdate on updating client info for clientID " + req.body._id + "error " + JSON.stringify(err));
                        callback("Client details not updated");
                    } else {
                        callback(null);
                    }
                });
            },
            function (done) {
                var data = {
                    email: req.body.email,
                    expiryDate: req.body.expiryDate,
                    numbParticipants: req.body.numbParticipants,
                    numOfUsers:req.body.numOfUsers
                };
                Activity.logIUActivity(req.session.clientID, req.session.userID, req.body._id, data);
                done(null);
            }

        ], function (err) {
            if (err) {
                res.status(400).json({'message': err})
            } else {
                res.status(200).json({'message': 'Client details updated successfully!'});
            }
        });
    },

    iuActivities: function (req, res) {
        Activity.getIUActivities(function (err, docs) {
            if (err) {
                logger.error("Error at get iuActivities error " + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(docs);
            }
        });
    },

    getClientsSummary: function (req, res) {
        var currentDate1 = new Date();
        var dateString = currentDate1.getFullYear() + '-' + (currentDate1.getMonth() + 1) + '-' + currentDate1.getDate();
        var currentDate = moment(new Date(dateString)).utcOffset("+00:00").startOf('day').toDate();
        Async.parallel({
            clientListA: function (status) {
                //1. Pie chart for plan type and status type
                Client.aggregate([
                    {
                        $project: {
                            _id: 1,
                            clientName: 1,
                            expiryDate: 1,
                            plan: 1,
                            category: {
                                $cond: [{$gte: ["$expiryDate", currentDate]}, "Active", "InActive"]
                            }
                        }
                    },
                    {
                        $group: {
                            _id: {"plan": "$plan", "category": "$category"},
                            "plan": {$first: "$plan"},
                            "category": {$first: "$category"},
                            "count": {$sum: 1}
                        }
                    },
                    {
                        $group: {
                            _id: "$plan",
                            "count": {$sum: "$count"},
                            "categoryInfo": {
                                $push: {
                                    "plan": "$plan",
                                    "category": "$category",
                                    "count": "$count"
                                }
                            }
                        }
                    },
                    {
                        $project: {
                            _id: 0,
                            id: "$_id",
                            name: "$_id", //to change the verbiage follow below syntax
                            //name: { $cond: [{$eq: ["$_id", 'custom']}, "Custom Plan", "FreeTrial Plan"]},
                            y: "$count",
                            categoryInfo: {
                                $map: {
                                    input: "$categoryInfo",
                                    as: "status",
                                    in: {
                                        "name": "$$status.category",
                                        "y": "$$status.count"
                                    }
                                }
                            }
                        }
                    }
                ]).exec(function (err, statusList) {
                    status(err, statusList);
                })
            },
            clientListB: function (summary) {
                //2. Summary of Clients Info
                Client.aggregate([
                    {
                        $project: {
                            _id: 1,
                            clientName: 1,
                            expiryDate: 1,
                            plan: 1,
                            planID: 1,
                            category: {
                                $cond: [{$gte: ["$expiryDate", currentDate]}, "Active", "InActive"]
                            },
                            paymentMethod: {
                                $cond: [{$eq: ["$isManualPayment", true]}, "Manual", "Recurring"]
                            }
                        }
                    },
                    {
                        $lookup: {
                            "from": "plans",
                            "localField": "planID",
                            "foreignField": "_id",
                            "as": "plans"
                        }
                    },
                    {
                        $unwind: "$plans"
                    },
                    {
                        $sort: {
                            "category": 1, "paymentMethod": 1, "plans.price": 1
                        }
                    },
                    {
                        $group: {
                            _id: {
                                "plan": "$plan",
                                "category": "$category",
                                "price": "$plans.price",
                                "paymentMethod": "$paymentMethod"
                            },
                            "plan": {$first: "$plan"},
                            "category": {$first: "$category"},
                            "planPrice": {$first: "$plans.price"},
                            "count": {$sum: 1}
                        }
                    },
                    {
                        $group: {
                            _id: {"plan": "$plan", "category": "$category", "paymentMethod": "$_id.paymentMethod"},
                            "plan": {$first: "$plan"},
                            "category": {$first: "$category"},
                            "count": {$sum: "$count"},
                            "planinfo": {
                                $push: {
                                    "Plan Price": "$planPrice",
                                    "Count": "$count"
                                }
                            }
                        }
                    },
                    {
                        $group: {
                            _id: {"plan": "$plan", "category": "$category"},
                            "plan": {$first: "$plan"},
                            "category": {$first: "$category"},
                            "count": {$sum: "$count"},
                            "info": {
                                $push: {
                                    paymentMethod: "$_id.paymentMethod",
                                    count: "$count",
                                    planinfo: "$planinfo"
                                }
                            }
                        }
                    },
                    {
                        $group: {
                            _id: {"plan": "$plan"},
                            "Plan": {$first: "$plan"},
                            "Count": {$sum: "$count"},
                            "infoEx": {
                                $push: {
                                    "Category": "$category",
                                    "Count": "$count",
                                    "info": "$info"
                                }
                            }
                        }
                    },
                    {
                        $project: {
                            _id: 0,
                            Plan: 1,
                            Count: 1,
                            infoEx: 1
                        }
                    },
                    {
                        $sort: {
                            "Plan": 1
                        }
                    }
                ]).exec(function (err, summaryList) {
                    summary(err, summaryList);
                })
            },
            manualPaymentClients: function (manualPayments) {
                Client.aggregate([
                    {
                        $match: {
                            isManualPayment: true
                        }
                    },
                    {
                        $group: {
                            _id: "$isManualPayment",
                            clientNames: {$push: "$clientName"}
                        }
                    }
                ]).exec(function (err, mpClientsList) {
                    manualPayments(err, _.isEmpty(mpClientsList) ? [] : mpClientsList[0].clientNames);
                })
            }
        }, function (err, result) {
            if (err) {
                logger.error("Error at get getClientsSummary error " + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(result);
            }
        });
    },

    getClientHistoryByYear: function (req, res) {
        var choosedYear = req.params.year || new Date().getFullYear().toString();
        Async.parallel({
            clientCreatedList: function (ccreatedList) {
                Client.aggregate([
                    {
                        $project: {
                            clientName: 1,
                            created: 1,
                            plan: 1,
                            createdMonth: {$substr: ["$created", 5, 2]},
                            createdYear: {$substr: ["$created", 0, 4]}
                        }
                    },
                    {
                        $match: {
                            "createdYear": choosedYear
                        }
                    },
                    {
                        $group: {
                            _id: {month: "$createdMonth", plan: "$plan"},
                            count: {$sum: 1},
                            clientsName: {$push: "$clientName"}
                        }
                    },
                    {
                        $group: {
                            _id: "$_id.plan",
                            counts: {$push: {month: "$_id.month", count: "$count", clientsName: "$clientsName"}},
                            name: {$first: "$_id.plan"}
                        }
                    },
                    {
                        $project: {
                            _id: 0,
                            counts: 1,
                            stack: "New Signup",
                            name: {$concat: ["$name", " (New Signup)"]}
                        }
                    },
                    {
                        $sort: {
                            name: 1
                        }
                    }
                ]).exec(function (err, createdList) {
                    ccreatedList(err, createdList);
                })
            },
            clientExpiriedList: function (cexpiriedList) {
                var currentDate = new Date();
                Client.aggregate([
                    {
                        $match: {
                            $or: [{"plan": "freetrial"}, {"expiryDate": {$lt: new Date(currentDate.getFullYear(), currentDate.getMonth(), 1)}}]
                        }
                    },
                    {
                        $project: {
                            clientName: 1,
                            created: 1,
                            plan: 1,
                            expiriedMonth: {$substr: ["$expiryDate", 5, 2]},
                            expiriedYear: {$substr: ["$expiryDate", 0, 4]}
                        }
                    },
                    {
                        $match: {
                            "expiriedYear": choosedYear
                        }
                    },
                    {
                        $group: {
                            _id: {month: "$expiriedMonth", plan: "$plan"},
                            count: {$sum: 1},
                            clientsName: {$push: "$clientName"}
                        }
                    },
                    {
                        $group: {
                            _id: "$_id.plan",
                            counts: {$push: {month: "$_id.month", count: "$count", clientsName: "$clientsName"}},
                            name: {$first: "$_id.plan"}
                        }
                    },
                    {
                        $project: {
                            _id: 0,
                            counts: 1,
                            stack: "Expiry",
                            name: {$concat: ["$name", " (Expiry)"]}
                        }
                    },
                    {
                        $sort: {
                            name: 1
                        }
                    }
                ]).exec(function (err, expiriedList) {
                    cexpiriedList(err, expiriedList);
                })
            }
        }, function (err, data) {
            if (err) {
                logger.error("Error at get getClientHistoryByYear error " + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                var resultData = [];
                if (!_.isEmpty(data)) {
                    resultData = data.clientCreatedList.concat(data.clientExpiriedList);
                    for (var i = 0; i < resultData.length; i++) {
                        resultData[i] = processMonth(resultData[i]);
                    }
                }
                res.status(200).json(resultData);
            }
        })
    },

    getBrainTreePaymentHistory: function (req, res) {
        var choosedYear = req.params.year || new Date().getFullYear().toString();
        Client.aggregate([
            {
                $match: {
                    isManualPayment: {$exists: false}
                }
            },
            {
                $unwind: {
                    path: "$payments",
                    preserveNullAndEmptyArrays: false // optional
                }
            },
            {
                $match: {
                    "payments.type": "recurring", "payments.webhookKind": "subscription_charged_successfully"
                }
            },
            {
                $project: {
                    // specifications
                    clientName: 1,
                    plan: 1,
                    paymentCreatedMonth: {$substr: ["$payments.createdDate", 5, 2]},
                    paymentCreatedYear: {$substr: ["$payments.createdDate", 0, 4]},
                    paymentAmount: "$payments.amount",
                    paymentWebHookKind: "$payments.webhookKind"
                }
            },
            {
                $match: {
                    // enter query here
                    paymentCreatedYear: choosedYear
                }
            },
            {
                $group: {
                    _id: "$paymentCreatedMonth",
                    //count: {$sum: 1},
                    plan: {$first: "$plan"},
                    count: {$sum: "$paymentAmount"}, //amount
                    clientsName: {
                        $push: "$clientName"
                    }
                }
            },
            {
                $group: {
                    _id: "$plan",
                    counts: {$push: {month: "$_id", count: "$count", clientsName: "$clientsName"}},
                    name: {$first: "Braintree Recurring Payment Amount($)"}
                }
            },
            {
                $project: {
                    _id: 0,
                    counts: 1,
                    name: 1
                }
            }
        ]).exec(function (err, payments) {
            if (err) {
                logger.error("Error at get getBrainTreePaymentHistory error " + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                var resultData = [];
                if (!_.isEmpty(payments)) {
                    resultData = processMonth(payments[0]);
                } else {
                    resultData = {
                        name: "Braintree Recurring Amount($)",
                        data: []
                    }
                }
                res.status(200).json([resultData]);
            }
        })
    },

    deactivateClientManually: function (req, res) {
        req.clientUser.status = 'Inactive';
        req.clientUser.noHash = '1';
        var clientID = req.clientUser.client.clientID;
        req.clientUser.save().then(function (client) {
            Client.update({"_id":mongoose.Types.ObjectId(req.params.clientID)},{$set: {"status": "Inactive"}},function(err, doc){
                if (err) {
                    logger.error('Error occurred at deactivateClientManually for clientID ' + req.session.clientID + ' and userID ' + req.session.userID + 'info ' + JSON.stringify(err));
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                } else {
                    res.status(200).json(req.clientUser);
                }
                var data = {
                    email: req.clientUser.email,
                    status:req.clientUser.status,
                    action: 'Client Deactivation'
                };
                Activity.logIUActivity(req.session.clientID, req.session.userID, clientID, data);
            });
        })
    },



    activateClientManually: function (req, res) {
        var expiryDate = moment(new Date()).startOf('day').add(14, 'days').toDate();
        var suspensionDate = moment(expiryDate).add(10, 'days').toDate();
        var terminationDate = moment(expiryDate).add(60, 'days').toDate();
        var token = crypto.randomBytes(20).toString('hex');
        var clientID = req.clientUser.client.clientID;
        var status;
        Client.findOne({'_id': mongoose.Types.ObjectId(req.params.clientID)}).exec(function (err, doc) {
            status = doc.status
        })
        req.clientUser.status = 'Active';
        req.clientUser.resetPasswordToken = token;
        req.clientUser.resetPasswordExpires = Date.now() + 3600000; // 1 hour
        req.clientUser.noHash = '1';
        req.clientUser.save().then(function (clientUser) {
            var settings = new Settings();
            settings.clientID = clientUser.client.clientID;
            settings.updated = new Date();
            settings.created = new Date();
            settings.counts = ["Analytics and Graphs","All Crimes Report","Assignments","Attendance","Attendance Report","Billings","Case Load Report","Case Notes Report","Case Plan","Clients","Client Activity Report","Client Contact Listing","Completion Report","Contacts and Reviews","Custom Report","Demographics Report","Forms and Templates","Home Plan Report","Justice History Report","Like-Crime Report","Need Report","Participation Report","Partners","Partner Report","Pre-Admit Programming","Program Budget Report","Referrals","Services","User Audit Log","User Management","Utilization Report"];
            settings.userID = clientUser._id;
            settings.save( function (err, savedDoc) {
                if (err) {
                    logger.error("Error on save settings for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                }
            });
            return Client.findById(clientUser.client.clientID);
        }).then(function (client) {
            client.expiryDate = expiryDate;
            client.suspensionDate = suspensionDate;
            client.terminationDate = terminationDate;
            client.status = 'Active';
            return client.save();
        }).then(function (updatedClient) {
            if (status === "Active") {
                var mailObj = {};
                mailObj.toaddress = req.clientUser.username;
                mailObj.subject = 'Welcome to Munission Reentry';
                mailObj.name = req.clientUser.firstName;
                mailObj.appName = config.app.title;
                mailObj.url = 'https://' + config.host + '/#/validate_fp_token/' + token;
                mailer.sendEmail("ACTIVATION", mailObj, clientID, req.clientUser._id);
                res.status(200).json({"message": "Client Activated and Reset Password email sent successfully!"});
            }else {
                res.status(200).json(req.clientUser);
            }
            var data = {
                email: req.clientUser.email,
                expiryDate: expiryDate,
                status:req.clientUser.status,
                action: 'Client Activation'
            };
            Activity.logIUActivity(req.session.clientID, req.session.userID, clientID, data);
            return null;
        }).catch(function (err) {
            logger.error('Error while activating the client manually ' + req.session.clientID + ' and userID ' + req.session.userID + ' ' + JSON.stringify(err));
            res.status(400).send({
                message: errorHandler.getErrorMessage(err)
            });
        });
    },

    clientByID: function (req, res, next, id) {

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).send({
                message: 'Client ID is invalid'
            });
        }

        User.findOne({'client.clientID': id,isAdmin:true}).exec(function (err, client) {
            if (err) {
                return next(err);
            } else if (!client) {
                return res.status(404).send({
                    message: 'No Client with that identifier has been found'
                });
            }
            req.clientUser = client;
            next();
        });
    },

    /**
     * Get all release notes
     *
     * @param req
     * @param res
     */
    getAllReleaseNotes: function (req, res) {
        var project = {
            name: 1,
            dateCompleted: 1,
            noteDescription: 1,
            hasMailSent:1,
            hasPublish:1
        };
        var cond = {name: {$exists: true}};
        if(req.params.user == "true"){
            cond = {hasPublish: {$ne: false}};
            project = {
                name: 1,
                dateCompleted: 1,
                noteDescription: 1
            };
        }
        ReleaseNotes.find(cond,project,function (err, releaseNotes) {
            if (err) {
                logger.error("Error on getAllReleaseNotes occured while super admin creating new release features for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.json(releaseNotes);
            }
        });
    },

    /**
     * View selected release note
     *
     * @param req
     * @param res
     */
    viewReleaseNotes: function (req, res) {
        ReleaseNotes.findOne({_id: mongoose.Types.ObjectId(req.params.releasenoteID)},{'name':1,'noteDescription':1,'notes':1}, function (err, releaseNote) {
            if (err) {
                logger.error("Error on viewReleaseNote occured while super admin viewing all release notes for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(releaseNote);
            }
        });
    },

    /***
     * Add new feature information as per new release
     * @param req
     * @param res
     */
    addFeature: function (req,res) {
        var addFeature = new ReleaseNotes();
        addFeature.name = req.body.name;
        addFeature.noteDescription = req.body.noteDescription;
        addFeature.dateCompleted = new Date();
        addFeature.notes = req.body.notes;
        addFeature.hasMailSent = false;
        addFeature.hasPublish = false;
        addFeature.save(function (err,releasenote) {
            if(err){
                logger.error("Error occured for creating new release features" + JSON.stringify(error));
                return res.status(400).json({message: "Error occured for creating new release features."});
            }else{
                res.status(200).json({message: "Release features addedd successfully."});
            }
        });
    },

    /***
     * Send release notes information
     *
     * @param request
     * @param response
     */
    sendReleaseNotes:function (request,response) {
        Async.waterfall([
            function getUserInfo (callback) {
                Client.aggregate([
                    {
                        $match: {"status":"Active"}
                    },
                    {
                        $project: {
                            _id: 1
                        }
                    },
                    {
                        $lookup: {
                            "from": "users",
                            "localField": "_id",
                            "foreignField": "client.clientID",
                            "as": "users"
                        }
                    },
                    {
                        $unwind: "$users"
                    },
                    {
                        $match: {
                            "users.status": "Active"
                        }
                    },
                    {
                        $project: {
                            "email": "$users.email"
                        }
                    }
                ]).exec(function (error, userInfo) {
                    if(error) {
                        logger.error('Error occured for getting all active user information : ' + JSON.stringify(error));
                        return response.status(400).json({message: "Error occured for getting all active user information"});
                    } else {
                        callback(null, userInfo);
                    }
                })
            },
            function getReleaseFeatureInfo (userInfo, callback) {
                ReleaseNotes.find({_id: mongoose.Types.ObjectId(request.params.releasenoteID)},{'name': 1, 'noteDescription': 1, 'notes': 1}, function (error, releaseInfo) {
                    if(error) {
                        logger.error('Error occured for getting release information : ' + JSON.stringify(error));
                        return response.status(400).json({message: "Error occured for getting release information"});
                    } else {
                        callback(null, userInfo, releaseInfo);
                    }
                })
            },
            function sendEmail(userInfo, releaseInfo, callback) {
                if (!_.isEmpty(releaseInfo)) {
                    _.forEach(userInfo, function (user) {
                        mailContent = {
                            subject: 'Munission Reentry' + " - " + releaseInfo[0].name,
                            toaddress: user.email,
                            releaseInfo: releaseInfo[0]
                        };
                        mailer.sendEmail("RELEASENOTES", mailContent, request.session.clientID, request.session.userID);
                    });
                    callback(null, mailContent);
                } else {
                    return response.status(400).json({status:'success', message: "No release features is found"});
                }
            },
            function updatesendEmail(mailContent, callback){
                ReleaseNotes.update({_id: mongoose.Types.ObjectId(request.params.releasenoteID)}, {$set: {'hasMailSent': true}}, function (error, doc) {
                    if(error) {
                        logger.error('Error occured for update release notes mail : ' + JSON.stringify(err));
                        return response.status(400).json({status: 'failed', message: "Update is failed after release feature mail is sent"});
                    } else {
                        callback(null, "Release Features mail has been sent successfully")
                    }
                });
            }
        ],function (error,status) {
            if(error) {
                logger.error('Error occured for sending release notes mail : ' + JSON.stringify(err));
                return response.status(400).json({message: "File templates upload error"});
            } else {
                return response.status(200).json({status:'success', message: status});
            }
        });
    },

    releasepublishFeature: function (request, response) {
        Async.series([
            function publishFeature (callback) {
                ReleaseNotes.update({_id: mongoose.Types.ObjectId(request.params.releasenoteID)}, {$set: {'hasPublish': true, dateCompleted: new Date()}}, function (error, doc) {
                    if (error) {
                        logger.error('Error occured for publishing release notes : ' + JSON.stringify(err));
                        return response.status(400).json({status: 'failed', message: "Error occured in publish release feature."});
                    } else {
                        callback(null, doc);
                    }
                });
            },
            function updateReleaseCounter (callback2) {
                User.updateMany({},{$inc : {'releaseCounter' : 1}}, function (error, userInfo) {
                    if(error) {
                        logger.error("Update release counter is failed when super creating new release " + JSON.stringify(error));
                    }
                    callback2(null, userInfo);
                });
            }
        ], function (error, status) {
            if (error) {
                logger.error("Error occured in publish release feature " + JSON.stringify(error));
                return res.status(400).json({message: "Error occured in publish release feature."});
            } else {
                return response.status(200).json({ status: 'success', message: "Release Features published successfully."});
            }
        });
    },
    /**
     * Update release notes
     * @param request
     * @param response
     */
    updateReleaseNotes: function (request, response) {
        ReleaseNotes.updateOne({'_id': mongoose.Types.ObjectId(request.body._id)}, {$set: request.body, 'dateCompleted' : new Date()}, function (error, releasenote) {
            if(error) {
                logger.error("Update release notes are failed " + JSON.stringify(error));
                return response.status(400).json({message: "Update is failed for selected release notes"});
            } else {
                return response.status(200).json({message: "Update selected release notes features"});
            }
        });
    }
};

function processMonth(input) {
    var data = [{clientsName: [], y: 0}, {clientsName: [], y: 0}, {clientsName: [], y: 0}, {
        clientsName: [],
        y: 0
    }, {clientsName: [], y: 0}, {clientsName: [], y: 0},
        {clientsName: [], y: 0}, {clientsName: [], y: 0}, {clientsName: [], y: 0}, {
            clientsName: [],
            y: 0
        }, {clientsName: [], y: 0}, {clientsName: [], y: 0}];
    for (var i = 0, l = input.counts.length; i < l; i++) {
        var k = (parseInt(input.counts[i].month)) - 1;
        data[k]["y"] = input.counts[i].count;
        data[k]["clientsName"] = input.counts[i].clientsName;
    }
    input["data"] = data;
    return input;
}
function getAllData(req,callback){
    async.parallel({
        getBillings: function (billings) {
            Client.aggregate([
                {
                    $match: {
                        _id: mongoose.Types.ObjectId(req.params.clientID)
                    }
                },
                {
                    $unwind:"$payments"
                },
                {
                    $project:{
                        "_id": "$payments._id",
                        "Created Date": {
                            $ifNull: [{
                                "$dateToString": {
                                    format: "%m-%d-%Y",
                                    date: "$payments.createdDate"
                                },
                            }, ""]
                        },
                        "Billing Period Start": {
                            $ifNull: [{
                                "$dateToString": {
                                    format: "%m-%d-%Y",
                                    date: "$payments.billingPeriodStart"
                                },
                            }, ""]
                        },
                        "Billing Period End": {
                            $ifNull: [{
                                "$dateToString": {
                                    format: "%m-%d-%Y",
                                    date: "$payments.billingPeriodEnd"
                                },
                            }, ""]
                        },
                        "Amount": "$payments.amount",
                        "Type": "$payments.type"
                    }
                }
            ]).exec(function (err, docs) {
                if (!docs.length) {
                    docs = [{
                        "_id": "",
                        "Created Date": "",
                        "Billing Period Start": "",
                        "Billing Period End": "",
                        "Amount": "",
                        "Type": ""
                    }]
                }
                billings(err, docs);
            });
        },
        getUsers:function (users){
            User.aggregate([
                {
                    $match: {
                        "client.clientID": mongoose.Types.ObjectId(req.params.clientID),
                    }
                },
                {
                    $lookup: {
                        from: "regions",
                        localField: "regions",
                        foreignField: "_id",
                        as: "regions"
                    }
                },
                {
                    $lookup: // Equality Match
                        {
                            from: "roles",
                            localField: "client.roles",
                            foreignField: "_id",
                            as: "roles"
                        }
                },
                {
                    $project: {
                        FirstName: "$firstName",
                        LastName: "$lastName",
                        "Email Address": "$email",
                        "Phone Number": "$phone",
                        "Region(s)": {
                            $map: {
                                input: "$regions",
                                as: "region",
                                in: "$$region.regionDesc"
                            }
                        },
                        Roles: {
                            $map: {
                                input: "$roles",
                                as: "role",
                                in: "$$role.roleName"
                            }
                        },
                        Admin: "$isAdmin",
                        Status: "$status",
                        Address1: "$address.address1",
                        Address2: "$address.address2",
                        City: "$address.city",
                        State: "$address.state",
                        Zip: "$address.zip"
                    }
                },
                {
                    $sort: {
                        "FirstName":1
                    }
                },
            ]).exec(function (err, docs) {
                if (!docs.length) {
                    docs = [{
                        "FirstName": "",
                        "LastName": "",
                        "Email Address": "",
                        "Phone Number": "",
                        "Region(s)": "",
                        "Roles": "",
                        "Admin": "",
                        "Status": "",
                        "Address1": "",
                        "Address2": "",
                        "City": "",
                        "State": "",
                        "Zip": ""
                    }];
                } else {
                    _.forEach(docs,  function (user) {
                        user["Roles"] = user["Roles"] ? user["Roles"].join(",\r\n") : '';
                        user["Region(s)"] = user["Region(s)"] ? user["Region(s)"].join(",\r\n") : '';
                    });
                }
                users(err, docs);
            });
        },

        getParticipants: function(participants){
            Participant.aggregate([
                {
                    $match: {
                        "clientID": mongoose.Types.ObjectId(req.params.clientID),
                    }
                },
                {
                    $lookup: {
                        from: "genders",
                        localField: "gender",
                        foreignField: "_id",
                        as: "gender"
                    }
                },
                {
                    $unwind: {
                        path: "$gender",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $lookup: {
                        from: "races",
                        localField: "race",
                        foreignField: "_id",
                        as: "race"
                    }
                },
                {
                    $unwind: {
                        path: "$race",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $lookup: {
                        from: "maritalstatuses",
                        localField: "maritalstatus",
                        foreignField: "_id",
                        as: "maritalstatus"
                    }
                },
                {
                    $unwind: {
                        path: "$maritalstatus",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $unwind: {
                        path: "$medicalInsurance",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $lookup: {
                        from: "insurancecarriers",
                        localField: "medicalInsurance.insuranceCarrier",
                        foreignField: "_id",
                        as: "insuranceCarrier"
                    }
                },
                {
                    $unwind: {
                        path: "$insuranceCarrier",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $lookup: {
                        from: "nativelanguages",
                        localField: "nativeLang",
                        foreignField: "_id",
                        as: "nativeLang"
                    }
                },
                {
                    $unwind: {
                        path: "$nativeLang",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $lookup: {
                        from: "rfplacements",
                        localField: "placementReason",
                        foreignField: "_id",
                        as: "placementReason"
                    }
                },
                {
                    $unwind: {
                        path: "$placementReason",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $lookup: {
                        from: "referralsources",
                        localField: "referralSource",
                        foreignField: "_id",
                        as: "referralsource"
                    }
                },
                {
                    $unwind: {
                        path: "$referralsource",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $lookup: {
                        from: "regions",
                        localField: "region",
                        foreignField: "_id",
                        as: "region"
                    }
                },
                {
                    $unwind: {
                        path: "$region",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $lookup: {
                        from: "regions",
                        localField: "serviceRegions",
                        foreignField: "_id",
                        as: "serviceregion"
                    }
                },
                {
                    $unwind: {
                        path: "$serviceregion",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $lookup: {
                        from: "skillssets",
                        localField: "skillsset",
                        foreignField: "_id",
                        as: "skillsset"
                    }
                },
                {
                    $unwind: {
                        path: "$skillsset",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $unwind: {
                        path:"$assignedTo",
                        preserveNullAndEmptyArrays : true
                    }
                },
                {
                    $lookup: {
                        from: "users",
                        localField: "assignedTo.userID",
                        foreignField: "_id",
                        as: "user"
                    }
                },
                {
                    $unwind: {
                        path:"$user",
                        preserveNullAndEmptyArrays : true
                    }
                },
                {
                    $lookup: {
                        from: "roles",
                        localField: "assignedTo.roleID",
                        foreignField: "_id",
                        as: "role"
                    }
                },
                {
                    $unwind: {
                        path:"$role",
                        preserveNullAndEmptyArrays : true
                    }
                },
                {
                    $group: {
                        "_id": "$_id",
                        "First Name": {$first: "$firstname"},
                        "Middle Name": {$first: "$middlename"},
                        "Last Name": {$first: "$lastname"},
                        "Other Names Used": {$first: "$othername"},
                        "phone": {$first: "$phone"},
                        "Client ID Number": {$first: "$participantIDNumber"},
                        "State/Federal ID Number": {$first: "$state_federal"},
                        "SSN": {$first: "$ssn"},
                        "Birth Date": {$first: "$birthdate"},
                        "Gender": {$first: "$gender.genderDesc"},
                        "Race": {$first: "$race.raceDesc"},
                        "Marital Status": {$first: "$maritalstatus.mstatusDesc"},
                        "Native Language": {$first: "$nativeLang.nativeLangDesc"},
                        "Veteran Status": {$first: "$veteran"},
                        "Military ID": {$first: "$militaryID"},
                        "Status ": {$first: "$status"},
                        "Branch": {$first: "$branch"},
                        "isVoterReg": {$first: "$isVoterReg"},
                        "homeless":{$first:"$homeless"},
                        "homelessnotes":{$first:"$homelessnotes"},
                        "gangaffiliation":{$first:"$gangaffiliation"},
                        "driverLicense":{$first:"$driverLicense"},
                        "isRhp":{$first:"$isRhp"},
                        "hasActiveMedicalInsurance": {$first: "$hasActiveMedicalInsurance"},
                        "MedicalInsurance": {"$addToSet":{$concat:["$medicalInsurance.policyNumber","(", "$insuranceCarrier.insuranceCarrier", ")",
                                    {  $cond: {if: {$gt: ['$medicalInsurance.specifyInsuranceCarrierOther', '']}, then :{$concat:["(","$medicalInsurance.specifyInsuranceCarrierOther",")"]},else:''}},]}},
                        "bankname": {$first: "$bankname"},
                        "routingnumber": {$first: "$routingnumber"},
                        "accountnumber": {$first: "$accountnumber"},
                        "isQualifyDC": {$first: "$isQualifyDC"},
                        "Current Disability Status": {$first: "$disabilityStatus"},
                        "Monthly Benefit Amount": {$first: "$disabilityAmount"},
                        "Current access to income?": {$first: "$haveCurrentIncome"},
                        "incomes": {$first: "$incomes"},
                        "FinancialObligations": {$first: "$haveFinancialOb"},
                        "Obligations": {$first: "$obligations"},
                        "hasContributions": {$first: "$hasContributions"},
                        "contributions": {$first: "$contributions"},
                        "supervisors": {$first: "$supervisors"},
                        "eligibleFS": {$first: "$eligibleFS"},
                        "receiveFS": {$first: "$receiveFS"},
                        "How much is the client receiving monthly?": {$first: "$fsAmount"},
                        "Current Legal Status": {$first: "$currentLegalStatus"},
                        "underSupervision": {$first: "$underSupervision"},
                        "Client is on": {$first: "$participantOn"},
                        "Does the client require task-oriented assistance (help with daily tasks)?": {$first: "$isAssistanceRequired"},
                        "Required Assistance": {$first: "$requiredAssistance"},
                        "Specify required assistance": {$first: "$requiredAssistanceOther"},
                        "Does the client require immediate direct services?": {$first: "$isDirectServiceRequired"},
                        "Required immediate direct services": {$first: "$requiredDirectService"},
                        "haveLCDisability": {$first: "$haveLCDisability"},
                        "Please specify learning or cognitive disability": {$first: "$lcDisability"},
                        "Reason for Placement with your Organization": {$first: "$placementReason.rfPlacementDesc"},
                        "Referral Source": {$first: "$referralsource.referralSourceName"},
                        "Home Region": {$first: "$region.regionDesc"},
                        "Service Region": {"$addToSet":"$serviceregion.regionDesc"},
                        "Skill Set": {"$addToSet":"$skillsset.ssetDesc"},
                        "managerAssigned": {$first: "$managerAssigned"},
                        "Assign To": {"$addToSet":{$concat:["$user.firstName"," ", "$user.lastName"," (", "$role.roleName", ")"]}},
                        "Status": {$first: "$isActive"},
                        "admitDate": {$first: "$admitDate"},
                        "dischargeDate": {$first: "$dischargeDate"},
                        "reasonforDischarge":{$first:"$reasonforDischarge"},
                        "photo": {$first: "$photo"},
                        "Notes": {$first: "$notes"}
                    }
                },
                {
                    $project: {
                        "ParticipantID": "$_id",
                        "First Name": 1,
                        "Middle Name": 1,
                        "Last Name": 1,
                        "Other Names Used": 1,
                        "Phone": {
                            $map:
                                {
                                    input: "$phone",
                                    as: "phone",
                                    in:
                                        {
                                            $concat: ["$$phone.phoneNum", { $cond: { if:{$eq: ["$$phone.phoneType", ""]}, then:" ", else:{$concat:['(',"$$phone.phoneType",')' ]} }}]
                                        }
                                }
                        },
                        "Client ID Number": 1,
                        "State/Federal ID Number": 1,
                        "SSN": 1,
                        "Birth Date": {
                            $ifNull: [{
                                "$dateToString": {
                                    format: "%m-%d-%Y",
                                    date: "$Birth Date"
                                },
                            }, ""]
                        },
                        "Gender": 1,
                        "Race": 1,
                        "Marital Status": 1,
                        "Native Language": 1,
                        "Veteran Status": 1,
                        "Military ID": 1,
                        "Status ": 1,
                        "Branch": 1,
                        "Is Client Registered to Vote?": {$cond: [{$eq: ["$isVoterReg", true]}, "Yes", {$cond: [{$eq: ["$isVoterReg", false]}, "No", ""]}]},
                        "Client designated as Homeless?":"$homeless",
                        "Homelessness Designation Notes":"$homelessnotes",
                        "Gang Affiliation":"$gangaffiliation",
                        "Driver's license number/ID":"$driverLicense",
                        "RHP":{$cond:[{$eq: ["$isRhp", true]},"Yes",{$cond: [{$eq: ["$isVoterReg", false]},"No",""]}]},
                        "Bank Name":"$bankname",
                        "Routing Number":"$routingnumber",
                        "Account Number":"$accountnumber",
                        "Active Medical Insurance Coverage": {$cond: [{$eq: ["$hasActiveMedicalInsurance", true]}, "Yes", {$cond: [{$eq: ["$hasActiveMedicalInsurance", false]}, "No", ""]}]},
                        "Medical Insurance":"$MedicalInsurance",
                        "Does the client qualify for disability coverage?": {$cond: [{$eq: ["$isQualifyDC", true]}, "Yes", {$cond: [{$eq: ["$isQualifyDC", false]}, "No", ""]}]},
                        "Current Disability Status": 1,
                        "Monthly Benefit Amount": 1,
                        "Current access to income?": 1,
                        "Current Income": {
                            $map:
                                {
                                    input: "$incomes",
                                    as: "inp",
                                    in:
                                        {
                                            $cond: {
                                                if: {$gt: ['$$inp.currentIncomeOther', '']},
                                                then: {$concat: [{$substr: ["$$inp.monthlyIncome",0,10]}, " (", "$$inp.currentIncome", ")", " (", "$$inp.currentIncomeOther", ")"]},
                                                else: {$concat: [{$substr: ["$$inp.monthlyIncome", 0,10]}, " (", "$$inp.currentIncome", ")"]},
                                            }
                                        }
                                }
                        },
                        "Financial Obligations": {$cond: [{$eq: ["$FinancialObligations", true]}, "Yes", {$cond: [{$eq: ["$FinancialObligations", null]}, "No", ""]}]},
                        "Obligations": {
                            $map:
                                {
                                    input: "$Obligations",
                                    as: "inp",
                                    in:
                                        {
                                            $concat: ["$$inp.financialOb", " ,", "$$inp.financialObTime",",", " (", "$$inp.financialObAmount", ")",","
                                                ,"(Start Date : ",{ $substr: [ "$$inp.financialObStartDate", 5, 2 ] },"-",{ $substr: [ "$$inp.financialObStartDate", 8, 2 ] },"-",
                                                { $substr: [ "$$inp.financialObStartDate", 0, 4 ] }," , End Date :  ",
                                                { $cond: { if:"$$inp.financialObEndDate",then:{$concat:[{ $substr: [ "$$inp.financialObEndDate", 5, 2 ] },'-',
                                                                { $substr: [ "$$inp.financialObEndDate", 8, 2 ]},'-',{ $substr: [ "$$inp.financialObEndDate", 0, 4 ] },')' ]}, else:'-' }}]
                                        }
                                }
                        },
                        "Contributions Toward Expenses?": {$cond: [{$eq: ["$hasContributions", true]}, "Yes", {$cond: [{$eq: ["$hasContributions", false]}, "No", ""]}]},
                        "Contributions": {
                            $map:
                                {
                                    input: "$contributions",
                                    as: "inp",
                                    in:
                                        {
                                            $concat: [{$substr: ["$$inp.amount",0,10]}, " ",",", "$$inp.expense",","
                                                ,"(Paid Date ",{ $substr: [ "$$inp.paidDate", 5, 2 ] },"-",{ $substr: [ "$$inp.paidDate", 8, 2 ] },"-",{ $substr: [ "$$inp.paidDate", 0, 4 ] },")"]
                                        }
                                }
                        },
                        "Supervisors": {
                            $map:
                                {
                                    input: "$supervisors",
                                    as: "sup",
                                    in:{
                                        $concat: ["(Type/Where)","$$sup.typeWhere", " ",",","(P.O.Officer)", "$$sup.officerName",",","(P.O.Officer #)",
                                            "$$sup.officerNumber",",","(Cell Number)","$$sup.cellNumber",",","(Email)","$$sup.email"]
                                    }

                                }
                        },
                        "Eligible for Food Stamps?": {$cond: [{$eq: ["$eligibleFS", true]}, "Yes", {$cond: [{$eq: ["$eligibleFS", false]}, "No", ""]}]},
                        "Currently Receiving Food Stamps?": {$cond: [{$eq: ["$receiveFS", true]}, "Yes", {$cond: [{$eq: ["$receiveFS", false]}, "No", ""]}]},
                        "How much is the client receiving monthly?": 1,
                        "Current Legal Status": 1,
                        "Client Currently Under Supervision?": {$cond: [{$eq: ["$underSupervision", true]}, "Yes", {$cond: [{$eq: ["$underSupervision", false]}, "No", ""]}]},
                        "Client is on": 1,
                        "Does the client require task-oriented assistance (help with daily tasks)?": 1,
                        "Required Assistance": 1,
                        "Specify required assistance": 1,
                        "Does the client require immediate direct services?": 1,
                        "Required immediate direct services": 1,
                        "Does the client have any identified learning or cognitive disability?": {$cond: [{$eq: ["$haveLCDisability", true]}, "Yes", {$cond: [{$eq: ["$haveLCDisability", false]}, "No", ""]}]},
                        "Please specify learning or cognitive disability": 1,
                        "Reason for Placement with your Organization": 1,
                        "Referral Source": 1,
                        "Home Region": 1,
                        "Service Region":1,
                        "Skill Set": 1,
                        "Case Manager Assigned?": {$cond: [{$eq: ["$managerAssigned", true]}, "Yes", {$cond: [{$eq: ["$managerAssigned", false]}, "No", ""]}]},
                        "Assign To": 1,
                        "Status": {$cond: [{$eq: ["$Status", true]}, "Yes", {$cond: [{$eq: ["$Status", false]}, "No", ""]}]},
                        "Admit Date": {
                            $ifNull: [{
                                "$dateToString": {
                                    format: "%m-%d-%Y",
                                    date: "$admitDate"
                                },
                            }, ""]
                        },
                        "Discharge Date": {
                            $ifNull: [{
                                "$dateToString": {
                                    format: "%m-%d-%Y",
                                    date: "$dischargeDate"
                                },
                            }, ""]
                        },
                        "Reason for Discharge":"$reasonforDischarge",
                        "Photo": "$photo",
                        "Notes": 1
                    }
                },
                {
                    $sort: {
                        "First Name":1
                    }
                },
            ]).exec(function (err, docs) {
                if (!docs.length) {
                    docs = [{
                        "ParticipantID": "",
                        "First Name": "",
                        "Middle Name": "",
                        "Last Name": "",
                        "Other Names Used": "",
                        "Phone": "",
                        "Client ID Number": "",
                        "State/Federal ID Number": "",
                        "SSN": "",
                        "Birth Date": "",
                        "Gender": "",
                        "Race": "",
                        "Marital Status": "",
                        "Native Language": "",
                        "Veteran Status": "",
                        "Military ID": "",
                        "Status ": "",
                        "Branch": "",
                        "Is Client Registered to Vote?": "",
                        "Client designated as Homeless?": "",
                        "Homelessness Designation Notes": "",
                        "Gang Affiliation": "",
                        "Driver's license number/ID": "",
                        "RHP": "",
                        "Bank Name": "",
                        "Routing Number": "",
                        "Account Number": "",
                        "Active Medical Insurance Coverage": "",
                        "Medical Insurance": "",
                        "Does the client qualify for disability coverage?": "",
                        "Current Disability Status": "",
                        "Monthly Benefit Amount": "",
                        "Current access to income?": "",
                        "Current Income": "",
                        "Financial Obligations": "",
                        "Obligations": "",
                        "Contributions Toward Expenses?": "",
                        "Contributions": "",
                        "Supervisors": "",
                        "Eligible for Food Stamps?": "",
                        "Currently Receiving Food Stamps?": "",
                        "How much is the client receiving monthly?": "",
                        "Current Legal Status": "",
                        "Client Currently Under Supervision?": "",
                        "Client is on": "",
                        "Does the client require task-oriented assistance (help with daily tasks)?": "",
                        "Required Assistance": "",
                        "Specify required assistance": "",
                        "Does the client require immediate direct services?": "",
                        "Required immediate direct services": "",
                        "Does the client have any identified learning or cognitive disability?": "",
                        "Please specify learning or cognitive disability": "",
                        "Reason for Placement with your Organization": "",
                        "Referral Source": "",
                        "Region": "",
                        "Service Region": "",
                        "Skill Set": "",
                        "Case Manager Assigned?": "",
                        "Assign To": "",
                        "Status": "",
                        "Admit Date": "",
                        "Discharge Date": "",
                        "Reason for Discharge": "",
                        "Photo": "",
                        "Notes": ""

                    }];
                } else {
                    _.forEach(docs, function (demographic) {
                        demographic["Phone"] = demographic["Phone"] ? demographic["Phone"].join(",\r\n") : '';
                        demographic["Skill Set"] = demographic["Skill Set"] ? demographic["Skill Set"].join(",\r\n") : '';
                        demographic["Medical Insurance"] = demographic["Medical Insurance"] ? demographic["Medical Insurance"].join(",\r\n") : '';
                        demographic["Current Income"] = demographic["Current Income"] ? demographic["Current Income"].join(",\r\n") : '';
                        demographic["Obligations"] = demographic["Obligations"] ? demographic["Obligations"].join("\r\n") : '';
                        demographic["Contributions"] = demographic["Contributions"] ? demographic["Contributions"].join("\r\n") : '';
                        demographic["Required Assistance"] = demographic["Required Assistance"] ? demographic["Required Assistance"].join(",\r\n") : '';
                        demographic["Required immediate direct services"] = demographic["Required immediate direct services"] ? demographic["Required immediate direct services"].join(",\r\n") : '';
                        demographic["Assign To"] = demographic["Assign To"] ? demographic["Assign To"].join(",\r\n") : '';
                        demographic["Supervisors"] = demographic["Supervisors"] ? demographic["Supervisors"].join(",\r\n") : '';
                        demographic["Service Region"] = demographic["Service Region"] ? demographic["Service Region"].join(",\r\n") : '';
                    });
                }
                participants(err, docs);
            })
        },

        getParticipantsDependents: function(dependents){
            Participant.aggregate([
                {
                    $match: {
                        "clientID": mongoose.Types.ObjectId(req.params.clientID),
                        "dependents": {$ne: []}
                    }
                },
                {
                    $unwind: {
                        path: "$dependents",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $project: {
                        "_id": "$dependents._id",
                        "Client ID": "$_id",
                        "Client Name": {$concat: ["$firstname", " ", "$lastname"]},
                        "Name": "$dependents.dependentName",
                        "Date of Birth": {
                            $cond: [{$ne: ["$dependents.dependentBirthdate", ""]}, { $ifNull: [{
                                    $dateToString: {
                                        format: "%m-%d-%Y",
                                        date: "$dependents.dependentBirthdate"

                                    }
                                }, ""]}, "" ]
                        },
                        "Father Name": "$dependents.dependentFather",
                        "Mother Name": "$dependents.dependentMother",
                        "Existing Custodial Arrangement?": {$cond: [{$eq: ["$dependents.hasExistCustodialArrangement", true]}, "Yes", {$cond: [{$eq: ["$dependents.hasExistCustodialArrangement", false]}, "No", ""]}]},
                        "Specify Custody Arrangement": "$dependents.specifyCustodyArrangement",
                        "Does the client pay or receive child support?": {$cond: [{$eq: ["$dependents.isChildSupport", true]}, "Yes", {$cond: [{$eq: ["$dependents.isChildSupport", false]}, "No", ""]}]},
                        "Child Support": "$dependents.childSupport",
                        "Amount per month": "$dependents.childSupportAmount",
                        "Is there current non-criminal legal litigation in process?": {$cond: [{$eq: ["$dependents.hasLitigation", true]}, "Yes", {$cond: [{$eq: ["$dependents.hasLitigation", false]}, "No", ""]}]},
                        "Litigation": {
                            $map: {
                                input: "$dependents.litigations",
                                as: "litigation",
                                in: {
                                    $concat: [{
                                        $dateToString: {
                                            format: "%m-%d-%Y",
                                            date: "$$litigation.courtDate"
                                        }
                                    }, " (", "$$litigation.location", ") "]
                                }
                            }
                        }
                    }
                },
                {
                    $sort: {
                        "Client Name":1
                    }
                },
            ]).exec(function (err, docs) {
                if (!docs.length) {
                    docs = [{
                        "_id": "",
                        "Client ID": "",
                        "Client Name": "",
                        "Name": "",
                        "Date of Birth": "",
                        "Father Name": "",
                        "Mother Name": "",
                        "Existing Custodial Arrangement?": "",
                        "Specify Custody Arrangement": "",
                        "Does the client pay or receive child support?": "",
                        "Child Support": "",
                        "Amount per month": "",
                        "Is there current non-criminal legal litigation in process?": "",
                        "Litigation": ""
                    }]
                }else{
                    _.forEach(docs, function (dependent) {
                        dependent["Litigation"] = dependent["Litigation"] ? dependent["Litigation"].join(",\r\n") : '';
                    });
                }
                dependents(err, docs);
            })
        },
        getParticipantsRI:function(addresses){
             Participant.aggregate([
                 {
                     $match: {
                         "clientID": mongoose.Types.ObjectId(req.params.clientID),
                         "addresses": {$ne: []}
                     }
                 },
                 {
                     $unwind: {
                         path: "$addresses",
                         preserveNullAndEmptyArrays: true
                     }
                 },
                 {
                     $lookup: {
                         "from": "states",
                         "localField": "addresses.state",
                         "foreignField": "_id",
                         "as": "state"
                     }
                 },
                 {
                     $unwind: {
                         path: "$state",
                         preserveNullAndEmptyArrays: true
                     }
                 },
                 {
                     $lookup: {
                         "from": "regions",
                         "localField": "addresses.region",
                         "foreignField": "_id",
                         "as": "region"
                     }
                 },
                 {
                     $unwind: {
                         path: "$region",
                         preserveNullAndEmptyArrays: true
                     }
                 },
                 {
                     $lookup: {
                         "from": "residencetypes",
                         "localField": "addresses.residencetype",
                         "foreignField": "_id",
                         "as": "residencetype"
                     }
                 },
                 {
                     $unwind: {
                         path: "$residencetype",
                         preserveNullAndEmptyArrays: true
                     }
                 },
                 {
                     $lookup: {
                         "from": "suppliers",
                         "localField": "addresses.residenceSupplier",
                         "foreignField": "_id",
                         "as": "supplier"
                     }
                 },
                 {
                     $unwind: {
                         path: "$supplier",
                         preserveNullAndEmptyArrays: true
                     }
                 },
                 {
                     $project: {
                         "_id": "$addresses._id",
                         "Client ID": "$_id",
                         "Client Name": {$concat: ["$firstname", " ", "$lastname"]},
                         "Address Line1": "$addresses.address1",
                         "Address Line2": "$addresses.address2",
                         "City": "$addresses.city",
                         "State": "$state.stateDesc",
                         "Zip": "$addresses.zip",
                         "County of Residence": "$addresses.country",
                         "Region": "$region.regionDesc",
                         "Residence Type": "$residencetype.residenceTypeDesc",
                         "Monthly Rent": "$addresses.monthlyRent",
                         "Current Partner?": "$addresses.currentSupplier",
                         "Residence Partner": "$supplier.name",
                         "Phone": {
                             $map: {
                                 input: "$addresses.phone",
                                 as: "phone",
                                 in: {
                                     $concat: ["$$phone.phoneNum", {
                                         $cond: {
                                             if: {$eq: ["$$phone.phoneType", ""]}, then: " ",
                                             else: {$concat: ['(', "$$phone.phoneType", ')']}
                                         }
                                     }]
                                 }
                             }
                         },
                         "Email Address": "$addresses.email",
                         "Move In": {
                             $ifNull: [{
                                 "$dateToString": {
                                     format: "%m-%d-%Y",
                                     date: "$addresses.moveIn"
                                 },
                             }, ""]
                         },
                         "Move Out": {
                             $ifNull: [{
                                 "$dateToString": {
                                     format: "%m-%d-%Y",
                                     date: "$addresses.moveOut"
                                 },
                             }, ""]
                         },
                         "Lengths of Time at Residence": "$addresses.residenceTime",
                         "Mark this as the current address": {$cond: [{$eq: ["$addresses.isCurrent", true]}, "Yes", {$cond: [{$eq: ["$addresses.isCurrent", false]}, "No", ""]}]},
                     }
                 },
                 {
                     $sort: {
                         "Client Name":1
                     }
                 },
             ]).exec(function (err, docs) {
                 if (!docs.length) {
                     docs = [{
                         "_id": "",
                         "Client ID": "",
                         "Client Name": "",
                         "Address Line1": "",
                         "Address Line2": "",
                         "City": "",
                         "State": "",
                         "Zip": "",
                         "County of Residence": "",
                         "Region": "",
                         "Residence Type": "",
                         "Monthly Rent": "",
                         "Current Partner?": "",
                         "Residence Partner": "",
                         "Phone": "",
                         "Email Address": "",
                         "Move In": "",
                         "Move Out": "",
                         "Lengths of Time at Residence": "",
                         "Mark this as the current address": ""
                     }];
                 }else {
                     _.forEach(docs, function (address) {
                         address["Phone"] = address["Phone"] ? address["Phone"].join("\r\n") : '';
                     });
                 }
                 addresses(err, docs);
             })
         },
        getParticipantsEdu:function(educations){
             Participant.aggregate([
                 {
                     $match: {
                         "clientID": mongoose.Types.ObjectId(req.params.clientID),
                         "educations": {$ne: []}
                     }
                 },
                 {
                     $unwind: {
                         path: "$educations",
                         preserveNullAndEmptyArrays: true
                     }
                 },
                 {
                     $lookup: {
                         "from": "states",
                         "localField": "educations.state",
                         "foreignField": "_id",
                         "as": "state"
                     }
                 },
                 {
                     $unwind: {
                         path: "$state",
                         preserveNullAndEmptyArrays: true
                     }
                 },
                 {
                     $project: {
                         "_id": "$educations._id",
                         "Client ID": "$_id",
                         "Client Name": {$concat: ["$firstname", " ", "$lastname"]},
                         "School / Institution Name": "$educations.schoolName",
                         "City": "$educations.city",
                         "State": "$state.stateDesc",
                         "Year Obtained": "$educations.year",
                         "Diploma / Certification Received": "$educations.diplomaOrCertification",
                         "Start Date": {
                             $ifNull: [{
                                 "$dateToString": {
                                     format: "%m-%d-%Y",
                                     date: "$educations.startDate"
                                 },
                             }, ""]
                         },
                         "End Date": {
                             $ifNull: [{
                                 "$dateToString": {
                                     format: "%m-%d-%Y",
                                     date: "$educations.endDate"
                                 },
                             }, ""]
                         }
                     }
                 },
                 {
                     $sort: {
                         "Client Name":1
                     }
                 },
             ]).exec(function (err, docs) {
                 if (!docs.length) {
                     docs = [{
                         "_id": "",
                         "Client ID": "",
                         "Client Name": "",
                         "School / Institution Name": "",
                         "City": "",
                         "State": "",
                         "Year Obtained": "",
                         "Diploma / Certification Received": "",
                         "Start Date": "",
                         "End Date": ""
                     }];
                 }
                 educations(err, docs);
             });
         },
        getParticipantEmp:function(employements){
             Participant.aggregate([
                 {
                     $match: {
                         "clientID": mongoose.Types.ObjectId(req.params.clientID),
                         "employments": {$ne: []}
                     }
                 },
                 {
                     $unwind: {
                         path: "$employments",
                         preserveNullAndEmptyArrays: true
                     }
                 },
                 {
                     $lookup: {
                         "from": "states",
                         "localField": "employments.state",
                         "foreignField": "_id",
                         "as": "state"
                     }
                 },
                 {
                     $unwind: {
                         path: "$state",
                         preserveNullAndEmptyArrays: true
                     }
                 },
                 {
                     $lookup: {
                         "from": "jobcodes",
                         "localField": "employments.jobcode",
                         "foreignField": "_id",
                         "as": "jobcode"
                     }
                 },
                 {
                     $unwind: {
                         path: "$jobcode",
                         preserveNullAndEmptyArrays: true
                     }
                 },
                 {
                     $lookup: {
                         "from": "employmenttypes",
                         "localField": "employments.emptype",
                         "foreignField": "_id",
                         "as": "employmenttype"
                     }
                 },
                 {
                     $unwind: {
                         path: "$employmenttype",
                         preserveNullAndEmptyArrays: true
                     }
                 },
                 {
                     $project: {
                         "_id": "$employments._id",
                         "Client ID": "$_id",
                         "Client Name": {$concat: ["$firstname", " ", "$lastname"]},
                         "Job Title": "$employments.jobtitle",
                         "Job Description": "$employments.jobdesc",
                         "Job Code": "$jobcode.jobDesc",
                         "Wage": "$employments.wage",
                         "Average Hours Worked Per Week": "$employments.avgHours",
                         "Dates of Employment": {
                             $ifNull: [{
                                 "$dateToString": {
                                     format: "%m-%d-%Y",
                                     date: "$employments.startdate"
                                 },
                             }, ""]
                         },
                         "End Date": {
                             $ifNull: [{
                                 "$dateToString": {
                                     format: "%m-%d-%Y",
                                     date: "$employments.enddate"
                                 },
                             }, ""]
                         },
                         "Has the individual received a promotion or wage change from the above position?": {$cond: [{$eq: ["$employments.hasPromotionOrWage", true]}, "Yes", {$cond: [{$eq: ["$employments.hasPromotionOrWage", false]}, "No", ""]}]},
                         "New Job Title": "$employments.newjob.jobtitle",
                         "New Wage": "$employments.newjob.wage",
                         "Additional Details": "$employments.newjob.details",
                         "Name of Employer": "$employments.employer",
                         "Address Line1": "$employments.address1",
                         "Address Line2": "$employments.address2",
                         "City": "$employments.city",
                         "State": "$state.stateDesc",
                         "Zip": "$employments.zip",
                         "Supervisor Name": "$employments.supervisorname",
                         "Phone": "$employments.phone",
                         "Employment Type": "$employmenttype.employmenttypeDesc",
                         "Currently Employed": "$employments.isEmployed",
                         "Positive/Negative Termination": "$employments.termination",
                         "Reason for Leaving": "$employments.leavingreason",
                     }
                 },
                 {
                     $sort: {
                         "Client Name":1
                     }
                 },
             ]).exec(function (err, docs) {
                 if (!docs.length) {
                     docs = [{
                         "_id": "",
                         "Client ID": "",
                         "Client Name": "",
                         "Job Title": "",
                         "Job Description": "",
                         "Job Code": "",
                         "Wage": "",
                         "Average Hours Worked Per Week": "",
                         "Dates of Employment": "",
                         "End Date": "",
                         "Has the individual received a promotion or wage change from the above position?": "",
                         "New Job Title": "",
                         "New Wage": "",
                         "Additional Details": "",
                         "Name of Employer": "",
                         "Address Line1": "",
                         "Address Line2": "",
                         "City": "",
                         "State": "",
                         "Zip": "",
                         "Supervisor Name": "",
                         "Phone": "",
                         "Employment Type": "",
                         "Currently Employed": "",
                         "Positive/Negative Termination": "",
                         "Reason for Leaving": ""
                     }];
                 }
                 employements(err, docs);
             });
         },
        getParticipantsMAndMHCI: function(chronicillnesses){
             Participant.aggregate([
                 {
                     $match: {
                         "clientID": mongoose.Types.ObjectId(req.params.clientID),
                         "chronicillnesses": {$ne: []}
                     }
                 },
                 {
                     $unwind: {
                         path: "$chronicillnesses",
                         preserveNullAndEmptyArrays: true
                     }
                 },
                 {
                     $project: {
                         "_id": "$chronicillnesses._id",
                         "Client ID": "$_id",
                         "Client Name": {$concat: ["$firstname", " ", "$lastname"]},
                         "Illness": "$chronicillnesses.illness",
                         "Currently Receiving Treatment": "$chronicillnesses.receivingTreatment",
                         "Type of Treatment": "$chronicillnesses.typeOfTreatment",
                         "Treatment Facility": "$chronicillnesses.treatmentFacility",
                         "Location": "$chronicillnesses.location",
                         "Contact": "$chronicillnesses.contact",
                         "Duration of Treatment": "$chronicillnesses.treatmentDuration",
                         "Prescribed Medications?": "$chronicillnesses.hasPrescribedMedications",
                         "Prescribed Medication": {
                             $map: {
                                 input: "$chronicillnesses.prescribedMedications",
                                 as: "pm",
                                 in: {
                                     $concat: ["$$pm.type", { $cond: { if:{$eq: ["$$pm.dosage", '']}, then:'', else:{$concat:['(',"$$pm.dosage",')' ]} }}]
                                 }
                             }
                         },
                         "Medical Equipment Needs?": "$chronicillnesses.medicalEquipmentNeed",
                         "Select Equipments": "$chronicillnesses.medicalEquipments",
                         "Please Specify other": "$chronicillnesses.medicalEquipmentsOther",
                         "Do you recommend a physical health screening for this client?": "$chronicillnesses.isCIScreening",
                         "If yes, please specify": "$chronicillnesses.ciScreening",
                         "Is the client taking any over the counter medications?": "$chronicillnesses.hasCounterMedications",
                         "Counter Medications?": {
                             $map: {
                                 input: "$chronicillnesses.counterMedications",
                                 as: "pm",
                                 in: {
                                     $concat: ["$$pm.type", " (", "$$pm.dosage", ")"]
                                 }
                             }
                         },
                     }
                 },
                 {
                     $sort: {
                         "Client Name":1
                     }
                 },
             ]).exec(function (err, docs) {
                 if (!docs.length) {
                     docs = [{
                         "_id": "",
                         "Client ID": "",
                         "Client Name": "",
                         "Illness": "",
                         "Currently Receiving Treatment": "",
                         "Type of Treatment": "",
                         "Treatment Facility": "",
                         "Location": "",
                         "Contact": "",
                         "Duration of Treatment": "",
                         "Prescribed Medications?": "",
                         "Prescribed Medication": "",
                         "Medical Equipment Needs?": "",
                         "Select Equipments": "",
                         "Please Specify other": "",
                         "Do you recommend a physical health screening for this client?": "",
                         "If yes, please specify": "",
                         "Is the client taking any over the counter medications?": "",
                         "Counter Medications?": ""
                     }]
                 } else {
                         _.forEach(docs, function (chronicIllness) {
                             chronicIllness["Prescribed Medication"] = chronicIllness["Prescribed Medication"] ? chronicIllness["Prescribed Medication"].join(",\r\n") : '';
                             chronicIllness["Select Equipments"] = chronicIllness["Select Equipments"] ? chronicIllness["Select Equipments"].join(",\r\n") : '';
                             chronicIllness["Counter Medications?"] = chronicIllness["Counter Medications?"] ? chronicIllness["Counter Medications?"].join(",\r\n") : '';
                         });
                     }
                 chronicillnesses(err, docs);
             })
         },
        getParticipantsMAndMHPD: function(physicalDisabilities){
             Participant.aggregate([
                 {
                     $match: {
                         "clientID": mongoose.Types.ObjectId(req.params.clientID),
                         "physicalDisabilities": {$ne: []}
                     }
                 },
                 {
                     $unwind: {
                         path: "$physicalDisabilities",
                         preserveNullAndEmptyArrays: true
                     }
                 },
                 {
                     $project: {
                         "_id": "$physicalDisabilities._id",
                         "Client ID": "$_id",
                         "Client Name": {$concat: ["$firstname", " ", "$lastname"]},
                         "physical Disabilities": "$physicalDisabilities.physicaldisability",
                         "Currently Receiving Treatment": "$physicalDisabilities.receivingTreatment",
                         "Type of Treatment": "$physicalDisabilities.typeOfTreatment",
                         "Treatment Facility": "$physicalDisabilities.treatmentFacility",
                         "Location": "$physicalDisabilities.location",
                         "Contact": "$physicalDisabilities.contact",
                         "Duration of Treatment": "$physicalDisabilities.treatmentDuration",
                         "Prescribed Medications?": "$physicalDisabilities.hasPrescribedMedications",
                         "Prescribed Medication": {
                             $map: {
                                 input: "$physicalDisabilities.prescribedMedications",
                                 as: "pm",
                                 in: {
                                     $concat: ["$$pm.type", { $cond: { if:{$eq: ["$$pm.dosage", '']}, then:'', else:{$concat:['(',"$$pm.dosage",')' ]} }}]
                                 }
                             }
                         },
                         "Medical Equipment Needs?": "$physicalDisabilities.medicalEquipmentNeed",
                         "Select Equipments": "$physicalDisabilities.medicalEquipments",
                         "Please Specify other": "$physicalDisabilities.medicalEquipmentsOther",
                         "Do you recommend a physical health screening for this client?": "$physicalDisabilities.isPDScreening",
                         "If yes, please specify": "$physicalDisabilities.pdScreening",
                     }
                 },
                 {
                     $sort: {
                         "Client Name":1
                     }
                 },
             ]).exec(function (err, docs) {
                 if (!docs.length) {
                     docs = [{
                         "_id": "",
                         "Client ID": "",
                         "Client Name": "",
                         "physical Disabilities": "",
                         "Currently Receiving Treatment": "",
                         "Type of Treatment": "",
                         "Treatment Facility": "",
                         "Location": "",
                         "Contact": "",
                         "Duration of Treatment": "",
                         "Prescribed Medications?": "",
                         "Prescribed Medication": "",
                         "Medical Equipment Needs?": "",
                         "Select Equipments": "",
                         "Please Specify other": "",
                         "Do you recommend a physical health screening for this client?": "",
                         "If yes, please specify": "",
                     }]
                 } else {
                     _.forEach(docs, function (physicalDisability) {
                         physicalDisability["Prescribed Medication"] = physicalDisability["Prescribed Medication"] ? physicalDisability["Prescribed Medication"].join(",\r\n") : '';
                         physicalDisability["Select Equipments"] = physicalDisability["Select Equipments"] ? physicalDisability["Select Equipments"].join(",\r\n") : '';
                     });
                 }
                 physicalDisabilities(err, docs);
             })
         },
        getParticipantsMAndMHMH: function(mentalHealths){
              Participant.aggregate([
                  {
                      $match: {
                          "clientID": mongoose.Types.ObjectId(req.params.clientID),
                          "mentalhealths": {$ne: []}
                      }
                  },
                  {
                      $unwind: {
                          path: "$mentalhealths",
                          preserveNullAndEmptyArrays: true
                      }
                  },
                  {
                      $project: {
                          "_id": "$mentalhealths._id",
                          "Client ID": "$_id",
                          "Client Name": {$concat: ["$firstname", " ", "$lastname"]},
                          "History of mental health issues?": "$mentalhealths.isMentalHealthHistory",
                          "If yes, please specify ": "$mentalhealths.mentalHealthHistory",
                          "Has the client ever been hospitalized for mental health reasons?": "$mentalhealths.isHospitalized",
                          "If yes, please specify": "$mentalhealths.hospitalized",
                          "Does the client’s family have a history of mental illness?": "$mentalhealths.isFamilyHistory",
                          "If yes , please specify": "$mentalhealths.familyHistory",
                          "Current Mental Health Diagnoses": "$mentalhealths.diagnoses",
                          "Currently Receiving Treatment": "$mentalhealths.receivingTreatment",
                          "Type of Treatment": "$mentalhealths.typeOfTreatment",
                          "Treatment Facility": "$mentalhealths.treatmentFacility",
                          "Location": "$mentalhealths.location",
                          "Contact": "$mentalhealths.contact",
                          "Duration of Treatment": "$mentalhealths.treatmentDuration",
                          "Prescribed Medications?": "$mentalhealths.hasPrescribedMedications",
                          "Prescribed Medication": {
                              $map: {
                                  input: "$mentalhealths.prescribedMedications",
                                  as: "pm",
                                  in: {
                                      $concat: ["$$pm.type", { $cond: { if:{$eq: ["$$pm.dosage", '']}, then:'', else:{$concat:['(',"$$pm.dosage",')' ]} }}]
                                  }
                              }
                          },
                         "Does the client have any current or prior coexisting disorders?": "$mentalhealths.iscoexistingDisorders",
                         "If yes, please  specify": "$mentalhealths.coexistingDisorders",
                         "When was the client last evaluated by a mental health clinician?": "$mentalhealths.whenEvaluated",
                         "Clinic?": "$mentalhealths.evaluatedClinic",
                         "Does the client feel like they are of harm to themselves?": "$mentalhealths.isSlefHarm",
                         "Have any of the client’s coexisting disorders, prior or current mental health disorders been related to any prior or current criminal offense(s)?": "$mentalhealths.iscriminalOffense",
                         "If  yes, please specify": "$mentalhealths.criminalOffense",
                         "Any history of suicidal ideation?": "$mentalhealths.hasSuicidalIdeationHstry",
                         "Any past suicide attempts?": "$mentalhealths.hasPastSuicideAttempts",
                         "Number of Past Suicide Attempts": "$mentalhealths.pastSuicideAttemptsCount",
                         "Date of Last Suicide Attempt": {
                             $ifNull: [{
                                 "$dateToString": {
                                     format: "%m-%d-%Y",
                                     date: "$mentalhealths.lastSuicideAttemptDate"
                                 },
                             }, ""]
                         },
                         "Methods of Previous Attempts": "$mentalhealths.previousAttemptsMethods",
                         "Is Further Assessment Needed?": "$mentalhealths.isFurtherAssmtNeeded",
                         "Any history of homicidal ideation?": "$mentalhealths.hasHomicidalIdeationHstry",
                         "Any current homicidal ideation": "$mentalhealths.hasCurrentHomicidalIdeation",
                         "Is Further Assessment or duty to warn needed?": "$mentalhealths.isFurtherAssmtOrDutyWarnNeeded",
                         "Any history of self-injurious behaviors?": "$mentalhealths.hasSelfInjuriousBhvrHstry",
                         "Date of last self-inflicted injury": {
                             $ifNull: [{
                                 "$dateToString": {
                                     format: "%m-%d-%Y",
                                     date: "$mentalhealths.lastSelfInflictedInjuryDate"
                                 },
                             }, ""]
                         },
                         "Do you recommend a mental health screening for this client?": "$mentalhealths.isScreening",
                         "If  yes,  please specify": "$mentalhealths.screening",
                         "Is the client taking any over the counter medications?": "$mentalhealths.hasCounterMedications",
                         "Counter Medications": {
                             $map: {
                                 input: "$mentalhealths.counterMedications",
                                 as: "pm",
                                 in: {
                                     $concat: ["$$pm.type", { $cond: { if:{$eq: ["$$pm.dosage", '']}, then:'', else:{$concat:['(',"$$pm.dosage",')' ]} }}]
                                 }
                             }
                         },
                         "Additional Notes": "$mentalhealths.notes"
                     }
                 },
                  {
                      $sort: {
                          "Client Name":1
                      }
                  },
             ]).exec(function (err, docs) {
                  if (!docs.length) {
                      docs = [{
                          "_id": "",
                          "Client ID": "",
                          "Client Name":"",
                          "History of mental health issues?": "",
                          "If yes, please specify ": "",
                          "Has the client ever been hospitalized for mental health reasons?": "",
                          "If yes, please specify": "",
                          "Does the client’s family have a history of mental illness?": "",
                          "If yes , please specify": "",
                          "Current Mental Health Diagnoses": "",
                          "Currently Receiving Treatment": "",
                          "Type of Treatment": "",
                          "Treatment Facility": "",
                          "Location": "",
                          "Contact": "",
                          "Duration of Treatment": "",
                          "Prescribed Medications?": "",
                          "Prescribed Medication": "",
                          "Does the client have any current or prior coexisting disorders?": "",
                          "If yes, please  specify": "",
                          "When was the client last evaluated by a mental health clinician?": "",
                          "Clinic?": "",
                          "Does the client feel like they are of harm to themselves?": "",
                          "Have any of the client’s coexisting disorders, prior or current mental health disorders been related to any prior or current criminal offense(s)?": "",
                          "If  yes, please specify": "",
                          "Any history of suicidal ideation?": "",
                          "Any past suicide attempts?": "",
                          "Number of Past Suicide Attempts": "",
                          "Date of Last Suicide Attempt": "",
                          "Methods of Previous Attempts": "",
                          "Is Further Assessment Needed?": "",
                          "Any history of homicidal ideation?": "",
                          "Any current homicidal ideation": "",
                          "Is Further Assessment or duty to warn needed?": "",
                          "Any history of self-injurious behaviors?": "",
                          "Date of last self-inflicted injury": "",
                          "Do you recommend a mental health screening for this client?": "",
                          "If  yes,  please specify": "",
                          "Is the client taking any over the counter medications?": "",
                          "Counter Medications": "",
                          "Additional Notes": ""
                      }]
                  } else {
                      _.forEach(docs, function (mentalHealth) {
                          mentalHealth["Prescribed Medication"] = mentalHealth["Prescribed Medication"] ? mentalHealth["Prescribed Medication"].join(",\r\n") : '';
                          mentalHealth["Counter Medications"] = mentalHealth["Counter Medications"] ? mentalHealth["Counter Medications"].join(",\r\n") : '';
                      });
                  }
                 mentalHealths(err, docs);
             })
         },
        getParticipantsMAndMHSA: function(substanceAbuses){
             Participant.aggregate([
                 {
                     $match: {
                         "clientID": mongoose.Types.ObjectId(req.params.clientID),
                         "substanceabuses": {$ne: []}
                     }
                 },
                 {
                     $unwind: {
                         path: "$substanceabuses",
                         preserveNullAndEmptyArrays: true
                     }
                 },
                 {
                     $project: {
                         "_id": "$substanceabuses._id",
                         "Client ID": "$_id",
                         "Client Name": {$concat: ["$firstname", " ", "$lastname"]},
                         "Previous Substance or Alcohol Dependence?": "$substanceabuses.previousDependence",
                         "Frequency of Use per Week": "$substanceabuses.frequencyOfUsePerWeek",
                         "Drug of Choice": "$substanceabuses.drugOfChoice",
                         "What was the level of dependence?": "$substanceabuses.dependenceLevel",
                         "Receiving Treatment": "$substanceabuses.receivedTreatment",
                         "Please specify": "$substanceabuses.receivedTreatmentInfo",
                         "Any history of or current family substance/alcohol dependence?": "$substanceabuses.familyDependence",
                         "Please Specify": "$substanceabuses.familyDependenceInfo",
                         "Current Substance or Alcohol Dependence": "$substanceabuses.currentDependence",
                         "Please  specify": "$substanceabuses.currentDependenceInfo",
                         "Drug of Choice ": "$substanceabuses.currentDrugChoice",
                         "Frequency of Use": "$substanceabuses.currentFrequencyUse",
                         "Currently  Receiving Treatment": "$substanceabuses.receivingTreatment",
                         "Type of Treatment": "$substanceabuses.treatmentType",
                         "Treatment Facility": "$substanceabuses.treatmentFacility",
                         "Location": "$substanceabuses.treatmentLocation",
                         "Contact": "$substanceabuses.treatmentContact",
                         "Prescribed Medications?": "$substanceabuses.hasPrescribedMedications",
                         "Prescribed Medication": {
                             $map: {
                                 input: "$substanceabuses.prescribedMedications",
                                 as: "sb",
                                 in: {
                                     $concat: ["$$sb.type", { $cond: { if:{$eq: ["$$sb.dosage", '']}, then:'', else:{$concat:['(',"$$sb.dosage",')' ]} }}]
                                 }
                             }
                         },
                         "Contact": "$substanceabuses.treatmentContact",
                         "Duration of Treatment": "$substanceabuses.treatmentDuration",
                         "Date of Last Use": "$substanceabuses.lastUse",
                         "Longest Amount of Time Clean": "$substanceabuses.timeClean",
                         "Has the client’s substance/alcohol dependence been linked to their criminal history?": "$substanceabuses.criminalHistory",
                         "Please specify ": "$substanceabuses.criminalHistoryInfo",
                         "Has the client ever relapsed into substance use behavior?": "$substanceabuses.isRelapsed",
                         "Date of most recent return to using": {
                             $ifNull: [{
                                 "$dateToString": {
                                     format: "%m-%d-%Y",
                                     date: "$substanceabuses.recentReturnDate"
                                 },
                             }, ""]
                         },
                         "Reason for Return to Use": "$substanceabuses.returnReason",
                         "Has the client ever attended outpatient treatment?": "$substanceabuses.hasOPTreatment",
                         "Number of Admissions": "$substanceabuses.opAdmissionsCount",
                         "Number Completed": "$substanceabuses.opCompletedCount",
                         "Program(s) Attended": "$substanceabuses.opProgramsAttended",
                         "Has the client ever attended inpatient treatment?": "$substanceabuses.hasIPTreatment",
                         "Number of Admissions ": "$substanceabuses.ipAdmissionsCount",
                         "Number  Completed": "$substanceabuses.ipCompletedCount",
                         "Program(s)  Attended": "$substanceabuses.ipProgramsAttended",
                         "Do you recommend a substance use screening for this client?": "$substanceabuses.isSAScreening",
                         "If yes, please specify": "$substanceabuses.saScreening",
                         "Is the client classified as DSM-V dependence?": {$cond: [{$eq: ["$substanceabuses.isDsmvDepdnce", true]}, "Yes", {$cond: [{$eq: ["$substanceabuses.isDsmvDepdnce", false]}, "No", ""]}]},
                         "Code": "$substanceabuses.dsmvDepdnceCode",
                         "Additional Notes": "$substanceabuses.additionalNotes",
                     }
                 },
                 {
                     $sort: {
                         "Client Name":1
                     }
                 },
             ]).exec(function (err, docs) {
                 if (!docs.length) {
                     docs = [{
                         "_id": "",
                         "Client ID": "",
                         "Client Name": "",
                         "Previous Substance or Alcohol Dependence?": "",
                         "Frequency of Use per Week": "",
                         "Drug of Choice": "",
                         "What was the level of dependence?": "",
                         "Receiving Treatment": "",
                         "Please specify receivedtreatment": "",
                         "Any history of or current family substance/alcohol dependence?": "",
                         "Please Specify": "",
                         "Current Substance or Alcohol Dependence": "",
                         "Please  specify": "",
                         "Drug of Choice ": "",
                         "Frequency of Use": "",
                         "Currently  Receiving Treatment": "",
                         "Type of Treatment": "",
                         "Treatment Facility": "",
                         "Location": "",
                         "Contact": "",
                         "Prescribed Medications?": "",
                         "Prescribed Medication": "",
                         "Contact": "",
                         "Duration of Treatment": "",
                         "Date of Last Use": "",
                         "Longest Amount of Time Clean": "",
                         "Has the client’s substance/alcohol dependence been linked to their criminal history?": "",
                         "Please specify ": "",
                         "Has the client ever relapsed into substance use behavior?": "",
                         "Date of most recent return to using": "",
                         "Reason for Return to Use": "",
                         "Has the client ever attended outpatient treatment?": "",
                         "Number of Admissions": "",
                         "Number Completed": "",
                         "Program(s) Attended": "",
                         "Has the client ever attended inpatient treatment?": "",
                         "Number of Admissions ": "",
                         "Number  Completed": "",
                         "Program(s)  Attended": "",
                         "Do you recommend a substance use screening for this client?": "",
                         "If yes, please specify": "",
                         "Is the client classified as DSM-V dependence?": "",
                         "Code": "",
                         "Additional Notes": "",
                     }]
                 } else {
                     _.forEach(docs, function (substanceAbuse) {
                         substanceAbuse["Previous Substance or Alcohol Dependence?"] = substanceAbuse["Previous Substance or Alcohol Dependence?"] ? substanceAbuse["Previous Substance or Alcohol Dependence?"].join(",\r\n") : '';
                         substanceAbuse["Drug of Choice"] = substanceAbuse["Drug of Choice"] ? substanceAbuse["Drug of Choice"].join(",\r\n") : '';
                         substanceAbuse["Prescribed Medication"] = substanceAbuse["Prescribed Medication"] ? substanceAbuse["Prescribed Medication"].join(",\r\n") : '';
                         substanceAbuse["Drug of Choice "] = substanceAbuse["Drug of Choice "] ? substanceAbuse["Drug of Choice "].join(",\r\n") : '';
                     });
                 }
                 substanceAbuses(err, docs);
             })
         },
        getParticipantsMAndMHUA: function(Urinalysises){
             Urinalysis.aggregate([
                 {
                     $match: {
                         "clientID": mongoose.Types.ObjectId(req.params.clientID)
                     }
                 },
                 {
                     $lookup: {
                         "from": "participants",
                         "localField": "participantID",
                         "foreignField": "_id",
                         "as": "participant"
                     }
                 },
                 {
                     $unwind: {
                         path: "$participant",
                         preserveNullAndEmptyArrays: true // optional
                     }
                 },
                 {
                     $lookup: {
                         "from": "users",
                         "localField": "administrator",
                         "foreignField": "_id",
                         "as": "user"
                     }
                 },
                 {
                     $unwind: {
                         path: "$user",
                         preserveNullAndEmptyArrays: true // optional
                     }
                 },
                 {
                     $project: {
                         "Client ID": "$participantID",
                         "Client Name": {$concat: ["$participant.firstname", " ", "$participant.lastname"]},
                         "Test Administrator": {$concat: ["$user.firstName", ". ", "$user.lastName"]},
                         "Lab Name": "$facilityName",
                         "Number of tests done": "$numberoftest",
                         "Results": "$result",
                         "If Positive, what for": "$positive.reason",
                         "If Positive, what Percentage": "$positive.percentage",
                         "Type of drug":"$drugType",
                         "Type of drug test":"$drugTestType",
                         "Date Administered": {
                             $ifNull: [{
                                 $dateToString: {
                                     format: "%m-%d-%Y",
                                     date: "$administeredDate"
                                 }
                             }, ""]
                         },
                     },
                 },
                 {
                     $sort: {
                         "Client Name":1
                     }
                 },
             ]).exec(function (err, docs) {
                 if (!docs.length) {
                     docs = [{
                         "Client ID": "",
                         "Client Name": "",
                         "Test Administrator": "",
                         "Lab Name": "",
                         "Number of tests done": "",
                         "Results": "",
                         "If Positive, what for": "",
                         "If Positive, what Percentage": "",
                         "Type of drug": "",
                         "Type of drug test": "",
                         "Date Administered": "",
                     }]
                 }
                 Urinalysises(err, docs);
             })
         },
        getParticipantsCJH: function(criminalJusticeHistories){
            Participant.aggregate([
                {
                    $match: {
                        "clientID": mongoose.Types.ObjectId(req.params.clientID),
                        "criminaljusticehistory": {$ne: []}
                    }
                },
                {
                    $unwind: {
                        path: "$criminaljusticehistory",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $lookup:
                        {
                            "from": "users",
                            "localField": "criminaljusticehistory.probationOfficer.userID",
                            "foreignField": "_id",
                            "as": "criminaljusticehistory.probationOfficer.userID"
                        }
                },
                {
                    $unwind: {
                        path: "$criminaljusticehistory.probationOfficer.userID",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $lookup: {
                        "from": "roles",
                        "localField": "criminaljusticehistory.probationOfficer.roleID",
                        "foreignField": "_id",
                        "as": "criminaljusticehistory.probationOfficer.roleID"
                    }
                },
                {
                    $unwind: {
                        path: "$criminaljusticehistory.probationOfficer.roleID",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $project: {
                        "_id": "$criminaljusticehistory._id",
                        "Client ID": "$_id",
                        "Client Name": {$concat: ["$firstname", " ", "$lastname"]},
                        "Crime of Conviction": "$criminaljusticehistory.crime",
                        "Status": "$criminaljusticehistory.status",
                        "Criminal Behavior": "$criminaljusticehistory.addstatus",
                        "Sex Offender": "$criminaljusticehistory.sexOffenderInfo",
                        "Type of Crime": "$criminaljusticehistory.crimetype",
                        "Crime Against Persons": "$criminaljusticehistory.againstPersons",
                        "Violent Options": "$criminaljusticehistory.violent",
                        "Non-Violent options": "$criminaljusticehistory.nonviolent",
                        "Crime Against Property": "$criminaljusticehistory.againstProperty",
                        "Inchoate Crime": "$criminaljusticehistory.inchoateCrime",
                        "Statutory Crime": "$criminaljusticehistory.statutoryCrime",
                        "Date of Offense": {
                            $ifNull: [{
                                $dateToString: {
                                    format: "%m-%d-%Y",
                                    date: "$criminaljusticehistory.offensedate"
                                }
                            }, ""]
                        },
                        "Date of Conviction/Dismissal": {
                            $ifNull: [{
                                $dateToString: {
                                    format: "%m-%d-%Y",
                                    date: "$criminaljusticehistory.cddate"
                                }
                            }, ""]
                        },
                        "Upcoming Court Dates": {
                            $map: {
                                input: "$criminaljusticehistory.courtDates",
                                as: "courtDates",
                                in: {$dateToString: {format: "%m-%d-%Y", date: "$$courtDates"}}
                            }
                        },
                        "Sentence": "$criminaljusticehistory.sentence",
                        "Supervision Type": "$criminaljusticehistory.supervision",
                        "Assigned Facility": "$criminaljusticehistory.assignedFacility",
                        "Duration Facility": "$criminaljusticehistory.facilityduration",
                        "Date of Incarceration": {
                            $ifNull: [{
                                $dateToString: {
                                    format: "%m-%d-%Y",
                                    date: "$criminaljusticehistory.incarcerationdate"
                                }
                            }, ""]
                        },
                        "Estimated Release Date": {
                            $ifNull: [{
                                $dateToString: {
                                    format: "%m-%d-%Y",
                                    date: "$criminaljusticehistory.esmtReleaseDate"
                                }
                            }, ""]
                        },
                        "Supervision": "$criminaljusticehistory.supervisionlevel",
                        "Assigned Probation Officer/Case Manager": {$concat:["$criminaljusticehistory.probationOfficer.userID.firstName"," ", "$criminaljusticehistory.probationOfficer.userID.lastName"," (", "$criminaljusticehistory.probationOfficer.roleID.roleName", ")"]},
                        "Duration": "$criminaljusticehistory.probationduration",
                        "Date of Probation": {
                            $ifNull: [{
                                $dateToString: {
                                    format: "%m-%d-%Y",
                                    date: "$criminaljusticehistory.probationdate"
                                }
                            }, ""]
                        },
                        "End of Probation/Parole Date": {
                            $ifNull: [{
                                $dateToString: {
                                    format: "%m-%d-%Y",
                                    date: "$criminaljusticehistory.endOfPrbOrPrlDate"
                                }
                            }, ""]
                        },
                        "Specific Conditions": "$criminaljusticehistory.specificConditions",
                        "Deferment Period": "$criminaljusticehistory.defermentPeriod",
                        "Program Details": "$criminaljusticehistory.programDetails",
                        "Additional Notes": "$criminaljusticehistory.notes"
                    }
                },
                {
                    $sort: {
                        "Client Name":1
                    }
                },
            ]).exec(function (err, docs) {
                if (!docs.length) {
                    docs = [{
                        "_id": "",
                        "Client ID": "",
                        "Client Name": "",
                        "Crime of Conviction": "",
                        "Status": "",
                        "Criminal Behavior": "",
                        "Sex Offender": "",
                        "Type of Crime": "",
                        "Crime Against Persons": "",
                        "Violent Options": "",
                        "Non-Violent options": "",
                        "Crime Against Property": "",
                        "Inchoate Crime": "",
                        "Statutory Crime": "",
                        "Date of Offense": "",
                        "Date of Conviction/Dismissal": "",
                        "Upcoming Court Dates": "",
                        "Sentence": "",
                        "Supervision Type": "",
                        "Assigned Facility": "",
                        "Duration Facility": "",
                        "Date of Incarceration": "",
                        "Estimated Release Date": "",
                        "Supervision": "",
                        "Assigned Probation Officer/Case Manager": "",
                        "Duration": "",
                        "Date of Probation": "",
                        "End of Probation/Parole Date": "",
                        "Specific Conditions": "",
                        "Deferment Period": "",
                        "Program Details": "",
                        "Additional Notes": ""
                    }]
                } else {
                    _.forEach(docs, function (cjHistory) {
                        cjHistory["Upcoming Court Dates"] = cjHistory["Upcoming Court Dates"] ? cjHistory["Upcoming Court Dates"].join(",\r\n") : '';
                        cjHistory["Criminal Behavior"] = cjHistory["Criminal Behavior"] ? cjHistory["Criminal Behavior"].join(",\r\n") : '';
                    });
                }
                criminalJusticeHistories(err, docs);
            })
        },
        getParticipantsPRC:function(preReleaseContacts){
            Participant.aggregate([
                {
                    $match: {
                        "clientID": mongoose.Types.ObjectId(req.params.clientID),
                        "prereleasecontacts": {$ne: []}
                    }
                },
                {
                    $unwind: {
                        path: "$prereleasecontacts",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $lookup: {
                        "from": "states",
                        "localField": "prereleasecontacts.state",
                        "foreignField": "_id",
                        "as": "state"
                    }
                },
                {
                    $unwind: {
                        path: "$state",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $project: {
                        "_id": "$prereleasecontacts._id",
                        "Client ID": "$_id",
                        "Client Name": {$concat: ["$firstname", " ", "$lastname"]},
                        "Contact Name": "$prereleasecontacts.contactname",
                        "Address Line1": "$prereleasecontacts.address1",
                        "Address Line2": "$prereleasecontacts.address2",
                        "City": "$prereleasecontacts.city",
                        "Zip": "$prereleasecontacts.zip",
                        "state": "$state.stateDesc",
                        "Relationship to Contact": "$prereleasecontacts.relationship",
                        "Release Date": {
                            $ifNull: [{
                                $dateToString: {
                                    format: "%m-%d-%Y",
                                    date: "$prereleasecontacts.releaseDate"
                                }
                            }, ""]
                        },
                        "Phone": {
                            $map: {
                                input: "$prereleasecontacts.phone",
                                as: "phone",
                                in: {
                                    $concat: ["$$phone.phoneNum", { $cond: { if:{$eq: ["$$phone.phoneType", '']}, then:'', else:{$concat:['(',"$$phone.phoneType",')']}}}]
                                }
                            }
                        },
                        "Transport Details": "$prereleasecontacts.transport"
                    }
                },
                {
                    $sort: {
                        "Client Name":1
                    }
                },
            ]).exec(function (err, docs) {
                if (!docs.length) {
                    docs = [{
                        "_id": "",
                        "Client ID": "",
                        "Client Name": "",
                        "Contact Name": "",
                        "Address Line1": "",
                        "Address Line2": "",
                        "City": "",
                        "Zip": "",
                        "state": "",
                        "Relationship to Contact": "",
                        "Release Date": "",
                        "Phone": "",
                        "Transport Details": ""
                    }]
                } else {
                    _.forEach(docs,  function (pareRelease) {
                        pareRelease["Phone"] = pareRelease["Phone"] ? pareRelease["Phone"].join(",\r\n") : '';
                    });
                }
                preReleaseContacts(err, docs);
            })
        },
        getProgrammingAttendance:function(attendances){
            Attendance.aggregate([
                {
                    $match: {
                        "clientID": mongoose.Types.ObjectId(req.params.clientID)
                    }
                },
                {
                    $lookup:
                        {
                            from: "participants",
                            localField: "participant",
                            foreignField: "_id",
                            as: "participant"
                        }
                },
                {
                    $unwind: {
                        path: "$participant",
                        preserveNullAndEmptyArrays: true // optional
                    }
                },
                {
                    $lookup: // Equality Match
                        {
                            from: "initiatives",
                            localField: "initiativeID",
                            foreignField: "_id",
                            as: "initiatives"
                        }
                },
                {
                    $unwind: {
                        path: "$initiatives",
                        preserveNullAndEmptyArrays: true // optional
                    }
                },
                {
                    $lookup: // Equality Match
                        {
                            from: "suppliers",
                            localField: "initiatives.supplier",
                            foreignField: "_id",
                            as: "suppliers"
                        }
                },
                {
                    $unwind: {
                        path: "$suppliers",
                        preserveNullAndEmptyArrays: true // optional
                    }
                },
                {
                    $lookup: // Equality Match
                        {
                            from: "initiativelookups",
                            localField: "initiatives.initiativename",
                            foreignField: "_id",
                            as: "initiativelookups"
                        }
                },
                {
                    $unwind: {
                        path: "$initiativelookups",
                        preserveNullAndEmptyArrays: true // optional
                    }
                },
                {
                    $unwind: {
                        path: "$log",
                        preserveNullAndEmptyArrays: false // optional
                    }
                },
                {
                    $lookup: {
                        from: "regions",
                        localField: "region",
                        foreignField: "_id",
                        as: "region"
                    }
                },
                {
                    $unwind: {
                        path: "$region",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $project: {
                        // specifications
                        _id: "$_id",
                        "Client ID": "$participant._id",
                        "Client Name": {$concat: ["$participant.firstname", " ", "$participant.lastname"]},
                        "Service Region":"$region.regionDesc",
                        Initiative: "$initiativelookups.initiative",
                        Partner: "$suppliers.name",
                        Track: "$initiatives.track",
                        "Log ID": "$log._id",
                        Date: {
                            $ifNull: [{
                                $dateToString: {
                                    format: "%m-%d-%Y",
                                    date: "$log.date"
                                }
                            }, ""]
                        },
                        Status: "$log.status",
                        "Case Notes": "$log.caseNotes"
                    }
                },
                {
                    $sort: {
                        "Client Name":1
                    }
                },
            ]).exec(function (err, docs) {
                if (!docs.length) {
                    docs = [{
                        _id: "",
                        "Client ID": "",
                        "Client Name": "",
                        "Service Region": "",
                        Initiative: "",
                        Partner: "",
                        Track: "",
                        "Log ID": "",
                        Date: "",
                        Status: "",
                        "Case Notes": ""
                    }]
                }
                attendances(err, docs);
            })
        },
        getProgrammingRA: function(assignments){
            Participant.aggregate([
                {
                    $match: {
                        "clientID": mongoose.Types.ObjectId(req.params.clientID)
                    }
                },
                {
                    $unwind: {
                        path: "$assignments",
                        preserveNullAndEmptyArrays: false // optional
                    }
                },
                {
                    $lookup: // Equality Match
                        {
                            from: "initiatives",
                            localField: "assignments.initiativeID",
                            foreignField: "_id",
                            as: "initiatives"
                        }
                },
                {
                    $unwind: {
                        path: "$initiatives",
                        preserveNullAndEmptyArrays: true // optional
                    }
                },
                {
                    $lookup: // Equality Match
                        {
                            from: "suppliers",
                            localField: "initiatives.supplier",
                            foreignField: "_id",
                            as: "suppliers"
                        }
                },
                {
                    $unwind: {
                        path: "$suppliers",
                        preserveNullAndEmptyArrays: true // optional
                    }
                },
                {
                    $lookup: {
                        from: "initiativelookups",
                        localField: "initiatives.initiativename",
                        foreignField: "_id",
                        as: "initiativelookups"
                    }
                },
                {
                    $unwind: {
                        path: "$initiativelookups",
                        preserveNullAndEmptyArrays: true // optional
                    }
                },
                {
                    $lookup: // Equality Match
                        {
                            from: "programnames",
                            localField: "initiativelookups.program",
                            foreignField: "_id",
                            as: "programnames"
                        }
                },
                {
                    $unwind: {
                        path: "$programnames",
                        preserveNullAndEmptyArrays: true // optional
                    }
                },
                {
                    $lookup: // Equality Match
                        {
                            from: "assignmentstatuses",
                            localField: "assignments.status",
                            foreignField: "_id",
                            as: "assignmentstatuses"
                        }
                },
                {
                    $unwind: {
                        path: "$assignmentstatuses",
                        preserveNullAndEmptyArrays: true // optional
                    }
                },
                {
                    $lookup: // Equality Match
                        {
                            from: "assessmentfrequencies",
                            localField: "assignments.frequency",
                            foreignField: "_id",
                            as: "assessmentfrequencies"
                        }
                },
                {
                    $unwind: {
                        path: "$assessmentfrequencies",
                        preserveNullAndEmptyArrays: true // optional
                    }
                },
                {
                    $lookup: // Equality Match
                        {
                            from: "regions",
                            localField: "assignments.region",
                            foreignField: "_id",
                            as: "serviceregion"
                        }
                },
                {
                    $unwind: {
                        path: "$serviceregion",
                        preserveNullAndEmptyArrays: true // optional
                    }
                },
                {
                    $project: {
                        // specifications
                        _id: "$assignments._id",
                        "Client ID": "$_id",
                        "Client Name": {$concat: ["$firstname", " ", "$lastname"]},
                        "Service Region":"$serviceregion.regionDesc",
                        Initiative: "$initiativelookups.initiative",
                        Service: "$programnames.programNameDesc",
                        Partner: "$suppliers.name",
                        Track: "$initiatives.track",
                        "Enrollment Date": {
                            $ifNull: [{
                                $dateToString: {
                                    format: "%m-%d-%Y",
                                    date: "$assignments.enrolldate"
                                }
                            }, ""]
                        },
                        Status: "$assignmentstatuses.assignmentstatusDesc",
                        "Completion Date": {
                            $ifNull: [{
                                $dateToString: {
                                    format: "%m-%d-%Y",
                                    date: "$assignments.enddate"
                                }
                            }, ""]
                        },
                        "Disenroll Date": {
                            $ifNull: [{
                                $dateToString: {
                                    format: "%m-%d-%Y",
                                    date: "$assignments.disenrolldate"
                                }
                            }, ""]
                        },
                        "Review Frequency": "$assessmentfrequencies.assessmentfrequencyDesc",
                        "Attendance/Completion Requirement": "$assignments.attendanceOrCompletionReq",
                        "Disenroll Reason": "$assignments.disenrollreason",
                        "Description": "$assignments.description"
                    }
                },
                {
                    $sort: {
                        "Client Name":1
                    }
                },
            ]).exec(function (err, docs) {
                if(!docs.length){
                    docs=[{
                        "_id": "",
                        "Client ID": "",
                        "Client Name": "",
                        "Service Region":"",
                        "Initiative": "",
                        "Service": "",
                        "Partner": "",
                        "Track": "",
                        "Enrollment Date": "",
                        "Status": "",
                        "Completion Date": "",
                        "Disenroll Date": "",
                        "Review Frequency": "",
                        "Attendance/Completion Requirement": "",
                        "Disenroll Reason": "",
                        "Description": ""
                    }]
                }
                assignments(err, docs);
            })
        },
        getProgrammingRI: function(initiatives){
            Initiative.aggregate([
                {
                    $match: {
                        "clientID": mongoose.Types.ObjectId(req.params.clientID)
                    }
                },
                {
                    $lookup: // Equality Match
                        {
                            from: "initiativelookups",
                            localField: "initiativename",
                            foreignField: "_id",
                            as: "initiativelookups"
                        }
                },
                {
                    $unwind: {
                        path: "$initiativelookups",
                        preserveNullAndEmptyArrays: true // optional
                    }
                },
                {
                    $lookup: {
                        "from": "programnames",
                        "localField": "programname",
                        "foreignField": "_id",
                        "as": "service"
                    }
                },
                {
                    $unwind: {
                        path: "$service",
                        preserveNullAndEmptyArrays: true // optional
                    }
                },
                {
                    $lookup: {
                        // enter query here
                        "from": "regions",
                        "localField": "regions",
                        "foreignField": "_id",
                        "as": "regions"
                    }
                },
                {
                    $lookup: {
                        // enter query here
                        from: "gdsources",
                        localField: "gdSource",
                        foreignField: "_id",
                        as: "gdSource"
                    }
                },
                {
                    $lookup: {
                        "from": "suppliers",
                        "localField": "supplier",
                        "foreignField": "_id",
                        "as": "supplier"
                    }
                },
                {
                    $unwind: {
                        path: "$supplier",
                        preserveNullAndEmptyArrays: true // optional
                    }
                },
                {
                    $project: {
                        // specifications
                        "_id": "$_id",
                        "Service Type": "$service.programNameDesc",
                        "Initiative": "$initiativelookups.initiative",
                        "Partner": "$supplier.name",
                        "Track": "$track",
                        "Grant and Donations Sources": {
                            "$map": {
                                "input": "$gdSource",
                                "as": "gdSrc",
                                "in": "$$gdSrc.gdSourceDesc"
                            }
                        },
                        "Is Continuous Program": {
                            $switch: {
                                branches: [
                                    {case: {$eq: ["$isContinuous", true]}, then: "Yes"},
                                    {case: {$eq: ["$isContinuous", false]}, then: "No"},
                                ],
                                default: ""
                            }
                        },
                        "Is this an ASAM designated service?": {
                            $switch: {
                                branches: [
                                    {case: {$eq: ["$isASAM", true]}, then: "Yes"},
                                    {case: {$eq: ["$isASAM", false]}, then: "No"},
                                ],
                                default: ""
                            }
                        },
                        "ASAM Levels": "$ASAMLevels",
                        "Start Date": {
                            $ifNull: [{
                                "$dateToString": {
                                    format: "%m-%d-%Y",
                                    date: "$startDate"
                                },
                            }, ""]
                        },
                        "End Date": {
                            $ifNull: [{
                                "$dateToString": {
                                    format: "%m-%d-%Y",
                                    date: "$endDate"
                                },
                            }, ""]
                        },
                        "Service Contact Name": "$programContactName",
                        "Service Contact Phone": {
                            $map: {
                                input: "$phone",
                                as: "phone",
                                in: {
                                    $concat: ["$$phone.phoneNum", { $cond: { if:{$eq: ["$$phone.phoneType", '']}, then:'', else:{$concat:['(',"$$phone.phoneType",')']}}}]
                                }
                            }
                        },
                        "Service Contact Email Address": "$email",
                        "Location": "$location",
                        "Region": {
                            $map: {
                                input: "$regions",
                                as: "regions",
                                in: "$$regions.regionDesc"
                            }
                        },
                        "Enrollment Cost per Client": "$cost",
                        "Additional Program Costs": "$hasAdditionalCost",
                        "Need": "$additionalCost.need",
                        "Amount": "$additionalCost.amount",
                        "Capacity": "$capacity",
                        "Occurrence": {
                            $map: {
                                input: "$occurrence",
                                as: "occur",
                                in: {
                                    $concat: ["$$occur.day", ", ", " (", "$$occur.start", " - ", "$$occur.end", ", ", "$$occur.duration", ")"]
                                }
                            }
                        },
                        "Description": "$desc",
                    }
                },
            ]).exec(function (err, docs) {
                if (!docs.length) {
                    docs = [{
                        "_id": "",
                        "Service Type": "",
                        "Initiative": "",
                        "Partner": "",
                        "Track": "",
                        "Grant and Donations Sources": "",
                        "Is Continuous Program": "",
                        "Is this an ASAM designated service?": "",
                        "ASAM Levels": "",
                        "Start Date": "",
                        "End Date": "",
                        "Service Contact Name": "",
                        "Service Contact Phone": "",
                        "Service Contact Email Address": "",
                        "Location": "",
                        "Region": "",
                        "Enrollment Cost per Client": "",
                        "Additional Program Costs": "",
                        "Need": "",
                        "Amount": "",
                        "Capacity": "",
                        "Occurrence": "",
                        "Description": "",
                    }]
                } else {
                    _.forEach(docs, function (initiative) {
                        initiative["Grant and Donations Sources"] = initiative["Grant and Donations Sources"] ? initiative["Grant and Donations Sources"].join(",\r\n") : '';
                        initiative["ASAM Levels"] = initiative["ASAM Levels"] ? initiative["ASAM Levels"].join(",\r\n") : '';
                        initiative["Service Contact Phone"] = initiative["Service Contact Phone"] ? initiative["Service Contact Phone"].join(",\r\n") : '';
                        initiative["Region"] = initiative["Region"] ? initiative["Region"].join(",r\n") : '';
                        initiative["Occurrence"] = initiative["Occurrence"] ? initiative["Occurrence"].join("\r\n") : '';
                    });
                }
                initiatives(err, docs);
            })
        },
        getCaseManagementCasePlanA: function(casePlan){
            Caseplan.aggregate([
                {
                    $match: {
                        "clientID": mongoose.Types.ObjectId(req.params.clientID)
                    }
                },
                {
                    $lookup: {
                        "from": "participants",
                        "localField": "participantID",
                        "foreignField": "_id",
                        "as": "participant"
                    }
                },
                {

                    $unwind: {
                        path: "$participant",
                        preserveNullAndEmptyArrays: true // optional
                    }
                },
                {
                    $lookup: {
                        "from": "idservices",
                        "localField": "otherDirectServices",
                        "foreignField": "_id",
                        "as": "otherImDirectServices"
                    }
                },
                {
                    $project: {
                        participantID: 1,
                        Clients: {$concat:["$participant.firstname"," ","$participant.lastname"]},
                        actionPlans: 1,
                        directServices: 1,
                        otherDirectServices: "$otherImDirectServices.iDServiceDesc",
                        creationDate: 1,
                        timeSpent: 1
                    }
                },
                {

                    $unwind: {
                        path: "$actionPlans",
                        preserveNullAndEmptyArrays: false // optional
                    }
                },
                {
                    $project: {
                        "_id": "$actionPlans._id",
                        "Client ID": "$participantID",
                        "Client Name": "$Clients",
                        "Plan Creation Date": {$ifNull: [{$dateToString: {format: "%m-%d-%Y", date: "$creationDate"}}, ""]},
                        "Time Spent": '$timeSpent',
                        "Immediate DirectServices Requirements": '$directServices',
                        "Other Immediate Direct Services Requirements": '$otherDirectServices',
                        "Need": "$actionPlans.need",
                        "Action": "$actionPlans.action",
                        "Comments": "$actionPlans.comments",
                        "FollowUp Date": {
                            $ifNull: [{
                                $dateToString: {
                                    format: "%m-%d-%Y",
                                    date: "$actionPlans.fuDate"
                                }
                            }, ""]
                        },
                        "FollowUp Notes": "$actionPlans.fuNotes"
                    }
                },
                {
                    $sort: {
                        "Client Name":1
                    }
                },
            ]).exec(function (err, docs) {
                if (!docs.length) {
                    docs = [{
                        "_id": "",
                        "Client ID": "",
                        "Client Name": "",
                        "Plan Creation Date": "",
                        "Time Spent": '',
                        "Immediate DirectServices Requirements": '',
                        "Other Immediate Direct Services Requirements": '',
                        "Need": "",
                        "Action": "",
                        "Comments": "",
                        "FollowUp Date": "",
                        "FollowUp Notes": ""
                    }]
                } else {
                    _.forEach(docs, function (dataa) {
                        dataa["Immediate DirectServices Requirements"] = dataa["Immediate DirectServices Requirements"] ? dataa["Immediate DirectServices Requirements"].join(",\r\n") : '';
                        dataa["Other Immediate Direct Services Requirements"] = dataa["Other Immediate Direct Services Requirements"] ? dataa["Other Immediate Direct Services Requirements"].join(",\r\n") : '';
                    });
                }
                casePlan(err, docs);
            })
        },
        getCaseManagementCasePlanSL: function(casePlan){
            Caseplan.aggregate([
                {
                    $match: {
                        "clientID": mongoose.Types.ObjectId(req.params.clientID)
                    }
                },
                {
                    $lookup: {
                        "from": "participants",
                        "localField": "participantID",
                        "foreignField": "_id",
                        "as": "participant"
                    }
                },
                {

                    $unwind: {
                        path: "$participant",
                        preserveNullAndEmptyArrays: true // optional
                    }
                },
                {

                    $unwind: {
                        path: "$sltPlans",
                        preserveNullAndEmptyArrays: false // optional
                    }
                },
                {
                    $project: {
                        "_id": "$sltPlans._id",
                        "Client ID": "$participantID",
                        "Client Name": {$concat:["$participant.firstname"," ","$participant.lastname"]},
                        "Short/Long Term Need Interventions": '$sltNeeds',
                        "Discharge Date": {$ifNull: [{$dateToString: {format: "%m-%d-%Y", date: '$participant.dischargeDate'}}, ""]},
                        "Problem Area/Barrier": "$sltPlans.problem",
                        "Goal": "$sltPlans.goal",
                        "S/T Action Plan/Intervention": "$sltPlans.stPlan",
                        "Time Line": "$sltPlans.stTimeline",
                        "S/T Action Result": "$sltPlans.stResult",
                        "S/T Follow Up Date": {
                            $ifNull: [{
                                $dateToString: {
                                    format: "%m-%d-%Y",
                                    date: '$sltPlans.stfuDate'
                                }
                            }, ""]
                        },
                        "S/T Follow Up Comments": '$sltPlans.stfuComments',
                        "L/T Action Plan/Intervention": '$sltPlans.ltPlan',
                        "L/T Action Time Line": '$sltPlans.ltTimeline',
                        "L/T Action Result": '$sltPlans.ltResult',
                        "L/T Follow Up Date": {
                            $ifNull: [{
                                $dateToString: {
                                    format: "%m-%d-%Y",
                                    date: '$sltPlans.ltfuDate'
                                }
                            }, ""]
                        },
                        "L/T Follow Up Comments": '$sltPlans.ltfuComments'
                    }
                },
                {
                    $sort: {
                        "Client Name":1
                    }
                },
            ]).exec(function (err, docs) {
                if (!docs.length) {
                    docs = [{
                        "_id": "",
                        "Client ID": "",
                        "Client Name": '',
                        "Short/Long Term Need Interventions": '',
                        "Discharge Date": '',
                        "Problem Area/Barrier": "",
                        "Goal": "",
                        "S/T Action Plan/Intervention": "",
                        "Time Line": "",
                        "S/T Action Result": "",
                        "S/T Follow Up Date": '',
                        "S/T Follow Up Comments": '',
                        "L/T Action Plan/Intervention": '',
                        "L/T Action Time Line": '',
                        "L/T Action Result": '',
                        "L/T Follow Up Date": "",
                        "L/T Follow Up Comments": ''
                    }]
                } else {
                    _.forEach(docs, function (dataa) {
                        dataa["Short/Long Term Need Interventions"] = dataa["Short/Long Term Need Interventions"] ? dataa["Short/Long Term Need Interventions"].join(",\r\n") : '';
                        //dataa["S/T Action Plan/Intervention"] = dataa["S/T Action Plan/Intervention"] ? dataa["S/T Action Plan/Intervention"].join(",") : '';
                        //dataa["L/T Action Plan/Intervention"] = dataa["L/T Action Plan/Intervention"] ? dataa["L/T Action Plan/Intervention"].join(",") : '';
                    });
                }
                casePlan(err, docs);
            })
        },
        getCaseManagementCasePlanSA: function(casePlan){
            Caseplan.aggregate([
                {
                    $match: {
                        "clientID": mongoose.Types.ObjectId(req.params.clientID)
                    }
                },
                {
                    $lookup: {
                        "from": "participants",
                        "localField": "participantID",
                        "foreignField": "_id",
                        "as": "participant"
                    }
                },
                {

                    $unwind: {
                        path: "$participant",
                        preserveNullAndEmptyArrays: true // optional
                    }
                },
                {
                    $project: {
                        participantID: 1,
                        "Clients": {$concat:["$participant.firstname"," ","$participant.lastname"]},
                        sasComments: 1,
                        cicConcerns: 1,
                        cicResponse: 1,
                        isFinSupportReq: 1,
                        financialNeeds: 1,
                        timeSpent: 1
                    }
                },
                {

                    $unwind: {
                        path: "$financialNeeds",
                        preserveNullAndEmptyArrays: false // optional
                    }
                },
                {
                    $project: {
                        "_id": "$financialNeeds._id",
                        "Client ID": "$participantID",
                        "Client Name":"$Clients",
                        "Comments": '$sasComments',
                        "Concerns": '$cicConcerns',
                        "Response": "$cicResponse",
                        "Do areas of this case plan require financial support": {$cond: [{$eq: ["$isFinSupportReq", true]}, "Yes", {$cond: [{$eq: ["$isFinSupportReq", false]}, "No", ""]}]},
                        "Amount needed": "$financialNeeds.amountNeed",
                        "Reason": "$financialNeeds.reason",
                        "Source": "$financialNeeds.source",
                        "Date": {$ifNull: [{$dateToString: {format: "%m-%d-%Y", date: '$financialNeeds.date'}}, ""]}
                    }
                },
                {
                    $sort: {
                        "Client Name":1
                    }
                },
            ]).exec(function (err, docs) {
                if (!docs.length) {
                    docs = [{
                        "_id": "",
                        "Client ID": "",
                        "Client Name": "",
                        "Comments": '',
                        "Concerns": '',
                        "Response": "",
                        "Do areas of this case plan require financial support": "",
                        "Amount needed": "",
                        "Reason": "",
                        "Source": "",
                        "Date": ""
                    }]
                }
                casePlan(err, docs);
            })
        },
        getCaseManagementCasePlanFL: function(casePlan){
            Caseplan.aggregate([
                {
                    $match: {
                        "clientID": mongoose.Types.ObjectId(req.params.clientID)
                    }
                },
                {
                    $lookup: {
                        "from": "participants",
                        "localField": "participantID",
                        "foreignField": "_id",
                        "as": "participant"
                    }
                },
                {
                    $unwind: {
                        path: "$participant",
                        preserveNullAndEmptyArrays: true // optional
                    }
                },
                {
                    $project: {
                        participantID: 1,
                        Clients: {$concat:["$participant.firstname"," ","$participant.lastname"]},
                        followupLogs: 1,
                        rpoComments: 1,
                    }
                },
                {
                    $unwind: {
                        path: "$followupLogs",
                        preserveNullAndEmptyArrays: false
                    }
                },
                {
                    $lookup: {
                        "from": "users",
                        "localField": "followupLogs.user",
                        "foreignField": "_id",
                        "as": "logUser"
                    }
                },
                {
                    $unwind: {
                        path: "$logUser",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $project: {
                        "_id": "$followupLogs._id",
                        "Client ID": "$participantID",
                        "Client Name": "$Clients",
                        "Comments": '$rpoComments',
                        "Date": {
                            $ifNull: [{
                                $dateToString: {
                                    format: "%m-%d-%Y",
                                    date: "$followupLogs.date"
                                }
                            }, ""]
                        },
                        "User": {$concat: ["$logUser.firstName", " ", "$logUser.lastName"]},
                        "Reason": '$followupLogs.reason',
                        "Action": '$followupLogs.action',
                    }
                },
                {
                    $sort: {
                        "Client Name":1
                    }
                },
            ]).exec(function (err, docs) {
                if (!docs.length) {
                    docs = [{
                        "_id": "",
                        "Client ID": "",
                        "Client Name": "",
                        "Comments": '',
                        "Date": '',
                        "User": '',
                        "Reason": '',
                        "Action": '',
                    }]
                }
                casePlan(err, docs);
            })
        },
        getCaseManagementCR: function(CReviews){
            Participant.aggregate([
                {
                    $match: {

                        "clientID": mongoose.Types.ObjectId(req.params.clientID),
                        "custodyreviews": {$ne: []}
                    }
                },
                {
                    $project: {
                        firstname: 1,
                        lastname: 1,
                        custodyreviews: 1,
                    }
                },
                {
                    $unwind: {
                        path: "$custodyreviews",
                        preserveNullAndEmptyArrays: true // optional
                    }
                },
                {
                    $lookup: {
                        "from": "users",
                        "localField": "custodyreviews.reviewedBy",
                        "foreignField": "_id",
                        "as": "user"
                    }
                },
                {
                    $lookup: {
                        "from": "gdsources",
                        "localField": "custodyreviews.gdSource",
                        "foreignField": "_id",
                        "as": "gdsrc"
                    }
                },
                {
                    $project: {
                        "_id": "$custodyreviews._id",
                        "Client ID": "$_id",
                        "ClientName": {$concat: ["$firstname", " ", "$lastname"]},
                        "Review Topic": "$custodyreviews.topic",
                        "Time Spent with Client": "$custodyreviews.timeSpent",
                        "Date": {
                            $ifNull: [{
                                $dateToString: {
                                    format: "%m-%d-%Y",
                                    date: "$custodyreviews.date"
                                }
                            },""]},
                        "Program Frequency": "$custodyreviews.type",
                        "New Arrests or Charges": "$custodyreviews.newArrest",
                        "Please specify": "$custodyreviews.newArrestInfo",
                        "Supervision Level": "$custodyreviews.supervisionLevel",
                        "Risk of Recidivism": "$custodyreviews.recidivismRisk",
                        "Reviewed By": {
                            $map: {
                                input: "$user",
                                as: "userrr",
                                in: {$concat: ["$$userrr.firstName", " ", "$$userrr.lastName"]}
                            }
                        },
                        "Additional Costs": {$cond: [{$eq: ["$custodyreviews.isAdditionalCost", true]}, "Yes", {$cond: [{$eq: ["$custodyreviews.isAdditionalCost", false]}, "No", ""]}]},
                        "Need": "$custodyreviews.need",
                        "Cost": "$custodyreviews.additionalCost",
                        "Grant and Donations Sources": {
                            $map: {
                                input: "$gdsrc",
                                as: "gdSource",
                                in: "$$gdSource.gdSourceDesc"
                            }
                        },
                        "Additional Notes": "$custodyreviews.notes"
                    }
                },
                {
                    $sort: {
                        "ClientName":1
                    }
                },
            ]).exec(function (err, docs) {
                if (!docs.length) {
                    docs = [{
                        "_id": "",
                        "Client ID": "",
                        "ClientName": "",
                        "Review Topic": "",
                        "Time Spent with Client": "",
                        "Date": "",
                        "Program Frequency": "",
                        "New Arrests or Charges": "",
                        "Please specify": "",
                        "Supervision Level": "",
                        "Risk of Recidivism": "",
                        "Reviewed By": "",
                        "Additional Costs": "",
                        "Need": "",
                        "Cost": "",
                        "Grant and Donations Sources": "",
                        "Additional Notes": ""
                    }]
                } else {
                    _.forEach(docs, function (cReview) {
                        cReview["Reviewed By"] = cReview["Reviewed By"] ? cReview["Reviewed By"].join(",\r\n") : '';
                        cReview["Grant and Donations Sources"] = cReview["Grant and Donations Sources"] ? cReview["Grant and Donations Sources"].join(",\r\n") : '';
                    });
                }
                CReviews(err, docs);
            })
        },
        getCaseManagementPR: function(PReviews){
            Participant.aggregate([
                {
                    $match: {
                        "clientID": mongoose.Types.ObjectId(req.params.clientID),
                        "programreviews": {$ne: []}
                    }
                },
                {
                    $project: {
                        firstname: 1,
                        lastname: 1,
                        programreviews: 1,
                    }
                },
                {
                    $unwind: {
                        path: "$programreviews",
                        preserveNullAndEmptyArrays: true // optional
                    }
                },
                {
                    $lookup:
                        {
                            "from": "initiatives",
                            "localField": "programreviews.initiativeID",
                            "foreignField": "_id",
                            "as": "initiatives"
                        }
                },
                {
                    $unwind: {
                        path: "$initiatives",
                        preserveNullAndEmptyArrays: true // optional
                    }
                },
                {
                    $lookup: // Equality Match
                        {
                            from: "initiativelookups",
                            localField: "initiatives.initiativename",
                            foreignField: "_id",
                            as: "initiativelookups"
                        }
                },
                {
                    $unwind: {
                        path: "$initiativelookups",
                        preserveNullAndEmptyArrays: true // optional
                    }
                },
                {
                    $lookup: // Equality Match
                        {
                            from: "suppliers",
                            localField: "initiatives.supplier",
                            foreignField: "_id",
                            as: "suppliers"
                        }
                },
                {
                    $unwind: {
                        path: "$suppliers",
                        preserveNullAndEmptyArrays: true // optional
                    }
                },
                {
                    $lookup: {
                        "from": "users",
                        "localField": "programreviews.reviewedBy",
                        "foreignField": "_id",
                        "as": "user"
                    }
                },
                {
                    $lookup: {
                        "from": "gdsources",
                        "localField": "programreviews.gdSource",
                        "foreignField": "_id",
                        "as": "gdsrc"
                    }
                },
                {
                    $lookup: {
                        "from": "regions",
                        "localField": "programreviews.region",
                        "foreignField": "_id",
                        "as": "serviceregion"
                    }
                },
                {
                    $unwind: {
                        path: "$serviceregion",
                        preserveNullAndEmptyArrays: true // optional
                    }
                },
                {
                    $project: {
                        "_id": "$programreviews._id",
                        "Client ID": "$_id",
                        "Client Name": {$concat: ["$firstname", " ", "$lastname"]},
                        "Review Topic": "$programreviews.topic",
                        "Time Spent with Client": "$programreviews.timeSpent",
                        "Initiative": "$initiativelookups.initiative",
                        "Partner": "$suppliers.name",
                        "Service Region": "$serviceregion.regionDesc",
                        "Track": "$initiatives.track",
                        "Date of Review": {
                            $ifNull: [{
                                $dateToString: {
                                    format: "%m-%d-%Y",
                                    date: "$programreviews.date"
                                }
                            }, ""]
                        },
                        "Program Frequency": "$programreviews.type",
                        "Reviewed By": {
                            $map: {
                                input: "$user",
                                as: "userrr",
                                in: {$concat: ["$$userrr.firstName", " ", "$$userrr.lastName"]},

                            }
                        },
                        "Additional Costs": {$cond: [{$eq: ["$programreviews.isAdditionalCost", true]}, "Yes", {$cond: [{$eq: ["$programreviews.isAdditionalCost", false]}, "No", ""]}]},
                        "Need": "$programreviews.need",
                        "Cost": "$programreviews.additionalCost",
                        "Grant and Donations Sources": {
                            $map: {
                                input: "$gdsrc",
                                as: "gdSource",
                                in: "$$gdSource.gdSourceDesc"
                            }
                        },
                        "Additional Notes": "$programreviews.notes",
                    }
                },
                {
                    $sort: {
                        "ClientName":1
                    }
                },
            ]).exec(function (err, docs) {
                if (!docs.length) {
                    docs = [{
                        "_id": "",
                        "Client ID": "",
                        "ClientName": "",
                        "Review Topic": "",
                        "Time Spent with Client": "",
                        "Initiative": "",
                        "Partner": "",
                        "Service Region": "",
                        "Track": "",
                        "Date of Review": "",
                        "Program Frequency": "",
                        "Reviewed By": "",
                        "Additional Costs": "",
                        "Need": "",
                        "Cost": "",
                        "Grant and Donations Sources": "",
                        "Additional Notes": "",
                    }]
                } else {
                    _.forEach(docs, function (programReview) {
                        programReview["Reviewed By"] = programReview["Reviewed By"] ? programReview["Reviewed By"].join(",\r\n") : '';
                        programReview["Grant and Donations Sources"] = programReview["Grant and Donations Sources"] ? programReview["Grant and Donations Sources"].join(",\r\n") : '';
                    });
                }
                PReviews(err, docs);
            })
        },
        getCaseManagementCC: function(CCReviews){
            Participant.aggregate([
                {
                    $match: {
                        "clientID": mongoose.Types.ObjectId(req.params.clientID),
                        "caseMgntReviews": {$ne: []}
                    }
                },
                {
                    $project: {
                        firstname: 1,
                        lastname: 1,
                        caseMgntReviews: 1,
                    }
                },
                {
                    $unwind: {
                        path: "$caseMgntReviews",
                        preserveNullAndEmptyArrays: true // optional
                    }
                },
                {
                    $lookup: // Equality Match
                        {
                            from: "suppliers",
                            localField: "caseMgntReviews.supplier",
                            foreignField: "_id",
                            as: "suppliers"
                        }
                },
                {
                    $unwind: {
                        path: "$suppliers",
                        preserveNullAndEmptyArrays: true // optional
                    }
                },
                {
                    $lookup: {
                        "from": "users",
                        "localField": "caseMgntReviews.reviewedBy",
                        "foreignField": "_id",
                        "as": "user"
                    }
                },
                {
                    $lookup: {
                        "from": "gdsources",
                        "localField": "caseMgntReviews.gdSource",
                        "foreignField": "_id",
                        "as": "gdsrc"
                    }
                },
                {
                    $project: {
                        "_id": "$caseMgntReviews._id",
                        "Client ID": "$_id",
                        "Client Name": {$concat: ["$firstname", " ", "$lastname"]},
                        "Review Topic": "$caseMgntReviews.topic",
                        "Time Spent with Client": "$caseMgntReviews.timeSpent",
                        "Contact Type": "$caseMgntReviews.contactType",
                        "Date": {
                            $ifNull: [{
                                $dateToString: {
                                    format: "%m-%d-%Y",
                                    date: "$caseMgntReviews.date"
                                }
                            }, ""]
                        },
                        "Any partner referrals needed at this time": "$caseMgntReviews.anyRerrals",
                        "Partner": "$suppliers.name",
                        "Reason for referral to send": "$caseMgntReviews.reasonForReferral",
                        "Any direct services needed": {$cond: [{$eq: ["$caseMgntReviews.isDirectService", true]}, "Yes", {$cond: [{$eq: ["$caseMgntReviews.isDirectService", false]}, "No", ""]}]},
                        "Follow Up Date": {
                            $ifNull: [{
                                $dateToString: {
                                    format: "%m-%d-%Y",
                                    date: "$caseMgntReviews.followUp"
                                }
                            }, ""]
                        },
                        "Reviewed By": {
                            $map: {
                                input: "$user",
                                as: "userrr",
                                in: {$concat: ["$$userrr.firstName", " ", "$$userrr.lastName"]},
                            }
                        },
                        "Additional Costs": {$cond: [{$eq: ["$caseMgntReviews.isAdditionalCost", true]}, "Yes", {$cond: [{$eq: ["$caseMgntReviews.isAdditionalCost", false]}, "No", ""]}]},
                        "Need": "$caseMgntReviews.need",
                        "Cost": "$caseMgntReviews.additionalCost",
                        "Grant and Donations Sources": {
                            $map: {
                                input: "$gdsrc",
                                as: "gdSource",
                                in: "$$gdSource.gdSourceDesc"
                            }
                        },
                        "Meeting Notes": "$caseMgntReviews.meetingNotes",
                    }
                },
                {
                    $sort: {
                        "ClientName":1
                    }
                },
            ]).exec(function (err, docs) {
                if (!docs.length) {
                    docs = [{
                        "_id": "",
                        "ParticipantID": "",
                        "ClientName": "",
                        "Review Topic": "",
                        "Time Spent with Client": "",
                        "Contact Type": "",
                        "Date": "",
                        "Any partner referrals needed at this time": "",
                        "Partner": "",
                        "Reason for referral to send": "",
                        "Any direct services needed": "",
                        "Follow Up Date": "",
                        "Reviewed By": "",
                        "Additional Costs": "",
                        "Need": "",
                        "Cost": "",
                        "Grant and Donations Sources": "",
                        "Meeting Notes": "",
                    }]
                } else {
                    _.forEach(docs, function (clientcontact) {
                        clientcontact["Reviewed By"] = clientcontact["Reviewed By"] ? clientcontact["Reviewed By"].join(",\r\n") : '';
                        clientcontact["Grant and Donations Sources"] = clientcontact["Grant and Donations Sources"] ? clientcontact["Grant and Donations Sources"].join(",\r\n") : '';
                    });
                }
                CCReviews(err, docs);
            })
        },
        getSuppliers: function(suppliers){
            Supplier.aggregate([
                {
                    $match: {
                        "clientID": mongoose.Types.ObjectId(req.params.clientID)
                    }
                },
                {
                    $lookup: // Equality Match
                        {
                            "from": "states",
                            "localField": "state",
                            "foreignField": "_id",
                            "as": "state"
                        }
                },
                {
                    $unwind: {
                        path: "$state",
                        preserveNullAndEmptyArrays: true // optional
                    }
                },
                {
                    $lookup: // Equality Match
                        {
                            from: "programnames",
                            localField: "services",
                            foreignField: "_id",
                            as: "services"
                        }
                },
                {
                    $lookup: // Equality Match
                        {
                            from: "regions",
                            localField: "regions",
                            foreignField: "_id",
                            as: "regions"
                        }
                },
                {
                    $project: {
                        Name: "$name",
                        Email: "$email",
                        Website: "$url",
                        Phone: {
                            $map: {
                                input: "$phone",
                                as: "phone",
                                in: {
                                    $concat: ["$$phone.phoneNum", { $cond: { if:{$eq: ["$$phone.phoneType", '']}, then:'', else:{$concat:['(',"$$phone.phoneType",')' ]}}}]
                                }
                            }
                        },
                        "Tax ID": "$taxid",
                        "Address Line1": "$address1",
                        "Address Line2": "$address2",
                        City: "$city",
                        State: "$state.stateDesc",
                        Zip: "$zip",
                        County: "$county",
                        "Service Region(s)": {
                            $map: {
                                input: "$regions",
                                as: "region",
                                in: "$$region.regionDesc"
                            }
                        },
                        "Company Structure": "$structure",
                        Services: {
                            $map: {
                                input: "$services",
                                as: "service",
                                in: "$$service.programNameDesc"
                            }
                        },
                        Description: "$description",
                        Classification: "$classification"
                    }
                },
                {
                    $sort: {
                        "Name":1
                    }
                },
            ]).exec(function (err, docs) {
                if (!docs.length) {
                    docs = [{
                        "Name": "",
                        "Email": "",
                        "Website": "",
                        "Phone": "",
                        "Tax ID": "",
                        "Address Line1": "",
                        "Address Line2": "",
                        "City": "",
                        "State": "",
                        "Zip": "",
                        "County": "",
                        "Service Region(s)": "",
                        "Company Structure": "",
                        "Services": "",
                        "Description": "",
                        "Classification": ""
                    }]
                } else {
                    _.forEach(docs, function (supplier) {
                        supplier["Phone"] = supplier["Phone"] ? supplier["Phone"].join("\r\n") : '';
                        supplier["Service Region(s)"] = supplier["Service Region(s)"] ? supplier["Service Region(s)"].join(",\r\n") : '';
                        supplier["Services"] = supplier["Services"] ? supplier["Services"].join(",\r\n") : '';
                        supplier["Classification"] = supplier["Classification"] ? supplier["Classification"].join(",\r\n") : '';
                    });
                }
                suppliers(err, docs);
            })
        },
        getDocuments: function(documents){
            DocumentMapping.aggregate([
                {
                    $match: {
                        clientID: mongoose.Types.ObjectId(req.params.clientID)
                    }
                },
                {
                        $lookup: {
                            "from": "participants",
                            "localField": "participantID",
                            "foreignField": "_id",
                            "as": "participant"
                        }
                    },
                    {
                        $unwind: {
                            path: "$participant",
                            preserveNullAndEmptyArrays: true // optional
                        }
                    },
                {
                    $project: {
                        "Category": "$category",
                        "InitiativeID": "$initiativeID",
                        "Client ID": "$participantID",
                        "Client Name":{$concat:["$participant.firstname","$participant.lastname"]},
                        "File Name": "$fileName",
                        "File Type": "$fileType",
                        "FileID": "$fileID",
                        "Origin File Name": "$originFileName"
                    }
                },
                {
                    $sort: {
                        "Client Name":1
                    }
                },
            ]).exec(function (err, docs) {
                if (!docs.length) {
                    docs = [{
                        "Category": "",
                        "InitiativeID": "",
                        "Client ID": "",
                        "Client Name": "",
                        "File Name": "",
                        "File Type": "",
                        "FileID": "",
                        "Origin File Name": ""
                    }]
                }
                documents(err,docs)
            })
        },
    },function(err,result){
        if(err){
            callback(err, result);
        }else {
            var resultData = [];
            resultData.push({data: [result.getBillings], sheet: ["Billings"], sheetName: "Billings"})
            resultData.push({data: [result.getUsers], sheet: ["users"], sheetName: "1_Users"})
            resultData.push({
                data: [result.getParticipantsEdu],
                sheet: ["Educations"],
                sheetName: "4_Participants_Educations"
            })
            resultData.push({
                data: [result.getParticipantEmp],
                sheet: ["Employements"],
                sheetName: "5_Participants_Employements"
            })
            resultData.push({
                data: [result.getParticipantsRI],
                sheet: ["Residential Informations"],
                sheetName: "3_Participants_Residential Informations"
            })
            resultData.push({
                data: [result.getParticipantsCJH],
                sheet: ["Criminal Justice History"],
                sheetName: "7_Participants_Criminal Justice History"
            })
            resultData.push({
                data: [result.getParticipantsPRC],
                sheet: ["PreRelease Contacts"],
                sheetName: "8_Participants_PreRelease Contacts"
            })
            resultData.push({
                data: [result.getProgrammingAttendance],
                sheet: ["Attendances"],
                sheetName: "9_Attendances"
            })
            resultData.push({data: [result.getProgrammingRA], sheet: ["Assignments"], sheetName: "10_Assignments"})
            resultData.push({
                data: [result.getProgrammingRI],
                sheet: ["Initiatives"],
                sheetName: "11_Reentry_Initiatives"
            })
            resultData.push({data: [result.getSuppliers], sheet: ["Partners"], sheetName: "14_Partners"})
            resultData.push({
                data: [result.getDocuments],
                sheet: ["Document Mappings"],
                sheetName: "15_Document Mappings"
            })
            resultData.push({
                data: [result.getParticipants, result.getParticipantsDependents],
                sheet: ["Demographics", "Dependents"],
                sheetName: "2_Participants"
            })
            resultData.push({
                data: [result.getParticipantsMAndMHCI, result.getParticipantsMAndMHPD, result.getParticipantsMAndMHMH, result.getParticipantsMAndMHSA, result.getParticipantsMAndMHUA],
                sheet: ["Chronic Illness", "Physical Disability", "Mental Health", "Substance Abuse", "Urin Analysis"],
                sheetName: "6_Participants_Mental And Medical Health"
            })
            resultData.push({
                data: [result.getCaseManagementCasePlanA, result.getCaseManagementCasePlanSA, result.getCaseManagementCasePlanFL, result.getCaseManagementCasePlanSL],
                sheet: ["Action Plans", "Strength Analysis Statements", "Follow Up Logs", "Short Long Action Plans"],
                sheetName: "12_Case Plans"
            })
            resultData.push({
                data: [result.getCaseManagementCR, result.getCaseManagementPR, result.getCaseManagementCC],
                sheet: ["Custody Reviews", "Program Updates", "Client Contacts"],
                sheetName: "13_Contacts and Reviews"
            })

            callback(err, resultData);
        }
    })
}
