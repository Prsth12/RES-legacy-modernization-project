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
    OneTimeEvent = mongoose.model('OneTimeEvent'),
    TodoList = mongoose.model('TodoList'),
    async = require("async"),
    moment = require('moment'),
    logger = require('../../logger'),
    config = require('./../../config'),
    nodemailer = require('nodemailer'),
    sendGrid = require('sendgrid')(config.mailKey);
    Activity = require('../activity.server.controller');

module.exports = {

    addOneTimeEvent: function (req, res) {
        var participants = [];
        var recipients = [];
        var startTime = new Date(req.body.startTime);
        var endTime = new Date(req.body.endTime);
        var event = req.body;
        event.startTime = formatAMPM(new Date(event.startTime), req.body.timeOffset).toString();
        event.endTime = formatAMPM(new Date(event.endTime), req.body.timeOffset).toString();

        var start = new Date(req.body.startDate);
        start.setHours(startTime.getHours(),startTime.getMinutes(),00);
        var end = new Date(req.body.endDate);
        end.setHours(endTime.getHours(),endTime.getMinutes(),00);

        var startDate = new Date(req.body.startDate);
        startDate.setHours(11, 0, 0, 0);
        var endDate = new Date(req.body.endDate);
        endDate.setHours(11, 0, 0, 0);

        async.waterfall([
            function (sendemail) {
                try {
                    _.forEach(req.body.participants, function (prcnt) {
                        var prcntObj = {};
                        if (prcnt.prcntID) {
                            prcntObj.prcntID = prcnt.prcntID;
                            prcntObj.prcntEmail = prcnt.prcntEmail;
                            participants.push(prcntObj);
                        }
                    });

                    var saveDocument = '';
                    var oneTimeEventID = new ObjectID();
                    var oneTimeEvent = new OneTimeEvent(req.body);
                    oneTimeEvent.clientID = req.session.clientID;
                    oneTimeEvent.created = new Date();
                    oneTimeEvent.createdBy = req.session.userID;
                    oneTimeEvent.participants = participants;
                    oneTimeEvent.startDate = startDate;
                    oneTimeEvent.endDate = endDate;
                    oneTimeEvent.startTime = start;
                    oneTimeEvent.endTime = end;
                    oneTimeEvent.save(function (err, event) {
                        if (err) {
                            logger.error('Error occurred at addOneTimeEvent for clientID ' + req.session.clientID + ' and userID ' + req.session.userID + 'info ' + JSON.stringify(err));
                            sendemail(err, null);
                        } else {
                            var todo = new TodoList();
                            todo.clientID = req.session.clientID;
                            todo.userID = req.session.userID;
                            /*todo.users = participant.assignedTo;*/
                            todo.startDate = new Date(req.body.startDate);
                            todo.endDate = new Date(req.body.endDate);
                            todo.startTime = start;
                            todo.endTime = end;
                            todo.start = start;
                            todo.end = end;
                            todo.created = new Date();
                            todo.updated = new Date();
                            todo.title = oneTimeEvent.title + "(One Time Event)";
                            todo.type = "OneTimeEvent";
                            todo.groupDateID = oneTimeEventID;
                            todo.save(function (err, doc) {
                                if (err) {
                                    logger.error("Error during Event function in addOneTimeEvent ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                                    sendemail(err, null)
                                } else {
                                    saveDocument = event._id;
                                    OneTimeEvent.update({'_id': saveDocument}, {$set: {"oneTimeEventID": oneTimeEventID}}, function (err, upd) {
                                        if (err) {
                                            logger.error("Error during One Time Event update function in addOneTimeEvent ClientID- " + clientID + " and UserID- " + userID + " Stack" + JSON.stringify(err));
                                        } else {
                                            sendemail(null, 'success');
                                        }
                                    });
                                }
                            });

                            // }
                        }
                    })
                } catch (e) {
                    sendemail(e, null);
                }
            },
            function (data, done) {
                if (req.body.isNftEmail) {
                    var participantsList = [];
                    _.forEach(req.body.participants, function (prcnt) {
                        if (prcnt.prcntID) {
                            participantsList.push(mongoose.Types.ObjectId(prcnt.prcntID));
                        }
                    });
                    var doc = {};
                    if (req.body.isNftEmail) {
                        if (participantsList.length > 0) {
                            Participant.find({"_id": {$in: participantsList}}, {
                                firstname: 1,
                                lastname: 1,
                                addresses: 1,
                                "addresses.email": 1,
                                "addresses.address1": 1,
                                "addresses.city": 1,
                                "addresses.state": 1,
                                "addresses.zip": 1,
                                "addresses.phone": 1
                            }).populate('addresses.state', 'stateDesc')
                                .exec(function (err, docs) {
                                    if (err) {
                                        logger.error("Error during One Time Event update function in addOneTimeEvent ClientID- " + clientID + " and UserID- " + userID + " Stack" + JSON.stringify(err));
                                        done(err, null);
                                    } else {
                                        doc.docs = docs;
                                        done(null, doc);
                                    }
                                });
                        } else {
                            done(null, doc);
                        }
                    }
                } else {
                    done(null, 'success');
                }
            },
            function (list, callback) {
                var participantsList = [];
                var participantlen = false;
                _.forEach(req.body.participants, function (prcnt) {
                    if (prcnt.prcntID) {
                        participantsList.push(mongoose.Types.ObjectId(prcnt.prcntID));
                    }
                });
                if (participantsList.length > 0) {
                    participantlen = true;
                }
                var emailDetail = {};
                var users = [];
                var serviceNames = '';
                var initiativeNames = '';
                var initiativeIds = [];
                var serviceIds = [];
                users.push(mongoose.Types.ObjectId(req.session.userID));
                if(_.isEmpty(req.body.initiativename)){
                    if(!_.isEmpty(list.docs) && list.docs.length > 0){
                        edetailsForEmail(users, req.body.recipient, participantsList, req.body.participants, function (err, contacts) {
                            if (err) {
                                res.send(400).json({"message": "Cannot send mail..."});
                            } else {
                                for (var i = 0; i < contacts.length; i++) {
                                    for (var j = 0; j < contacts[i].length; j++) {
                                        var mailObj = {};
                                        mailObj.startDate = req.body.startDate;
                                        mailObj.startTime = event.startTime;
                                        mailObj.endTime = event.endTime;
                                        mailObj.title = req.body.title;
                                        mailObj.name = contacts[i][j].name;
                                        mailObj.serviceType = false;
                                        mailObj.participants = list.docs || [];
                                        mailObj.participantlen = participantlen;
                                        mailObj.toaddress = contacts[i][j].email;
                                        mailObj.desc = req.body.desc;
                                        mailObj.subject = 'Reentry Notification - ' + mailObj.title;
                                        mailer.sendEmail("ONE_TIME_EVENT", mailObj, req.session.clientID, req.session.userID);
                                    }
                                }
                                callback(null, 'success');
                            }
                        })
                   } else {
                        edetailsForUsers(users, req.body.recipient, function (err, contacts) {
                            if (err) {
                                res.send(400).json({"message": "Cannot send mail..."});
                            } else {
                                for (var i = 0; i < contacts.length; i++) {
                                    for (var j = 0; j < contacts[i].length; j++) {
                                        var mailObj = {};
                                        mailObj.startDate = req.body.startDate;
                                        mailObj.startTime = event.startTime;
                                        mailObj.endTime = event.endTime;
                                        mailObj.title = req.body.title;
                                        mailObj.name = contacts[i][j].name;
                                        mailObj.serviceType = false;
                                        mailObj.participants = [];
                                        mailObj.participantlen = participantlen;
                                        mailObj.toaddress = contacts[i][j].email;
                                        mailObj.desc = req.body.desc;
                                        mailObj.subject = 'Reentry Notification - ' + mailObj.title;
                                        mailer.sendEmail("ONE_TIME_EVENT", mailObj, req.session.clientID, req.session.userID);
                                    }
                                }
                                callback(null, 'success');
                            }
                        })
                    }
                } else {
                    initiativeIds.push(mongoose.Types.ObjectId(req.body.initiativename._id));
                    serviceIds.push(mongoose.Types.ObjectId(req.body.programname._id));
                    InitiativeLookup.find({"_id": {$in: initiativeIds}}).exec(function (err, docs) {
                        ProgramName.find({"_id": mongoose.Types.ObjectId(docs[0].program)}, function (err, programname) {
                            if (err) {
                                logger.error("Error during Event function in InitiativeLookup fetching ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                                callback(err, null);
                            } else {
                                serviceNames = programname[0].programNameDesc;
                                initiativeNames = docs[0].initiative;
                                if(!_.isEmpty(list.docs) && list.docs.length > 0){
                                    edetailsForEmail(users, req.body.recipient, participantsList, req.body.participants, function (err, contacts) {
                                        if (err) {
                                            logger.error("Error during Event mai function fetching ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                                            callback(err, null);
                                         //   res.send(400).json({"message": "Cannot send mail..."});
                                        } else {
                                            for (var i = 0; i < contacts.length; i++) {
                                                for (var j = 0; j < contacts[i].length; j++) {
                                                    var mailObj = {};
                                                    mailObj.startDate = req.body.startDate;
                                                    mailObj.startTime = event.startTime;
                                                    mailObj.endTime = event.endTime;
                                                    mailObj.title = req.body.title;
                                                    mailObj.name = contacts[i][j].name;
                                                    mailObj.participants = list.docs;
                                                    mailObj.participantlen = participantlen;
                                                    mailObj.serviceType = true;
                                                    mailObj.services = serviceNames;
                                                    mailObj.initiatives = initiativeNames;
                                                    mailObj.toaddress = contacts[i][j].email;
                                                    mailObj.desc = req.body.desc;
                                                    mailObj.subject = 'Reentry Notification - ' + mailObj.title;
                                                    mailer.sendEmail("ONE_TIME_EVENT", mailObj, req.session.clientID, req.session.userID);
                                                }
                                            }
                                            callback(null, 'success');
                                        }
                                    })
                                } else{
                                    edetailsForUsers(users, req.body.recipient, function (err, contacts) {
                                        if (err) {
                                            logger.error("Error during Event mai function fetching ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                                            callback(err, null);
                                            //res.send(400).json({"message": "Cannot send mail..."});
                                        } else {
                                            for (var i = 0; i < contacts.length; i++) {
                                                for (var j = 0; j < contacts[i].length; j++) {
                                                    var mailObj = {};
                                                    mailObj.startDate = req.body.startDate;
                                                    mailObj.startTime = event.startTime;
                                                    mailObj.endTime = event.endTime;
                                                    mailObj.title = req.body.title;
                                                    mailObj.name = contacts[i][j].name;
                                                    mailObj.serviceType = false;
                                                    mailObj.participants = [];
                                                    mailObj.participantlen = participantlen;
                                                    mailObj.toaddress = contacts[i][j].email;
                                                    mailObj.desc = req.body.desc;
                                                    mailObj.subject = 'Reentry Notification - ' + mailObj.title;
                                                    mailer.sendEmail("ONE_TIME_EVENT", mailObj, req.session.clientID, req.session.userID);
                                                }
                                            }
                                            callback(null, 'success');
                                        }
                                    })
                                }
                            }
                        })
                    })
                }
            }
        ], function (err, data) {
            if (err) {
                logger.error("Error occurred during calendar add one time event " + err.stack);
                res.status(400).json({"message": "Something went wrong!"});
            } else {
                res.status(200).json({"message": "success"});
            }
        })
    },


    getOneTimeEventByID: function (req, res) {
        OneTimeEvent.findOne({"_id": mongoose.Types.ObjectId(req.params.eventID)}).exec(function (err, event) {
            if (err) {
                logger.error("Error on getOneTimeEventByID for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                if (event) {
                    res.status(200).json(event);
                } else {
                    res.status(404).json({"message": "ID_NOT_FOUND"});
                }
            }
        });
    },

    viewOneTimeEvent: function (req, res) {
        OneTimeEvent.aggregate([
            {
                $match: {
                    clientID: mongoose.Types.ObjectId(req.session.clientID),
                    _id: mongoose.Types.ObjectId(req.params.eventID)
                }
            },
            {
                $unwind: {
                    path: "$participants",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $lookup: {
                    "from": "participants",
                    "localField": "participants.prcntID",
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
                    "from": "programnames",
                    "localField": "programname",
                    "foreignField": "_id",
                    "as": "service"
                }
            },
            {
                $unwind: {
                    path: "$service",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $lookup: {
                    "from": "regions",
                    "localField": "regions",
                    "foreignField": "_id",
                    "as": "region"
                }
            },
            /*{
                $unwind: {
                    path: "$region",
                    preserveNullAndEmptyArrays: true
                }
            },*/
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
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $lookup: {
                    "from": "initiativelookups",
                    "localField": "initiativename",
                    "foreignField": "_id",
                    "as": "initiativename"
                }
            },
            {
                $unwind: {
                    path: "$initiativename",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $group: {
                    _id: "$_id",
                    title: {"$first": "$title"},
                    startDate: {"$first": {$dateToString: {format: "%m-%d-%Y", date: "$startDate"}}},
                    endDate: {"$first": {$dateToString: {format: "%m-%d-%Y", date: "$endDate"}}},
                    startTime: {"$first": "$startTime"},
                    endTime: {"$first": "$endTime"},
                    expenses: {"$first": "$expenses"},
                    desc: {"$first": "$desc"},
                    isNftEmail: {"$first": "$isNftEmail"},
                    initiativename: {"$first": "$initiativename"},
                    programname: {"$first": "$service"},
                    regions: {"$first": "$region"},
                    supplier: {"$first": "$supplier"},
                    recipient: {"$first": "$recipient"},
                    cancelEvent: {"$first": "$cancelEvent"},
                    participant: {
                        $addToSet: {
                            _id: "$participants._id",
                            firstname: "$participant.firstname",
                            lastname: "$participant.lastname",
                            email: "$participants.prcntEmail"
                        }
                    }
                }
            },
            {
                $project: {
                    _id: 1,
                    title: 1,
                    startDate: 1,
                    endDate: 1,
                    startTime: 1,
                    endTime: 1,
                    expenses: 1,
                    desc: 1,
                    isNftEmail: 1,
                    cancelEvent : 1,
                    recipient: 1,
                    initiativename: "$initiativename.initiative",
                    programname: "$programname.programNameDesc",
                    region: "$regions.regionDesc",
                    supplier: "$supplier.name",
                    participant: 1
                }
            }
        ]).exec(function (err, doc) {
            if (err) {
                logger.error("Error on viewOneTimeEvent for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                if (doc) {
                    res.status(200).json(doc[0]);
                } else {
                    res.status(400).json({'message': 'ID NOT FOUND'});
                }
            }
        });
    },


    getOneTimeEvent: function (req, res) {
        OneTimeEvent.aggregate([
            {
                $match: {
                    "clientID": mongoose.Types.ObjectId(req.session.clientID)
                }
            },
            {
                $project: {
                    title: 1,
                    startTime: 1,
                    endTime: 1,
                    start : "$startTime",
                    startDate: {$dateToString: {format: "%m-%d-%Y", date: "$startDate"}},
                    endDate: {$dateToString: {format: "%m-%d-%Y", date: "$endDate"}},
                    cancelEvent : 1
                   }
            },
            {
                $sort : {
                    startDate : -1
                }
            }
        ]).exec(function (err, events) {
            if (err) {
                logger.error("Error occurred during getOneTimeEvent for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(events);
            }
        })
    },

    updateOneTimeEvent: function (req, res) {
        var startTime = new Date(req.body.startTime);
        var endTime = new Date(req.body.endTime);
        var event = req.body;
        event.startTime = formatAMPM(new Date(event.startTime), req.body.timeOffset).toString();
        event.endTime = formatAMPM(new Date(event.endTime), req.body.timeOffset).toString();

        var start = new Date(req.body.startDate);
        start.setHours(startTime.getHours(),startTime.getMinutes(),00);
        var end = new Date(req.body.endDate);
        end.setHours(endTime.getHours(),endTime.getMinutes(),00);

        /*var date = moment(new Date(req.body.startDate)).format('YYYY-MM-DD');
        var momentObj = moment(date + event.startTime, 'YYYY-MM-DDLT');
        var startTime = moment(momentObj).format();

        var end = moment(new Date(req.body.endDate)).format('YYYY-MM-DD');
        var momentEndObj = moment(end + event.endTime, 'YYYY-MM-DDLT');
        var endTime = moment.utc(momentEndObj).local().format();*/

        var startDate = new Date(req.body.startDate);
        startDate.setHours(11, 0, 0, 0);
        var endDate = new Date(req.body.endDate);
        endDate.setHours(11, 0, 0, 0);

        async.waterfall([
            function (sendemail) {
                try {
                    OneTimeEvent.update({'_id': req.body._id}, {
                        //  $set: req.body,
                        "title": req.body.title,
                        "initiativename": req.body.initiativename,
                        "programname": req.body.programname,
                        "supplier": req.body.supplier,
                        "expenses": req.body.expenses,
                        "startDate": startDate,
                        "endDate": endDate,
                        "startTime": start,
                        "endTime": end,
                        "isNftEmail": req.body.isNftEmail,
                        "participants": req.body.participants,
                        "recipient": req.body.recipient,
                        "regions": req.body.regions,
                        "desc": req.body.desc,
                        "updated": new Date(),
                        "updatedBy": req.session.userID
                    }, function (err, event) {
                        if (err) {
                            logger.error("Error occurred during uploadOneTimeEvent by OneTimeEventID- " + req.body._id + " for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                            sendemail(err, null)
                        } else {
                            var todo = {};
                            todo.clientID = req.session.clientID;
                            todo.userID = req.session.userID;
                            /*todo.users = participant.assignedTo;*/
                            todo.startDate = new Date(req.body.startDate);
                            todo.endDate = new Date(req.body.endDate);
                            todo.startTime = start;
                            todo.endTime = end;
                            todo.start = start;
                            todo.end = end;
                            todo.updated = new Date();
                            todo.title = req.body.title + "(One Time Event)";
                            todo.type = "OneTimeEvent";
                            TodoList.update({'groupDateID': mongoose.Types.ObjectId(req.body.oneTimeEventID)}, {$set: todo}, function (err, oneTimeEvent) {
                                if (err) {
                                    logger.error("Error occurred during update TodoList by oneTimeEventID- " + req.body.oneTimeEventID + " for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                                    sendemail(err, null)
                                } else {
                                    sendemail(null, 'success');
                                }
                            });
                        }
                    });
                } catch (e) {
                    sendemail(e, null);
                }
            },
            function (data, done) {
                if (req.body.isNftEmail) {
                    var participantsList = [];
                    _.forEach(req.body.participants, function (prcnt) {
                        if (prcnt.prcntID) {
                            participantsList.push(mongoose.Types.ObjectId(prcnt.prcntID));
                        }
                    });
                    var doc = {};
                    if (participantsList.length > 0) {
                        Participant.find({"_id": {$in: participantsList}}, {
                            firstname: 1,
                            lastname: 1,
                            addresses: 1,
                            "addresses.email": 1,
                            "addresses.address1": 1,
                            "addresses.city": 1,
                            "addresses.state": 1,
                            "addresses.zip": 1,
                            "addresses.phone": 1
                        }).populate('addresses.state', 'stateDesc')
                            .exec(function (err, docs) {
                                if (err) {
                                    logger.error("Error during One Time Event update function in update OneTimeEvent ClientID- " + clientID + " and UserID- " + userID + " Stack" + JSON.stringify(err));
                                    done(err, null);
                                } else {
                                    doc.docs = docs;
                                    done(null, doc);
                                }
                            });
                    } else {
                        done(null, doc);
                    }
                } else {
                    done(null, 'success');
                }
            },
            function (list, callback) {
                var participantsList = [];
                var participantlen = false;
                _.forEach(req.body.participants, function (prcnt) {
                    if (prcnt.prcntID) {
                        participantsList.push(mongoose.Types.ObjectId(prcnt.prcntID));
                    }
                });
                if (participantsList.length > 0) {
                    participantlen = true;
                }
                var emailDetail = {};
                var users = [];
                var serviceNames = '';
                var initiativeNames = '';
                var initiativeIds = [];
                var serviceIds = [];
                users.push(mongoose.Types.ObjectId(req.session.userID));
                if (_.isEmpty(req.body.initiativename)) {
                    if (!_.isEmpty(list.docs) && list.docs.length > 0) {
                        edetailsForEmail(users, req.body.recipient, participantsList, req.body.participants, function (err, contacts) {
                            if (err) {
                                res.send(400).json({"message": "Cannot send mail..."});
                            } else {
                                for (var i = 0; i < contacts.length; i++) {
                                    for (var j = 0; j < contacts[i].length; j++) {
                                        var mailObj = {};
                                        mailObj.startDate = req.body.startDate;
                                        mailObj.startTime = event.startTime;
                                        mailObj.endTime = event.endTime;
                                        mailObj.title = req.body.title;
                                        mailObj.name = contacts[i][j].name;
                                        mailObj.serviceType = false;
                                        mailObj.participants = list.docs || [];
                                        mailObj.participantlen =participantlen;
                                        mailObj.toaddress = contacts[i][j].email;
                                        mailObj.desc = req.body.desc;
                                        mailObj.subject = 'Reentry Notification - ' + mailObj.title;
                                        mailer.sendEmail("ONE_TIME_EVENT", mailObj, req.session.clientID, req.session.userID);
                                    }
                                }
                                callback(null, 'success');
                            }
                        })
                    } else {
                        edetailsForUsers(users, req.body.recipient, function (err, contacts) {
                            if (err) {
                                res.send(400).json({"message": "Cannot send mail..."});
                            } else {
                                for (var i = 0; i < contacts.length; i++) {
                                    for (var j = 0; j < contacts[i].length; j++) {
                                        var mailObj = {};
                                        mailObj.startDate = req.body.startDate;
                                        mailObj.startTime = event.startTime;
                                        mailObj.endTime = event.endTime;
                                        mailObj.title = req.body.title;
                                        mailObj.name = contacts[i][j].name;
                                        mailObj.serviceType = false;
                                        mailObj.participants = [];
                                        mailObj.participantlen =participantlen;
                                        mailObj.toaddress = contacts[i][j].email;
                                        mailObj.desc = req.body.desc;
                                        mailObj.subject = 'Reentry Notification - ' + mailObj.title;
                                        mailer.sendEmail("ONE_TIME_EVENT", mailObj, req.session.clientID, req.session.userID);
                                    }
                                }
                                callback(null, 'success');
                            }
                        })
                    }
                } else {
                    initiativeIds.push(mongoose.Types.ObjectId(req.body.initiativename));
                    serviceIds.push(mongoose.Types.ObjectId(req.body.programname));
                    var serviceType = false;
                    if (initiativeIds.length > 0) {
                        serviceType = true;
                    }
                    InitiativeLookup.find({"_id": {$in: initiativeIds}}).exec(function (err, docs) {
                        ProgramName.find({"_id": mongoose.Types.ObjectId(docs[0].program)}, function (err, programname) {
                            if (err) {
                                logger.error("Error during Event function in InitiativeLookup fetching ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                                callback(err, null);
                            } else {
                                serviceNames = programname[0].programNameDesc;
                                initiativeNames = docs[0].initiative;
                                if (!_.isEmpty(list.docs) && list.docs.length > 0) {
                                    edetailsForEmail(users, req.body.recipient, participantsList, req.body.participants, function (err, contacts) {
                                        if (err) {
                                            res.send(400).json({"message": "Cannot send mail..."});
                                        } else {
                                            for (var i = 0; i < contacts.length; i++) {
                                                for (var j = 0; j < contacts[i].length; j++) {
                                                    var mailObj = {};
                                                    mailObj.startDate = req.body.startDate;
                                                    mailObj.startTime = event.startTime;
                                                    mailObj.endTime = event.endTime;
                                                    mailObj.title = req.body.title;
                                                    mailObj.name = contacts[i][j].name;
                                                    mailObj.participants = list.docs;
                                                    mailObj.participantlen = participantlen;
                                                    mailObj.serviceType = true;
                                                    mailObj.services = serviceNames;
                                                    mailObj.initiatives = initiativeNames;
                                                    mailObj.toaddress = contacts[i][j].email;
                                                    mailObj.desc = req.body.desc;
                                                    mailObj.subject = 'Reentry Notification - ' + mailObj.title;
                                                    mailer.sendEmail("ONE_TIME_EVENT", mailObj, req.session.clientID, req.session.userID);
                                                }
                                            }
                                            callback(null, 'success');
                                        }
                                    })
                                } else {
                                    edetailsForUsers(users, req.body.recipient, function (err, contacts) {
                                        if (err) {
                                            logger.error("Error during Event mai function fetching ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                                            callback(err, null);
                                            //res.send(400).json({"message": "Cannot send mail..."});
                                        } else {
                                            for (var i = 0; i < contacts.length; i++) {
                                                for (var j = 0; j < contacts[i].length; j++) {
                                                    var mailObj = {};
                                                    mailObj.startDate = req.body.startDate;
                                                    mailObj.startTime = event.startTime;
                                                    mailObj.endTime = event.endTime;
                                                    mailObj.title = req.body.title;
                                                    mailObj.name = contacts[i][j].name;
                                                    mailObj.serviceType = serviceType;
                                                    mailObj.services = serviceNames;
                                                    mailObj.initiatives = initiativeNames;
                                                    mailObj.participants = [];
                                                    mailObj.participantlen = participantlen;
                                                    mailObj.toaddress = contacts[i][j].email;
                                                    mailObj.desc = req.body.desc;
                                                    mailObj.subject = 'Reentry Notification - ' + mailObj.title;
                                                    mailer.sendEmail("ONE_TIME_EVENT", mailObj, req.session.clientID, req.session.userID);
                                                }
                                            }
                                            callback(null, 'success');
                                        }
                                    })
                                }
                            }
                        })
                    })
                }
            }
        ], function (err, data) {
            if (err) {
                logger.error("Error occurred during calendar update one time event " + err.stack);
                res.status(400).json({"message": "Something went wrong!"});
            } else {
                res.status(200).json({"message": "success"});
            }
        })
    },

    cancelOneTimeEvent: function (req, res) {
        async.waterfall([
            function (sendemail) {
                try {
                    OneTimeEvent.update({"_id": mongoose.Types.ObjectId(req.params.eventID)}, {
                        "cancelEvent": true,
                        "updated": new Date(),
                        "updatedBy": req.session.userID
                    }, function (err, event) {
                        if (err) {
                            logger.error("Error occurred during cancelOneTimeEvent by OneTimeEventID- " + req.body._id + " for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                            sendemail(err, null);
                        } else {
                            sendemail(null, 'success');
                        }
                    });

                } catch (e) {
                    sendemail(e, null);
                }
            },
            function (data, done) {
                OneTimeEvent.find({"_id": mongoose.Types.ObjectId(req.params.eventID)}).exec(function (err, docs) {
                    TodoList.remove({
                        clientID: mongoose.Types.ObjectId(req.session.clientID),
                        "groupDateID": mongoose.Types.ObjectId(docs[0].oneTimeEventID)
                    }, function (err, event) {
                        if (err) {
                            logger.error("Error occurred during cancelOneTimeEvent in todolist by  OneTimeEventID- " + req.body._id + " for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                            done(err, null);
                        } else {
                            done(null, docs);
                        }
                    })
                })
            },
            function (list, callback) {
                var users = [];
                var participantsList = [];
                users.push(mongoose.Types.ObjectId(req.session.userID));
                if(list[0].isNftEmail) {
                    cancelEvent(users, list[0].recipient, list[0].participants, function (err, contacts) {
                        if (err) {
                            logger.error("Error occurred during cancel sending mail by OneTimeEventID- " + req.body._id + " for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                            callback(err, null);
                            // res.send(400).json({"message": "Cannot send mail..."});
                        } else {
                            var start = moment(list[0].startDate).format('MM-DD-YYYY');
                            var end = moment(list[0].endDate).format('MM-DD-YYYY');
                            for (var i = 0; i < contacts.length; i++) {
                                for (var j = 0; j < contacts[i].length; j++) {
                                    var mailObj = {};
                                    mailObj.startDate = start;
                                    mailObj.endDate = end;
                                    mailObj.entitle = list[0].title;
                                    mailObj.name = contacts[i][j].name;
                                    mailObj.toaddress = contacts[i][j].email;
                                    mailObj.subject = list[0].title + "-" + 'Cancelled';
                                    mailer.sendEmail("CANCEL_ONE_TIME_EVENT", mailObj, req.session.clientID, req.session.userID);
                                }
                            }
                            callback(null, 'success');
                        }
                    })
                }
            },
        ], function (err, data) {
            if (err) {
                logger.error("Error occurred during cancelOneTimeEvent by OneTimeEventID-" + err.stack);
                res.status(400).json({"message": "Something went wrong!"});
            } else {
                res.status(200).json({"message": "success"});
            }
        })
    }

};
function edetailsForEmail(users, recipient, participantsList, prcntCnt, emailCallback) {
    async.parallel({
        users: function (userResult) {
            User.aggregate([
                {
                    $match: {
                        "_id": {$in: users}
                    }
                },
                {
                    $project: {
                        name: {$concat: ["$firstName", " ", "$lastName"]},
                        email: 1,
                        status: 1
                    }
                }
            ]).exec(function (err, usersList) {
                userResult(err, usersList);
            });
        },
        participants: function (prcntResult) {
            Participant.aggregate([
                {
                    $match: {
                        "_id": {$in: participantsList}
                    }
                },
                {
                    $project: {
                        firstname: 1,
                        lastname: 1,
                        name: "",
                    }
                }
            ]).exec(function (err, prcntList) {
                prcntResult(err, prcntList);
            });
        }
    }, function (err, result) {
        if (err) {
            emailCallback(err, null);
        } else {
            var contacts = [];
            var prcnts = [];
            var arr = [];
            if (!_.isEmpty(result.participants)) {
                _.forEach(result.participants, function (prcntData) {
                    _.forEach(prcntCnt, function (prcntemail) {
                        if (prcntData._id.toString() === prcntemail.prcntID.toString()) {
                            var tempObj = {};
                            tempObj.name = prcntData.name;
                            tempObj.email = prcntemail.prcntEmail;
                            prcnts.push(tempObj);
                        }
                    })
                })
            }
            _.forEach(recipient, function (recipientemail) {
                var tempObj = {};
                tempObj.name = recipientemail.recipientName;
                tempObj.email = recipientemail.recipientEmail;
                arr.push(tempObj);
            });
            contacts = [result.users, prcnts, arr];
            emailCallback(null, contacts);
        }
    });
}

function edetailsForUsers(users, recipient, emailCallback) {
    User.aggregate([
        {
            $match: {
                "_id": {$in: users}
            }
        },
        {
            $project: {
                name: {$concat: ["$firstName", " ", "$lastName"]},
                email: 1,
                status: 1
            }
        }
    ]).exec(function (err, usersList) {
        if (err) {
            emailCallback(err, null);
        } else {
            var contacts = [];
            var arr = [];
            _.forEach(recipient, function (recipientemail) {
                var tempObj = {};
                tempObj.name = recipientemail.recipientName;
                tempObj.email = recipientemail.recipientEmail;
                arr.push(tempObj);
            });
            contacts = [usersList, arr];
            emailCallback(null, contacts);
        }
    });
}

function cancelEvent(users, recipient, prcntCnt, emailCallback) {
    async.parallel({
        users: function (userResult) {
            User.aggregate([
                {
                    $match: {
                        "_id": {$in: users}
                    }
                },
                {
                    $project: {
                        name: {$concat: ["$firstName", " ", "$lastName"]},
                        email: 1,
                        status: 1
                    }
                }
            ]).exec(function (err, usersList) {
                userResult(err, usersList);
            });
        },
    }, function (err, result) {
        if (err) {
            emailCallback(err, null);
        } else {
            var contacts = [];
            var prcnts = [];
            var arr = [];
            _.forEach(prcntCnt, function (prcntemail) {
                var tempObj = {};
                tempObj.name = '';
                tempObj.email = prcntemail.prcntEmail;
                prcnts.push(tempObj);
            })
            _.forEach(recipient, function (recipientemail) {
                var tempObj = {};
                tempObj.name = recipientemail.recipientName;
                tempObj.email = recipientemail.recipientEmail;
                arr.push(tempObj);
            });
            contacts = [result.users, prcnts, arr];
            //  contacts = result.users.concat(prcnts);
            emailCallback(null, contacts);
        }
    });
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

