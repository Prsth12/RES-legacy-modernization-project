var _                   = require('lodash'),
    errorHandler        = require('../errors.server.controller.js'),
    mongoose            = require('mongoose'),
    Initiative          = mongoose.model('Initiative'),
    Participant         = mongoose.model('Participant'),
    Referral            = mongoose.model('Referral'),
    async               = require('async'),
    AssignmentStatus    = mongoose.model('AssignmentStatus'),
    uuid                = require('node-uuid'),
    logger              = require('../../logger'),
    fs                  = require("fs"),
    path                = require("path"),
    TodoList            = mongoose.model('TodoList'),
    ObjectID            = require('mongodb').ObjectID,
    moment              = require('moment'),
    multer              = require('multer'),
    DocumentMapping     = mongoose.model('DocumentMapping'),
    Attendance          = mongoose.model('Attendance'),
    errors              = require('../../errors');


module.exports = {

    addInitiative : function (req, res) {
        if(new Date(req.body.startDate) > new Date(req.body.endDate)){
            return res.status(400).json({"message":"End date should be above Start date"});
        }else {
            var initiative = new Initiative(req.body);
            var saveDocument = '';
            if(req.body.startDate){
                var start = req.body.startDate.substring(6,10)+"-"+req.body.startDate.substring(0,2)+"-"+req.body.startDate.substring(3,5);
                initiative.startDate = moment(start+'T00:00:00Z').utcOffset(0);
            }
            if(req.body.endDate){
                var end = req.body.endDate.substring(6,10)+"-"+req.body.endDate.substring(0,2)+"-"+req.body.endDate.substring(3,5);
                initiative.endDate = moment(end+'T23:59:59.999Z').utcOffset(0);
            }
            initiative.initiativename = req.body.initiativename._id;
            initiative.availableCapacity = req.body.capacity;
            initiative.dayOfMonth = req.body.dayOfMonth;
            initiative.created = new Date();
            initiative.clientID = req.session.clientID;
            initiative.createdBy = req.session.userID;
            initiative.save(function (err, result) {
                if (err) {
                    if ((err.code == 11000) ||((err.code == 11001))) {
                        res.status(200).json({"message":"Already exists"});
                    }
                    else {
                        logger.error("Error occurred during addInitiative for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                        return res.status(400).send({
                            message: errorHandler.getErrorMessage(err)
                        });
                    }
                } else {
                    saveDocument = result._id;
                    res.status(200).json({"message": "success"});
                }
                if (req.body.occurrence) {
                    var initiativeEventID = new ObjectID();
                    var eventsArr = [];
                    _.forEach(req.body.occurrence, function (occurrence) {
                        if (occurrence.isActive && (req.body.startDate || req.body.endDate)) {
                            if (!req.body.startDate) {
                                req.body.startDate = '';
                            }
                            if (!req.body.endDate) {
                                req.body.endDate = '';
                            }
                            if(!req.body.dayOfMonth){
                                req.body.dayOfMonth = '';
                            }
                            if(req.body.ismonthly){
                                getMonthDaysBetweenDates(req.body.startDate, req.body.endDate, occurrence.day,req.body.dayOfMonth, function (err, dates) {
                                    _.forEach(dates, function (date) {
                                        createCalendarEvent(req.session.clientID, req.session.userID, date, occurrence, initiativeEventID, req.body, function (err, cal) {
                                            if (err) {
                                                logger.error("Error during createCalendarEvent function in addInitiative ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                                            } else {
                                                eventsArr.push(cal);
                                            }
                                        });
                                    })
                                })
                            }else{
                                getDaysBetweenDates(req.body.startDate, req.body.endDate, occurrence.day, function (err, dates) {
                                    _.forEach(dates, function (date) {
                                        createCalendarEvent(req.session.clientID, req.session.userID, date, occurrence, initiativeEventID, req.body, function (err, cal) {
                                            if (err) {
                                                logger.error("Error during createCalendarEvent function in addInitiative ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                                            } else {
                                                eventsArr.push(cal);
                                            }
                                        });
                                    })
                                });
                            }

                        }
                    });
                    if (!_.isEmpty(eventsArr)) {
                        TodoList.insertMany(eventsArr, function (err, doc) {
                            if (err) {
                                logger.error("Error during Todolist insertmany function in addInitiative ClientID- " + clientID + " and UserID- " + userID + " Stack" + JSON.stringify(err));
                            } else {
                                Initiative.update({'_id': saveDocument}, {$set: {"initiativeEventID": initiativeEventID}}, function (err, upd) {
                                    if (err) {
                                        logger.error("Error during Initiative update function in addInitiative ClientID- " + clientID + " and UserID- " + userID + " Stack" + JSON.stringify(err));
                                    }
                                })
                            }
                        });
                    }
                }
            });
        }
    },

    viewInitiatives: function (req, res) {
        if (req.matchCondObj["region"]) {
            req.matchCondObj["regions"] = req.matchCondObj["region"];
            delete req.matchCondObj["region"];
        }
        Initiative.aggregate([
            {
                $match: req.matchCondObj
            },
            {
                $lookup:
                    {
                        "from": "programnames",
                        "localField": "programname",
                        "foreignField": "_id",
                        "as": "program"
                    }

            },
            {
                $unwind: {path: '$program', preserveNullAndEmptyArrays: true}
            },
            {
                $lookup:
                    {
                        "from": "initiativelookups",
                        "localField": "initiativename",
                        "foreignField": "_id",
                        "as": "initiativelookup"
                    }

            },
            {
                $unwind: {path: '$initiativelookup', preserveNullAndEmptyArrays: true}
            },
            {
                $lookup :
                    {
                        "from" : "suppliers",
                        "localField" : "supplier",
                        "foreignField" : "_id",
                        "as" : "suppliername"
                    }

            },
            {
                $lookup :
                    {
                        "from" : "regions",
                        "localField" : "regions",
                        "foreignField" : "_id",
                        "as" : "regions"
                    }

            },
            {
                $unwind : {path: '$suppliername', preserveNullAndEmptyArrays: true}
            },
            {
                $project :
                    {
                        programid : "$program._id",
                        programname : "$program.programNameDesc",
                        initiativeid : "$initiativelookup._id",
                        initiativename : "$initiativelookup.initiative",
                        capacity : "$capacity",
                        cost: {$add: [{$ifNull: ["$additionalCost.amount", 0]}, "$cost"]},
                        totalCost: "$totalCost",
                        email : "$email",
                        regions : "$regions.regionDesc",
                        phone : "$phone",
                        suppliername : "$suppliername.name",
                        track : "$track"
                    }
            }
        ]).exec(function (err, initiatives) {
            if (err) {
                logger.error("Error occurred during viewInitiatives for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(initiatives);
            }
        });
    },

    viewInitiative:function (req,res) {
        Initiative.aggregate([
            {
                $match:{
                    clientID:mongoose.Types.ObjectId(req.session.clientID),
                    _id:mongoose.Types.ObjectId(req.params.id)
                }
            },
            {
                $unwind: {path: '$gdSource', preserveNullAndEmptyArrays: true}
            },
            {
                $lookup: {
                    from: "gdsources",
                    localField: "gdSource",
                    foreignField: "_id",
                    as: "gdSources_gdSource"
                }
            },
            {
                $unwind :{path: "$gdSources_gdSource", preserveNullAndEmptyArrays : true}
            },
            {
                $lookup: {
                    "from" : "programnames",
                    "localField" : "programname",
                    "foreignField" : "_id",
                    "as" : "service"
                }
            },
            {
                $unwind: "$service"
            },
            {
                $lookup: {
                    "from" : "regions",
                    "localField" : "regions",
                    "foreignField" : "_id",
                    "as" : "regions"
                }
            },
            {
                $lookup: {
                    "from" : "suppliers",
                    "localField" : "supplier",
                    "foreignField" : "_id",
                    "as" : "supplier"
                }
            },
            {
                $unwind: "$supplier"
            },
            {
                $lookup: {
                    "from" : "initiativelookups",
                    "localField" : "initiativename",
                    "foreignField" : "_id",
                    "as" : "initiativename"
                }
            },
            {
                $unwind: "$initiativename"
            },
            {
                $group:{
                    "_id":"$_id",
                    "service":{"$first": "$service.programNameDesc"},
                    "initiativename":{"$first":"$initiativename.initiative"},
                    "supplier":{"$first": "$supplier.name"},
                    "track":{"$first": "$track"},
                    "gdSource" : {"$push":"$gdSources_gdSource.gdSourceDesc"},
                    "isContinuous":{"$first":"$isContinuous"},
                    "isASAM":{"$first": "$isASAM"},
                    "ASAMLevels":{"$first": "$ASAMLevels"},
                    "startDate":{"$first": "$startDate"},
                    "endDate":{"$first": "$endDate"},
                    "programContactName":{"$first": "$programContactName"},
                    "email":{"$first": "$email"},
                    "phone":{"$first": "$phone"},
                    "location":{"$first": "$location"},
                    "regions":{"$first": "$regions.regionDesc"},
                    "occurance":{"$first": "$occurance"},
                    "cost":{"$first": "$cost"},
                    "totalCost":{"$first": "$totalCost"},
                    "hasAdditionalCost":{"$first": "$hasAdditionalCost"},
                    "need":{"$first": "$additionalCost.need"},
                    "amount":{"$first": "$additionalCost.amount"},
                    "capacity":{"$first": "$capacity"},
                    "desc":{"$first": "$desc"},
                }
            },
        ]).exec(function (err, initiative) {
                if (err) {
                    logger.error("Error occurred during viewInitiative by InitiativeID- " + req.params.id + " for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                } else {
                    if (initiative) {
                        res.status(200).json(initiative[0]);
                    } else {
                        res.status(404).json({"message": "ID_NOT_FOUND"});
                    }

                }
            });
    },

    deleteInitiative: function (req, res) {
        async.waterfall([
            function (references) {
                findInitiativeRef(req.session.clientID, req.params.id, function (err, reference) {
                    references(err, reference);
                })
            },
            function (references, initiativeEvent) {
                if (_.isEmpty(references.assignments) && _.isEmpty(references.referral) && _.isEmpty(references.attachDoc)) {
                    Initiative.findOne({'_id': mongoose.Types.ObjectId(req.params.id)}, function (err, initiativess) {
                        initiativeEvent(err, initiativess)
                    });
                } else {
                    res.status(400).json({message: "The Initiative cannot be deleted as it is linked to existing records in Reentry Assignments, Referrals, or Attachments inside Reentry Initiatives."});
                }
            },
            function (initiativeEvent, EventID) {
                TodoList.deleteMany({'groupDateID': mongoose.Types.ObjectId(initiativeEvent.initiativeEventID)}, function (err, initiativeEvents) {
                    EventID(err, initiativeEvents);
                });
            },
            function (references, delInitiative) {
                Initiative.remove({'_id': mongoose.Types.ObjectId(req.params.id)}, function (err, initiative) {
                    delInitiative(err, initiative);
                });
            }
        ], function (err, result) {
            if (err) {
                logger.error("Error occurred during deleteInitiative by InitiativeID- " + req.params.id + " for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                res.status(400).json({message: "Error occurred during Initiative deletion"});
            } else {
                res.status(200).json({"message": "success"});
            }
        });
    },

    editInitiative : function (req, res) {
        async.waterfall([
            function initiativeByID(initiative) {
                Initiative.aggregate([
                    {
                        $match: {
                            _id:mongoose.Types.ObjectId(req.params.id)
                        }
                    },
                    {
                        $lookup: {
                            "from" : "gdsources",
                            "localField" : "gdSource",
                            "foreignField" : "_id",
                            "as" : "gdsource"
                        }
                    },
                    {
                        $project: {
                            _id:1,
                            "gdSource":{
                                "$map": {
                                    "input": "$gdsource",
                                    "as": "source",
                                    "in": {
                                        _id: "$$source._id",
                                        gdSourceDesc: "$$source.gdSourceDesc",
                                    }
                                }
                            },
                            "clientID" : 1,
                            "programname" : 1,
                            "initiativename" : 1,
                            "supplier" : 1,
                            "regions" : 1,
                            "track" : 1,
                            "isContinuous" : 1,
                            "endDate" : 1,
                            "isASAM" : 1,
                            "cost" : 1,
                            "totalCost" : 1,
                            "hasAdditionalCost" : 1,
                            "capacity" : 1,
                            "programComponents" : 1,
                            "ASAMLevels" : 1,
                            "dayOfMonth": 1,
                            "ismonthly": 1,
                            "occurrence" : 1,
                            "availableCapacity" : 1,
                            "additionalCost" : 1,
                            "desc" : 1,
                            "email" : 1,
                            "phone" : 1,
                            "programContactName" : 1,
                            "location" : 1,
                            "startDate" : 1,
                            "initiativeEventID" : 1
                        }
                    }
                ]).exec(function (err, initiativeInfo) {
                    if(_.isEmpty(initiativeInfo)){
                        res.status(404).json({"message": "ID_NOT_FOUND"});
                    } else {
                        initiative(err, initiativeInfo[0]);
                    }
                });
            },
            function assignmentRefsByID(initiativeInfo, assignmentRef) {
                Participant.aggregate([
                    {
                        $match: {
                            "clientID": mongoose.Types.ObjectId(req.session.clientID),
                            "assignments.initiativeID": mongoose.Types.ObjectId(req.params.id)
                        }
                    },
                    {
                        $unwind: "$assignments"
                    },
                    {
                        $match: {
                            "assignments.initiativeID": mongoose.Types.ObjectId(req.params.id)
                        }
                    },
                    {
                        $project: {
                            assignments: {
                                initiativeID: 1,
                                enrolldate: 1,
                                endDate: {$max: ["$assignments.enddate", "$assignments.disenrolldate"]}
                            }
                        }
                    },
                    {
                        $group: {
                            _id: "$assignments.initiativeID",
                            count: {$sum: 1},
                            startDate: {$min: "$assignments.enrolldate"},
                            endDate: {$max: "$assignments.endDate"}
                        }
                    }
                ]).exec(function (err, assignmentInfo) {
                    assignmentRef(err, initiativeInfo, assignmentInfo);
                })
            }
        ],function (err, initiativeInfo, assignmentInfo) {
            if(err){
                logger.error("Error occurred during editInitiative for InitiativeID- " + req.params.id + " for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                var initiativeDet = initiativeInfo;
                initiativeDet.disableFields = false;
                initiativeDet.aStartDate = null;
                initiativeDet.aEndDate = null;
                if(!_.isEmpty(assignmentInfo)){
                    if(!_.isEmpty(assignmentInfo[0])){
                        initiativeDet.aStartDate = assignmentInfo[0].startDate;
                        initiativeDet.aEndDate = assignmentInfo[0].endDate;
                        initiativeDet.disableFields = true;
                    }
                }
                res.status(200).json(initiativeDet);
            }
        });
    },

    updateInitiative: function (req, res) {
        async.waterfall([
            function getInitiative(callback) {
                Initiative.findById(req.body._id).populate('initiativename', 'initiative').exec(function (err, initiative) {
                    callback(err, initiative)
                })
            },
            function hasReferences(initiative, callback) {
                if (!_.isEmpty(initiative)) {
                    if (initiative.regions !== req.body.regions) {
                        var removedRegions = [];
                        var checkRegionReference = false;
                        _.forEach(initiative.regions, function (region) {
                            if (req.body.regions.indexOf(region.toString()) === -1) {
                                checkRegionReference = true;
                                removedRegions.push(mongoose.Types.ObjectId(region));
                            }
                        });
                        if(checkRegionReference){
                            getReferences(req.session.clientID, req.body._id, removedRegions, function (err, references) {
                                callback(err, initiative, references)
                            })
                        } else {
                            callback(null, initiative, {assignment: false, attendance: false});
                        }
                    } else {
                        callback(null, initiative, {assignment: false, attendance: false});
                    }
                } else {
                    callback(true, 'ID_NOT_FOUND');
                }
            },
            function updateInitiative(initiative, references, callback) {
                if (!_.isEmpty(references)) {
                    if (references.assignment || references.attendance) {
                        res.status(400).json({"message": "The Initiative region cannot be edited as they are linked to existing records in Reentry Assignments, Program Update or Attendance."});
                    } else {
                        var available = (req.body.capacity - initiative.capacity) + initiative.availableCapacity;
                        if (available >= 0) {
                            if (req.body.startDate) {
                                var start = req.body.startDate.substring(6, 10) + "-" + req.body.startDate.substring(0, 2) + "-" + req.body.startDate.substring(3, 5);
                                req.body.startDate = moment(start + 'T00:00:00Z').utcOffset(0);
                            }
                            if (req.body.endDate) {
                                var end = req.body.endDate.substring(6, 10) + "-" + req.body.endDate.substring(0, 2) + "-" + req.body.endDate.substring(3, 5);
                                req.body.endDate = moment(end + 'T23:59:59.999Z').utcOffset(0);
                            }
                            Initiative.update({'_id': req.body._id}, {
                                $set: req.body,
                                "updated": new Date(),
                                "updatedBy": req.session.userID,
                                "availableCapacity": available
                            }, {runValidators: true}, function (err, initiatives) {
                                if (err) {
                                    if ((err.code == 11000) || ((err.code == 11001))) {
                                        res.status(200).json({"message": "Already exists"});
                                    }
                                    else {
                                        logger.error("Error occurred during updateInitiative by InitiativeID- " + req.body._id + " for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                                        return res.status(400).send({
                                            message: errorHandler.getErrorMessage(err)
                                        });
                                    }
                                } else {
                                    res.status(200).json({"message": "success"});
                                }
                            });
                            if (req.body.initiativeEventID) {
                                req.body.initiativename = initiative.initiativename;
                                TodoList.deleteMany({'groupDateID': mongoose.Types.ObjectId(req.body.initiativeEventID)}, function (err, initiativeEvents) {
                                    if (err) {
                                        logger.error("Error occurred during deleteTodoList by initiativeEventID- " + req.body.initiativeEventID + " for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                                        res.status(400).json({message: "Error occurred during TodoList deletion"});
                                    }
                                });
                                req.body.initiativeEventID = new ObjectID();
                                updateOccurrence(req.session.clientID, req.session.userID, req.body, function (err, doc) {
                                    Initiative.update({'_id': req.body._id}, {$set: req.body}, function (err, upd) {
                                        if (err) {
                                            logger.error("Error during Initiative update function in updateInitiative ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                                        }
                                    })
                                });
                            } else {
                                if (req.body.occurrence) {
                                    req.body.initiativeEventID = new ObjectID();
                                    req.body.initiativename = initiative.initiativename;
                                    updateOccurrence(req.session.clientID, req.session.userID, req.body, function (err, doc) {
                                        Initiative.update({'_id': req.body._id}, {$set: req.body}, function (err, upd) {
                                            if (err) {
                                                logger.error("Error during Initiative update function in updateInitiative ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                                            }
                                        })
                                    });
                                }
                            }
                        } else {
                            res.status(400).json({"message": "Already " + (Math.abs(available) + parseInt(req.body.capacity)) + " Participants assigned, So Initiative capacity is invalid"});
                        }
                    }
                } else {
                    res.status(400).json({"message": "NOT_FOUND"});
                }
            }
        ], function (err, result) {
            logger.error("Error on updateInitiative for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
            res.status(400).json({'message': err});
        });
    },

    getReportInitiatives : function (req, res) {
        if (req.matchCondObj["region"]) {
            req.matchCondObj["regions"] = req.matchCondObj["region"];
            delete req.matchCondObj["region"];
        }
        //console.log(req.matchCondObj)
        Initiative.aggregate([
            {
                $match : req.matchCondObj
            },
            {   $group: { _id : "$initiativename" } },
            {
                $lookup: {
                    "from" : "initiativelookups",
                    "localField" : "_id",
                    "foreignField" : "_id",
                    "as" : "initiative"
                }
            },
            {   $unwind: "$initiative"  },
            {
                $project: {
                    _id : 0,
                    initiativeid : "$initiative._id",
                    initiativename : "$initiative.initiative"
                }
            }

        ]).exec(function (err, initiatives) {
            if (err) {
                logger.error("Error occurred during getDistinctInitiatives for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(initiatives);
            }
        });
    },

    getDistinctInitiatives : function (req, res) {
        if (req.matchCondObj["region"]) {
            //req.matchCondObj["regions"] = req.matchCondObj["region"];
            delete req.matchCondObj["region"];
        }
        req.matchCondObj["regions"] = {$in: [mongoose.Types.ObjectId(req.params.regionID)]};
        Initiative.aggregate([
            {
                $match : req.matchCondObj
            },
            {   $group: { _id : "$initiativename" } },
            {
                $lookup: {
                    "from" : "initiativelookups",
                    "localField" : "_id",
                    "foreignField" : "_id",
                    "as" : "initiative"
                }
            },
            {   $unwind: "$initiative"  },
            {
                $project: {
                    _id : 0,
                    initiativeid : "$initiative._id",
                    initiativename : "$initiative.initiative",
                    program : "$initiative.program"
                }
            },
            {
                $lookup: {
                    "from": "programnames",
                    "localField": "program",
                    "foreignField": "_id",
                    "as": "program"
                }
            },
            { $unwind: "$program" },
            {
                $project: {
                    _id: 1,
                    initiativeid: 1,
                    initiativename: 1,
                    programname: "$program.programNameDesc"
                }
            }
        ]).exec(function (err, initiatives) {
            if (err) {
                logger.error("Error occurred during getDistinctInitiatives for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(initiatives);
            }
        });
    },

    getSupplierByInitiative : function (req, res) {
        //var initiativeID = req.params.initiativeID;
        if (req.matchCondObj["region"]) {
            //req.matchCondObj["regions"] = req.matchCondObj["region"];
            delete req.matchCondObj["region"];
        }
        Initiative.aggregate([
            {
                $match : {$and :[ req.matchCondObj,{"initiativename" : mongoose.Types.ObjectId(req.params.initiativeID)}]}
            },
            {
                $group: {
                    _id : {"initiativename" : "$initiativename","programname" : "$programname",supplier:"$supplier"}
                }
            },
            {
                $lookup: {
                    "from" : "suppliers",
                    "localField" : "_id.supplier",
                    "foreignField" : "_id",
                    "as" : "supplier"
                }
            },
            {
                $unwind: "$supplier"
            },
            {
                $match : {
                    "supplier.regions" : {$in:[mongoose.Types.ObjectId(req.params.regionID)]}
                }
            },
            {
                $group: {
                    _id : {"initiative" : "$_id.initiativename" ,"program" : "$_id.programname"},
                    supplier:{$push : {
                            supplierid : "$supplier._id" ,
                            name : "$supplier.name"
                        }}
                }
            },
            {
                $lookup: {
                    "from" : "programnames",
                    "localField" : "_id.program",
                    "foreignField" : "_id",
                    "as" : "service"}
            },
            {
                $unwind: "$service"
            },
            {
                $project: {
                    _id : 0,
                    supplier : 1,
                    service  :"$service.programNameDesc"
                }
            }
        ]).exec(function (err, suppliers) {
            if (err) {
                logger.error("Error occurred during getSupplierByInitiative for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                if(!_.isEmpty(suppliers)){
                    res.status(200).json(suppliers[0]);
                }
                else{
                    res.status(200).json({});
                }
            }
        });
    },

    getCourseCompTitle : function (req,res){
        Initiative.findOne({"initiativename": mongoose.Types.ObjectId(req.params.initiativeID),"supplier" : mongoose.Types.ObjectId(req.params.supplierID), "track" : req.params.track},{programComponents:1}, function(err,programComponents){
            if(err){
                logger.error("Error Occurred during getCourseCompTitle for ClientID-"+req.session.clientID+" and UserID-"+req.session.userID + "stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(programComponents);
            }
        })
    },

    getProgramCostBySupplier : function (req, res) {
        var assignment = JSON.parse(req.params.assignment);
        var noOfParticipants = parseInt(assignment.noOfParticipants);
        Initiative.aggregate([
            {
                $match : {$and :[{"clientID": mongoose.Types.ObjectId(req.session.clientID) },{"initiativename" : mongoose.Types.ObjectId(assignment.initiative)}, {"supplier" : mongoose.Types.ObjectId(assignment.supplier)}, {"track" : assignment.track}]}
            },
            {
                $project : {
                    _id : 0,
                    totalCapacity : "$capacity",
                    availableCapacity: "$availableCapacity",
                    costPerParticipant:{$add: [{$ifNull: ["$additionalCost.amount", 0]}, "$cost"]},
                    isContinuous: "$isContinuous",
                    costForSelected: {$multiply :[{$add: [{$ifNull: ["$additionalCost.amount", 0]}, "$cost"]}, noOfParticipants]},
                    isAllowed : { $cond: { if: { $gte: [ "$availableCapacity", noOfParticipants] }, then: true, else: false }},
                    startDate : "$startDate",
                    endDate : "$endDate"
                }
            }

        ]).exec(function (err, programDetail) {
            if (err) {
                logger.error("Error occurred during getProgramCostBySupplier for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                if(!_.isEmpty(programDetail)){
                    res.status(200).json(programDetail[0]);
                } else {
                    res.status(200).json({});
                }
            }
        });
    },

    getProgramCost : function (req, res) {
        var initiativeID = req.params.initiativeID;
        var noOfParticipants = parseInt(req.params.noOfParticipants);

        Initiative.aggregate([
            {
                $match : {"clientID": mongoose.Types.ObjectId(req.session.clientID),"_id":mongoose.Types.ObjectId(req.params.initiativeID)}
            },
            {
                $project : {
                    _id : 0,
                    totalCapacity : "$capacity",
                    availableCapacity: "$availableCapacity",
                    costPerParticipant: "$cost",
                    isContinuous: "$isContinuous",
                    costForSelected : {$multiply :["$cost", noOfParticipants]},
                    isAllowed : { $cond: { if: { $gte: [ "$availableCapacity", noOfParticipants] }, then: true, else: false }},
                    startDate : "$startDate",
                    endDate : "$endDate"
                }
            }

        ]).exec(function (err, programDetail) {
            if (err) {
                logger.error("Error occurred during getProgramCost for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                if(!_.isEmpty(programDetail)){
                    res.status(200).json(programDetail[0]);
                } else {
                    res.status(200).json({});
                }
            }
        });
    },

    getTrackByInitSupplier : function (req, res) {
        Initiative.find({"initiativename" : mongoose.Types.ObjectId(req.params.initiativeID), "supplier" : mongoose.Types.ObjectId(req.params.supplierID), "regions": {$in: [mongoose.Types.ObjectId(req.params.regionID)]}},{track : 1}, function (err, tracks) {
            if(err){
                logger.error("Error occurred during getTrackByInitSupplier for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(tracks);
            }
        })
    },

    getTracksAndInits: function (req, res) {
        Initiative.aggregate([
            {
                $match: req.matchCondObj
            },
            {
                $lookup: {
                    "from": "initiativelookups",
                    "localField": "initiativename",
                    "foreignField": "_id",
                    "as": "initiative"
                }
            },
            {$unwind: "$initiative"},
            {
                $project: {
                    _id: 1,
                    initiativename: "$initiative.initiative",
                    track: 1
                }
            }
        ]).exec(function (err, initiatives) {
            if (err) {
                logger.error("Error occurred during getTracksAndInits for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(initiatives);
            }
        });
    },

    uploadInitiativeDoc: function (req, res) {
        var upload = multer({ dest: './documents/' + req.params.category+ '/' }).single('document');
        upload(req, res, function(err) {
            if(err) {
                logger.error('Error at uploadInitiativeDoc for clientID ' + req.session.clientID + ' and error : ' + JSON.stringify(err));
                return res.status(400).json({message: "File templates upload error'"});
            }

            if (req.file && req.file.filename) {
                var document = DocumentMapping();
                document.category = req.params.category;
                document.clientID = req.session.clientID;
                document.fileName = req.body.fileName;
                document.originFileName = req.file.originalname;
                document.fileID = req.file.filename;
                document.fileType = req.file.mimetype;
                document.createdBy = req.session.userID;
                document.initiativeID = req.body.initiativeID;
                document.created = new Date();

                document.save(function (err) {
                    if (err) {
                        logger.error('Error at save uploadInitiativeDoc for clientID ' + req.session.clientID + ' and error : ' + JSON.stringify(err));
                        res.status(400).json({message: 'File templates upload failed'});
                    } else {
                        res.status(200).json({message: 'success'});
                    }
                })
            } else {
                logger.error('Error at uploadInitiativeDoc - else for clientID ' + req.session.clientID + ' and error : document not found');
                res.status(400).json({message: 'File templates upload error'});
            }
        });
    },

    getInitiativeDocs: function (req, res) {
        var query = {
            initiativeID: mongoose.Types.ObjectId(req.params.initiativeID),
            clientID: mongoose.Types.ObjectId(req.session.clientID),
            category: req.params.category
        };

        var project = {
            fileID:1,
            fileName: 1,
            created: 1,
            createdBy: 1,
            fileType:1
        };

        DocumentMapping.find(query, project).populate('createdBy', 'displayName -_id').exec(function (err, docs) {
            if (err) {
                logger.error('Error during getInitiativeDocs for clientID ' + req.session.clientID + ' and error :' + JSON.stringify(err));
                res.status(400).json({message: 'something went wrong'});
            } else {
               /* if(_.isEmpty(docs)){
                    res.status(200).json([]);
                } else {
                    var arr=[];
                    _.forEach(docs, function (el, index) {
                        var dt = {};
                        dt._id = el._id;
                        dt.fileName = el.fileName;
                        dt.created = el.created;
                        dt.createdBy = el.createdBy.displayName;
                        arr.push(dt);

                        if(index == docs.length-1){
                            res.status(200).json(arr);
                        }
                    })
                }*/
                res.status(200).json(docs);
            }
        })
    },

    deleteInitiativeDoc: function (req, res) {

        DocumentMapping.findById(mongoose.Types.ObjectId(req.params.docID), function (err, doc) {
            if (err) {
                logger.error('Error during deleteInitiativeDoc find doc for clientID ' + req.session.clientID + ' and error :' + JSON.stringify(err));
                res.status(400).json({message: 'Unable to delete the document'});
            } else {
                if (!_.isEmpty(doc)) {

                    var docPath = './documents/' + doc.category + '/' + doc.fileID;

                    DocumentMapping.remove({_id: mongoose.Types.ObjectId(doc._id)}, function (err) {
                        if (err) {
                            logger.error('Error during deleteInitiativeDoc - delete doc for clientID ' + req.session.clientID + ' and error :' + JSON.stringify(err));
                            res.status(400).json({message: 'Unable to delete the document'});
                        } else {
                            res.status(200).json({message: 'success'});
                            //delete the file from the directory
                            fs.unlink(path.resolve(docPath), function (err) {
                                if (err) {
                                    logger.error('Error deleteInitiativeDoc for clientID ' + req.session.clientID + ' and error : Unable to delete file from the folder ' + JSON.stringify(err));
                                }
                            });
                        }
                    });
                } else {
                    logger.error('Error during deleteInitiativeDoc - else for clientID ' + req.session.clientID + ' and error : document not found');
                    res.status(400).json({message: 'Unable to delete the document'});
                }
            }
        });
    }
};

function findInitiativeRef(clientID, initiativeID, callback) {
    async.parallel({
        assignments: function (assignments) {
            Participant.findOne({
                clientID:  mongoose.Types.ObjectId(clientID),
                "assignments.initiativeID": mongoose.Types.ObjectId(initiativeID)
            }).exec(function (err, assign) {
                assignments(err, assign);
            });
        },
        referral: function (referrals) {
            Referral.findOne({
                clientID: mongoose.Types.ObjectId(clientID),
                "initiatives": mongoose.Types.ObjectId(initiativeID)
            }).exec(function (err, referral) {
                referrals(err, referral);
            });
        },
        attachDoc: function (referrals) {
            DocumentMapping.findOne({
                clientID: mongoose.Types.ObjectId(clientID),
                "initiativeID": mongoose.Types.ObjectId(initiativeID)
            }).exec(function (err, referral) {
                referrals(err, referral);
            });
        }
    }, function (err, result) {
        callback(err, result);
    });
}

function getReferences(clientID, initiativeID, regions, callback) {
    async.parallel({
        assignment: function (assignments) {
            Participant.findOne({
                clientID: mongoose.Types.ObjectId(clientID),
                $or: [
                    {
                        "assignments": {$elemMatch: {"initiativeID": mongoose.Types.ObjectId(initiativeID), region: {$in: regions}}}
                    },
                    {
                        "programreviews": {$elemMatch: {"initiativeID": mongoose.Types.ObjectId(initiativeID), region: {$in: regions}}}
                    }
                ]
            }).exec(function (err, assign) {
                assignments(err, !_.isEmpty(assign));
            });
        },
        attendance: function (attendances) {
            Attendance.findOne({
                clientID: mongoose.Types.ObjectId(clientID),
                "initiativeID": mongoose.Types.ObjectId(initiativeID),
                "region": { $in: regions}
            }).exec(function (err, attend) {
                attendances(err, !_.isEmpty(attend));
            });
        }
    }, function (err, result) {
        callback(err, result);
    });
}

function createCalendarEvent(clientID, userID, eDate, occurrence, initiativeEventID, initiative, callback) {
    var toDayDate = new Date(),
        eventDate = eDate.substring(6,10)+"-"+eDate.substring(0,2)+"-"+eDate.substring(3,5),
        endTime   = occurrence.end ? occurrence.end : '00:30AM',
        startTime = occurrence.start ? occurrence.start : '00:00AM',
        todo      = new TodoList();
    if (initiative.startDate != '') {
        if(typeof initiative.startDate == 'string' ){
            var startDate =  initiative.startDate.substring(6, 10) + "-" + initiative.startDate.substring(0, 2) + "-" + initiative.startDate.substring(3, 5);
            todo.startDate = moment(startDate+'T00:00:00Z').utcOffset(0);
        }else{
            var start_Date = JSON.stringify(initiative.startDate);
            start_Date = start_Date.substring(1, 11);
            todo.startDate = moment(start_Date +'T00:00:00Z').utcOffset(0);
        }
    }
    if (initiative.endDate != '') {
        if(typeof initiative.endDate == 'string' ){
            var endDate = initiative.endDate.substring(6, 10) + "-" + initiative.endDate.substring(0, 2) + "-" + initiative.endDate.substring(3, 5);
            todo.endDate = moment(endDate+'T23:59:59.999Z').utcOffset(0);
        }else{
            var end_Date = JSON.stringify(initiative.endDate);
            end_Date = end_Date.substring(1, 11);
            todo.endDate = moment(end_Date +'T23:59:59.999Z').utcOffset(0);
        }
    }
    try {
        todo.clientID = clientID;
        todo.userID = userID;
        /*todo.users = participant.assignedTo;*/
        todo.start = moment(eventDate+'T00:00:00Z').utcOffset(0);
        todo.end = moment(eventDate+'T23:59:59.999Z').utcOffset(0);
        todo.startTime = moment(eventDate+'T'+ (startTime.substring(5, 7) == 'AM' ? startTime.substring(0, 2) : (parseInt(startTime.substring(0, 2)) + 12) > 23 ? 12 : (parseInt(startTime.substring(0, 2)) + 12))+':'+startTime.substring(3, 5)+':00Z').utcOffset(0);
        todo.endTime = moment(eventDate+'T'+ (endTime.substring(5, 7) == 'AM' ? endTime.substring(0, 2) : (parseInt(endTime.substring(0, 2)) + 12) > 23 ? 12 : (parseInt(endTime.substring(0, 2)) + 12)) +':'+endTime.substring(3, 5)+':00Z').utcOffset(0);
        todo.created = toDayDate;
        todo.updated = toDayDate;
        todo.allDay = false;
        todo.privacy = 'Private';
        todo.title = initiative.initiativename.initiative+"("+initiative.track+")";
        todo.type = "Initiative";
        todo.groupDateID = initiativeEventID;
        todo.repeat = true;
    } catch (err) {
        callback(err, null);
    }
    callback(null, todo);
}

function getMonthDaysBetweenDates(startDate, endDate, dayName, dayOfMonth, callback) {
    if (!startDate && endDate) {
       startDate= moment(new Date(endDate)).utc().startOf("month");
    }
    if (startDate && !endDate) {
      endDate= moment(new Date(startDate)).utc().endOf("month");
    }

    var dates=[];
    var start = moment(new Date(startDate)).utc();
    var endD = moment(new Date(endDate)).utc();
    var days = {sunday: 0, monday: 1, tuesday: 2, wednesday: 3, thursday: 4, friday: 5, saturday: 6};
    var weekdays = days[dayName.toLowerCase()];
    var n = {First: 0, Second: 1, Third: 2, Fourth: 3, Last: 5};
    var nthWeek = n[dayOfMonth];

    while (start < endD) {
            var startDate = moment(new Date(start)).utc().startOf("month");
            var endDate = moment(new Date(start)).utc().endOf("month");
            var studyDate = moment(startDate).utc().startOf('month').startOf('week').add(0, 'w').day(weekdays);
            if(nthWeek ==5){
                studyDate = moment(startDate).utc().startOf('month').startOf('week').add(5, 'w').day(weekdays);
            }
            if ((studyDate.month() < startDate.month() || studyDate.year() < startDate.year()) && nthWeek != 5) {
                var calDate = studyDate.add(nthWeek+1, 'w');
            }else if(studyDate.month() > endDate.month() || studyDate.year() > endDate.year()){
                var calDate = studyDate.subtract(1, 'w');
                if(calDate.month() > endDate.month()){
                    calDate = studyDate.subtract(1, 'w');
                }
            }else{
                var calDate = moment(startDate).utc().startOf('month').startOf('week').add(nthWeek, 'w').day(weekdays);
            }

            if(calDate >= start){
                dates.push(moment(new Date(calDate)).utc().format("MM-DD-YYYY"));
            }
            start = moment(startDate).add(1,'M').startOf("M").utc();
        }

    callback(null, dates);
}

function getDaysBetweenDates(startDate, endDate, dayName, callback) {
    var result = [];
    var tempDate = null;
    var addedDays = 0;
    var current = null;
    var end = null;
    var days = {sunday: 0, monday: 1, tuesday: 2, wednesday: 3, thursday: 4, friday: 5, saturday: 6};
    var day = days[dayName.toLowerCase()];
    if (!startDate && endDate) {
        tempDate = new Date(endDate);
        if (tempDate.getDay() == day) {
            end = new Date(tempDate);
        } else {
            addedDays = day - tempDate.getDay();
            end = new Date(tempDate);
            if (day > tempDate.getDay()) {
                addedDays -= 7;
            }
            end.setDate(end.getDate() + addedDays);
        }
        current = new Date(end);
        current.setDate(end.getDate() - 14);
    }
    else if (startDate && !endDate) {
        tempDate = new Date(startDate);
        if (tempDate.getDay() == day) {
            current = new Date(tempDate);
        } else {
            addedDays = day - tempDate.getDay();
            current = new Date(tempDate);
            if (day < tempDate.getDay()) {
                addedDays += 7;
            }
            current.setDate(current.getDate() + addedDays);
        }
        end = new Date(current);
        end.setDate(current.getDate() + 14);
    }
    else {
        current = new Date(startDate);
        end = new Date(endDate);
    }
    current.setDate(current.getDate() + (day - current.getDay() + 7) % 7);
    while (current <= end) {
        var date = new Date(current),
            month = '' + (date.getMonth() + 1),
            today = '' + date.getDate(),
            year = date.getFullYear();
        if (month.length < 2) month = '0' + month;
        if (today.length < 2) today = '0' + today;
        result.push([month, today, year].join('-'));
        current.setDate(current.getDate() + 7);
    }
    callback(null, result);
}

function updateOccurrence(clientID, userID, initiative, callback) {
    if (initiative.occurrence) {
        var eventsArr = [];
        _.forEach(initiative.occurrence, function (occurrence) {
            if (occurrence.isActive && (initiative.startDate || initiative.endDate)) {
                if(!initiative.startDate){
                    initiative.startDate = '';
                }
                if(!initiative.endDate){
                    initiative.endDate = '';
                }
                if (!initiative.dayOfMonth) {
                    initiative.dayOfMonth = '';
                }
                if (initiative.ismonthly) {
                    getMonthDaysBetweenDates(initiative.startDate, initiative.endDate, occurrence.day, initiative.dayOfMonth, function (err, dates) {
                        _.forEach(dates, function (date) {
                            createCalendarEvent(clientID, userID, date, occurrence, initiative.initiativeEventID, initiative, function (err, cal) {
                                if (err) {
                                    logger.error("Error during createCalendarEvent function in updateInitiative ClientID- " + clientID + " and UserID- " + userID + " Stack" + JSON.stringify(err));
                                } else {
                                    eventsArr.push(cal);
                                }
                            });
                        })
                    })
                } else {
                    getDaysBetweenDates(initiative.startDate, initiative.endDate, occurrence.day, function (err, dates) {
                        _.forEach(dates, function (date) {
                            createCalendarEvent(clientID, userID, date, occurrence, initiative.initiativeEventID, initiative, function (err, cal) {
                                if (err) {
                                    logger.error("Error during createCalendarEvent function in updateInitiative ClientID- " + clientID + " and UserID- " + userID + " Stack" + JSON.stringify(err));
                                } else {
                                    eventsArr.push(cal);
                                }
                            });
                        })
                    });
                }
            }
        });
        if (!_.isEmpty(eventsArr)) {
            TodoList.insertMany(eventsArr, function (err, doc) {
                if (err) {
                    logger.error("Error during Todolist insertmany function in updateInitiative ClientID- " + clientID + " and UserID- " + userID + " Stack" + JSON.stringify(err));
                    callback(err, null)
                }
                callback(null, doc)
            });
        }
    }
}
