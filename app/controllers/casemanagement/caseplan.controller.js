var _                       = require('lodash'),
    errorHandler            = require('../errors.server.controller.js'),
    mongoose                = require('mongoose'),
    Participant             = mongoose.model('Participant'),
    Caseplan                = mongoose.model('Caseplan'),
    path 				    = require('path'),
    EmailTemplate 		    = require('email-templates').EmailTemplate,
    templatesDir 		    = path.resolve('./public','report_templates'),
    pdf                     = require('html-pdf'),
    moment                  = require('moment'),
    logger                  = require('../../logger'),
    Activity                = require('../activity.server.controller');
    TodoList                = mongoose.model('TodoList');
    ObjectID                = require('mongodb').ObjectID;
    async                   = require('async');
   DocumentMapping          = mongoose.model('DocumentMapping');
   ActivityQuery            = mongoose.model('Activity'),
module.exports = {

    getParticipantInfo : function(req,res) {

        Participant.findById({"_id":mongoose.Types.ObjectId(req.params.participantID)},{birthdate:1,participantIDNumber:1,assignedTo:1, admitDate: 1, dischargeDate: 1}).populate('assignedTo.userID','firstName lastName').exec(function(err, doc){
            if(err){
                logger.error("Error at getParticipantInfo participantID- " + req.params.participantID + " for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                res.status(400).json({'message':"Something went wrong!"});
            } else {
                if (req.session.ClientNumbRefID) {
                    if (_.isEmpty(doc.participantIDNumber)) {
                        doc.participantIDNumber = doc._id;
                    }
                    res.status(200).json(doc);
                } else {
                    res.status(200).json(doc);
                }
            }
        });
    },

    addCaseplan: function (req, res) {
        //delete req.body.actionPlans;
        var cplan = new Caseplan(req.body);
        // Server-side: require creationDate for LINC clients
        var isLINC = (req.user && req.user.client && (
            req.user.client.clientID == '6033cd829a349d3909bb8ced' ||
            req.user.client.clientID == '62010b10b84ad802600dcd18' 
             || req.user.client.clientID == '690df9f2f3380f3cf256f0a9'
             || req.user.client.clientID == '682da90d1ce74132461a2525'           
        ));
        if (isLINC && !(req.body && (req.body.creationDate || cplan.creationDate))) {
            return res.status(400).json({message: 'Plan Creation Date is required.'});
        }
        // Sanitize incoming followUpNotes (if any) so createdAt is a Date and createdBy is set
        if (req.body && Array.isArray(req.body.followUpNotes) && req.body.followUpNotes.length > 0) {
            cplan.followUpNotes = req.body.followUpNotes.map(function(n){
                return {
                    note: (n && n.note) ? n.note : '',
                    createdAt: (n && n.createdAt) ? new Date(n.createdAt) : new Date(),
                    createdBy: (n && n.createdBy) ? n.createdBy : (req.session && req.session.userID) ? req.session.userID : ''
                };
            });
        }
        cplan.clientID = req.session.clientID;
        var obj = {};
        obj["created"] = new Date();
        obj["createdBy"] = req.session.userID;
        obj["updated"] = new Date();
        obj["updatedBy"] = obj["createdBy"];
        var type = "";
        var cplanDate = "";
        if (cplan.actionPlans.length > 0 && cplan.actionPlans[0].fuDate) {
            type = "Action Plan";
            const followupEventID = new ObjectID();
            cplan.actionPlans[0].followupEventID = followupEventID;
            cplanDate = cplan.actionPlans[0].fuDate;
        }
        if (cplan.cplanGoals.length > 0) {
            Object.assign(cplan.cplanGoals[0], obj);
            if (cplan.cplanGoals[0].timelineDate) {
                type = "Goals";
                const goalEventID = new ObjectID();
                cplan.cplanGoals[0].goalEventID = goalEventID;
                cplanDate = cplan.cplanGoals[0].timelineDate;
            }
        }
        if (cplan.participantID != null) {
            if (type == "Action Plan" || type == "Goals") {
                Participant.findOne({_id: mongoose.Types.ObjectId(req.body.participantID)}, {
                    firstname: 1,
                    lastname: 1,
                }).exec(function (err, participant) {
                    var endTime = "";
                    var todo = new TodoList();
                    todo.clientID = cplan.clientID;
                    todo.userID = req.session.userID;
                    if (type == "Goals") {
                        todo.title = "Goal with " + participant.firstname + ' ' + participant.lastname;
                        todo.type = "Goals";
                        todo.groupDateID = cplan.cplanGoals[0].goalEventID;
                    } else if (type == "Action Plan") {
                        todo.title = "Follow-up with " + participant.firstname + ' ' + participant.lastname;
                        todo.type = "Followup";
                        todo.groupDateID = cplan.actionPlans[0].followupEventID;
                    }
                    todo.startTime = cplanDate;
                    todo.start = cplanDate;
                    endTime = new Date(cplanDate);
                    todo.end = cplanDate;
                    todo.endTime = endTime.setMinutes(endTime.getMinutes() + 30);
                    todo.created = new Date();
                    todo.updated = new Date();
                    todo.allDay = false;
                    todo.privacy = 'Private';
                    todo.save(function (err, data) {
                        if (err) {
                            logger.error('Error occurred at addCaseplan todolist for clientID ' + req.session.clientID + ' and userID ' + req.session.userID + " Stack" + JSON.stringify(err));
                        }
                    });
                })
            }
            cplan.created = new Date();
            cplan.createdBy = req.session.userID;
            cplan.updated = new Date();
            cplan.updatedBy = cplan.createdBy;
            cplan.save(function (err, doc) {
                if (err) {
                    logger.error("Error at addCaseplan for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                    res.status(400).json({message: errorHandler.getErrorMessage(err)})
                } else {
                    if (req.body.actionPlans && req.body.actionPlans.length > 0) {
                        res.status(200).json({
                            message: "Immediate Service Action Plan added successfully!",
                            id: doc._id
                        });
                    } else if (req.body.cplanGoals && req.body.cplanGoals.length > 0) {
                        res.status(200).json({message: "Goal added successfully!", id: doc._id});
                    } else {
                        Activity.log(req.session.clientID, req.session.userID, doc.participantID, doc._id, 'Client', 'CasePlan', 'added');
                        res.status(200).json({message: "Case Plan saved successfully!", id: doc._id});
                    }
                }
            });
        } else {
            res.status(400).json({message: "Participant is required"});
        }
    },

    getCaseplans : function(req,res) {
        if (req.matchCondObj["region"]) {
            req.matchCondObj["participant.region"] = req.matchCondObj["region"];
            delete req.matchCondObj["region"];
        }
        Caseplan.aggregate([
            {
                $match: {
                    "clientID": mongoose.Types.ObjectId(req.session.clientID),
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
                $match: req.matchCondObj
            },
            {
                $project: {
                    participantID: 1,
                    participantName: {$concat: ["$participant.firstname", " ", "$participant.lastname"]},
                    participantIDNumber: "$participant.participantIDNumber",
                    participantStatus: "$participant.isActive",
                    state_federal: "$participant.state_federal",
                    creationDate: 1,
                    updated: 1
                }
            },
            {
                $project: {
                    participantName: 1,
                    creationDate: 1,
                    updated: 1,
                    participantStatus: 1,
                    state_federal: 1
                }
            }
        ]).exec(function(err, docs){
            if(err){
                logger.error("Error at getCaseplan for caseplanID "+req.params.caseplanID+" and ClientID- " + req.session.clientID + ", UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                res.status(400).json({message:errorHandler.getErrorMessage(err)});
            } else {
                res.status(200).json(docs);
            }
        });
    },

    getCaseplan : function(req,res) {
        Caseplan.aggregate([
            {
                $match: {
                    _id: mongoose.Types.ObjectId(req.params.caseplanID)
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
                $unwind: "$participant"
            },
            {
                $project: {
                    participantID: 1,
                    participantName: {$concat: ["$participant.firstname", " ", "$participant.lastname"]},
                    creationDate: 1,
                    directServices: 1,
                    otherDirectServices: 1,
                    followupLogs: 1,
                    financialNeeds: 1,
                    sltNeeds: 1,
                    sltPlans: 1,
                    actionPlans: 1,
                    sasComments: 1,
                    cicConcerns: 1,
                    cicResponse: 1,
                    isFinSupportReq: 1,
                    rpoComments: 1,
                    participantIDNumber: "$participant.participantIDNumber",
                    participantStatus: "$participant.isActive",
                    birthdate: "$participant.birthdate",
                    assignedTo: {$arrayElemAt: ["$participant.assignedTo", -1]},
                    admitDate: "$participant.admitDate",
                    dischargeDate: "$participant.dischargeDate",
                    timeSpent:1,
                    cplanGoals:1,
                }
            },
            {
                $lookup: {
                    "from": "users",
                    "localField": "assignedTo.userID",
                    "foreignField": "_id",
                    "as": "user"
                }
            },
            {
                $unwind: {
                    path: "$user",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $project: {
                    participantID: 1,
                    participantName: 1,
                    creationDate: 1,
                    directServices: 1,
                    otherDirectServices: 1,
                    followupLogs: 1,
                    followUpNotes: 1,
                    financialNeeds: 1,
                    sltNeeds: 1,
                    sltPlans: 1,
                    actionPlans: 1,
                    sasComments: 1,
                    cicConcerns: 1,
                    cicResponse: 1,
                    isFinSupportReq: 1,
                    rpoComments: 1,
                    participantIDNumber: 1,
                    participantStatus: 1,
                    birthdate: 1,
                    assignedTo: {_id: "$user._id", firstName: "$user.firstName", lastName: "$user.lastName"},
                    admitDate: 1,
                    dischargeDate: 1,
                    timeSpent:1,
                    cplanGoals:1,
                }
            },
            {
                $unwind: {
                    path: "$cplanGoals",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $lookup: {
                    "from": "goals",
                    "localField": "cplanGoals.goalID",
                    "foreignField": "_id",
                    "as": "goal"
                }
            },
            {
                $unwind: {
                    path: "$goal",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $lookup: {
                    "from": "assignmentstatuses",
                    "localField": "cplanGoals.outcomeID",
                    "foreignField": "_id",
                    "as": "outcome"
                }
            },
            {
                $unwind: {
                    path: "$outcome",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $unwind: {
                    path: "$followUpNotes",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $lookup: {
                    "from": "users",
                    "localField": "followUpNotes.createdBy",
                    "foreignField": "_id",
                    "as": "noteUser"
                }
            },
            {
                $unwind: {
                    path: "$noteUser",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $unwind: {
                    path: "$followupLogs",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $unwind: {
                    path: "$followUpNotes",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $lookup: {
                    "from": "users",
                    "localField": "followUpNotes.createdBy",
                    "foreignField": "_id",
                    "as": "noteUser"
                }
            },
            {
                $unwind: {
                    path: "$noteUser",
                    preserveNullAndEmptyArrays: true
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
                $group: {
                    _id: "$_id",
                    participantID: {"$first": "$participantID"},
                    participantName: {"$first": "$participantName"},
                    creationDate: {"$first": "$creationDate"},
                    directServices: {"$first": "$directServices"},
                    otherDirectServices: {"$first": "$otherDirectServices"},
                    financialNeeds: {"$first": "$financialNeeds"},
                    sltNeeds: {"$first": "$sltNeeds"},
                    sltPlans: {"$first": "$sltPlans"},
                    actionPlans: {"$first": "$actionPlans"},
                    sasComments: {"$first": "$sasComments"},
                    cicConcerns: {"$first": "$cicConcerns"},
                    cicResponse: {"$first": "$cicResponse"},
                    isFinSupportReq: {"$first": "$isFinSupportReq"},
                    rpoComments: {"$first": "$rpoComments"},
                    participantIDNumber: {"$first": "$participantIDNumber"},
                    participantStatus: {"$first": "$participantStatus"},
                    birthdate: {"$first": "$birthdate"},
                    assignedTo: {"$first": "$assignedTo"},
                    followupLogs: {
                        "$push": {
                            "_id": { $ifNull:["$followupLogs._id", null]},
                            "date": "$followupLogs.date",
                            "user": {"firstName": "$logUser.firstName", "lastName": "$logUser.lastName"},
                            "reason": "$followupLogs.reason",
                            "action": "$followupLogs.action"
                        }
                    },
                    followUpNotes: {
                        "$push": {
                            "_id": { $ifNull:["$followUpNotes._id", null]},
                            "createdAt": "$followUpNotes.createdAt",
                            "note": "$followUpNotes.note",
                            "createdBy": { $ifNull: [ { $concat: ["$noteUser.firstName", " ", "$noteUser.lastName"] }, ""] }
                        }
                    },
                    admitDate: {"$first": "$admitDate"},
                    dischargeDate: {"$first": "$dischargeDate"},
                    timeSpent:{"$first": "$timeSpent"},
                    cplanGoals: {
                        $push: {
                            goalID:"$cplanGoals._id",
                            timeline:"$cplanGoals.timeline",
                            timelineNumber:"$cplanGoals.timelineNumber",
                            timelineDate:{
                                $ifNull: [{
                                    $dateToString: {
                                        format: "%m/%d/%Y",
                                        date: "$cplanGoals.timelineDate"
                                    }
                                }, ""]
                            },
                            measurables: "$cplanGoals.measurables",
                            goalDesc: "$goal.goalDesc",
                            outcomeDesc: "$outcome.assignmentstatusDesc",
                            goalEventID: "$cplanGoals.goalEventID",
                        }
                    }
                }
            },
            {
                $project: {
                    participantID: 1,
                    participantName: 1,
                    creationDate: 1,
                    directServices: 1,
                    otherDirectServices: 1,
                    followupLogs:{$filter: {
                            input: '$followupLogs',
                            as: 'followupLogs',
                            cond: {$ne: ['$$followupLogs._id', null]}
                        }},
                    followUpNotes: {$filter: {
                            input: '$followUpNotes',
                            as: 'followUpNotes',
                            cond: {$ne: ['$$followUpNotes._id', null]}
                        }},
                    financialNeeds: 1,
                    sltNeeds: 1,
                    sltPlans: 1,
                    actionPlans: 1,
                    sasComments: 1,
                    cicConcerns: 1,
                    cicResponse: 1,
                    isFinSupportReq: 1,
                    rpoComments: 1,
                    participantIDNumber: 1,
                    participantStatus: 1,
                    birthdate: 1,
                    "assignedTo": {$ifNull: ["$assignedTo", ""]},
                    admitDate: 1,
                    dischargeDate: 1,
                    timeSpent:1,
                    cplanGoals:{$cond:
                            {
                                if: {$eq: ["$cplanGoals", [{ "timelineDate" : ""}]]}, then: [], else: "$cplanGoals"
                            }
                    },
                    "financialtable": {$cond: [{$not: ["$isFinSupportReq"]}, [], "$financial"]},
                }
            },
            {
                $project: {
                    participantID: 1,
                    participantName: 1,
                    creationDate: 1,
                    directServices: 1,
                    otherDirectServices: 1,
                    followupLogs: 1,
                    followUpNotes:1,
                    financialNeeds: 1,
                    sltNeeds: 1,
                    sltPlans: 1,
                    actionPlans: 1,
                    sasComments: 1,
                    cicConcerns: 1,
                    cicResponse: 1,
                    isFinSupportReq: 1,
                    rpoComments: 1,
                    participantIDNumber: 1,
                    participantStatus: 1,
                    birthdate: 1,
                    "assignedTo": 1,
                    admitDate: 1,
                    dischargeDate: 1,
                    timeSpent:1,
                    cplanGoals:1
                }
            }

        ]).exec(function(err, doc){
            if(err){
                logger.error("Error at getCaseplan for caseplanID "+req.params.caseplanID+" and ClientID- " + req.session.clientID + ", UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                res.status(400).json({message:errorHandler.getErrorMessage(err)});
            } else {
                // Defensive fallback: aggregation sometimes misses followUpNotes due to complex unwinds/lookups.
                // If aggregation returned an empty followUpNotes array but the raw document has notes, load them
                // directly and map createdBy to display names where possible.
                var outDoc = doc && doc.length ? doc[0] : {};
                var ensureRespond = function(finalDoc) {
                    if (req.session.ClientNumbRefID) {
                        if (_.isEmpty(finalDoc.participantIDNumber)) {
                            finalDoc.participantIDNumber = finalDoc.participantID;
                        }
                        return res.status(200).json(finalDoc);
                    } else {
                        return res.status(200).json(finalDoc);
                    }
                };

                try {
                    var hasAggNotes = Array.isArray(outDoc.followUpNotes) && outDoc.followUpNotes.length > 0;
                    if (!hasAggNotes) {
                        // load raw followUpNotes from Caseplan collection
                        Caseplan.findById(mongoose.Types.ObjectId(req.params.caseplanID)).select('followUpNotes').lean().exec(function(errRaw, rawDoc) {
                            if (errRaw || !rawDoc || !Array.isArray(rawDoc.followUpNotes) || rawDoc.followUpNotes.length === 0) {
                                // nothing to merge - respond with aggregated doc
                                return ensureRespond(outDoc);
                            }
                            // collect unique createdBy ids (strings or ObjectIds)
                            var ids = rawDoc.followUpNotes.map(function(n){ return n.createdBy; }).filter(function(x){ return !!x; });
                            ids = Array.from(new Set(ids.map(function(i){ return (i && i.toString) ? i.toString() : i; })));
                            var userIds = ids.map(function(i){
                                try { return mongoose.Types.ObjectId(i); } catch (e) { return null; }
                            }).filter(Boolean);
                                        if (userIds.length === 0) {
                                            // no users to populate, but we have raw notes - use raw notes
                                            outDoc.followUpNotes = rawDoc.followUpNotes;
                                            // populate creator names for other fields if LINC
                                            return populateCreatorNames(outDoc, req, function(d) { return ensureRespond(d); });
                                        }
                                        // lookup users to build display names
                                        mongoose.model('User').find({_id: {$in: userIds}}, {firstName:1, lastName:1}).lean().exec(function(errUsers, users) {
                                            var nameMap = {};
                                            if (!errUsers && Array.isArray(users)) {
                                                users.forEach(function(u){ if (u && u._id) nameMap[u._id.toString()] = ((u.firstName||'') + ' ' + (u.lastName||'')).trim(); });
                                            }
                                            outDoc.followUpNotes = rawDoc.followUpNotes.map(function(n){
                                                var createdByKey = (n.createdBy && n.createdBy.toString) ? n.createdBy.toString() : n.createdBy;
                                                return {
                                                    _id: n._id,
                                                    note: n.note,
                                                    createdAt: n.createdAt,
                                                    createdBy: nameMap[createdByKey] || createdByKey || ''
                                                };
                                            });
                                            // populate creator names for other fields if LINC
                                            return populateCreatorNames(outDoc, req, function(d) { return ensureRespond(d); });
                                        });
                        });
                    } else {
                        return populateCreatorNames(outDoc, req, function(d) { return ensureRespond(d); });
                    }
                } catch (e) {
                    return ensureRespond(outDoc);
                }
            }
        });
    },

    updateCaseplan : function(req,res) {

        Caseplan.findById({_id:mongoose.Types.ObjectId(req.params.caseplanID)},{},function(err, doc){
            if(err){
                res.status(200).josn({'message':"Something went wrong while finding row!"});
            } else {
                try {
                    // Preserve/merge followUpNotes instead of letting assignment overwrite them
                    var incomingFollowUpNotes = null;
                    if (req.body && Array.isArray(req.body.followUpNotes)) {
                        incomingFollowUpNotes = req.body.followUpNotes;
                        // remove so Object.assign won't clobber the array
                        delete req.body.followUpNotes;
                    }

                    // Remove arrays that are managed by dedicated endpoints to avoid accidental overwrites
                    delete req.body.actionPlans;
                    delete req.body.cplanGoals;
                    delete req.body.sltPlans;
                    delete req.body.financialNeeds;
                    delete req.body.followupLogs;

                    // Before assigning, if this client requires creationDate validate it
                    var isLINC = (req.user && req.user.client && (
                        req.user.client.clientID == '6033cd829a349d3909bb8ced' ||
                        req.user.client.clientID == '62010b10b84ad802600dcd18' 
                         || req.user.client.clientID == '690df9f2f3380f3cf256f0a9'
                         || req.user.client.clientID == '682da90d1ce74132461a2525'
                    ));

                    Object.assign(doc, req.body);

                    if (isLINC) {
                        var creationDateVal = doc.creationDate || (req.body && req.body.creationDate);
                        if (!creationDateVal) {
                            return res.status(400).json({message: 'Plan Creation Date is required.'});
                        }
                    }

                    // Merge incoming followUpNotes with existing ones (avoid duplicates)
                    if (incomingFollowUpNotes && incomingFollowUpNotes.length > 0) {
                        doc.followUpNotes = doc.followUpNotes || [];
                        var existingKeys = {};
                        doc.followUpNotes.forEach(function(n){
                            try {
                                var k = (n.note || '') + '|' + (n.createdAt ? new Date(n.createdAt).toISOString() : '');
                                existingKeys[k] = true;
                            } catch (e) {
                                // ignore
                            }
                        });
                        incomingFollowUpNotes.forEach(function(n){
                            var createdAt = (n && n.createdAt) ? new Date(n.createdAt) : new Date();
                            var key = (n && n.note ? n.note : '') + '|' + createdAt.toISOString();
                            if (!existingKeys[key]) {
                                doc.followUpNotes.push({
                                    note: (n && n.note) ? n.note : '',
                                    createdAt: createdAt,
                                    createdBy: (n && n.createdBy) ? n.createdBy : ((req.session && req.session.userID) ? req.session.userID : '')
                                });
                                existingKeys[key] = true;
                            }
                        });
                    }
                    doc.updated = new Date;
                    doc.updatedBy = req.session.userID;
                    doc.save(function(err, doc){
                        if(err){
                            logger.error("Error at updateCaseplan for caseplanID "+req.params.caseplanID+" and ClientID- " + req.session.clientID + ", UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                            res.status(400).json({message:"Something went wrong on update!"});
                        } else {
                            Activity.log(req.session.clientID, req.session.userID, doc.participantID, req.params.caseplanID, 'Client', 'CasePlan', 'updated');
                            res.status(200).json({message:"Case Plan updated successfully!"});
                        }
                    });
                } catch(e){
                    res.status(400).json({message:"Something went wrong on update!"});
                }

            }
        })

    },

    deleteCaseplan : function(req,res) {
        async.waterfall([
            function (deleteCalendarCb) {
                // delete case plan
                Caseplan.findOneAndRemove({_id:mongoose.Types.ObjectId(req.params.caseplanID)},function(err, doc){
                    if(err){
                        logger.error("Error at deleteCaseplan for caseplanID "+req.params.caseplanID+" and ClientID- " + req.session.clientID + ", UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                        res.status(400).json({message:errorHandler.getErrorMessage(err)});
                    } else {
                        Activity.log(req.session.clientID, req.session.userID, doc.participantID, req.params.caseplanID, 'Client', 'CasePlan', 'deleted');
                        res.status(200).json({message:"Case Plan deleted successfully!"});
                        // delete calendar event asynchronously
                        deleteCalendarCb(err, doc);
                    }
                });
            },
            function (part, done) {
            var id=[];
                if (part.actionPlans.length > 0) {
                    _.forEach(part.actionPlans, function (EventID) {
                        id.push(EventID.followupEventID)
                    })
                }
                if (part.cplanGoals.length > 0) {
                    _.forEach(part.cplanGoals, function (EventID) {
                        id.push(EventID.goalEventID)
                    })
                }

                if (id.length>0) {
                    deleteCalendarEvent(id, function (err) {
                        done(err);
                    });
                }
            },
       ], function (err, result) {
            if (err) {
                logger.error("Error occurred during delete case plan casePlanID- " + req.params.caseplanID + " for ClientID- " + clientID + " and UserID- " + userID + " Stack" + JSON.stringify(err));
            }
        });

    },

    getActionPlans : function(req, res){
        Caseplan.findById({_id:mongoose.Types.ObjectId(req.params.caseplanID)},{actionPlans:1},function(err, docs){
            if(err){
                logger.error("Error at getActionPlans for caseplanID "+req.params.caseplanID+" and ClientID- " + req.session.clientID + ", UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                res.status(200).josn({'message':"Something went wrong getting plans!"});
            } else {
                res.status(200).json(docs);
            }
        });
    },

    getCasePlanGoal : function(req, res){
        Caseplan.findOne({"cplanGoals._id":mongoose.Types.ObjectId(req.params.goalID)},{"cplanGoals.$":true},function(err,doc){
            if(err){
                logger.error("Error at getCasePlanGoal for goalID "+req.params.goalID+" and ClientID- " + req.session.clientID + ", UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                res.status(400).json({message:errorHandler.getErrorMessage(err)});
            } else {
                res.status(200).json(doc);
            }
        });

    },

    getCasePlanGoals : function(req, res){
        Caseplan.aggregate([
            {
                $match: {
                    "_id": mongoose.Types.ObjectId(req.params.caseplanID),
                    cplanGoals:{$ne: [],$exists: true}
                }
            },                    {
                $unwind: {
                    path: "$cplanGoals",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $lookup: {
                    "from": "goals",
                    "localField": "cplanGoals.goalID",
                    "foreignField": "_id",
                    "as": "goal"
                }
            },
            {
                $unwind: {
                    path: "$goal",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $lookup: {
                    "from": "assignmentstatuses",
                    "localField": "cplanGoals.outcomeID",
                    "foreignField": "_id",
                    "as": "outcome"
                }
            },
            {
                $unwind: {
                    path: "$outcome",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $group: {
                    _id: {id:"$_id",goalID:"$cplanGoals._id"},
                    goalID:{"$first":"$cplanGoals._id"},
                    timeline: {"$first":"$cplanGoals.timeline"},
                    timelineNumber: {"$first":"$cplanGoals.timelineNumber"},
                    timelineDate: {"$first":{$dateToString: {format: "%m-%d-%Y", date: "$cplanGoals.timelineDate"}}},
                    measurables: {"$first":"$cplanGoals.measurables"},
                    goalDesc: {"$first":"$goal.goalDesc"},
                    outcomeID:{"$first":"$cplanGoals.outcomeID"},
                    outcomeDesc: {"$first":"$outcome.assignmentstatusDesc"},
                    goalEventID: {"$first":"$cplanGoals.goalEventID"},
                }
            },
            {
                $sort: {
                    "created": 1
                }
            },
        ]).exec(function(err, docs){
            if(err){
                logger.error("Error at getCaseplanGoals for caseplanID "+req.params.caseplanID+" and ClientID- " + req.session.clientID + ", UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                res.status(400).json({message:errorHandler.getErrorMessage(err)});
            } else
            {
                res.status(200).json(docs);
            }
        });
    },

    addCasePlanGoal: function (req, res) {
        var cplanGoal = req.body;
        var clientID = req.session.clientID;
        var userID = req.session.userID;
        Caseplan.aggregate([
            {
                $match: {
                    clientID: mongoose.Types.ObjectId(req.session.clientID),
                    _id: mongoose.Types.ObjectId(req.params.caseplanID),
                    "participantID": mongoose.Types.ObjectId(req.params.participantID),
                    cplanGoals: {$ne: [], $exists: true}
                }
            },
            {
                $unwind: {
                    path: "$cplanGoals",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $lookup: {
                    "from": "assignmentstatuses",
                    "localField": "cplanGoals.outcomeID",
                    "foreignField": "_id",
                    "as": "outcome"
                }
            },
            {
                $unwind: {
                    path: "$outcome",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $project: {
                    goalID: "$cplanGoals.goalID",
                    outcomeID: "$cplanGoals.outcomeID",
                    status: "$outcome.assignmentstatusDesc",
                }
            },
            {
                $match: {
                    goalID: mongoose.Types.ObjectId(cplanGoal.goalID),
                   $or:[{status:{$eq:"Assigned"}},{status:{$eq:"Wait List"}}]
                }
            }
        ]).exec(function (err, goals) {
            if (err) {
                logger.error("Error occurred during Duplication for goals ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                if (_.isEmpty(goals)) {
                    if (cplanGoal.timelineDate) {
                        const goalEventID = new ObjectID();
                        cplanGoal.goalEventID = goalEventID;
                    }
                    cplanGoal.created = new Date();
                    cplanGoal.createdBy = req.session.userID;
                    cplanGoal.updated = new Date();
                    cplanGoal.updatedBy = cplanGoal.createdBy;
                    async.waterfall([
                        function (callback1) {
                            Caseplan.findOneAndUpdate({_id: mongoose.Types.ObjectId(req.params.caseplanID)}, {$push: {"cplanGoals": cplanGoal}}, function (err, doc) {
                                if (err) {
                                    logger.error("Error at addCasePlanGoal for caseplanID " + req.params.caseplanID + " and ClientID- " + req.session.clientID + ", UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                                    res.status(400).json({message: errorHandler.getErrorMessage(err)});
                                } else {
                                    Participant.findOne({_id: mongoose.Types.ObjectId(doc.participantID)}, {
                                        firstname: 1,
                                        lastname: 1,
                                    }).exec(function (err, participant) {
                                        if (err) {
                                            logger.error("Error at addCasePlanGoal for participantID " + req.params.caseplanID + " and ClientID- " + req.session.clientID + ", UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                                            res.status(400).json({message: errorHandler.getErrorMessage(err)});
                                        } else {
                                            res.status(200).json({message: "Goals added successfully!"});
                                            callback1(err, doc, participant, cplanGoal);
                                        }
                                    })
                                }
                            });
                        },
                        function (doc, participant, cplanGoal, callback2) {
                            if (cplanGoal.timelineDate) {
                                createCalendarEvent(clientID, userID, 'Goal', doc, participant, cplanGoal.timelineDate, cplanGoal.goalEventID, function (err, goalEventID) {
                                    if (err) {
                                        logger.error("Error at addCasePlanGoal for createCalendarEvent " + req.params.caseplanID + " and ClientID- " + req.session.clientID + ", UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                                        callback2(err);
                                    }
                                });
                            }
                        }
                    ]), function (err, caseplanID) {
                        if (err) {
                            logger.error("Error occurred in addGoal for ClientID- " + clientID + " and UserID- " + userID + " Stack" + JSON.stringify(err));
                        }
                    }
                } else {
                    res.status(400).json({message: "Goal Already Exists!"});
                }
            }
        })
    },

    updateCasePlanGoal: function (req, res) {
        var cplan = req.body;
        var clientID = req.session.clientID;
        var userID = req.session.userID;
        cplan.updated = new Date;
        cplan.updatedBy = req.session.userID;
        if (cplan.timelineDate && cplan.goalEventID) {
            Caseplan.findOneAndUpdate({"cplanGoals._id": mongoose.Types.ObjectId(req.params.goalID)}, {$set: {"cplanGoals.$": cplan}}, {}, function (err, doc) {
                if (err) {
                    logger.error("Error at updateCasePlanGoal for GoalID " + req.params.goalID + " and ClientID- " + req.session.clientID + ", UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                    res.status(400).json({message: errorHandler.getErrorMessage(err)});
                } else {
                    var endTime = new Date(cplan.timelineDate);
                    TodoList.findOneAndUpdate({
                        "groupDateID": mongoose.Types.ObjectId(cplan.goalEventID),
                        $or: [{isUpdated: {$exists: false}}, {isUpdated: false}]
                    }, {
                        $set: {
                            start: cplan.timelineDate,
                            end: cplan.timelineDate,
                            startTime: cplan.timelineDate,
                            endTime: endTime.setMinutes(endTime.getMinutes() + 30),
                            updated: new Date(),
                            userID: userID
                        }
                    }).exec(function (err, todo) {
                        if (err) {
                            logger.error("Error at updateCasePlanGoal for goalID " + req.params.goalID + " and ClientID- " + req.session.clientID + ", UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                        }
                    })
                    res.status(200).json({message: "Goal updated successfully!"});
                }
            })
        } else if (cplan.timelineDate && _.isEmpty(cplan.goalEventID)) {
            const goalEventID = new ObjectID();
            cplan.goalEventID = goalEventID;
            Caseplan.findOneAndUpdate({"cplanGoals._id": mongoose.Types.ObjectId(req.params.goalID)}, {$set: {"cplanGoals.$": cplan}}, {}, function (err, doc) {
                if (err) {
                    logger.error("Error at updateCasePlanGoal for goalID " + req.params.goalID + " and ClientID- " + req.session.clientID + ", UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                    res.status(400).json({message: errorHandler.getErrorMessage(err)});
                } else {
                    Participant.findOne({_id: mongoose.Types.ObjectId(doc.participantID)}, {
                        firstname: 1,
                        lastname: 1,
                    }).exec(function (err, participant) {
                        var endTime = new Date(cplan.timelineDate);
                        var todo = new TodoList();
                        todo.clientID = clientID;
                        todo.userID = req.session.userID;
                        todo.start = cplan.timelineDate;
                        todo.end = cplan.timelineDate;
                        todo.startTime = cplan.timelineDate;
                        todo.endTime = endTime.setMinutes(endTime.getMinutes() + 30);
                        todo.created = new Date();
                        todo.updated = new Date();
                        todo.allDay = false;
                        todo.privacy = 'Private';
                        todo.title = "Goal with " + participant.firstname + ' ' + participant.lastname;
                        todo.type = "Goals";
                        todo.groupDateID = cplan.goalEventID;
                        todo.save(function (err) {
                            if (err) {
                                logger.error('Error occurred at updateCasePlanGoal todolist for clientID ' + req.session.clientID + ' and userID ' + req.session.userID + 'info ' + JSON.stringify(err));
                            }
                        });
                    });
                    res.status(200).json({message: "Goal updated successfully!"});
                }
            });
        } else if (_.isEmpty(cplan.timelineDate) && cplan.goalEventID) {
            Caseplan.findOneAndUpdate({"cplanGoals._id": mongoose.Types.ObjectId(req.params.goalID)},
                {
                    $unset: {
                        "cplanGoals.$.goalEventID": "",
                        "cplanGoals.$.timeline": "",
                        "cplanGoals.$.timelineDate": "",
                        "cplanGoals.$.timelineNumber": ""
                    }
                    , $set: {
                        "cplanGoals.$.goalID": cplan.goalID,
                        "cplanGoals.$.measurables": cplan.measurables,
                        "cplanGoals.$.outcomeID": cplan.outcomeID,

                    }
                }, function (err) {
                    if (err) {
                        logger.error("Error at updateCasePlanGoal for apID " + req.params.goalID + " and ClientID- " + req.session.clientID + ", UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                        res.status(400).json({message: errorHandler.getErrorMessage(err)});
                    } else {
                        TodoList.remove({"groupDateID": mongoose.Types.ObjectId(cplan.goalEventID)}).exec(function (err) {
                            if (err) {
                                logger.error("Error at deleting updateCasePlanGoal for goalID " + req.params.goalID + " and ClientID- " + req.session.clientID + ", UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                            }
                        })
                        res.status(200).json({message: "Goal updated successfully!"});
                    }
                });
        } else {
            Caseplan.findOneAndUpdate({"cplanGoals._id": mongoose.Types.ObjectId(req.params.goalID)}, {$set: {"cplanGoals.$": cplan}}, {}, function (err, doc) {
                if (err) {
                    logger.error("Error at updateCasePlanGoal for goalID " + req.params.goalID + " and ClientID- " + req.session.clientID + ", UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                    res.status(400).json({message: errorHandler.getErrorMessage(err)});
                } else {
                    res.status(200).json({message: "Goal updated successfully!"});
                }
            });
        }
    },

    deleteCasePlanGoal : function(req, res){

        async.waterfall([
            function (deleteCalendarGOL) {
                Caseplan.findOne({"cplanGoals._id":mongoose.Types.ObjectId(req.params.goalID)},{"cplanGoals.$":true},function(err,doc){
                    if(err){
                        logger.error("Error at deleteCasePlan for apID "+req.params.actionplanID+" and ClientID- " + req.session.clientID + ", UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                    } else {
                        deleteCalendarGOL(err, doc);
                    }
                });
            },

            function (part, done) {
                if (part.cplanGoals) {
                    deleteCalendarEvent(part.cplanGoals[0].goalEventID, function (err) {
                        if (err) {
                            logger.error("Error occurred during delete event goalID- " + req.params.goalID + " for ClientID- " + clientID + " and UserID- " + userID + " Stack" + JSON.stringify(err));
                        } else {
                            done();
                        }
                    });
                }
            },
            function (deleteCalendarGoal) {
                Caseplan.findOneAndUpdate({"cplanGoals._id":mongoose.Types.ObjectId(req.params.goalID)},{$pull:{"cplanGoals":{"_id":mongoose.Types.ObjectId(req.params.goalID)}}},{},function(err,doc){
                    if(err){
                        logger.error("Error at deleteCasePlanGoal for goalID "+req.params.goalID+" and ClientID- " + req.session.clientID + ", UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                        res.status(400).json({message:errorHandler.getErrorMessage(err)});
                    } else {
                        res.status(200).json({message:"Goal deleted successfully!"});
                        // delete calendar event asynchronously
                        deleteCalendarGoal(err, doc);
                    }

                });
            },
        ], function (err, result) {
            if (err) {
                logger.error("Error occurred during delete event actionPlanID- " + req.params.actionplanID + " for ClientID- " + clientID + " and UserID- " + userID + " Stack" + JSON.stringify(err));
            }
        });
    },

    getAllGoals : function(req,res) {
        Caseplan.aggregate([
            {
                $match: {
                    clientID: mongoose.Types.ObjectId(req.session.clientID),
                    cplanGoals:{$ne: [],$exists: true}
                }
            },
            {
                $unwind: {
                    path: "$cplanGoals",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $lookup: {
                    "from": "goals",
                    "localField": "cplanGoals.goalID",
                    "foreignField": "_id",
                    "as": "goal"
                }
            },
            {
                $unwind: {
                    path: "$goal",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $lookup: {
                    "from": "assignmentstatuses",
                    "localField": "cplanGoals.outcomeID",
                    "foreignField": "_id",
                    "as": "outcome"
                }
            },
            {
                $unwind: {
                    path: "$outcome",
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
                $unwind: "$participant"
            },
            {
                $group: {
                    _id: {id:"$_id",goalID:"$cplanGoals._id"},
                    created :{"$first":"$cplanGoals.created"},
                    clientName:{"$first": {$concat: ["$participant.firstname", " ", "$participant.lastname"]}},
                    timelineNumber: {"$first": {$ifNull: ["$cplanGoals.timelineNumber", ""]}},
                    timeline: {"$first": {$ifNull: ["$cplanGoals.timeline", ""]}},
                    timelineDate: {"$first":"$cplanGoals.timelineDate"},
                    measurables: {"$first":"$cplanGoals.measurables"},
                    goalDesc: {"$first":"$goal.goalDesc"},
                    outcomeDesc: {"$first":"$outcome.assignmentstatusDesc"},
                }
            },
        ]).exec(function(err, docs){
            if(err){
                logger.error("Error at getallgoals for ClientID- " + req.session.clientID + ", UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                res.status(400).json({message:errorHandler.getErrorMessage(err)});
            } else {
                res.status(200).json(docs);
            }
        });
    },

    addActionPlan : function(req,res) {
        var actionplan = req.body;
        var clientID = req.session.clientID;
        var userID = req.session.userID;
        if(!_.isEmpty(actionplan)){
            if (actionplan.fuDate) {
                const followupEventID = new ObjectID();
                actionplan.followupEventID = followupEventID;
            }
            async.waterfall([
                function (callback1) {
                    Caseplan.findOneAndUpdate({_id:mongoose.Types.ObjectId(req.params.caseplanID)},{$push:{"actionPlans":actionplan}},function(err,doc){
                        if(err){
                            logger.error("Error at addActionPlan for caseplanID "+req.params.caseplanID+" and ClientID- " + req.session.clientID + ", UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                            res.status(400).json({message:errorHandler.getErrorMessage(err)});
                        } else {
                            Participant.findOne({_id: mongoose.Types.ObjectId(doc.participantID)}, {
                                firstname: 1,
                                lastname: 1,
                            }).exec(function (err, participant) {
                                if (err) {
                                    logger.error("Error at addActionPlan for participantID " + req.params.caseplanID + " and ClientID- " + req.session.clientID + ", UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                                    res.status(400).json({message: errorHandler.getErrorMessage(err)});
                                } else {
                                    res.status(200).json({message:"Immediate Service Action Plan added successfully!"});
                                    callback1(err, doc, participant, actionplan);
                                }
                            })
                        }
                    });
                },
                function (doc, participant, actionplan, callback2) {
                    if (actionplan.fuDate) {
                        createCalendarEvent(clientID, userID,'Action Plan', doc, participant, actionplan.fuDate, actionplan.followupEventID, function (err, followupEventID) {
                            if (err) {
                                logger.error("Error at addActionPlan for createCalendarEvent " + req.params.caseplanID + " and ClientID- " + req.session.clientID + ", UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                                callback2(err);
                            }
                        });
                    }
                }
            ]), function (err, actionPlanID) {
                if (err) {
                    logger.error("Error occurred in addActionPlan for ClientID- " + clientID + " and UserID- " + userID + " Stack" + JSON.stringify(err));
                }
            }
        } else {
            res.status(400).json({message:"Immediate Service Action Plan is empty!"});
        }

    },

    getActionPlan : function(req, res){
        Caseplan.findOne({"actionPlans._id":mongoose.Types.ObjectId(req.params.actionplanID)},{"actionPlans.$":true},function(err,doc){
            if(err){
                logger.error("Error at getActionPlan for acID "+req.params.actionplanID+" and ClientID- " + req.session.clientID + ", UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                res.status(400).json({message:errorHandler.getErrorMessage(err)});
            } else {
                res.status(200).json(doc);
            }
        });

    },

    updateActionPlan : function(req, res){
        var actionplan = req.body;
        var clientID = req.session.clientID;
        var userID = req.session.userID;
        if (actionplan.fuDate && actionplan.followupEventID) {
            Caseplan.findOneAndUpdate({"actionPlans._id": mongoose.Types.ObjectId(req.params.actionplanID)},{$set:{"actionPlans.$":actionplan}},{},function (err,doc) {
                if (err) {
                    logger.error("Error at updateActionPlan for acID " + req.params.actionplanID + " and ClientID- " + req.session.clientID + ", UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                    res.status(400).json({message: errorHandler.getErrorMessage(err)});
                } else {
                    var endTime = new Date(actionplan.fuDate);
                    TodoList.findOneAndUpdate({
                        "groupDateID": mongoose.Types.ObjectId(actionplan.followupEventID),
                        $or: [{isUpdated: {$exists: false}}, {isUpdated: false}]
                    }, {
                        $set: {
                            start: actionplan.fuDate,
                            end: actionplan.fuDate,
                            startTime: actionplan.fuDate,
                            endTime: endTime.setMinutes(endTime.getMinutes() + 30),
                            updated: new Date(),
                            userID: userID
                        }
                    }).exec(function (err, todo) {
                        if (err) {
                            logger.error("Error at updateActionPlan for acID " + req.params.actionplanID + " and ClientID- " + req.session.clientID + ", UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                        }
                    })
                    res.status(200).json({message: "Immediate Service Action Plan updated successfully!"});
                }
            })
        } else if (actionplan.fuDate && _.isEmpty(actionplan.followupEventID)) {
            const followupEventID = new ObjectID();
            actionplan.followupEventID = followupEventID;
            Caseplan.findOneAndUpdate({"actionPlans._id": mongoose.Types.ObjectId(req.params.actionplanID)}, {$set: {"actionPlans.$": actionplan}}, {}, function (err, doc) {
                if (err) {
                    logger.error("Error at updateActionPlan for acID " + req.params.actionplanID + " and ClientID- " + req.session.clientID + ", UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                    res.status(400).json({message: errorHandler.getErrorMessage(err)});
                } else {
                    Participant.findOne({_id: mongoose.Types.ObjectId(doc.participantID)}, {
                        firstname: 1,
                        lastname: 1,
                    }).exec(function (err, participant) {
                        var endTime = new Date(actionplan.fuDate);
                        var todo = new TodoList();
                        // todo._id = followupEventID;
                        todo.clientID = clientID;
                        todo.userID = req.session.userID;
                        todo.start = actionplan.fuDate;
                        todo.end = actionplan.fuDate;
                        todo.startTime = actionplan.fuDate;
                        todo.endTime = endTime.setMinutes(endTime.getMinutes() + 30);
                        todo.created = new Date();
                        todo.updated = new Date();
                        todo.allDay = false;
                        todo.privacy = 'Private';
                        todo.title = "Follow-up with " + participant.firstname + ' ' + participant.lastname;
                        todo.type = "Followup";
                        todo.groupDateID = actionplan.followupEventID;
                        todo.save(function (err) {
                            if(err){
                                logger.error('Error occurred at updateActionPlan todolist for clientID ' + req.session.clientID + ' and userID ' + req.session.userID + 'info ' + JSON.stringify(err));
                            }
                        });
                    });
                    res.status(200).json({message: "Immediate Service Action Plan updated successfully!"});
                }
            });
        } else if (_.isEmpty(actionplan.fuDate) && actionplan.followupEventID) {
            Caseplan.findOneAndUpdate({"actionPlans._id": mongoose.Types.ObjectId(req.params.actionplanID)},
                {
                    $unset: {"actionPlans.$.followupEventID": "","actionPlans.$.fuDate": ""},
                    $set: {"actionPlans.$.need":actionplan.need,"actionPlans.$.comments":actionplan.comments,"actionPlans.$.action":actionplan.action,"actionPlans.$.fuNotes":actionplan.fuNotes}
                },{ fields: {actionPlans:1}}, function (err) {
                    if (err) {
                        logger.error("Error at updateActionPlan for apID " + req.params.actionplanID + " and ClientID- " + req.session.clientID + ", UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                        res.status(400).json({message: errorHandler.getErrorMessage(err)});
                    } else {
                        TodoList.remove({"groupDateID": mongoose.Types.ObjectId(actionplan.followupEventID)}).exec(function (err) {
                            if (err) {
                                logger.error("Error at deleting updateActionPlan for apID " + req.params.actionplanID + " and ClientID- " + req.session.clientID + ", UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                            }
                        })
                        res.status(200).json({message: "Immediate Service Action Plan updated successfully!"});
                    }
                });
        } else {
            Caseplan.findOneAndUpdate({"actionPlans._id":mongoose.Types.ObjectId(req.params.actionplanID)},{$set:{"actionPlans.$":actionplan}},{},function(err,doc){
                if(err){
                    logger.error("Error at updateActionPlan for acID "+req.params.actionplanID+" and ClientID- " + req.session.clientID + ", UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                    res.status(400).json({message:errorHandler.getErrorMessage(err)});
                } else {
                    res.status(200).json({message:"Immediate Service Action Plan updated successfully!"});
                }
            });
        }
    },

    deleteActionPlan : function(req, res){
        async.waterfall([
            function (deleteCalendarAP) {
                // delete Action plan
                Caseplan.findOne({"actionPlans._id":mongoose.Types.ObjectId(req.params.actionplanID)},{"actionPlans.$":true},function(err,doc){
                    if(err){
                        logger.error("Error at deleteActionPlan for apID "+req.params.actionplanID+" and ClientID- " + req.session.clientID + ", UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                    } else {
                        deleteCalendarAP(err, doc);
                    }
                });
            },
            function (part, done) {
                if (part) {
                    deleteCalendarEvent(part.actionPlans[0].followupEventID, function (err) {
                        if (err) {
                            logger.error("Error occurred during delete event actionPlanID- " + req.params.actionplanID + " for ClientID- " + clientID + " and UserID- " + userID + " Stack" + JSON.stringify(err));
                        } else {
                            done();
                        }
                    });
                }
            },
            function (deleteCalendarCb) {
                // delete Action plan
                Caseplan.findOneAndUpdate({"actionPlans._id":mongoose.Types.ObjectId(req.params.actionplanID)},{$pull:{"actionPlans":{"_id":mongoose.Types.ObjectId(req.params.actionplanID)}}},{},function(err,doc){
                    if(err){
                        logger.error("Error at deleteActionPlan for apID "+req.params.actionplanID+" and ClientID- " + req.session.clientID + ", UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                        res.status(400).json({message:errorHandler.getErrorMessage(err)});
                    } else {
                        res.status(200).json({message:"Immediate Service Action Plan deleted successfully!"});
                        // delete calendar event asynchronously
                        deleteCalendarCb(err,doc);
                    }
                });
            },
        ], function (err, result) {
            if (err) {
                logger.error("Error occurred during delete event actionPlanID- " + req.params.actionplanID + " for ClientID- " + clientID + " and UserID- " + userID + " Stack" + JSON.stringify(err));
            }
        });
    },

    getSLTPlans : function(req, res){
        Caseplan.findById({_id:mongoose.Types.ObjectId(req.params.caseplanID)},{sltPlans:1},function(err, docs){
            if(err){
                logger.error("Error at getSLTPlans for caseplanID "+req.params.caseplanID+" and ClientID- " + req.session.clientID + ", UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                res.status(200).josn({'message':"Something went wrong while getting short/long term plans!"});
            } else {
                res.status(200).json(docs);
            }
        });
    },

    addSLTPlan : function(req,res) {
        var sltplan = req.body;
        if(!_.isEmpty(sltplan)){
            Caseplan.findOneAndUpdate({_id:mongoose.Types.ObjectId(req.params.caseplanID)},{$push:{"sltPlans":sltplan}},{},function(err,doc){
                if(err){
                    logger.error("Error at addSLTPlan for caseplanID "+req.params.caseplanID+" and ClientID- " + req.session.clientID + ", UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                    res.status(400).json({message:errorHandler.getErrorMessage(err)});
                } else {
                    res.status(200).json({message:"Short/Long term plan added successfully!"});
                }
            });
        } else {
            res.status(400).json({message:"Short/Long term plan is empty!"});
        }

    },

    getSLTPlan : function(req, res){
        Caseplan.findOne({"sltPlans._id":mongoose.Types.ObjectId(req.params.sltplanID)},{"sltPlans.$":true},function(err,doc){
            if(err){
                logger.error("Error at getSLTPlan for SLTID "+req.params.sltplanID+" and ClientID- " + req.session.clientID + ", UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                res.status(400).json({message:errorHandler.getErrorMessage(err)});
            } else {
                res.status(200).json(doc);
            }
        });

    },

    updateSLTPlan : function(req, res){
        var sltplan = req.body;
        Caseplan.findOneAndUpdate({"sltPlans._id":mongoose.Types.ObjectId(req.params.sltplanID)},{$set:{"sltPlans.$":sltplan}},{},function(err,doc){
            if(err){
                logger.error("Error at updateSLTPlan for SLTID "+req.params.sltplanID+" and ClientID- " + req.session.clientID + ", UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                res.status(400).json({message:errorHandler.getErrorMessage(err)});
            } else {
                res.status(200).json({message:"Short/Long term plan updated successfully!"});
            }
        });

    },

    deleteSLTPlan : function(req, res){
        Caseplan.findOneAndUpdate({"sltPlans._id":mongoose.Types.ObjectId(req.params.sltplanID)},{$pull:{"sltPlans":{"_id":mongoose.Types.ObjectId(req.params.sltplanID)}}},{},function(err,doc){
            if(err){
                logger.error("Error at deleteSLTPlan for SLTID "+req.params.sltplanID+" and ClientID- " + req.session.clientID + ", UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                res.status(400).json({message:errorHandler.getErrorMessage(err)});
            } else {
                res.status(200).json({message:"Short/Long term plan deleted successfully!"});
            }
        });
    },

    getFinNeeds : function(req, res){
        Caseplan.findById({_id:mongoose.Types.ObjectId(req.params.caseplanID)},{financialNeeds:1},function(err, docs){
            if(err){
                logger.error("Error at getFinNeeds for caseplanID "+req.params.caseplanID+" and ClientID- " + req.session.clientID + ", UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                res.status(200).josn({'message':"Something went wrong while getting financial needs!"});
            } else {
                res.status(200).json(docs);
            }
        });
    },

    addFinNeed : function(req,res) {
        var finneed = req.body;
        if(!_.isEmpty(finneed)){
            Caseplan.findOneAndUpdate({_id:mongoose.Types.ObjectId(req.params.caseplanID)},{$push:{"financialNeeds":finneed}},{},function(err,doc){
                if(err){
                    logger.error("Error at addFinNeed for caseplanID "+req.params.caseplanID+" and ClientID- " + req.session.clientID + ", UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                    res.status(400).json({message:errorHandler.getErrorMessage(err)});
                } else {
                    res.status(200).json({message:"Financial need added successfully!"});
                }
            });
        } else {
            res.status(400).json({message:"Financial need is empty!"});
        }

    },

    getFinNeed : function(req, res){
        Caseplan.findOne({"financialNeeds._id":mongoose.Types.ObjectId(req.params.finneedID)},{"financialNeeds.$":true},function(err,doc){
            if(err){
                logger.error("Error at getFinNeed for caseplanID "+req.params.finneedID+" and ClientID- " + req.session.clientID + ", UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                res.status(400).json({message:errorHandler.getErrorMessage(err)});
            } else {
                res.status(200).json(doc);
            }
        });

    },

    updateFinNeed : function(req, res){
        var finneed = req.body;
        Caseplan.findOneAndUpdate({"financialNeeds._id":mongoose.Types.ObjectId(req.params.finneedID)},{$set:{"financialNeeds.$":finneed}},{},function(err,doc){
            if(err){
                logger.error("Error at updateFinNeed for caseplanID "+req.params.finneedID+" and ClientID- " + req.session.clientID + ", UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                res.status(400).json({message:errorHandler.getErrorMessage(err)});
            } else {
                res.status(200).json({message:"Financial need updated successfully!"});
            }
        });

    },

    deleteFinNeed : function(req, res){
        Caseplan.findOneAndUpdate({"financialNeeds._id":mongoose.Types.ObjectId(req.params.finneedID)},{$pull:{"financialNeeds":{"_id":mongoose.Types.ObjectId(req.params.finneedID)}}},{},function(err,doc){
            if(err){
                logger.error("Error at deleteFinNeed for FinID "+req.params.finneedID+" and ClientID- " + req.session.clientID + ", UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                res.status(400).json({message:errorHandler.getErrorMessage(err)});
            } else {
                res.status(200).json({message:"Financial need deleted successfully!"});
            }
        });

    },

    getFollowupLogs : function(req, res){
        Caseplan.findById({_id:mongoose.Types.ObjectId(req.params.caseplanID)},{followupLogs:1}).populate('followupLogs.user','firstName lastName -_id').exec(function(err, docs){
            if(err){
                logger.error("Error at getFollowupLogs for caseplanID "+req.params.caseplanID+" and ClientID- " + req.session.clientID + ", UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                res.status(200).josn({'message':"Something went wrong while getting logs!"});
            } else {
                res.status(200).json(docs);
            }
        });
    },

    addFollowupLog : function(req,res) {
        var log = req.body;
        if(!_.isEmpty(log)){
            Caseplan.findOneAndUpdate({_id:mongoose.Types.ObjectId(req.params.caseplanID)},{$push:{"followupLogs":log}},{},function(err,doc){
                if(err){
                    logger.error("Error at addFollowupLog for caseplanID "+req.params.caseplanID+" and ClientID- " + req.session.clientID + ", UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                    res.status(400).json({message:errorHandler.getErrorMessage(err)});
                } else {
                    res.status(200).json({message:"Follow-Up Log added successfully!"});
                }
            });
        } else {
            res.status(400).json({message:"Follow-Up Log is empty!"});
        }

    },

    // Append a LINC-specific followUpNote to a Caseplan
    appendFollowUpNote: function(req, res) {
        var caseplanID = req.params.id;
        var noteText = req.body && req.body.note ? ('' + req.body.note).trim() : '';

        // Diagnostic log so we can verify the route is hit during debugging
        try {
            logger.info('appendFollowUpNote called for caseplanID: ' + caseplanID + ', user: ' + (req.session && req.session.userID ? req.session.userID : 'unknown'));
        } catch (e) {
            // swallow logging errors
        }

        // Only allowed for LINC clients
        var isLINC = (req.user && req.user.client && (
            req.user.client.clientID == '6033cd829a349d3909bb8ced' ||
            req.user.client.clientID == '62010b10b84ad802600dcd18' 
             || req.user.client.clientID == '690df9f2f3380f3cf256f0a9'
             || req.user.client.clientID == '682da90d1ce74132461a2525'
        ));
        if (!isLINC) {
            return res.status(403).json({ message: 'Forbidden: followUpNotes are only available for LINC clients.' });
        }

        if (!noteText) {
            return res.status(400).json({ message: 'Note is required.' });
        }

        try {
            Caseplan.findById(mongoose.Types.ObjectId(caseplanID), function(err, doc) {
                if (err) {
                    logger.error('Error finding Caseplan for appendFollowUpNote caseplanID ' + caseplanID + ' Stack' + JSON.stringify(err));
                    return res.status(400).json({ message: errorHandler.getErrorMessage(err) });
                }
                if (!doc) {
                    return res.status(404).json({ message: 'Caseplan not found.' });
                }

                var newNote = {
                    note: noteText,
                    createdAt: new Date(),
                    createdBy: (req.session && req.session.userID) ? req.session.userID : ''
                };

                // push and return updated document
                Caseplan.findOneAndUpdate({ _id: mongoose.Types.ObjectId(caseplanID) }, { $push: { followUpNotes: newNote } }, { new: true }, function(err, updated) {
                    if (err) {
                        logger.error('Error appending followUpNote for caseplanID ' + caseplanID + ' Stack' + JSON.stringify(err));
                        return res.status(400).json({ message: errorHandler.getErrorMessage(err) });
                    }
                    // Ensure the response returns followUpNotes with createdBy as display names (first + last)
                    try {
                        var notes = (updated && Array.isArray(updated.followUpNotes)) ? updated.followUpNotes : [];
                        // collect user ids
                        var ids = notes.map(function(n){ return n.createdBy; }).filter(function(x){ return !!x; });
                        ids = Array.from(new Set(ids.map(function(i){ return (i && i.toString) ? i.toString() : i; })));
                        var userIds = ids.map(function(i){ try { return mongoose.Types.ObjectId(i); } catch (e) { return null; } }).filter(Boolean);
                        if (userIds.length === 0) {
                            // no user ids to populate - convert any ObjectId to string and return
                            var flat = notes.map(function(n){ return { _id: n._id, note: n.note, createdAt: n.createdAt, createdBy: (n.createdBy && n.createdBy.toString) ? n.createdBy.toString() : (n.createdBy || '') }; });
                            return res.status(200).json({ followUpNotes: flat, _id: updated._id });
                        }
                        mongoose.model('User').find({_id: {$in: userIds}}, {firstName:1, lastName:1}).lean().exec(function(errUsers, users){
                            var nameMap = {};
                            if (!errUsers && Array.isArray(users)) {
                                users.forEach(function(u){ if (u && u._id) nameMap[u._id.toString()] = ((u.firstName||'') + ' ' + (u.lastName||'')).trim(); });
                            }
                            var flat = notes.map(function(n){
                                var cb = (n.createdBy && n.createdBy.toString) ? n.createdBy.toString() : n.createdBy;
                                return { _id: n._id, note: n.note, createdAt: n.createdAt, createdBy: nameMap[cb] || cb || '' };
                            });
                            return res.status(200).json({ followUpNotes: flat, _id: updated._id });
                        });
                    } catch (e) {
                        // fallback: return updated doc as-is
                        return res.status(200).json(updated);
                    }
                });
            });
        } catch (e) {
            logger.error('Exception in appendFollowUpNote for caseplanID ' + caseplanID + ' Stack' + JSON.stringify(e));
            return res.status(400).json({ message: 'Invalid caseplan id.' });
        }
    },

    // GET a single followUpNote by its subdocument _id. Returns a single-element followUpNotes array.
    getFollowUpNote: function (req, res) {
        var noteID = req.params.noteID;
        if (!noteID) {
            return res.status(400).send({message: 'Missing follow up note id'});
        }

        Caseplan.findOne({'followUpNotes._id': noteID}).lean().exec(function (err, doc) {
            if (err) return res.status(500).send({message: err.message});
            if (!doc) return res.status(404).send({message: 'Follow-up note not found'});

            var matched = (doc.followUpNotes || []).filter(function (n) { return n._id && n._id.toString() === noteID.toString(); });
            return res.json({followUpNotes: matched});
        });
    },

    // Update a single followUpNote subdocument (LINC only)
    updateFollowUpNote: function (req, res) {
        var noteID = req.params.noteID;
        var body = req.body || {};

        if (!noteID) return res.status(400).send({message: 'Missing follow up note id'});

        // enforce LINC-only (explicit clientID check)
        if (!req.user || !req.user.client || !(
            req.user.client.clientID == '6033cd829a349d3909bb8ced' ||
            req.user.client.clientID == '62010b10b84ad802600dcd18' 
             || req.user.client.clientID == '690df9f2f3380f3cf256f0a9'
             || req.user.client.clientID == '682da90d1ce74132461a2525'
        )) {
            return res.status(403).send({message: 'Not allowed to modify follow-up notes for non-LINC clients'});
        }

        var setObj = {};
        if (body.note !== undefined) setObj['followUpNotes.$.note'] = body.note;
        if (body.date !== undefined) setObj['followUpNotes.$.date'] = body.date;
        if (body.createdBy !== undefined) setObj['followUpNotes.$.createdBy'] = body.createdBy;

        if (Object.keys(setObj).length === 0) {
            return res.status(400).send({message: 'No updatable fields provided for follow-up note'});
        }

        Caseplan.findOneAndUpdate({'followUpNotes._id': noteID}, {$set: setObj}, {new: true}).lean().exec(function (err, doc) {
            if (err) return res.status(500).send({message: err.message});
            if (!doc) return res.status(404).send({message: 'Follow-up note not found'});

            var matched = (doc.followUpNotes || []).filter(function (n) { return n._id && n._id.toString() === noteID.toString(); });
            populateCreatorNames({followUpNotes: matched}, req, function (finalDoc) {
                return res.json({followUpNotes: finalDoc.followUpNotes});
            });
        });
    },

    // Delete a single followUpNote subdocument (LINC only)
    deleteFollowUpNote: function (req, res) {
        var noteID = req.params.noteID;
        if (!noteID) return res.status(400).send({message: 'Missing follow up note id'});

        if (!req.user || !req.user.client || !(
            req.user.client.clientID == '6033cd829a349d3909bb8ced' ||
            req.user.client.clientID == '62010b10b84ad802600dcd18' 
             || req.user.client.clientID == '690df9f2f3380f3cf256f0a9'
             || req.user.client.clientID == '682da90d1ce74132461a2525'
        )) {
            return res.status(403).send({message: 'Not allowed to delete follow-up notes for non-LINC clients'});
        }

        Caseplan.findOneAndUpdate({'followUpNotes._id': noteID}, {$pull: {followUpNotes: {_id: noteID}}}, {new: true}).lean().exec(function (err, doc) {
            if (err) return res.status(500).send({message: err.message});
            if (!doc) return res.status(404).send({message: 'Follow-up note not found'});

            populateCreatorNames(doc, req, function (finalDoc) {
                return res.json({followUpNotes: finalDoc.followUpNotes, message: 'Follow-up note deleted'});
            });
        });
    },

    getFollowupLog : function(req, res){
        Caseplan.findOne({"followupLogs._id":mongoose.Types.ObjectId(req.params.logID)},{"followupLogs.$":true},function(err,doc){
            if(err){
                logger.error("Error at getFollowupLog for caseplanID "+req.params.logID+" and ClientID- " + req.session.clientID + ", UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                res.status(400).json({message:errorHandler.getErrorMessage(err)});
            } else {
                res.status(200).json(doc);
            }
        });

    },

    updateFollowupLog : function(req, res){
        var log = req.body;
        Caseplan.findOneAndUpdate({"followupLogs._id":mongoose.Types.ObjectId(req.params.logID)},{$set:{"followupLogs.$":log}},{},function(err,doc){
            if(err){
                logger.error("Error at updateFollowupLog for LogID "+req.params.logID+" and ClientID- " + req.session.clientID + ", UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                res.status(400).json({message:errorHandler.getErrorMessage(err)});
            } else {
                res.status(200).json({message:"Follow-Up Log updated successfully!"});
            }
        });
    },

    deleteFollowupLog : function(req, res){
        Caseplan.findOneAndUpdate({"followupLogs._id":mongoose.Types.ObjectId(req.params.logID)},{$pull:{"followupLogs":{"_id":mongoose.Types.ObjectId(req.params.logID)}}},{},function(err,doc){
            if(err){
                logger.error("Error at deleteFollowupLog for LogID "+req.params.logID+" and ClientID- " + req.session.clientID + ", UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                res.status(400).json({message:errorHandler.getErrorMessage(err)});
            } else {
                res.status(200).json({message:"Follow-Up Log deleted successfully!"});
            }
        });
    },

    downloadCaseplan : function(req,res) {
        const caseplanID = req.params.caseplanID;
        const clientID = req.session.clientID;
        const userID = req.session.userID;
        getCaseplanData(caseplanID).then(function(data) {
            if((data.followupLogs.length === 1) && (Object.keys(data.followupLogs[0]).length === 0)){
                data.followupLogs = [];
            }
            // For LINC clients, replace createdBy ids with names where appropriate
            populateCreatorNames(data, req, function(d) {
                // If aggregation returned no followUpNotes (empty array) try a direct fetch
                // from the Caseplan document to ensure LINC follow-up notes are included.
                if ((!d.followUpNotes || d.followUpNotes.length === 0)) {
                    // Fetch raw followUpNotes subdocuments and merge them (lean)
                    Caseplan.findById(caseplanID).select('followUpNotes').lean().exec(function(err, cpDoc) {
                        if (err || !cpDoc) {
                            // Nothing we can do - return the aggregated result
                            return res.status(200).json(d);
                        }
                        // Normalize the array (ensure it's an array)
                        var rawNotes = Array.isArray(cpDoc.followUpNotes) ? cpDoc.followUpNotes : [];
                        // Map raw notes to expected shape: {_id, createdAt, note, createdBy}
                        var mapped = rawNotes.map(function(n){
                            return {
                                _id: n._id,
                                createdAt: n.createdAt || n.date || null,
                                note: n.note || n.text || '',
                                createdBy: n.createdBy || n.by || null
                            };
                        });
                        // Replace and run populateCreatorNames again to map any createdBy ids to names
                        var withNotes = Object.assign({}, d, { followUpNotes: mapped });
                        populateCreatorNames(withNotes, req, function(finalDocWithNotes) {
                            return res.status(200).json(finalDocWithNotes);
                        });
                    });
                } else {
                    res.status(200).json(d);
                }
            });
        }).catch(function(err){
            logger.error("Error occurred in downloadCaseplan at getCaseplanData caseplanID -"+caseplanID+" for ClientID- " + clientID + " and UserID- " + userID + " Stack" + JSON.stringify(err));
            res.status(400).json({'message':'Something went wrong!'});
        });
    },

    getAllIncidentMangement : function(req,res) {
        Participant.aggregate([
            {
                $match: {
                    clientID: mongoose.Types.ObjectId(req.session.clientID),
                    incidentMgnts:{$ne: [],$exists: true}
                }
            },
            {
                $unwind: {
                    path: "$incidentMgnts",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $group: {
                    _id: {id:"$_id",incidentMgntsID:"$incidentMgnts._id"},
                    created :{"$first":"$incidentMgnts.created"},
                    clientName:{"$first": {$concat: ["$firstname", " ", "$lastname"]}},
                    date: {"$first":"$incidentMgnts.date"},
                    incidentName: {"$first":"$incidentMgnts.incidentName"},
                    typeOfIncident: {"$first":"$incidentMgnts.typeOfIncident"},
                    othertypeOfIncident: {"$first":"$incidentMgnts.othertypeOfIncident"},
                    resolutionSteps: {"$first":"$incidentMgnts.resolutionSteps"},
                }
            },
        ]).exec(function(err, docs){
            if(err){
                logger.error("Error at getAllIncidentMangement for ClientID- " + req.session.clientID + ", UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                res.status(400).json({message:errorHandler.getErrorMessage(err)});
            } else {
                res.status(200).json(docs);
            }
        });
    },

    getParticipantUploadDoc: function (req, res) {
        DocumentMapping.aggregate([
                    {
                        $match: {
                            "clientID": mongoose.Types.ObjectId(req.session.clientID),
                            "category": "demographic"
                        }
                    },
                    {
                        $lookup: {
                            "from": "users",
                            "localField": "createdBy",
                            "foreignField": "_id",
                            "as": "user"
                        }
                    },
                    {
                        $unwind: "$user"
                    },
                {
                    $lookup: {
                        "from" : "participants",
                        "localField" : "participantID",
                        "foreignField" : "_id",
                        "as" : "participant"
                    }
                },
                {
                    $unwind: "$participant"
                },
                    {
                        $group: {
                            _id: "$participantID",
                            "participants": {
                                $push: {
                                    "clientName": {$concat: ["$participant.firstname", " ", "$participant.lastname"]},
                                    "originFileName": "$originFileName",
                                    "fileName": "$fileName",
                                    "fileType": "$fileType",
                                    "uploadedBy": "$user.displayName",
                                    "created": "$created"
                                }
                            },
                            count: {$sum: 1}
                        }
                    },
                    {
                        $sort: {
                            "created": -1
                        }
                    }
                ]
                ).exec(function (err, doc) {
                if (err) {
                    logger.error("Error occurred in getParticipantUploadDoc for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                    res.status(400).json({message: "something went wrong"});
                }
                else {
                    if(!_.isEmpty(doc)){
                        res.status(200).json(doc);
                    }
                    else
                    {
                        res.status(200).json([]);
                    }
                }
            });
    },

    getParticipantDeletedDoc: function (req, res) {
        ActivityQuery.aggregate([{
            $match:{
                "clientID": mongoose.Types.ObjectId(req.session.clientID),
                "subModule" : "demographic",
                "action" : "deleted",
            }
        },
            {
                $lookup: {
                    "from" : "users",
                    "localField" : "userID",
                    "foreignField" : "_id",
                    "as" : "user"
                }
            },
            {
                $unwind: "$user"
            },
            {
                $lookup: {
                    "from" : "participants",
                    "localField" : "participantID",
                    "foreignField" : "_id",
                    "as" : "participant"
                }
            },
            {
                $unwind: "$participant"
            },
             {
                 $project:{
                     "clientName": {$concat: ["$participant.firstname", " ", "$participant.lastname"]},
                     "subModule" :1,
                     "action" : 1,
                     "type" : 1,
                     "fileName":1,
                     // "dateTime":{$dateToString: {format: "%m-%d-%Y", date: "$dateTime"}},
                     "dateTime":1,
                     "updatedBy": {$concat: ["$user.firstName", " ", "$user.lastName"]},
                 }
             }

        ]).exec(function (err, doc) {
            if (err) {
                logger.error("Error occurred in getParticipantDeletedDoc for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                res.status(400).json({message: "something went wrong"});
            }
            else {
                if(!_.isEmpty(doc)){
                    res.status(200).json(doc);
                }
                else
                {
                    res.status(200).json([]);
                }
            }
        });
    }
};

// Create calendar event for cleint contact review
function createCalendarEvent(clientID, userID,type, doc, participant, eventDate, followupEventID, callback) {
    var endTime = new Date(eventDate);
    var todo = new TodoList();
    /*todo._id = followupEventID;*/
    todo.clientID = clientID;
    todo.userID = userID;
    if(type=='Goal') {
        todo.title = "Goal with " + participant.firstname + ' ' + participant.lastname;
        todo.type = "Goals";
    }
    else {
        todo.title = "Follow-up with " + participant.firstname + ' ' + participant.lastname;
        todo.type = "Followup";
    }
    todo.start = eventDate;
    todo.startTime = eventDate;
    todo.end = eventDate;
    todo.endTime = endTime.setMinutes(endTime.getMinutes() + 30);
    todo.created = new Date();
    todo.updated = new Date();
    todo.allDay = false;
    todo.privacy = 'Private';
    todo.groupDateID = followupEventID;
    todo.save(function (err) {
        callback(err, todo.groupDateID);
    });
};

function deleteCalendarEvent(actionPlan, callback) {
     var followupEventID = [];
        followupEventID = actionPlan;
    TodoList.remove({"groupDateID": {$in:followupEventID}}).exec(function (err) {
        callback(err);
    })
};

// Helper: for LINC clients, replace createdBy ids with user display names in known fields
function populateCreatorNames(finalDoc, req, cb) {
    try {
        var isLINC = (req.user && req.user.client && (
            req.user.client.clientID == '6033cd829a349d3909bb8ced' ||
            req.user.client.clientID == '62010b10b84ad802600dcd18' 
             || req.user.client.clientID == '690df9f2f3380f3cf256f0a9'
             || req.user.client.clientID == '682da90d1ce74132461a2525'
        ));
        if (!isLINC || !finalDoc) return cb(finalDoc);

        var ids = [];
        function pushId(v) {
            if (!v) return;
            try { ids.push((v && v.toString) ? v.toString() : v); } catch (e) { /* ignore */ }
        }

        // top-level createdBy
        pushId(finalDoc.createdBy);

        // helper to collect from arrays
        ['cplanGoals','actionPlans','financialNeeds','sltPlans','followUpNotes'].forEach(function(arrName){
            if (Array.isArray(finalDoc[arrName])) {
                finalDoc[arrName].forEach(function(item){ if (item && item.createdBy) pushId(item.createdBy); });
            }
        });

        // de-dupe and convert to ObjectId array
        ids = Array.from(new Set(ids)).map(function(i){ return i; }).filter(Boolean);
        var userIds = ids.map(function(i){ try { return mongoose.Types.ObjectId(i); } catch(e){ return null; } }).filter(Boolean);
        if (userIds.length === 0) return cb(finalDoc);

        mongoose.model('User').find({_id: {$in: userIds}}, {firstName:1, lastName:1}).lean().exec(function(errUsers, users){
            var nameMap = {};
            if (!errUsers && Array.isArray(users)) {
                users.forEach(function(u){ if (u && u._id) nameMap[u._id.toString()] = ((u.firstName||'') + ' ' + (u.lastName||'')).trim(); });
            }

            // replace createdBy in known arrays
            ['cplanGoals','actionPlans','financialNeeds','sltPlans','followUpNotes'].forEach(function(arrName){
                if (Array.isArray(finalDoc[arrName])) {
                    finalDoc[arrName] = finalDoc[arrName].map(function(item){
                        if (!item) return item;
                        var cbVal = item.createdBy;
                        try { cbVal = (cbVal && cbVal.toString) ? cbVal.toString() : cbVal; } catch(e) {}
                        if (cbVal && nameMap[cbVal]) {
                            item.createdBy = nameMap[cbVal];
                        }
                        return item;
                    });
                }
            });

            // top-level
            if (finalDoc.createdBy) {
                try { var cbk = (finalDoc.createdBy && finalDoc.createdBy.toString) ? finalDoc.createdBy.toString() : finalDoc.createdBy; if (nameMap[cbk]) finalDoc.createdBy = nameMap[cbk]; } catch(e) {}
            }

            return cb(finalDoc);
        });
    } catch (e) {
        return cb(finalDoc);
    }
}


function getCaseplanData(caseplanID) {
    return new Promise(function (resolve, reject) {
        Caseplan.aggregate([
            {
                $match: {
                    _id : mongoose.Types.ObjectId(caseplanID)
                }
            },
            {
                $lookup: {
                    "from" : "participants",
                    "localField" : "participantID",
                    "foreignField" : "_id",
                    "as" : "participant"
                }
            },
            {
                $unwind: "$participant"
            },
            {
                $project: {
                    participantID : 1,
                    participantName : {$concat : ["$participant.firstname", " " ,"$participant.lastname"]},
                    creationDate :1,
                    directServices:1,
                    otherDirectServices:1,
                    followupLogs : 1,
                    followUpNotes: 1,
                    financialNeeds : 1,
                    sltNeeds : 1,
                    sltPlans : 1,
                    actionPlans : 1,
                    sasComments : 1,
                    cicConcerns :1,
                    cicResponse :1,
                    isFinSupportReq : 1,
                    rpoComments :1,
                    participantIDNumber : "$participant.participantIDNumber",
                    participantStatus: "$participant.isActive",
                    birthdate : "$participant.birthdate",
                    assignedTo : { $arrayElemAt: [ "$participant.assignedTo", -1 ] },
                    admitDate: "$participant.admitDate",
                    dischargeDate: "$participant.dischargeDate",
                    cplanGoals:1
                }
            },
            {
                $lookup: {
                    "from": "idservices",
                    "localField": "otherDirectServices",
                    "foreignField": "_id",
                    "as": "otherDirectServices"
                }
            },
            {
                $unwind: {
                    path: "$cplanGoals",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $lookup: {
                    "from": "goals",
                    "localField": "cplanGoals.goalID",
                    "foreignField": "_id",
                    "as": "goal"
                }
            },
            {
                $unwind: {
                    path: "$goal",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $lookup: {
                    "from": "assignmentstatuses",
                    "localField": "cplanGoals.outcomeID",
                    "foreignField": "_id",
                    "as": "outcome"
                }
            },
            {
                $unwind: {
                    path: "$outcome",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $group: {
                    _id: "$_id",
                    participantID: {"$first": "$participantID"},
                    participantName : {"$first": "$participantName"},
                    creationDate: {"$first": "$creationDate"},
                    directServices: {"$first": "$directServices"},
                    otherDirectServices: {"$first": "$otherDirectServices.iDServiceDesc"},
                    followupLogs : {"$first": "$followupLogs"},
                    followUpNotes: {
                        "$push": {
                            "_id": { $ifNull:["$followUpNotes._id", null]},
                            "createdAt": "$followUpNotes.createdAt",
                            "note": "$followUpNotes.note",
                            "createdBy": { $ifNull: [ { $concat: ["$noteUser.firstName", " ", "$noteUser.lastName"] }, ""] }
                        }
                    },
                    financialNeeds: {"$first": "$financialNeeds"},
                    sltNeeds: {"$first": "$sltNeeds"},
                    sltPlans: {"$first": "$sltPlans"},
                    actionPlans: {"$first": "$actionPlans"},
                    sasComments: {"$first": "$sasComments"},
                    cicConcerns: {"$first": "$cicConcerns"},
                    cicResponse: {"$first": "$cicResponse"},
                    isFinSupportReq: {"$first": "$isFinSupportReq"},
                    rpoComments: {"$first": "$rpoComments"},
                    participantIDNumber: {"$first": "$participantIDNumber"},
                    participantStatus: {"$first": "$participantStatus"},
                    birthdate: {"$first": "$birthdate"},
                    assignedTo: {"$first": "$assignedTo"},
                    admitDate: {"$first": "$admitDate"},
                    dischargeDate: {"$first": "$dischargeDate"},
                    cplanGoals: {
                        $push: {
                            Goal: "$goal.goalDesc",
                            Outcome: "$outcome.assignmentstatusDesc",
                            Number:{$ifNull: ["$cplanGoals.timelineNumber", ""]},
                            Timeline: {$ifNull: ["$cplanGoals.timeline", ""]},
                            Date:{
                                $ifNull: [{
                                    $dateToString: {
                                        format: "%m/%d/%Y",
                                        date: "$cplanGoals.timelineDate"
                                    }
                                }, ""]
                            },
                            Measurables:{$ifNull: ["$cplanGoals.measurables", ""]}
                        }
                    }

                }
            },
            {
                $lookup: {
                    "from" : "users",
                    "localField" : "assignedTo.userID",
                    "foreignField" : "_id",
                    "as" : "user"
                }
            },
            {
                $unwind: {
                    path : "$user",
                    preserveNullAndEmptyArrays : true
                }
            },
            {
                $project: {
                    participantID : 1,
                    participantName: 1,
                    creationDate :1,
                    directServices:1,
                    otherDirectServices:1,
                    followupLogs : 1,
                    followUpNotes: 1,
                    financialNeeds : 1,
                    sltNeeds : 1,
                    sltPlans : 1,
                    actionPlans : 1,
                    cplanGoals:{$cond:
                            {
                                if: {$eq: ["$cplanGoals", [{"Number" : "", "Timeline" : "", "Date" : "","Measurables":""}]]}, then: [], else: "$cplanGoals"
                            }
                    },
                    sasComments : 1,
                    cicConcerns :1,
                    cicResponse :1,
                    isFinSupportReq : 1,
                    rpoComments :1,
                    participantIDNumber : 1,
                    participantStatus: 1,
                    birthdate: 1,
                    assignedTo: {$concat: ["$user.firstName", " ", "$user.lastName"]},
                    admitDate: 1,
                    dischargeDate: 1,
                    timeSpent:1,
                    "sltable": {
                        $map: {
                            "input": "$sltPlans",
                            "as": "sltPlans",
                            "in": {
                                "Problem Area/Barrier": {$ifNull: ["$$sltPlans.problem", ""]},
                                "Goal ": {$ifNull: ["$$sltPlans.goal", ""]},
                                "S/T Action Plan/Intervention": {$ifNull: ["$$sltPlans.stPlan", ""]},
                                "Time Line": {$ifNull: ["$$sltPlans.stTimeline", ""]},
                                "Result": {$ifNull: ["$$sltPlans.stResult", ""]},
                                "Follow up date": {
                                    $ifNull: [{
                                        $dateToString: {
                                            format: "%m/%d/%Y",
                                            date: "$$sltPlans.stfuDate"
                                        }
                                    }, ""]
                                },
                                "Follow up Comments": {$ifNull: ["$$sltPlans.stfuComments", ""]},
                                "L/T Action Plan/Intervention": {$ifNull: ["$$sltPlans.ltPlan", ""]},
                                "Time Line ": {$ifNull: ["$$sltPlans.ltTimeline", ""]},
                                "Result ": {$ifNull: ["$$sltPlans.ltResult", ""]},
                                "Follow up date ": {
                                    $ifNull: [{
                                        $dateToString: {
                                            format: "%m/%d/%Y",
                                            date: "$$sltPlans.ltfuDate"
                                        }
                                    }, ""]
                                },
                                "Follow up Comments ": {$ifNull: ["$$sltPlans.ltfuComments", ""]},
                            }
                        }
                    },
                    "actiontable": {
                        $map: {
                            "input": "$actionPlans",
                            "as": "actionPlans",
                            "in": {
                                "Need": {$ifNull: ["$$actionPlans.need", ""]},
                                "Action": {$ifNull: ["$$actionPlans.action", ""]},
                                "Comments": {$ifNull: ["$$actionPlans.comments", ""]},
                                "Follow up date": {
                                    $ifNull: [{
                                        $dateToString: {
                                            format: "%m/%d/%Y",
                                            date: "$$actionPlans.fuDate"
                                        }
                                    }, ""]
                                },
                                "Follow up Notes": {$ifNull: ["$$actionPlans.fuNotes", ""]},
                            }
                        }
                    },
                    "financial": {
                        $map: {
                            "input": "$financialNeeds",
                            "as": "financialNeeds",
                            "in": {
                                "Amount Needed": {$ifNull: ["$$financialNeeds.amountNeed", ""]},
                                "Reason": {$ifNull: ["$$financialNeeds.reason", ""]},
                                "Source": {$ifNull: ["$$financialNeeds.source", ""]},
                                "Date": {
                                    $ifNull: [{
                                        $dateToString: {
                                            format: "%m/%d/%Y",
                                            date: "$$financialNeeds.date"
                                        }
                                    }, ""]
                                }
                            }
                        }
                    },
                }
            },
            {
                $unwind: {
                    path : "$followupLogs",
                    preserveNullAndEmptyArrays : true
                }
            },
            {
                $lookup: {
                    "from" : "users",
                    "localField" : "followupLogs.user",
                    "foreignField" : "_id",
                    "as" : "logUser"
                }
            },
            {
                $unwind: {
                    path : "$logUser",
                    preserveNullAndEmptyArrays : true
                }
            },
            {
                $group: {
                    _id: "$_id",
                    participantID: {"$first": {$ifNull: ["$participantID", ""]}},
                    participantName: {"$first": {$ifNull: ["$participantName", ""]}},
                    creationDate: {"$first": {$ifNull: ["$creationDate", ""]}},
                    directServices: {"$first": {$ifNull: ["$directServices", ""]}},
                    otherDirectServices: {"$first": {$ifNull: ["$otherDirectServices", ""]}},
                    financialNeeds: {"$first": {$ifNull: ["$financialNeeds", ""]}},
                    sltNeeds: {"$first": {$ifNull: ["$sltNeeds", ""]}},
                    sltPlans: {"$first": {$ifNull: ["$sltPlans", ""]}},
                    sltable: {"$first": {$ifNull: ["$sltable", ""]}},
                    financial: {"$first": {$ifNull: ["$financial", ""]}},
                    followuptable: {"$first": {$ifNull: ["$financial", ""]}},
                    actiontable: {"$first": {$ifNull: ["$actiontable", ""]}},
                    actionPlans: {"$first": {$ifNull: ["$actionPlans", ""]}},
                    sasComments: {"$first": {$ifNull: ["$sasComments", ""]}},
                    cicConcerns: {"$first": {$ifNull: ["$cicConcerns", ""]}},
                    cicResponse: {"$first": {$ifNull: ["$cicResponse", ""]}},
                    isFinSupportReq: {"$first": {$ifNull: ["$isFinSupportReq", ""]}},
                    rpoComments:  {"$first": {$ifNull: ["$rpoComments", ""]}},
                    participantIDNumber: {"$first": {$ifNull: ["$participantIDNumber", ""]}},
                    participantStatus: {"$first": {$ifNull: ["$participantStatus", ""]}},
                    birthdate: {"$first": {$ifNull: ["$birthdate", ""]}},
                    assignedTo: {"$first": {$ifNull: ["$assignedTo", ""]}},
                    followupLogs: {
                        "$push": {
                            "_id": { $ifNull:["$followupLogs._id", null]},
                            "date": "$followupLogs.date",
                            "user": {$concat: ["$logUser.firstName", " ", "$logUser.lastName"]},
                            "reason": "$followupLogs.reason",
                            "action": "$followupLogs.action"
                        }
                    },
                    admitDate: {"$first": {$ifNull: ["$admitDate", ""]}},
                    dischargeDate: {"$first": {$ifNull: ["$dischargeDate", ""]}},
                    timeSpent:{"$first": {$ifNull: ["$timeSpent", ""]}},
                    cplanGoals: {"$first": {$ifNull: ["$cplanGoals", ""]}}
                }
            },
            {
                $project: {
                    participantID: 1,
                    participantName: 1,
                    creationDate: 1,
                    directServices: 1,
                    otherDirectServices: 1,
                    followupLogs: {$filter: {
                            input: '$followupLogs',
                            as: 'followupLogs',
                            cond: {$ne: ['$$followupLogs._id', null]}
                        }},
                    financialNeeds: 1,
                    sltNeeds: 1,
                    sltable: 1,
                    actiontable: 1,
                    cplanGoals:1,
                    sasComments: 1,
                    cicConcerns: 1,
                    cicResponse: 1,
                    rpoComments: 1,
                    participantIDNumber: 1,
                    participantStatus: 1,
                    birthdate: 1,
                    "assignedTo": {$ifNull: ["$assignedTo", ""]},
                    admitDate: 1,
                    dischargeDate: 1,
                    timeSpent:1,
                    "financialtable": {$cond: [{$not: ["$isFinSupportReq"]}, [], "$financial"]},
                }
            },
            {
                $project: {
                    participantID: 1,
                    participantName: 1,
                    creationDate: 1,
                    directServices: 1,
                    otherDirectServices: 1,
                    followupLogs: 1,
                    followUpNotes: {$filter: {
                            input: '$followUpNotes',
                            as: 'followUpNotes',
                            cond: {$ne: ['$$followUpNotes._id', null]}
                        }},
                    financialNeeds: 1,
                    sltNeeds: 1,
                    sltable: 1,
                    actiontable: 1,
                    cplanGoals:1,
                    sasComments: 1,
                    cicConcerns: 1,
                    cicResponse: 1,
                    rpoComments: 1,
                    participantIDNumber: 1,
                    participantStatus: 1,
                    birthdate: 1,
                    "assignedTo": 1,
                    admitDate: 1,
                    dischargeDate: 1,
                    timeSpent:1,
                    "financialtable": 1,
                    "followuptable": {
                        $map: {
                            "input": "$followupLogs",
                            "as": "followupLogs",
                            "in": {
                                "Date": {
                                    $ifNull: [{
                                        $dateToString: {
                                            format: "%m/%d/%Y",
                                            date: "$$followupLogs.date"
                                        }
                                    }, ""]
                                },
                                "User": {$ifNull: ["$$followupLogs.user", ""]},
                                "Reason": {$ifNull: ["$$followupLogs.reason", ""]},
                                "Action": {$ifNull: ["$$followupLogs.action", ""]}
                            }
                        }
                    },
                }
            }

        ]).exec(function(err, doc){
            if(err){
                reject(err);
            } else {
                resolve(doc[0]);
            }
        });
    });
}