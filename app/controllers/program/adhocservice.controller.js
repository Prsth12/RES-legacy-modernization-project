var _ = require('lodash'),
    errorHandler = require('../errors.server.controller.js'),
    mongoose = require('mongoose'),
    Participant = mongoose.model('Participant'),
    User = mongoose.model('User'),
    ProgramName = mongoose.model('ProgramName'),
    InitiativeLookup = mongoose.model('InitiativeLookup'),
    Supplier = mongoose.model('Supplier'),
    mailer = require('../email.server.controller'),
    Log = mongoose.model('Log'),
    AdhocServices = mongoose.model('AdhocServices'),
    TodoList = mongoose.model('TodoList'),
    async = require("async"),
    moment = require('moment'),
    logger = require('../../logger'),
    config = require('./../../config'),
    Activity = require('../activity.server.controller');

module.exports = {

    addAdhocServices: function (req, res) {
        var adhocService = new AdhocServices(req.body);

        if (req.body.startTime) {
            var startTime = new Date(req.body.startTime);
            var event = req.body;
            event.startTime = formatAMPM(new Date(event.startTime), req.body.timeOffset).toString();
            var start = new Date(req.body.serviceIssueDate);
            start.setHours(startTime.getHours(), startTime.getMinutes(), 00);
            adhocService.serviceIssueDate = start;
            adhocService.startTime = start;
        }
        if (req.body.endTime) {
            var endTime = new Date(req.body.endTime);
            event.endTime = formatAMPM(new Date(event.endTime), req.body.timeOffset).toString();
            var end = new Date(req.body.serviceIssueDate);
            end.setHours(endTime.getHours(), endTime.getMinutes(), 00);
            adhocService.endTime = end;
        }
        adhocService.created = new Date();
        adhocService.createdBy = req.body.userID;
        adhocService.save(function (err, result) {
            if (err) {
                if ((err.code == 11000) || ((err.code == 11001))) {
                    res.status(200).json({"message": "Already exists"});
                } else {
                    logger.error("Error occurred during addAdhoc Service for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                }
            } else {
                res.status(200).json({"message": "success"});
            }

        });
    }
    ,
    getAllAdhocServices: function (req, res) {
        AdhocServices.aggregate([
            {
                $match: {
                    "clientID": mongoose.Types.ObjectId(req.session.clientID)
                }
            },
            {
                $lookup: {
                    "from": "regions",
                    "localField": "serviceRegions",
                    "foreignField": "_id",
                    "as": "serviceregion"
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
                    "path": "$participant",
                }
            },
            {
                $lookup: {
                    "from": "adhocservicetypes",
                    "localField": "services",
                    "foreignField": "_id",
                    "as": "services"
                }
            },
            {
                $unwind: {
                    "path": "$services",
                }
            },
            {
                $group: {
                    _id: "$_id",

                    "clientName": {
                        $push: {$concat: ["$participant.firstname", " ", "$participant.lastname"]}

                    },
                    services: {$first: "$services.serviceType"},
                    startTime: {$first: "$startTime"},
                    endTime: {$first: "$endTime"},
                    "totalCost": {$first: "$totalCost"},
                    "serviceIssueDate": {"$first": {$dateToString: {format: "%m-%d-%Y", date: "$serviceIssueDate"}}},
                    "serviceRegion": {$first: "$serviceregion.regionDesc"},
                    "allCosts": {$first: "$allCosts"},
                }
            }
        ]).exec(function (err, adhoc) {
            if (err) {
                logger.error("Error occurred during getAdhocServices for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(adhoc);
            }
        })
    },

    getAdhocByID: function (req, res) {
        AdhocServices.findOne({"_id": mongoose.Types.ObjectId(req.params.adhocID)}).exec(function (err, adhoc) {
            if (err) {
                logger.error("Error on getAdhocServiceByID for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                if (adhoc) {
                    res.status(200).json(adhoc);
                } else {
                    res.status(404).json({"message": "ID_NOT_FOUND"});
                }
            }
        });
    },

    viewAdhocService: function (req, res) {
        AdhocServices.aggregate([
            {
                $match: {
                    "_id": mongoose.Types.ObjectId(req.params.adhocID)
                }
            },
            {
                $lookup: {
                    "from": "nonaccountusers",
                    "localField": "issuedBy",
                    "foreignField": "_id",
                    "as": "nonaccountusers"
                }
            },
            {
                $unwind: {
                    path: "$nonaccountusers",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $lookup: {
                    "from": "users",
                    "localField": "issuedBy",
                    "foreignField": "_id",
                    "as": "users"
                }
            },
            {
                $unwind: {
                    path: "$users",
                    preserveNullAndEmptyArrays: true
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
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $lookup: {
                    "from": "adhocservicetypes",
                    "localField": "services",
                    "foreignField": "_id",
                    "as": "adhoc"
                }
            },
            {
                $unwind: {
                    path: "$adhoc",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $lookup: {
                    "from": "regions",
                    "localField": "serviceRegions",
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
                $project: {
                    "_id": 1,
                    clientID: 1,
                    clientName: {$concat: ["$participant.firstname", " ", "$participant.lastname"]},
                    users: {$concat: ["$users.firstName", " ", "$users.lastName"]},
                    nonaccountusers: {$concat: ["$nonaccountusers.firstName", " ", "$nonaccountusers.lastName"]},
                    totalCost: 1,
                    totalCent: 1,
                    services: "$adhoc.serviceType",
                    serviceIssueDate: 1,
                    startTime: 1,
                    endTime: 1,
                    serviceRegions: "$region.regionDesc",
                    participantID: 1,
                    allCosts: 1
                }
            },
            {
                $group: {
                    _id: "$_id",
                    clientName: {$addToSet: "$clientName"},
                    serviceRegions: {$addToSet: "$serviceRegions"},
                    services: {$first: "$services"},
                    users: {$addToSet: "$users"},
                    nonaccountusers: {$addToSet: "$nonaccountusers"},
                    serviceIssueDate: {"$first": {$dateToString: {format: "%m-%d-%Y", date: "$serviceIssueDate"}}},
                    startTime: {"$first": "$startTime"},
                    endTime: {"$first": "$endTime"},
                    totalCost: {"$first": "$totalCost"},
                    totalCent: {"$first": "$totalCent"},
                    allCosts: {"$first": "$allCosts"}
                }
            }
        ]).exec(function (err, adhoc) {
            if (err) {
                logger.error("Error occurred during viewAdhocService for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                adhoc.forEach(function (adhoc) {
                    if (adhoc.users !== null || adhoc.nonaccountusers !== null) {
                        adhoc.issuedBy = adhoc.users.concat(adhoc.nonaccountusers);
                    }
                });
                res.status(200).json(adhoc[0]);
            }
        })
    },

    updateAdhocService: function (req, res) {
        var query = {_id: req.body._id};

        if (req.body.startTime) {
            var startTime = new Date(req.body.startTime);
            // var event = req.body;
            req.body.startTime = formatAMPM(new Date(req.body.startTime), req.body.timeOffset).toString();
            var start = new Date(req.body.serviceIssueDate);
            start.setHours(startTime.getHours(), startTime.getMinutes(), 00);
            req.body.serviceIssueDate = start;
            req.body.startTime = start;
        }
        if (req.body.endTime) {
            var endTime = new Date(req.body.endTime);
            req.body.endTime = formatAMPM(new Date(req.body.endTime), req.body.timeOffset).toString();
            var end = new Date(req.body.serviceIssueDate);
            end.setHours(endTime.getHours(), endTime.getMinutes(), 00);
            req.body.endTime = end;
        }
        /*var startTime = new Date(req.body.startTime);
        var endTime = new Date(req.body.endTime);
        var event = req.body;
        event.startTime = formatAMPM(new Date(event.startTime), req.body.timeOffset).toString();
        event.endTime = formatAMPM(new Date(event.endTime), req.body.timeOffset).toString();
        var start = new Date(req.body.serviceIssueDate);
        start.setHours(startTime.getHours(),startTime.getMinutes(),00);
        var end = new Date(req.body.serviceIssueDate);
        end.setHours(endTime.getHours(),endTime.getMinutes(),00);

        req.body.serviceIssueDate = start;
        req.body.startTime = start;
        req.body.endTime = end;*/
        var data = {
            $set: req.body, "updated": new Date(), "updatedBy": req.session.userID
        };
        AdhocServices.findOneAndUpdate(query, data, {runValidators: true}, function (err, adhoc) {
            if (err) {
                logger.error("Error on updateAdhocService for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                if ((err.code === 11000) || (err.code === 11001)) {
                    return res.json({"message": "Already exists"});
                } else {
                    return res.status(400).json({'message': 'Something went wrong while updating Adhoc Service!'});
                }
            } else {
                res.status(200).json({"message": "Adhoc Service updated Successfully!"});
            }
        });
    },
    deleteAdhocServiceByID: function (req, res) {
        if (req.params.adhocserviceID) {
            AdhocServices.remove({"_id": mongoose.Types.ObjectId(req.params.adhocserviceID)}, function (err, adhoc) {
                if (err) {
                    logger.error("Error occurred during deleteAdhocServiceByID by adhocserviceID- " + req.params.supplierID + " for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                    return res.status(400).json({"message": "Error occured during partner deletion"});
                } else {
                    res.status(200).json({"message": "success"});
                }
            });
        } else {
            res.status(400).json({"message": "NOT_FOUND"});
        }
    },
}

function formatAMPM(date, timeOffset) {
    var evntDate = new Date(date);
    var offset_time = parseInt(timeOffset);
    var tt = moment(evntDate).utcOffset(offset_time).format('HH:mm').split(':', 2);
    var hours = parseInt(tt[0]);
    var minutes = parseInt(tt[1]);
    var ampm = hours >= 12 ? 'pm' : 'am';
    hours = hours % 12;
    hours = hours ? hours : 12; // the hour '0' should be '12'
    minutes = minutes < 10 ? '0' + minutes : minutes;
    var strTime = hours + ':' + minutes + ' ' + ampm;
    return strTime;
}

