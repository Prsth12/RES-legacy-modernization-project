var _                   = require('lodash'),
    errorHandler        = require('../errors.server.controller.js'),
    errors              = require('../../errors'),
    mongoose            = require('mongoose'),
    Participant         = mongoose.model('Participant'),
    Client              = mongoose.model('Client'),
    Race                = mongoose.model('Race'),
    Region              = mongoose.model('Region'),
    MaritalStatus       = mongoose.model('MaritalStatus'),
    NativeLanguage      = mongoose.model('NativeLanguage'),
    Assessment          = mongoose.model('Assessment'),
    Gender              = mongoose.model('Gender'),
    User                = mongoose.model('User'),
    AssignmentStatus    = mongoose.model('AssignmentStatus'),
    HashMap             = require("hashmap"),
    fs                  = require("fs"),
    multiparty          = require("multiparty"),
    excel               = require("exceljs"),
    XLSX                = require("xlsx"),
    async               = require("async"),
    path                = require("path"),
    DocumentMapping     = mongoose.model('DocumentMapping'),
    multer              = require('multer'),
    upload              = multer({ dest: './images/participants/' }),
    logger              = require("../../logger"),
    Attendance          = mongoose.model('Attendance'),
    mailer 				= require('../email.server.controller.js'),
    TodoList            = mongoose.model('TodoList'),
    ObjectID            = require('mongodb').ObjectID,
    Activity            = require('../activity.server.controller'),
    RegionHistory       = mongoose.model('RegionHistory'),
    SkillsSet           = mongoose.model('SkillsSet');


module.exports = {

    checkParticipantCount:function(req,res){
        participantStatistics(req.session.clientID,function(err,stat) {
            if (err) {
                logger.error('Error at checkParticipantCount participantStatistics for clientID '+req.session.clientID+' '+JSON.stringify(err));
                res.status(400).json({"status": "error", "message": "Not able to get available clients count"});
            } else {
                if (stat <= 0) {
                    res.status(400).json({"status": "error","message": "Please upgrade your plan to add client"});
                }else{
                    res.status(200).json({"status": "success","message": ""});
                }
            }
        });
    },
    addParticipant : function (req, res, next) {
        var clientID = req.session.clientID,
            userID = req.session.userID,
            bodyData = req.body;

        if(bodyData.insuranceCarrier == ''){
            bodyData.insuranceCarrier = undefined;
        }
        async.waterfall([
            // To check count of participants
            function checkParticipantsCount(callback) {
                participantStatistics(clientID, function (err, stat) {
                    if (err) {
                        logger.error('Error at addParticipant participantStatistics for clientID ' + clientID + ' ' + JSON.stringify(err));
                        res.status(400).json({
                            "status": "error",
                            "message": "Not able to get available clients count"
                        });
                    } else {
                        if (stat > 0) {
                            callback(null, stat);
                        } else {
                            res.status(400).json({"message": "Upgrade your plan to add more clients"});
                        }
                    }
                });
            },
            // To add participant
            function addParticipant(stat, callback) {
                if (stat > 0) {
                    var participant = new Participant(bodyData);
                    participant.created = new Date();
                    participant.clientID = clientID;
                    participant.createdBy = userID;
                    participant.updated = participant.created;
                    participant.updatedBy = participant.createdBy;
                    participant.statusChangeDate = new Date();
                    if(participant.hasDependents && (!_.isEmpty(participant.dependents))){
                        _.forEach(participant.dependents , function(dependent){
                            if (dependent.hasLitigation && (!_.isEmpty(dependent.litigations))) {
                                dependent.litigationEventID = new ObjectID();
                            }
                        })
                    }
                    if(req.session.federalValidation && !_.isEmpty(bodyData.state_federal)){
                        Participant.findOne({
                            clientID: mongoose.Types.ObjectId(req.session.clientID),
                            "state_federal" : bodyData.state_federal
                        }).exec(function (err, doc) {
                            if (err) {
                                logger.error("Error occurred during find existsing state federal inside participant" + clientID + ' ' + JSON.stringify(err));
                                callback(err, null);
                            } else {
                                if (!_.isEmpty(doc)) {
                                    res.json({"message":"Already state federal exists"});
                                } else{
                                    participant.save(function (err, doc) {
                                        if (err) {
                                            logger.error('Error at addParticipant save for clientID ' + clientID + ' ' + JSON.stringify(err));
                                            if ((err.code == 11000) || (err.code == 11001)) {
                                                res.status(200).json({"message": "Already exists"});
                                            } else {
                                                res.status(400).json({"message": "Unable to add participant"});
                                            }
                                        } else {
                                            Activity.logStatus(clientID, userID, participant._id, participant._id, participant.isActive == true ? 'Active' : 'Inactive', "Client", "Demographic", "added");
                                            var sameRegion = true;
                                            if(req.session.choosedRegion && (req.session.choosedRegion.indexOf(req.body.region) > -1 == false && req.session.choosedRegion.indexOf('All') > -1 == false)){
                                                sameRegion = false;
                                            }
                                            res.status(200).json({"message": 'success', participantID: participant._id, sameRegion: sameRegion });
                                            callback(null, participant);
                                        }
                                    });
                                }
                            }
                        })
                    } else if (req.session.ClientNumbRefID && !_.isEmpty(bodyData.participantIDNumber)) {
                            Participant.findOne({
                                clientID: mongoose.Types.ObjectId(req.session.clientID),
                                "participantIDNumber": bodyData.participantIDNumber
                            }).exec(function (err, doc) {
                                if (err) {
                                    logger.error("Error occurred during find existsing client ID inside participant" + clientID + ' ' + JSON.stringify(err));
                                    callback(err, null);
                                } else {
                                    if (!_.isEmpty(doc)) {
                                        res.json({"message": "Already client ID exists"});
                                    } else {
                                        participant.save(function (err, doc) {
                                            if (err) {
                                                logger.error('Error at addParticipant save for clientID ' + clientID + ' ' + JSON.stringify(err));
                                                if ((err.code == 11000) || (err.code == 11001)) {
                                                    res.status(200).json({"message": "Already exists"});
                                                } else {
                                                    res.status(400).json({"message": "Unable to add participant"});
                                                }
                                            } else {
                                                Activity.logStatus(clientID, userID, participant._id, participant._id, participant.isActive == true ? 'Active' : 'Inactive', "Client", "Demographic", "added");
                                                var sameRegion = true;
                                                if (req.session.choosedRegion && (req.session.choosedRegion.indexOf(req.body.region) > -1 == false && req.session.choosedRegion.indexOf('All') > -1 == false)) {
                                                    sameRegion = false;
                                                }
                                                res.status(200).json({
                                                    "message": 'success',
                                                    participantID: participant._id,
                                                    sameRegion: sameRegion
                                                });
                                                callback(null, participant);
                                            }
                                        });
                                    }
                                }
                            })
                        } else{
                            participant.save(function (err, doc) {
                                if (err) {
                                    logger.error('Error at addParticipant save for clientID ' + clientID + ' ' + JSON.stringify(err));
                                    if ((err.code == 11000) || (err.code == 11001)) {
                                        res.status(200).json({"message": "Already exists"});
                                    } else {
                                        res.status(400).json({"message": "Unable to add participant"});
                                    }
                                } else {
                                    Activity.logStatus(clientID, userID, participant._id, participant._id, participant.isActive == true ? 'Active' : 'Inactive', "Client", "Demographic", "added");
                                    var sameRegion = true;
                                    if(req.session.choosedRegion && (req.session.choosedRegion.indexOf(req.body.region) > -1 == false && req.session.choosedRegion.indexOf('All') > -1 == false)){
                                        sameRegion = false;
                                    }
                                    res.status(200).json({"message": 'success', participantID: participant._id, sameRegion: sameRegion });
                                    callback(null, participant);

                                }
                            });
                        }
                } else {
                    res.status(400).json({"message": "Upgrade your plan to add more clients"});
                }
            },
            // add calendar events by court dates
            function addCalendarEvent(prcntDetail, callback) {
                var assignedToAry = [],
                    eventsArr = [];

                if(prcntDetail.hasDependents && (!_.isEmpty(prcntDetail.dependents))){
                    _.forEach(prcntDetail.dependents , function(dependent, index){
                        if (dependent.hasLitigation && !_.isEmpty(dependent.litigations)) {
                            _.forEach(dependent.litigations, function (cdate) {
                                if (cdate.courtDate) {
                                    createCalendarEvent(clientID, userID, prcntDetail, dependent.dependentName, dependent.litigationEventID, cdate.courtDate, function (err, cal) {
                                        if (err) {
                                            logger.error("Error during createCalendarEvent function in addParticipant ClientID- " + clientID + " and UserID- " + userID + " Stack" + JSON.stringify(err));
                                        } else {
                                            eventsArr.push(cal);
                                        }
                                    });
                                }
                            });
                        }
                        if((prcntDetail.dependents.length -1) == index){
                            if (!_.isEmpty(eventsArr)) {
                                TodoList.insertMany(eventsArr, function (err, doc) {
                                    if (err) {
                                        logger.error("Error during Todolist insertmany function in addParticipant ClientID- " + clientID + " and UserID- " + userID + " Stack" + JSON.stringify(err));
                                    }
                                });
                            }
                        }
                    })
                }

                _.forEach(prcntDetail.assignedTo, function (user) {
                    if (user.userID) {
                        assignedToAry.push(mongoose.Types.ObjectId(user.userID))
                    }
                });

                if (!_.isEmpty(assignedToAry)) {
                    var prcntInfo = {
                        firstname: prcntDetail.firstname,
                        lastname: prcntDetail.lastname,
                        state_federal: prcntDetail.state_federal,
                        isActive: prcntDetail.isActive,
                        assignedToAry: assignedToAry
                    };
                    assignedToUsersEmail(clientID, prcntInfo, function (err, usersList) {
                        if (err) {
                            logger.error('Error at addParticipant- email for assignedTo for clientID ' + clientID + ' ' + JSON.stringify(err));
                        }
                    });
                }
            }
        ], function (err, result) {
            if (err) {
                logger.error('Error at addParticipant save for clientID ' + clientID + ' ' + JSON.stringify(err));
            }
        });
    },

    viewParticipants : function (req, res) {
        Participant.find(req.matchCondObj,{firstname:1, lastname:1, birthdate: 1, isActive: 1}).exec(function (err, participants) {
            if (err) {
                logger.error('Error at viewParticipants for clientID '+req.session.clientID+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(participants);
            }
        });
    },

    ParticipantsWithAssessmentRecords: function (req, res) {
        Participant.aggregate([

            {
                $match: {
                    $and: [req.matchCondObj, {"assessments": {$ne: []}}]
                }
            },
            {
                $unwind: "$assessments"
            },
            {
                $match: {
                    "assessments.status": "Completed"
                }
            },
            {
                $group:{
                    "_id":"$_id",
                    "firstname": {"$first": "$firstname"},
                     "lastname": {"$first": "$lastname"},
                     "birthdate": {"$first": "$birthdate"},
                     "isActive": {"$first": "$isActive"},
                }
            },
            {
                $project: {
                    "Client Name": {$concat: ["$firstname", " ", "$lastname"]},
                    firstname: 1,
                    lastname: 1,
                    birthdate: 1,
                    isActive: 1
                }
            },
            {
                $sort: {
                    "Client Name":1
                }
            }
        ]).exec(function (err, participants) {
            if (err) {
                logger.error('Error at ParticipantsWithAssessmentRecords for clientID ' + req.session.clientID + ' ' + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(participants);
            }
        })
    },


    getActiveParticipants : function (req, res) {
        req.matchCondObj["isActive"]=true;
        Participant.find(req.matchCondObj,{firstname:1, lastname:1, birthdate: 1, addresses: 1}).exec(function (err, participants) {
            if (err) {
                logger.error('Error at getActiveParticipants for clientID '+req.session.clientID+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(participants);
            }
        });
    },

    getActiveServiceParticipants : function (req, res) {
        req.matchCondObj["isActive"]=true;
        if (req.matchCondObj["region"]) {
            req.matchCondObj["serviceRegions"] = req.matchCondObj["region"];
            delete req.matchCondObj["region"];
        }
        Participant.find(req.matchCondObj,{firstname:1, lastname:1, birthdate: 1,state_federal: 1, addresses: 1}).exec(function (err, participants) {
            if (err) {
                logger.error('Error at getActiveServiceParticipants for clientID '+req.session.clientID+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(participants);
            }
        });
    },

    getParticipants: function (req, res, next) {
        var dataTableParams = JSON.parse(req.params.draw);
        var matchOBJ = {};
        var coulmnFilterData = [];
        var searchFilterData = [];

        //To generate match condotion for column filter search
        dataTableParams.columns.forEach(function (column) {
            var tempOBJ = {};
            if (column.name && column.search.value) {
                if (column.search.value == 'true' || column.search.value == 'false') {
                    tempOBJ[column.name] = column.search.value == 'true' ? true : false;
                } else {
                    tempOBJ[column.name] = {
                        "$regex": column.search.value.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&'),
                        "$options": "i"
                    }
                }
                coulmnFilterData.push(tempOBJ);
            }
            tempOBJ = {};
            if (column.name && dataTableParams.search.value && dataTableParams.search.value != 'NULL') {
                if(column.name == 'isActive'){
                    if('active'.indexOf(dataTableParams.search.value.toLowerCase()) !== -1){
                        tempOBJ[column.name] = {
                            "$eq": true
                        };
                        searchFilterData.push(tempOBJ);
                    }
                    if('inactive'.indexOf(dataTableParams.search.value.toLowerCase()) !== -1){
                        tempOBJ = {};
                        tempOBJ[column.name] = {
                            "$eq": false
                        };
                        searchFilterData.push(tempOBJ);
                    }
                } else {
                    tempOBJ[column.name] = {
                        "$regex": dataTableParams.search.value.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&'),
                        "$options": "i"
                    };
                    searchFilterData.push(tempOBJ);
                }
            }
        });
        if (!_.isEmpty(searchFilterData)) {
            matchOBJ["$or"] = searchFilterData;
        }
        if (!_.isEmpty(coulmnFilterData)) {
            matchOBJ["$and"] = coulmnFilterData;
        }

        if (req.params.isExcel == 'false') {
            async.waterfall([
                function (getParticipantsCount) {
                    Participant.count({clientID: mongoose.Types.ObjectId(req.session.clientID)}).exec(function (err, totalCount) {
                        getParticipantsCount(err, totalCount);
                    })
                },
                function (totalCount, getParticipants) {
                    getParticipantsInfo(req.matchCondObj, matchOBJ, dataTableParams, false, function (err, data) {
                        if (err) {
                            logger.error("Error on getParticipants IF - excel is false block  for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                            getParticipants(err, null);
                        } else {
                            if (req.session.ClientNumbRefID) {
                                _.forEach(data, function (doc) {
                                    if (_.isEmpty(doc.participantIDNumber)) {
                                        doc.participantIDNumber = doc._id;
                                    }
                                });
                                var out = {};
                                out.draw = dataTableParams.draw;
                                out.recordsTotal = totalCount;
                                out.recordsFiltered = _.isEmpty(data) ? 0 : data[0].recordsFiltered;
                                out.data = data;
                                res.status(200).json(out);
                            } else {
                                var out = {};
                                out.draw = dataTableParams.draw;
                                out.recordsTotal = totalCount;
                                out.recordsFiltered = _.isEmpty(data) ? 0 : data[0].recordsFiltered;
                                out.data = data;
                                res.status(200).json(out);
                            }
                        }
                    });
                }
            ], function (err, result) {
                if (err) {
                    res.status(400).json({message: "Something went wrong"});
                }
            });
        } else {
            getParticipantsInfo(req.matchCondObj, matchOBJ, dataTableParams, true, function (err, data) {
                if (err) {
                    logger.error("Error on getParticipants ELSE - excel is true block  for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                    res.status(400).json({message: "Something went wrong"});
                } else {
                    if (req.session.ClientNumbRefID) {
                        _.forEach(data, function (doc) {
                            if (_.isEmpty(doc.participantIDNumber)) {
                                doc.participantIDNumber = doc._id;
                            }
                        });
                        res.status(200).json({
                            data: data, header: {
                                firstname: "First Name",
                                lastname: "Last Name",
                                participantIDNumber: "Client ID",
                                ssn: "SSN",
                                birthdate: "Birth Date",
                                state_federal: "State/Federal ID",
                                maritalstatus: "Marital Status",
                                region: "Home Region",
                                serviceRegions: "Service Regions",
                                isActive: "Status",
                                statusChangeDate: "Status Date",
                                assignedTo: "Assigned To",
                                redFlag: "redFlag",
                                created: "Created Date"
                            }
                        });
                    } else {
                        res.status(200).json({
                            data: data, header: {
                                firstname: "First Name",
                                lastname: "Last Name",
                                participantIDNumber: "Client ID",
                                ssn: "SSN",
                                birthdate: "Birth Date",
                                state_federal: "State/Federal ID",
                                maritalstatus: "Marital Status",
                                region: "Home Region",
                                serviceRegions: "Service Regions",
                                isActive: "Status",
                                statusChangeDate: "Status Date",
                                assignedTo: "Assigned To",
                                redFlag: "redFlag",
                                created: "Created Date"
                            }
                        });
                    }
                }
            });
        }
    },

    deleteParticipant : function (req, res) {
        async.waterfall([
            // to get participant details
            function getParticipant(callback) {
                Participant.aggregate([
                    {
                        $match: {
                            "_id": mongoose.Types.ObjectId(req.params.participantID)
                        }
                    },
                    {
                        $project: {
                            dependents: 1,
                            assessments: {$slice: ["$assessments", 1]},
                            assignments: {$slice: ["$assignments", 1]},
                            caseMgntReviews: {$slice: ["$caseMgntReviews", 1]},
                            custodyreviews: {$slice: ["$custodyreviews", 1]},
                            inmateprograms: {$slice: ["$inmateprograms", 1]},
                            programreviews: {$slice: ["$programreviews", 1]}
                        }
                    },
                    {
                        $lookup: {
                            "from": "attendances",
                            "localField": "_id",
                            "foreignField": "participant",
                            "as": "attendances"
                        }
                    },
                    {
                        $project: {
                            dependents: 1,
                            assessments: 1,
                            assignments: 1,
                            caseMgntReviews: 1,
                            custodyreviews: 1,
                            inmateprograms: 1,
                            programreviews: 1,
                            attendances: {$slice: ["$attendances", 1]}
                        }
                    },
                    {
                        $lookup: {
                            "from": "caseplans",
                            "localField": "_id",
                            "foreignField": "participantID",
                            "as": "caseplans"
                        }
                    },
                    {
                        $project: {
                            dependents: 1,
                            assessments: 1,
                            assignments: 1,
                            caseMgntReviews: 1,
                            custodyreviews: 1,
                            inmateprograms: 1,
                            programreviews: 1,
                            attendances: 1,
                            caseplans: {$slice: ["$caseplans", 1]}
                        }
                    },
                    {
                        $lookup: {
                            "from": "documentmappings",
                            "localField": "_id",
                            "foreignField": "participantID",
                            "as": "documentmappings"
                        }
                    },
                    {
                        $project: {
                            dependents: 1,
                            assessments: 1,
                            assignments: 1,
                            caseMgntReviews: 1,
                            custodyreviews: 1,
                            inmateprograms: 1,
                            programreviews: 1,
                            attendances: 1,
                            caseplans: 1,
                            documentmappings: {$slice: ["$documentmappings", 1]}
                        }
                    },
                    {
                        $lookup: {
                            "from": "needanalyses",
                            "localField": "_id",
                            "foreignField": "participantID",
                            "as": "needanalyses"
                        }
                    },
                    {
                        $project: {
                            dependents: 1,
                            assessments: 1,
                            assignments: 1,
                            caseMgntReviews: 1,
                            custodyreviews: 1,
                            inmateprograms: 1,
                            programreviews: 1,
                            attendances: 1,
                            caseplans: 1,
                            documentmappings: 1,
                            needanalyses: {$slice: ["$needanalyses", 1]}
                        }
                    },
                    {
                        $lookup: {
                            "from": "riskanalyses",
                            "localField": "_id",
                            "foreignField": "participantID",
                            "as": "riskanalyses"
                        }
                    },
                    {
                        $project: {
                            dependents: 1,
                            assessments: 1,
                            assignments: 1,
                            caseMgntReviews: 1,
                            custodyreviews: 1,
                            inmateprograms: 1,
                            programreviews: 1,
                            attendances: 1,
                            caseplans: 1,
                            documentmappings: 1,
                            needanalyses: 1,
                            riskanalyses: {$slice: ["$riskanalyses", 1]}
                        }
                    },
                    {
                        $lookup: {
                            "from": "rnranalyses",
                            "localField": "_id",
                            "foreignField": "participantID",
                            "as": "rnranalyses"
                        }
                    },
                    {
                        $project: {
                            dependents: 1,
                            assessments: 1,
                            assignments: 1,
                            caseMgntReviews: 1,
                            custodyreviews: 1,
                            inmateprograms: 1,
                            programreviews: 1,
                            attendances: 1,
                            caseplans: 1,
                            documentmappings: 1,
                            needanalyses: 1,
                            riskanalyses: 1,
                            rnranalyses: {$slice: ["$rnranalyses", 1]}
                        }
                    },
                    {
                        $lookup: {
                            "from": "referrals",
                            "localField": "_id",
                            "foreignField": "participants",
                            "as": "referrals"
                        }
                    },
                    {
                        $project: {
                            dependents: 1,
                            assessments: 1,
                            assignments: 1,
                            caseMgntReviews: 1,
                            custodyreviews: 1,
                            inmateprograms: 1,
                            programreviews: 1,
                            attendances: 1,
                            caseplans: 1,
                            documentmappings: 1,
                            needanalyses: 1,
                            riskanalyses: 1,
                            rnranalyses: 1,
                            referrals: {$slice: ["$referrals", 1]}
                        }
                    },
                    {
                        $project: {
                            dependents: 1,
                            totDocs: {
                                $concatArrays: ["$assessments", "$assignments", "$caseMgntReviews", "$custodyreviews", "$inmateprograms",
                                    "$programreviews", "$attendances", "$caseplans", "$documentmappings", "$needanalyses",
                                    "$riskanalyses", "$rnranalyses", "$referrals"]
                            }
                        }
                    },
                    {
                        $project: {
                            dependents: 1,
                            totSize: {$size: "$totDocs"}
                        }
                    }
                ]).exec(function (err, data) {
                    if (err) {
                        logger.error("Error on participant find query at deleteParticipant participantID " + req.params.participantID + " for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                        res.status(400).json({"message": "Something went wrong. Please try again or contact support!"});
                    } else {
                        if(_.isEmpty(data)){
                            res.status(404).json({"message": "ID_NOT_FOUND"});
                        } else {
                            callback(null, data[0]);
                        }
                    }
                });
            },
            // delete the participant
            function deleteParticipant(data, callback) {
                if (data.totSize != 0) {
                    res.status(400).json({
                        "status": "warning",
                        "message": "You are unable to delete this client file due to one or more records existing for this participant in Reentry Assignments, Contacts & Reviews, or Pre-Admit Programming."
                    });
                } else {
                    Participant.remove({"_id": req.params.participantID}, function (err, participant) {
                        if (err) {
                            logger.error("Error on deleteParticipant participantID " + req.params.participantID + " for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                            res.status(400).send({message: "Unable to delete client"});
                        } else {
                            Activity.log(req.session.clientID, req.session.userID, req.params.participantID, req.params.participantID, 'Client', 'Demographic', 'deleted');
                            res.status(200).json({"message": "success"});
                            if (data.dependents) {
                                callback(null, data.dependents);
                            }
                        }
                    });
                }
            },
            // delete the events in the calendar too
            function deleteEvents(dependents, callback) {
                _.forEach(dependents, function (dependent) {
                    if (dependent.litigationEventID) {
                        TodoList.deleteMany({groupDateID: mongoose.Types.ObjectId(dependent.litigationEventID)}, function (err, deleted) {
                            if (err) {
                                logger.error("Error on deleteEvents inside deleteParticipant participantID " + req.params.participantID + " for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                            }
                        });
                    }
                })
            }
        ], function (err, result) {
            if (err) {
                logger.error("Error occurred during deleteParticipant for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack " + JSON.stringify(err));
            }
        });
    },

    editParticipant : function (req, res) {
        Participant.aggregate([
            {
                $match:{
                    "_id":mongoose.Types.ObjectId(req.params.participantID)
                }
            },
            {
                $unwind: {
                    "path": "$assignedTo",
                    "preserveNullAndEmptyArrays": true
                }
            },
            {
                $lookup: {
                    "from":"users",
                    "localField":"assignedTo.userID",
                    "foreignField":"_id",
                    "as":"user"
                }
            },
            {
                $unwind: {
                    "path": "$user",
                    "preserveNullAndEmptyArrays": true
                }
            },
            {
                $lookup: {
                    "from":"roles",
                    "localField":"assignedTo.roleID",
                    "foreignField":"_id",
                    "as":"role"
                }
            },
            {
                $unwind: {
                    "path": "$role",
                    "preserveNullAndEmptyArrays": true
                }
            },
            {
                $lookup: {
                    "from":"skillssets",
                    "localField":"skillsset",
                    "foreignField":"_id",
                    "as":"skillsset"
                }
            },
            {
                $unwind: {
                    "path": "$skillsset",
                    "preserveNullAndEmptyArrays": true
                }
            },
            {
                $unwind: {
                    "path": "$transferRegion",
                    "preserveNullAndEmptyArrays": true
                }
            },
            {
                $lookup: {
                    "from" : "regions",
                    "localField" : "transferRegion.fromRegion",
                    "foreignField" : "_id",
                    "as" : "regions"
                }
            },
            {
                $lookup: {
                    "from" : "regions",
                    "localField" : "transferRegion.toRegion",
                    "foreignField" : "_id",
                    "as" : "toregions"
                }
            },
            {
                $group: {
                    "_id":"$_id",
                    "firstname":{"$first":"$firstname"},
                    "middlename":{"$first":"$middlename"},
                    "lastname":{"$first":"$lastname"},
                    "phone":{"$first":"$phone"},
                    "participantIDNumber":{"$first":"$participantIDNumber"},
                    "othername":{"$first":"$othername"},
                    "ssn":{"$first":"$ssn"},
                    "state_federal":{"$first":"$state_federal"},
                    "birthdate":{"$first":"$birthdate"},
                    "gender":{"$first":"$gender"},
                    "age":{"$first":"$age"},
                    "race":{"$first":"$race"},
                    "religion":{"$first":"$religion"},
                    "region":{"$first":"$region"},
                    "serviceRegions":{"$first":"$serviceRegions"},
                    "maritalstatus":{"$first":"$maritalstatus"},
                    "hasDependents":{"$first":"$hasDependents"},
                    "dependents":{"$first":"$dependents"},
                    "hasLitigation":{"$first":"$hasLitigation"},
                    "litigations":{"$first":"$litigations"},
                    "hasActiveMedicalInsurance":{"$first":"$hasActiveMedicalInsurance"},
                    "medicalInsurance":{"$first":"$medicalInsurance"},
                    "nativeLang":{"$first":"$nativeLang"},
                    "veteran":{"$first":"$veteran"},
                    "homeless":{"$first":"$homeless"},
                    "homelessnotes":{"$first":"$homelessnotes"},
                    "isVoterReg":{"$first":"$isVoterReg"},
                    "isRhp":{"$first":"$isRhp"},
                    // "snapEligibility":{"$first":"$snapEligibility"},
                    "driverLicense":{"$first":"$driverLicense"},
                    "militaryID":{"$first":"$militaryID"},
                    "isGangAfflicationRequired":{"$first":"$isGangAfflicationRequired"},
                    "gangaffiliation":{"$first":"$gangaffiliation"},
                    "haveFirearm" : {"$first":"$haveFirearm"},
                    "haveShot" : {"$first":"$haveShot"},
                    "shot" : {"$first":"$shot"},
                    "havePhysicalAltercation" : {"$first":"$havePhysicalAltercation"},
                    "physicalAltercation" : {"$first":"$physicalAltercation"},
                    "gunshots" : {"$first":"$gunshots"},
                    "nrcdate" :{"$first":"$nrcdate"},
                    "notesSection":{"$first":"$notesSection"},
                    "isAssistanceRequired":{"$first":"$isAssistanceRequired"},
                    "requiredAssistance":{"$first":"$requiredAssistance"},
                    "requiredAssistanceOther":{"$first":"$requiredAssistanceOther"},
                    "isDirectServiceRequired":{"$first":"$isDirectServiceRequired"},
                    "requiredDirectService":{"$first":"$requiredDirectService"},
                    "haveCurrentIncome":{"$first":"$haveCurrentIncome"},
                    "incomes":{"$first":"$incomes"},
                    "status":{"$first":"$status"},
                    "branch":{"$first":"$branch"},
                    "isActive":{"$first":"$isActive"},
                    "notes":{"$first":"$notes"},
                    "reasonforDischarge":{"$first":"$reasonforDischarge"},
                    "assignedTo":{"$addToSet":{"_id":"$assignedTo._id","userID":"$assignedTo.userID","roleID":"$assignedTo.roleID","firstName":"$user.firstName","lastName":"$user.lastName","role":"$role.roleName"}},
                    "underSupervision":{"$first":"$underSupervision"},
                    "managerAssigned":{"$first":"$managerAssigned"},
                    "participantOn":{"$first":"$participantOn"},
                    "photo":{"$first":"$photo"},
                    "currentLegalStatus":{"$first":"$currentLegalStatus"},
                    "placementReason":{"$first":"$placementReason"},
                    "referralSource":{"$first":"$referralSource"},
                    "haveFinancialOb":{"$first":"$haveFinancialOb"},
                    "obligations":{"$first":"$obligations"},
                    "eligibleFS":{"$first":"$eligibleFS"},
                    "receiveFS":{"$first":"$receiveFS"},
                    "fsAmount":{"$first":"$fsAmount"},
                    "bankname":{"$first":"$bankname"},
                    "routingnumber":{"$first":"$routingnumber"},
                    "accountnumber":{"$first":"$accountnumber"},
                    "haveLCDisability":{"$first":"$haveLCDisability"},
                    "lcDisability":{"$first":"$lcDisability"},
                    "isQualifyDC":{"$first":"$isQualifyDC"},
                    "disabilityStatus":{"$first":"$disabilityStatus"},
                    "disabilityAmount":{"$first":"$disabilityAmount"},
                    "admitDate":{"$first":"$admitDate"},
                    "dischargeDate":{"$first":"$dischargeDate"},
                    "skillsset": {"$addToSet": {"_id": "$skillsset._id", "ssetDesc": "$skillsset.ssetDesc"}},
                    "hasContributions":{"$first":"$hasContributions"},
                    "contributions":{"$first":"$contributions"},
                    "supervisors":{"$first":"$supervisors"},
                    "country":{"$first":"$country"},
                    "transferRegion":{"$addToSet":{"_id":"$transferRegion._id","transferDate":"$transferRegion.transferDate","fromRegion":"$regions.regionDesc","toRegion":"$toregions.regionDesc"}},
                }
            },
        ]).exec(function(err,doc){
            if (err) {
                logger.error('Error at editParticipant for clientID '+req.session.clientID+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                if (_.isEmpty(doc)) {
                    res.status(400).json({"message": "Client data not found"});
                } else {
                    if(req.session.ClientNumbRefID){
                        if(_.isEmpty(doc[0].participantIDNumber)){
                            doc[0].participantIDNumber = doc[0]._id;
                        }
                        if(!doc[0].assignedTo[0]._id){
                            doc[0].assignedTo=[];
                        }
                        if(!doc[0].skillsset[0]._id){
                            doc[0].skillsset=[];
                        }
                        res.status(200).json(doc[0]);
                    } else{
                        if(!doc[0].assignedTo[0]._id){
                            doc[0].assignedTo=[];
                        }
                        if(!doc[0].skillsset[0]._id){
                            doc[0].skillsset=[];
                        }
                        res.status(200).json(doc[0]);
                    }
                }
            }
        });
    },

    updateParticipant: function (req, res) {
        delete req.body.photo;
        delete req.body.transferRegion;
        var bodyData = req.body,
            clientID = req.session.clientID,
            userID = req.session.userID;

        async.waterfall([
            // get the count of the participant
            function checkParticipantsCount(callback) {
                participantStatistics(clientID, function (err, stat) {
                    if (err) {
                        logger.error('Error at updateParticipant participantStatistics for clientID ' + clientID + ' ' + JSON.stringify(err));
                        res.status(400).json({
                            "status": "error",
                            "message": "Not able to get available clients count"
                        });
                    } else {
                        if (stat >= 0) {
                            callback(null, stat);
                        } else {
                            res.status(400).json({"message": "Upgrade your plan to add more clients"});
                        }
                    }
                });
            },
            // get the participant details
            function getParticipant(stat, callback) {
                Participant.findById(mongoose.Types.ObjectId(req.body._id), {
                    firstname: 1,
                    lastname: 1,
                    isActive: 1,
                    hasDependents: 1,
                    dependents: 1,
                    hasContributions:1,
                    contributions:1,
                    assignedTo: 1,
                    region: 1,
                    serviceRegions: 1
                },function (err, participant) {
                    if (err || _.isEmpty(participant)) {
                        logger.error('Error at updateParticipant getParticipant for clientID ' + clientID + ' ' + JSON.stringify(err));
                        res.status(400).json({
                            "status": "error",
                            "message": "Client not found"
                        });
                    } else {
                        if (stat > 0 || !bodyData.isActive || (stat == 0 && (participant.isActive == bodyData.isActive))) {
                            if (participant.isActive != bodyData.isActive) {
                                bodyData.statusChangeDate = new Date();
                            }
                            callback(null, participant);
                        } else {
                            res.status(400).json({"message": "Upgrade your plan to add more clients"});
                        }
                    }
                });
            },
            /*function (regionCheck) {
                Participant.findOne({_id: mongoose.Types.ObjectId(req.params.participantID)}, {region: 1})
                    .exec(function (err, existingRegion) {
                        regionCheck(err, existingRegion);
                    })
            },*/
            //if region is different then check the history of assignments
            function (participant, assignmentsCheck) {
                delete bodyData.regionChanged;
                if (!_.isEmpty(participant)) {
                    var regions = [];
                    _.forEach(participant.serviceRegions,function (region) {
                        if(bodyData.serviceRegions.toString().indexOf(region.toString()) === -1){
                            regions.push(region);
                        }
                    });
                    if (participant.serviceRegions && regions.length) {
                        bodyData.regionChanged = true;
                        Participant.findOne({
                            "clientID": mongoose.Types.ObjectId(clientID),
                            _id: mongoose.Types.ObjectId(req.body._id),
                            "assignments.region": {$in: regions}
                        },function (err, existingAssignments) {
                            if (!err && !_.isEmpty(existingAssignments)) {
                                res.status(400).json({"message": "This client has assignments in the current service region. Please end assignments before changing service region. Past assignments are visible in assignment history page."});
                            } else {
                                assignmentsCheck(err, participant);
                            }
                        })
                    } else {
                        assignmentsCheck(null, participant);
                    }
                } else {
                    assignmentsCheck('Not found', null);
                }
            },
            // update participant
            function updateParticipant(participant, callback) {
                if(bodyData.insuranceCarrier == ''){
                    delete bodyData.insuranceCarrier;
                }
                if(req.session.federalValidation && !_.isEmpty(bodyData.state_federal)){
                    Participant.find({"_id" :{$nin:[mongoose.Types.ObjectId(bodyData._id)]},"state_federal" : bodyData.state_federal}, function (err,doc) {
                        if (err) {
                            logger.error("Error occurred during find existsing state federal inside participant" + clientID + ' ' + JSON.stringify(err));
                            callback(err, null);
                        } else {
                            if (!_.isEmpty(doc)) {
                                res.json({"message":"Already state federal exists"});
                            } else{
                                Participant.update({"_id": mongoose.Types.ObjectId(bodyData._id)}, {
                                    $set: bodyData,
                                    "updated": new Date(),
                                    "updatedBy": userID
                                },{runValidators: true}, function (err, doc) {
                                    if (err) {
                                        logger.error('Error at updateParticipant for clientID-' + clientID + ' userID ' + userID + ' ' + JSON.stringify(err));
                                        if ((err.code == 11000) || ((err.code == 11001))) {
                                            res.json({"message": "Already exists"});
                                        } else {
                                            res.status(400).json({"message": "Unable to update participant"});
                                        }
                                    } else {
                                        var status=participant.isActive===bodyData.isActive?"":(bodyData.isActive == true ? 'Active' : 'Inactive');
                                        Activity.logStatus(clientID, userID, participant._id, participant._id, status,'Client', 'Demographic', 'updated');
                                        var sameRegion = true;
                                        if(req.session.choosedRegion && (req.session.choosedRegion.indexOf(req.body.region) > -1 == false && req.session.choosedRegion.indexOf('All') > -1 == false)){
                                            sameRegion = false;
                                        }
                                        res.status(200).json({"message": "success", participantID: participant._id, sameRegion: sameRegion});
                                        callback(null, participant);
                                    }
                                });
                            }
                        }
                    })
                } else if(req.session.ClientNumbRefID && !_.isEmpty(bodyData.participantIDNumber)) {
                        Participant.find({
                            "_id": {$nin: [mongoose.Types.ObjectId(bodyData._id)]},
                            "participantIDNumber": bodyData.participantIDNumber
                        }, function (err, doc) {
                            if (err) {
                                logger.error("Error occurred during find existsing client ID inside participant" + clientID + ' ' + JSON.stringify(err));
                                callback(err, null);
                            } else {
                                if (!_.isEmpty(doc)) {
                                    res.json({"message": "Already client ID exists"});
                                } else {
                                    Participant.update({"_id": mongoose.Types.ObjectId(bodyData._id)}, {
                                        $set: bodyData,
                                        "updated": new Date(),
                                        "updatedBy": userID
                                    }, {runValidators: true}, function (err, doc) {
                                        if (err) {
                                            logger.error('Error at updateParticipant save for clientID ' + clientID + ' ' + JSON.stringify(err));
                                            if ((err.code == 11000) || (err.code == 11001)) {
                                                res.status(200).json({"message": "Already exists"});
                                            } else {
                                                res.status(400).json({"message": "Unable to add participant"});
                                            }
                                        } else {
                                            Activity.logStatus(clientID, userID, participant._id, participant._id, participant.isActive == true ? 'Active' : 'Inactive', "Client", "Demographic", "added");
                                            var sameRegion = true;
                                            if (req.session.choosedRegion && (req.session.choosedRegion.indexOf(req.body.region) > -1 == false && req.session.choosedRegion.indexOf('All') > -1 == false)) {
                                                sameRegion = false;
                                            }
                                            res.status(200).json({
                                                "message": 'success',
                                                participantID: participant._id,
                                                sameRegion: sameRegion
                                            });
                                            callback(null, participant);
                                        }
                                    });
                                }
                            }
                        })
                    } else {
                        Participant.update({"_id": mongoose.Types.ObjectId(bodyData._id)}, {
                            $set: bodyData,
                            "updated": new Date(),
                            "updatedBy": userID
                        }, {runValidators: true}, function (err, doc) {
                            if (err) {
                                logger.error('Error at updateParticipant for clientID-' + clientID + ' userID ' + userID + ' ' + JSON.stringify(err));
                                if ((err.code == 11000) || ((err.code == 11001))) {
                                    res.json({"message": "Already exists"});
                                } else {
                                    res.status(400).json({"message": "Unable to update participant"});
                                }
                            } else {
                                var status = participant.isActive === bodyData.isActive ? "" : (bodyData.isActive == true ? 'Active' : 'Inactive');
                                Activity.logStatus(clientID, userID, participant._id, participant._id, status, 'Client', 'Demographic', 'updated');
                                var sameRegion = true;
                                if (req.session.choosedRegion && (req.session.choosedRegion.indexOf(req.body.region) > -1 == false && req.session.choosedRegion.indexOf('All') > -1 == false)) {
                                    sameRegion = false;
                                }
                                res.status(200).json({
                                    "message": "success",
                                    participantID: participant._id,
                                    sameRegion: sameRegion
                                });
                                callback(null, participant);
                            }
                        });
                    }
            },
            /*To update the assignments status dropped when participant status changed to inactive*/
            function assignmentsStatusUpdate(participant, callback) {
                if(participant.isActive !== bodyData.isActive && !bodyData.isActive){
                    Participant.aggregate([
                        {
                            "$match": {
                                "_id": mongoose.Types.ObjectId(participant._id)
                            }
                        },
                        {
                            "$project" : {
                                "_id" : 0,
                                "assignments" : 1
                            }
                        },
                        {
                            "$unwind" : {
                                "path" : "$assignments",
                                "preserveNullAndEmptyArrays" : true
                            }
                        },
                        {
                            "$project" : {
                                "_id" : "$assignments._id",
                                "status" : "$assignments.status"
                            }
                        },
                        {
                            "$lookup" : {
                                "from" : "assignmentstatuses",
                                "localField" : "status",
                                "foreignField" : "_id",
                                "as" : "assignmentstatus"
                            }
                        },
                        {
                            "$unwind" : {
                                "path" : "$assignmentstatus",
                                "preserveNullAndEmptyArrays" : true
                            }
                        },
                        {
                            "$project" : {
                                "_id" : 1,
                                "status" : "$assignmentstatus.assignmentstatusDesc"
                            }
                        },
                        {
                            "$match" : {
                                "status" : {
                                    "$nin" : [ "Completed", "Dropped" ]
                                }
                            }
                        }
                    ]).exec(function (err, assignments) {
                        if (err) {
                            logger.error('Error at updateParticipant inside participant assignments status updates in assignments for clientID ' + clientID + ' err ' + JSON.stringify(err)+ ' data ' + JSON.stringify(data));
                            callback(err, null);
                        } else {
                            if (!_.isEmpty(assignments)) {
                                AssignmentStatus.findOne({"clientID" : req.session.clientID, assignmentstatusDesc: "Dropped"},{_id:1}).exec(function (err, assignmentstatus) {
                                    if (err) {
                                        logger.error('Error at updateParticipant inside getAssignmentStatus for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                                    } else {
                                        if(assignmentstatus) {
                                            _.forEach(assignments, function (data) {
                                                Participant.update({
                                                    "_id": mongoose.Types.ObjectId(participant._id),
                                                    "assignments._id": mongoose.Types.ObjectId(data._id)
                                                }, {
                                                    $set: {
                                                        "assignments.$.status": assignmentstatus._id
                                                    }
                                                }).exec(function (err1, assignment) {
                                                    if (err1) {
                                                        logger.error('Error at updateParticipant inside participant assignments status updates in assignments for clientID ' + clientID + ' err ' + JSON.stringify(err1) + ' data ' + JSON.stringify(data));
                                                    }
                                                })
                                            });
                                        }
                                    }
                                });
                            }
                            callback(null, participant);
                        }
                    })
                } else {
                    callback(null, participant);
                }
            },
            //To update the status of the assignment to that participant if region changed also having the assignments data
            //Participant region history maintained if participant region changed
            function participantHistory(participant, callback) {
                if(bodyData.regionChanged){
                    var regionHistory = new RegionHistory();
                        regionHistory.clientID = req.session.clientID;
                        regionHistory.participantID = participant._id;
                        regionHistory.region = participant.region;
                        regionHistory.updated = new Date();
                        regionHistory.updatedBy = req.session.userID;
                    regionHistory.save(function (err, regionHistory) {
                        logger.error('Error at updateParticipant inside participant region history save for clientID ' + clientID + ' err ' + JSON.stringify(err));
                        callback(err, regionHistory, participant);
                    })
                } else {
                    callback(null, null, participant);
                }
            },
            //to update the assignments too based on region chanegs
            function assignmentHistory(regionHistory, participant, callback) {
                if (bodyData.regionChanged) {
                    Participant.aggregate([
                        {
                            $match: {
                                "_id": mongoose.Types.ObjectId(participant._id)
                            }
                        },
                        {
                            $project: {
                                _id: 0,
                                assignments: {
                                    $filter: {
                                        input: "$assignments",
                                        as: "assignment",
                                        cond: {
                                            $and: [{$eq: ["$$assignment.region", participant.region]},
                                                {$ne: ["$$assignment.isRegionModified", true]}]
                                        }
                                    }
                                }
                            }
                        }
                    ]).exec(function (err, assignments) {
                        if (err) {
                            logger.error('Error at updateParticipant inside participant region finds in assignments for clientID ' + clientID + ' err ' + JSON.stringify(err));
                            callback(err, null);
                        } else {
                            if (!_.isEmpty(assignments)) {
                                _.forEach(assignments[0].assignments, function (data) {
                                    Participant.update({
                                        "_id": mongoose.Types.ObjectId(participant._id),
                                        "assignments._id": mongoose.Types.ObjectId(data._id)
                                    }, {
                                        $set: {
                                            "assignments.$.isRegionModified": true,
                                            "assignments.$.regionHistoryID": regionHistory._id
                                        }
                                    }).exec(function (err, assignment) {
                                        if (err) {
                                            logger.error('Error at updateParticipant inside participant region updates in assignments for clientID ' + clientID + ' err ' + JSON.stringify(err)+ ' data ' + JSON.stringify(data));
                                        }
                                    })
                                });
                            }
                        }
                    })
                }
                callback(null, participant);
            },
            // send email notification to new users
            function emailNotification(participant, callback) {
                if(!_.isEmpty(bodyData.assignedTo)){
                    newAssignedToUsers(participant.assignedTo, bodyData.assignedTo, function (newusers) {
                        var prcntDetail = {
                            firstname: bodyData.firstname,
                            lastname: bodyData.lastname,
                            state_federal: bodyData.state_federal,
                            isActive: bodyData.isActive,
                            assignedToAry: newusers
                        };
                        assignedToUsersEmail(req.session.clientID, prcntDetail, function (err, usersList) {
                            if(err){
                                logger.error('Error at updateParticipant email for assignedTo for clientID '+clientID+' '+JSON.stringify(err));
                            }
                        });
                    });
                }
                callback(null, participant);
            },
            // event computations logic
            function isAllowEventsUpdate(participant, callback) {
                var calendarEventOpt = '';
                if (bodyData.hasDependents && !_.isEmpty(bodyData.dependents)) {
                    _.forEach(bodyData.dependents, function (dependent) {
                        if (dependent.litigationEventID) {
                            if (dependent.hasLitigation && !_.isEmpty(dependent.litigations)) {
                                calendarEventOpt = 'UpdateEvents'; //do update - by removing all dates and recreate
                            } else {
                                calendarEventOpt = 'DeleteEvents'; // simply delete all dates
                            }
                            eventsUpdate(clientID, userID, bodyData, dependent, calendarEventOpt, function (err, result) {
                                if (err) {
                                    logger.error('Error at updateParticipant event litigation for clientID ' + clientID + ' ' + JSON.stringify(err));
                                }
                            });
                        } else {
                            if (dependent.hasLitigation && !_.isEmpty(dependent.litigations)) {
                                calendarEventOpt = 'CreateEvents'; //create as new events
                                eventsUpdate(clientID, userID, bodyData, dependent, calendarEventOpt, function (err, result) {
                                    if (err) {
                                        logger.error('Error at updateParticipant event litigation for clientID ' + clientID + ' ' + JSON.stringify(err));
                                    }
                                });
                            }
                        }
                    })
                } else {
                    if (participant.hasDependents && !_.isEmpty(participant.dependents)) {
                        _.forEach(participant.dependents, function (dependent) {
                            if (dependent.litigationEventID) {
                                if (dependent.hasLitigation && !_.isEmpty(dependent.litigations)) {
                                    calendarEventOpt = 'DeleteEvents'; // simply delete all dates
                                    eventsUpdate(clientID, userID, participant, dependent, calendarEventOpt, function (err, result) {
                                        if (err) {
                                            logger.error('Error at updateParticipant event litigation for clientID ' + clientID + ' ' + JSON.stringify(err));
                                        }
                                    });
                                }
                            }
                        })
                    }
                }
            }
        ],function (err, result) {
            if(err){
                logger.error('Error at updateParticipant email for assignedTo for clientID '+clientID+' '+JSON.stringify(err));
            }
        });
    },

    viewParticipant:function(req,res){

        Participant.aggregate([
            { $match: { "clientID": mongoose.Types.ObjectId(req.session.clientID), "_id":mongoose.Types.ObjectId(req.params.participantID) } },
            {
                $unwind:
                    {
                        "path": "$assignedTo",
                        "preserveNullAndEmptyArrays": true
                    }
            },
            {
                $lookup: {
                    "from":"users",
                    "localField":"assignedTo.userID",
                    "foreignField":"_id",
                    "as":"user"
                }
            },
            {
                $unwind:
                    {
                        "path": "$user",
                        "preserveNullAndEmptyArrays": true
                    }
            },
            {
                $lookup: {
                    "from":"roles",
                    "localField":"assignedTo.roleID",
                    "foreignField":"_id",
                    "as":"role"
                }
            },
            {
                $unwind:
                    {
                        "path": "$role",
                        "preserveNullAndEmptyArrays": true
                    }
            },
            {
                $lookup: {
                    "from" : "genders",
                    "localField" : "gender",
                    "foreignField" : "_id",
                    "as" : "gender"
                }
            },
            { $unwind: "$gender" },
            {
                $lookup: {
                    "from" : "races",
                    "localField" : "race",
                    "foreignField" : "_id",
                    "as" : "race"
                }
            },
            { $unwind:"$race" },
            {
                $lookup: {
                    "from" : "regions",
                    "localField" : "region",
                    "foreignField" : "_id",
                    "as" : "region"
                }
            },
            {
                $unwind: {
                    "path": "$region",
                    "preserveNullAndEmptyArrays": true
                }
            },
            {
                $lookup: {
                    "from" : "maritalstatuses",
                    "localField" : "maritalstatus",
                    "foreignField" : "_id",
                    "as" : "maritalstatus"
                }
            },
            {
                $unwind: {
                    "path": "$maritalstatus",
                    "preserveNullAndEmptyArrays": true
                }
            },
            {
                $lookup: {
                    "from" : "nativelanguages",
                    "localField" : "nativeLang",
                    "foreignField" : "_id",
                    "as" : "nativeLang"
                }
            },
            {
                $unwind: {
                    path : "$nativeLang",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $lookup: {
                    "from" : "insurancecarriers",
                    "localField" : "insuranceCarrier",
                    "foreignField" : "_id",
                    "as" : "insuranceCarrier"
                }
            },
            {
                $unwind : {
                    path : "$insuranceCarrier",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $lookup: {
                    "from" : "rfplacements",
                    "localField" : "placementReason",
                    "foreignField" : "_id",
                    "as" : "placementReason"
                }
            },
            {
                $unwind : {
                    path : "$placementReason",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $lookup: {
                    "from" : "referralsources",
                    "localField" : "referralSource",
                    "foreignField" : "_id",
                    "as" : "referralSource"
                }
            },
            {
                $unwind : {
                    path : "$referralSource",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $lookup: {
                    "from" : "regions",
                    "localField" : "referralSource.region",
                    "foreignField" : "_id",
                    "as" : "referralSource.region"
                }
            },
            {
                $lookup: {
                    "from":"skillssets",
                    "localField":"skillsset",
                    "foreignField":"_id",
                    "as":"skillsset"
                }
            },
            {
                $unwind: {
                    "path": "$skillsset",
                    "preserveNullAndEmptyArrays": true
                }
            },
            {
                $lookup: {
                    "from":"regions",
                    "localField":"serviceRegions",
                    "foreignField":"_id",
                    "as":"serviceRegion"
                }
            },
            {
                $unwind: {
                    path: "$supervisors",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $lookup: {
                    "from": "supervisors",
                    "localField": "supervisors.supervisorID",
                    "foreignField": "_id",
                    "as": "supervisor"
                }
            },
            {
                $unwind: {
                    path: "$supervisor",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $lookup: {
                    "from": "religions",
                    "localField": "religion",
                    "foreignField": "_id",
                    "as": "releg"
                }
            },
            {
                $unwind: {
                    path: "$releg",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $group: {
                    "_id":"$_id",
                    "firstname":{"$first":"$firstname"},
                    "middlename":{"$first":"$middlename"},
                    "lastname":{"$first":"$lastname"},
                    "phone":{"$first":"$phone"},
                    "participantIDNumber":{"$first":"$participantIDNumber"},
                    "othername":{"$first":"$othername"},
                    "ssn":{"$first":"$ssn"},
                    "state_federal":{"$first":"$state_federal"},
                    "birthdate":{"$first":"$birthdate"},
                    "gender":{"$first":"$gender.genderDesc"},
                    "age":{"$first":"$age"},
                    "race":{"$first":"$race.raceDesc"},
                    "region":{"$first":"$region.regionDesc"},
                    "religion":{"$first":"$releg.religionDesc"},
                    "serviceRegions":{"$first":"$serviceRegion"},
                    "maritalstatus":{"$first":"$maritalstatus.mstatusDesc"},
                    "hasDependents":{"$first":"$hasDependents"},
                    "dependents":{"$first":"$dependents"},
                    "hasLitigation":{"$first":"$hasLitigation"},
                    "litigations":{"$first":"$litigations"},
                    "hasActiveMedicalInsurance":{"$first":"$hasActiveMedicalInsurance"},
                    "medicalInsurance":{"$first":"$medicalInsurance"},
                    "nativeLang":{"$first":"$nativeLang.nativeLangDesc"},
                    "veteran":{"$first":"$veteran"},
                    "homeless":{"$first":"$homeless"},
                    "isGangAfflicationRequired":{"$first":"$isGangAfflicationRequired"},
                    "gangaffiliation":{"$first":"$gangaffiliation"},
                    "haveFirearm" : {"$first":"$haveFirearm"},
                    "haveShot" : {"$first":"$haveShot"},
                    "shot" : {"$first":"$shot"},
                    "havePhysicalAltercation" : {"$first":"$havePhysicalAltercation"},
                    "physicalAltercation" : {"$first":"$physicalAltercation"},
                    "gunshots" : {"$first":"$gunshots"},
                    "nrcdate" :{"$first":"$nrcdate"},
                    "notesSection":{"$first":"$notesSection"},
                    "homelessnotes":{"$first":"$homelessnotes"},
                    "isVoterReg":{"$first":"$isVoterReg"},
                    "isRhp":{"$first":"$isRhp"},
                    // "snapEligibility":{"$first":"$snapEligibility"},
                    "driverLicense":{"$first":"$driverLicense"},
                    "militaryID":{"$first":"$militaryID"},
                    "isAssistanceRequired":{"$first":"$isAssistanceRequired"},
                    "requiredAssistance":{"$first":"$requiredAssistance"},
                    "requiredAssistanceOther":{"$first":"$requiredAssistanceOther"},
                    "isDirectServiceRequired":{"$first":"$isDirectServiceRequired"},
                    "requiredDirectService":{"$first":"$requiredDirectService"},
                    "haveCurrentIncome":{"$first":"$haveCurrentIncome"},
                    "obligations":{"$first":"$obligations"},
                    "incomes":{"$first":"$incomes"},
                    "status":{"$first":"$status"},
                    "branch":{"$first":"$branch"},
                    "isActive":{"$first":"$isActive"},
                    "notes":{"$first":"$notes"},
                    "reasonforDischarge":{"$first":"$reasonforDischarge"},
                    "assignedTo":{"$addToSet":{"_id":"$assignedTo._id","userID":"$assignedTo.userID","roleID":"$assignedTo.roleID","firstName":"$user.firstName","lastName":"$user.lastName","role":"$role.roleName"}},
                    "underSupervision":{"$first":"$underSupervision"},
                    "managerAssigned":{"$first":"$managerAssigned"},
                    "participantOn":{"$first":"$participantOn"},
                    "photo":{"$first":"$photo"},
                    "currentLegalStatus":{"$first":"$currentLegalStatus"},
                    "placementReason":{"$first":"$placementReason.rfPlacementDesc"},
                    "referralSource":{"$first":"$referralSource.referralSourceName"},
                    "referralSourceRegion":{"$addToSet":"$referralSource.region.regionDesc"},
                    "haveFinancialOb":{"$first":"$haveFinancialOb"},
                    "eligibleFS":{"$first":"$eligibleFS"},
                    "receiveFS":{"$first":"$receiveFS"},
                    "fsAmount":{"$first":"$fsAmount"},
                    "bankname":{"$first":"$bankname"},
                    "routingnumber":{"$first":"$routingnumber"},
                    "accountnumber":{"$first":"$accountnumber"},
                    "haveLCDisability":{"$first":"$haveLCDisability"},
                    "lcDisability":{"$first":"$lcDisability"},
                    "isQualifyDC":{"$first":"$isQualifyDC"},
                    "disabilityStatus":{"$first":"$disabilityStatus"},
                    "disabilityAmount":{"$first":"$disabilityAmount"},
                    "admitDate":{"$first":"$admitDate"},
                    "dischargeDate":{"$first":"$dischargeDate"},
                    "skillsset": {"$addToSet": {"_id": "$skillsset._id", "ssetDesc": "$skillsset.ssetDesc"}},
                    "hasContributions":{"$first":"$hasContributions"},
                    "contributions":{"$first":"$contributions"},
                    //"supervisors":{"$first":"$supervisors"}
                    "supervisors": {
                        "$addToSet": {
                            _id: "$supervisors._id",
                            typeWhere: { $ifNull: ["$supervisor.supervisorDesc", ""] },
                            officerName: { $ifNull: ["$supervisors.officerName", ""] },
                            officerNumber: { $ifNull: ["$supervisors.officerNumber", ""] },
                            cellNumber: { $ifNull: ["$supervisors.cellNumber", ""] },
                            email: { $ifNull: ["$supervisors.email", ""] }
                        }
                    },
                    "country":{"$first":"$country"}
                }
            },
            {
                $project: {
                    "firstname": 1,
                    "middlename": 1,
                    "lastname": 1,
                    "phone": 1,
                    "participantIDNumber": 1,
                    "othername": 1,
                    "ssn": 1,
                    "state_federal": 1,
                    "birthdate": 1,
                    "gender": 1,
                    "age": 1,
                    "race": 1,
                    "religion":1,
                    "region": 1,
                    "serviceRegions": {"_id": 1, "regionDesc": 1},
                    "maritalstatus": 1,
                    "hasDependents": 1,
                    "dependents": 1,
                    "hasLitigation": 1,
                    "litigations": 1,
                    "hasActiveMedicalInsurance": 1,
                    "medicalInsurance": 1,
                    "nativeLang": 1,
                    "veteran": 1,
                    "homeless": 1,
                    "isVoterReg": 1,
                    "isRhp": 1,
                    // "snapEligibility": 1,
                    "driverLicense":1 ,
                    "militaryID": 1,
                    "homelessnotes": 1,
                    "gangaffiliation": 1,
                    "isGangAfflicationRequired":1,
                    "haveFirearm" : 1,
                    "haveShot" : 1,
                    "shot" : 1,
                    "havePhysicalAltercation" : 1,
                    "physicalAltercation" : 1,
                    "gunshots" : 1,
                    "notesSection":1,
                    "nrcdate" :{$dateToString: {format: "%m-%d-%Y", date: "$nrcdate"}},
                    "isAssistanceRequired": 1,
                    "requiredAssistance": 1,
                    "requiredAssistanceOther": 1,
                    "isDirectServiceRequired": 1,
                    "requiredDirectService": 1,
                    "haveCurrentIncome": 1,
                    "obligations": {"$map": {
                            "input": "$obligations",
                            "as": "fin",
                            "in": {
                                financialOb:"$$fin.financialOb",
                                financialObTime:"$$fin.financialObTime",
                                financialObStartDate: {$dateToString: {format: "%m-%d-%Y", date: "$$fin.financialObStartDate"}},
                                financialObEndDate:{$dateToString: {format: "%m-%d-%Y", date: "$$fin.financialObEndDate"}},
                                financialObAmount:"$$fin.financialObAmount",

                            }
                        }
                    },
                    "contributions": {"$map": {
                            "input": "$contributions",
                            "as": "con",
                            "in": {
                                expense:"$$con.expense",
                                amount:"$$con.amount",
                                paidDate: {$dateToString: {format: "%m-%d-%Y", date: "$$con.paidDate"}},
                            }
                        }
                    },
                    "incomes": 1,
                    "status": 1,
                    "branch": 1,
                    "isActive": 1,
                    "notes": 1,
                    "reasonforDischarge":1,
                    "assignedTo": 1,
                    "underSupervision": 1,
                    "managerAssigned": 1,
                    "participantOn": 1,
                    "photo": 1,
                    "currentLegalStatus": 1,
                    "placementReason": 1,
                    "referralSource": 1,
                    "referralSourceRegion": 1,
                    "haveFinancialOb": 1,
                    "startDate":1,
                    "endDate":1,
                    "eligibleFS": 1,
                    "receiveFS": 1,
                    "fsAmount": 1,
                    "bankname": 1,
                    "routingnumber": 1,
                    "accountnumber": 1,
                    "haveLCDisability": 1,
                    "lcDisability": 1,
                    "isQualifyDC": 1,
                    "disabilityStatus": 1,
                    "disabilityAmount": 1,
                    "admitDate": 1,
                    "dischargeDate": 1,
                    "skillsset": 1,
                    "hasContributions": 1,
                    "supervisors": 1,
                    "country": 1

                }
            }
        ]).exec(function (err, doc) {
            if (err) {
                logger.error('Error at viewParticipant for clientID '+req.session.clientID+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                if(req.session.ClientNumbRefID) {
                    if (_.isEmpty(doc[0].participantIDNumber)) {
                        doc[0].participantIDNumber = doc[0]._id;
                    }
                    res.status(200).json(doc[0]);
                } else {
                    res.status(200).json(doc[0]);
                }
            }
        });
    },

    uploadParticipants : function (req, res) {

        req.session.uploadedFile=[];

        var dir = './uploads';
        if (!fs.existsSync(dir)){
            fs.mkdirSync(dir);
        }
        var form = new multiparty.Form({ uploadDir: './uploads' });

        form.on('error',function(){
            res.status(400).json({"status":"error","message":"Something went wrong while uploading file!"});
        });

        form.parse(req,null);
        form.on('file', function(name,file){
            var filePath=file.path;
            req.session.uploadedFile.push(file.path);
            var workbook = XLSX.readFile(filePath);
            //Get first worksheet name
            var firstSheetName = workbook.SheetNames[0];
            //Get first sheet with data
            var worksheet=workbook.Sheets[firstSheetName];
            //Check whether sheet is null
            if (worksheet == null || worksheet["!ref"] == null){
                res.status(400).json({"status":"error","message":"Empty Work sheet"});
            }else{
                Client.findOne({_id:req.session.clientID},'participantUploadTemplate',function(err,mapped){
                    var map=mapped.participantUploadTemplate[0];
                    var headers = [];
                    var range = XLSX.utils.decode_range(worksheet['!ref']);
                    var C, R = range.s.r; /* start in the first row */
                    /* walk every column in the range */
                    for(C = range.s.c; C <= range.e.c; ++C) {
                        var cell = worksheet[XLSX.utils.encode_cell({c:C, r:R})] /* find the cell in the first row */
                        if(cell && cell.t){
                            headers.push(XLSX.utils.format_cell(cell));
                        }
                    }
                    //Get worksheet range
                    /*var range = worksheet["!ref"];
                    var rangeSplit=range.split(':');
                    var startRange=rangeSplit[0];
                    var startDigit=startRange.charAt(1);
                    var endRange=rangeSplit[1];
                    var endLet=endRange.charAt(0);
                    var endC=endLet+startDigit;
                    var z=[];
                    var header=[];
                    for (z in worksheet) {
                        if(z[0] === '!') continue;
                        header.push(worksheet[z].v);
                        if(z==endC){
                            break;
                        }
                    }*/
                    res.status(200).json({"status":"success","header":headers});
                });
            }
        });
    },

    uploadParticipantsMap : function (req,res) {
        var availParticipants = 0;
        var activeCount = 0;
        var datas;
        var data;
        async.waterfall([
            function getparticipantStatistics(callback) {
                participantStatistics(req.session.clientID, function (err, stat) {
                    if (err) {
                        logger.error('Error at uploadParticipantsMap calling participantStatistics for clientID ' + req.session.clientID + ' ' + JSON.stringify(err));
                        res.status(400).json({
                            "status": "error",
                            "message": "Not able to get available clients count"
                        });
                    } else {
                        availParticipants = stat;
                        var filePath = req.session.uploadedFile[0];
                        var workbook = XLSX.readFile(filePath);
                        //Get first worksheet name
                        var firstSheetName = workbook.SheetNames[0];
                        //Get first sheet with data
                        var worksheet = workbook.Sheets[firstSheetName];
                        //Check whether sheet is null
                        if (worksheet == null || worksheet["!ref"] == null) {
                            res.status(400).json({"status": "error", "message": "Empty Work sheet"});
                        } else {
                            data = XLSX.utils.sheet_to_row_object_array(worksheet);
                            Object.keys(worksheet).forEach(function (s) {
                                if (worksheet[s].w) {
                                    delete worksheet[s].w;
                                    worksheet[s].z = '0';
                                }
                            });
                            var previewLength = data.length > 5 ? 5 : data.length;
                            if (req.body.saveTemplate) {
                                var template = {
                                    dob: req.body.dob,
                                    firstname: req.body.firstname,
                                    gender: req.body.gender,
                                    language: req.body.language,
                                    lastname: req.body.lastname,
                                    mstatus: req.body.mstatus,
                                    middlename: req.body.middlename,
                                    othername: req.body.othername,
                                    race: req.body.race,
                                    sfid: req.body.sfid,
                                    ssn: req.body.ssn,
                                    veteran: req.body.veteran,
                                    isActive: req.body.isActive,
                                    admitDate: req.body.admitDate
                                };
                                Client.update({"_id": req.session.clientID}, {"participantUploadTemplate": template}, function (err, usr) {
                                    if (err) {
                                        logger.error('Error at uploadParticipantsMap upload template update query for clientID ' + req.session.clientID + ' ' + JSON.stringify(err));
                                    }
                                });
                            }
                            var rows = [];
                            for (var i = 0; i < previewLength; i++) {
                                rows.push({
                                    firstname: data[i][req.body.firstname],
                                    middlename: data[i][req.body.middlename],
                                    lastname: data[i][req.body.lastname],
                                    othername: data[i][req.body.othername],
                                    state_federal: data[i][req.body.sfid],
                                    ssn: data[i][req.body.ssn],
                                    birthdate: data[i][req.body.dob],
                                    gender: data[i][req.body.gender],
                                    race: data[i][req.body.race],
                                    region: data[i][req.body.region],
                                    maritalstatus: data[i][req.body.mstatus],
                                    nativeLang: data[i][req.body.language],
                                    veteran: data[i][req.body.veteran],
                                    isActive: data[i][req.body.isActive],
                                    admitDate: data[i][req.body.admitDate]
                                });
                            }
                            datas ={
                                "status": "success",
                                "tableHeaders": ['FirstName', 'Middle Name', 'LastName', 'Other Name', 'State Federal ID', 'SSN', 'Birth Date', 'Gender', 'Race', 'Marital Status', 'Native language', 'Veteran', 'Home Region', 'Status', 'Admit Date'],
                                "rows": rows,
                                'participantsSaveStatus': true
                            };
                        }
                        callback(null,stat)
                    }
                })
            },
            function getFilterCount(stat, callback) {
                _.filter(data, function (obj) {
                    if (obj[req.body.isActive] && obj[req.body.isActive].toLowerCase() == 'active') {
                        activeCount++;
                    }
                })
                callback(null, activeCount)
            }
            ], function (err, result) {
            if (activeCount > availParticipants) {
                datas.participantsSaveStatus = false ;
                res.status(200).json(datas);
            } else {
                res.status(200).json(datas);
            }
        })
    },

    uploadParticipantsSave : function(req,res) {
        if (req.session.uploadedFile) {

            var filePath = req.session.uploadedFile[0];

            var map=req.body.map;

            var workbook = XLSX.readFile(filePath);
            //Get first worksheet name
            var firstSheetName = workbook.SheetNames[0];
            //Get first sheet with data
            var worksheet = workbook.Sheets[firstSheetName];

            var data = XLSX.utils.sheet_to_row_object_array(worksheet);

            var activeCount = 0;
            var availableCount = 0;
            async.waterfall([
                function getparticipantStatistics(callback) {
                    participantStatistics(req.session.clientID, function (err, stat) {
                        if (err) {
                            logger.error('Error at uploadParticipantsSave calling participantStatistics for clientID ' + req.session.clientID + ' ' + JSON.stringify(err));
                            res.status(400).json({
                                "status": "error",
                                "message": "Not able to get available clients count"
                            });
                        } else {
                            availableCount = stat;
                            callback(null, stat)
                        }
                    })
                },
                function getFilterCount(stat, callback) {
                    _.filter(data, function (obj) {
                        if (obj[map.isActive] && obj[map.isActive].toLowerCase() == 'active') {
                            activeCount++;
                        }
                    })
                    callback(null, activeCount)
                }
            ], function (err, result) {
                if (activeCount > availableCount) {
                    res.json({"status": "error", "message": "Upgrade your plan to add clients"});
                }

            //Check whether sheet is null
            if (worksheet == null || worksheet["!ref"] == null) {
                res.json({"status": "error", "message": "Empty Work sheet"});
            }else if(map.length==0){
                res.json({"status": "error", "message": "Field map missing"});
            } else if(data.length<=0){
                res.status(200).json({"status":'error',"message":"Empty rows in uploaded file"});
            }else {
                Object.keys(worksheet).forEach(function (s) {
                    if (worksheet[s].w) {
                        delete worksheet[s].w;
                        worksheet[s].z = '0';
                    }
                });
                async.parallel({
                    races: function(cb){
                        Race.find({"clientID": req.session.clientID}, {"raceDesc": 1, "_id": 1}, function (err, races) {
                            var raceHash = new HashMap();
                            for (var i = 0; i < races.length; i++) {
                                raceHash.set(races[i].raceDesc.toLowerCase(), races[i]._id);
                            }
                            cb(null, raceHash);
                        });
                    },
                    genders: function(cb){
                        Gender.find({"clientID": req.session.clientID}, {"genderDesc": 1, "_id": 1}, function (err, genders) {
                            var gendHash = new HashMap();
                            for (var i = 0; i < genders.length; i++) {
                                gendHash.set(genders[i].genderDesc.toLowerCase(), genders[i]._id);
                            }
                            cb(null, gendHash);
                        });
                    },
                    languages: function(cb){
                        NativeLanguage.find({"clientID": req.session.clientID}, {
                            "nativeLangDesc": 1,
                            "_id": 1
                        }, function (err, languages) {
                            var langHash = new HashMap();
                            for (var i = 0; i < languages.length; i++) {
                                langHash.set(languages[i].nativeLangDesc.toLowerCase(), languages[i]._id);
                            }
                            cb(null, langHash);
                        });
                    },
                    maritstatus: function(cb){
                        MaritalStatus.find({"clientID": req.session.clientID}, {
                            "mstatusDesc": 1,
                            "_id": 1
                        }, function (err, mstatus) {
                            var msHash = new HashMap();
                            for (var i = 0; i < mstatus.length; i++) {
                                msHash.set(mstatus[i].mstatusDesc.toLowerCase(), mstatus[i]._id);
                            }
                            cb(null, msHash);
                        });
                    },
                    regions: function(cb){
                        Region.find({"clientID": req.session.clientID}, {"regionDesc": 1, "_id": 1}, function (err, regions) {
                            var regionHash = new HashMap();
                            for (var i = 0; i < regions.length; i++) {
                                regionHash.set(regions[i].regionDesc.toLowerCase(), regions[i]._id);
                            }
                            cb(null, regionHash);
                        });
                    }
                },function(err,results){

                    var clientid = req.session.clientID;

                    //Error File Creation
                    var workbook1 = new excel.Workbook();
                    workbook1.creator = 'Reentry Software';
                    workbook1.lastModifiedBy = 'Reentry Software';
                    workbook1.created = new Date();
                    workbook1.modified = new Date();
                    var sheet1 = workbook1.addWorksheet(firstSheetName);
                    var reColumns = [
                        {header: map.firstname, key: 'firstname'},
                        {header: (map.middlename || 'Middle Name'), key: 'middlename'},
                        {header: map.lastname, key: 'lastname'},
                        {header: (map.othername || 'Other Name'), key: 'othername'},
                        {header: (map.sfid || 'State Federal ID'), key: 'sfid'},
                        {header: (map.ssn || 'SSN'), key: 'ssn'},
                        {header: map.dob, key: 'dob'},
                        {header: map.gender, key: 'gender'},
                        {header: map.race, key: 'race'},
                        {header: (map.mstatus || 'Marital Status'), key: 'mstatus'},
                        {header: (map.language || 'Native Language'), key: 'language'},
                        {header: (map.veteran || 'Veteran'), key: 'veteran'},
                        {header: (map.militaryID || 'Militry ID'), key: 'militaryID'},
                        {header: (map.veteranstatus || 'Veteran Status'), key: 'veteranstatus'},
                        {header: map.region, key: 'region'},
                        {header: (map.isActive || 'Status'), key: 'isActive'},
                        {header: (map.admitDate || 'Admit Date'), key: 'admitDate'},
                        {header: 'Error Reason', key: 'reentryerrorreason'}
                    ];
                    sheet1.columns = reColumns;
                    var errRows = [];
                    async.eachSeries(data, function (item, callback) {
                        var errMsg = [];
                        var currentRow = item;
                        var row = {
                            clientID: mongoose.Types.ObjectId(clientid),
                            createdBy: req.session.userID,
                            created: new Date(),
                            status: item[map.veteranstatus],
                            militaryID: item[map.militaryID],
                            firstname: item[map.firstname],
                            middlename: item[map.middlename],
                            lastname: item[map.lastname],
                            othername: item[map.othername],
                            state_federal: item[map.sfid],
                            ssn: item[map.ssn],
                            birthdate: item[map.dob],
                            gender: results.genders.get(item[map.gender] ? item[map.gender].toLowerCase() : item[map.gender]),
                            race: results.races.get(item[map.race] ? item[map.race].toLowerCase() : item[map.race]),
                            region: results.regions.get(item[map.region] ? item[map.region].toLowerCase() : item[map.region]),
                            maritalstatus: results.maritstatus.get(item[map.mstatus] ? item[map.mstatus].toLowerCase() : item[map.mstatus]),
                            nativeLang: results.languages.get(item[map.language] ? item[map.language].toLowerCase() : item[map.language]),
                            veteran: item[map.veteran],
                            isActive: item[map.isActive],
                            admitDate: item[map.admitDate]
                        };
                        if (_.isEmpty(row.firstname)) {
                            errMsg.push('First Name is required');
                        }
                        if (_.isEmpty(row.lastname)) {
                            errMsg.push('Last Name is required');
                        }
                        if (_.isEmpty(row.birthdate)) {
                            errMsg.push('Birth Date is required');
                        }
                        if (row.gender == undefined) {
                            errMsg.push('Gender value not matched with lookup, Kindly add this at lookup setting');
                        }
                        if (row.race == undefined) {
                            errMsg.push('Race value not matched with lookup,Kindly add this at lookup setting');
                        }
                        if (row.region == undefined) {
                            errMsg.push('Region value not matched with lookup,Kindly add this at lookup setting');
                        }
                        /*if (row.maritalstatus == undefined) {
                            errMsg.push('Maritial Status value not matched with lookup,Kindly add this at lookup setting');
                        }
                        if (row.nativeLang == undefined) {
                            errMsg.push('Native Language value not matched with lookup,Kindly add this at lookup setting');
                        }*/
                        if (errMsg.length > 0) {
                            errRows.push([currentRow[map.firstname], currentRow[map.middlename], currentRow[map.lastname], currentRow[map.othername], currentRow[map.sfid], currentRow[map.ssn], currentRow[map.dob], currentRow[map.gender], currentRow[map.race], currentRow[map.mstatus], currentRow[map.language], currentRow[map.veteran], (currentRow[map.militaryID] || ''), (currentRow[map.veteranstatus] || ''), currentRow[map.region],
                                currentRow[map.isActive], currentRow[map.admitDate], errMsg]);
                            callback(null);
                        } else {
                            if(row.region){
                                row.serviceRegions = [row.region];
                            }
                            var participant = new Participant(row);
                            participant.isActive = row.isActive ?(row.isActive.toLowerCase()) == 'active' ? true : false : false;
                            participant.save( function (err) {
                                if (err) {
                                    errRows.push([currentRow[map.firstname], currentRow[map.middlename],currentRow[map.lastname], currentRow[map.othername], currentRow[map.sfid], currentRow[map.ssn], currentRow[map.dob], currentRow[map.gender], currentRow[map.race], currentRow[map.mstatus], currentRow[map.language], currentRow[map.veteran], (currentRow[map.militaryID] || ''), (currentRow[map.veteranstatus] || ''),currentRow[map.region],
                                        currentRow[map.isActive], currentRow[map.admitDate], errorHandler.getErrorMessage(err)]);
                                }
                                callback(null);
                                Activity.logStatus(participant.clientID, participant.createdBy, participant._id, participant._id, participant.isActive==true?'Active':'Inactive','Client', 'Demographic', 'added-import');
                            });
                        }
                    }, function (err) {
                        if (err) {
                            logger.error('Error at uploadParticipantsSave for clientID ' + req.session.clientID + ' ' + JSON.stringify(err));
                        } else {
                            if (errRows.length) {
                                sheet1.addRows(errRows);
                                var errorfilename = "./uploads/error-" + req.session.clientID + ".xlsx";
                                workbook1.xlsx.writeFile(errorfilename).then(function () {
                                    res.status(200).json({
                                        'status': 'error',
                                        'errorCount': errRows.length,
                                        'successCount': data.length - errRows.length,
                                        'message': errRows.length + ' clients not added. Please download error file',
                                        'errorfile': 'true'
                                    });
                                });
                            } else {
                                res.status(200).json({
                                    'status': 'success',
                                    'errorCount': errRows.length,
                                    'message': data.length + " clients added succssfully."
                                });
                            }
                            fs.rename(filePath, './uploads/processed-' + req.session.clientID + ".xlsx", function (err) {
                                if (err) {
                                    logger.error('Error at uploadParticipantsSave under file rename function for clientID ' + req.session.clientID + ' ' + JSON.stringify(err));
                                }
                            });
                        }
                    });
                });
            }
        })
        }else{
            res.status(200).json({"status":"error","message":"File missing!"})
        }
    },

    paricipantPhotoUpload: function (req, res) {
        var matchCon = {};
        async.waterfall([
            //unlink participant photo
            function unlinkPhoto(callback) {
                if (req.params.remove == 'true') {
                    matchCon = {$unset: {photo: ''}}
                    var docPath = './images/participants/' + req.params.photo;
                    fs.unlink(path.resolve(docPath), function (err) {
                        if (err) {
                            logger.error('Error unlinkPhoto for clientID ' + req.session.clientID + ' and error : Unable to delete photo from the folder ' + JSON.stringify(err));
                            callback(err, null)
                        }else{
                            callback(null, {})
                        }
                    });
                }else{
                    callback(null, {})
                }
            },
            //upload participant photo
            function uploadPhoto(remove, callback) {
                if (req.params.remove != 'true') {
                    var result = upload.single('photo');
                    result(req, res, function (err) {
                        if (err) {
                            logger.error('Error at uploadPhoto for clientID ' + req.session.clientID + ' and error : ' + JSON.stringify(err));
                            callback(err, {})
                        }else{
                            matchCon = {$set: {photo: req.file.filename}}
                            callback(err, req.file)
                        }
                    });
                } else {
                    callback(null, {})
                }
            },
            //update participant
            function updateParticipant(photoInfo, callback) {
                if (matchCon) {
                    Participant.update(
                        {_id: req.params.participantID},
                        matchCon,
                        function (err, result) {
                            if (err || result == null) {
                                logger.error('Error at updateParticipant for clientID ' + req.session.clientID + ' error :' + JSON.stringify(err));
                                callback(err, {})
                            } else {
                                callback(err, result);
                            }
                        }
                    );
                } else {
                    callback(null, {})
                }
            }
        ], function (err, result) {
            if (err) {
                logger.error('Error at paricipantPhotoUpload for clientID ' + req.session.clientID + ' error :' + JSON.stringify(err));
                res.status(400).json({message: 'Client photo upload error'});
            } else {
                res.status(200).json({message: 'OK'});
            }
        })
    },

    getParticipantPhoto: function (req, res) {

        if(req.params.imageName && req.params.imageName !== 'rtveDefalutImg'){
            fs.readFile(path.resolve('./images/participants/'+req.params.imageName), function (err, data) {
                if (err) {
                    logger.error('Error at getParticipantPhoto for clientID ' + req.session.clientID + ' error: ' + JSON.stringify(err));
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                } else {
                    res.json({'photo': data.toString('base64')});
                }
            });
        } else {
            fs.readFile(path.join(__dirname, '../../../public/img/profile/default.png'), function (err, data) {
                if (err) {
                    logger.error('Error at getParticipantPhoto else part for clientID ' + req.session.clientID + ' error: ' + JSON.stringify(err));
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                } else {
                    res.json({'photo': data.toString('base64')});
                }
            });
        }
    },

    uploadParticipantDocument: function (req, res) {
        var upload = multer({ dest: './documents/' + req.params.category+ '/' }).single('document');
        upload(req, res, function(err) {
            if(err) {
                logger.error('Error at uploadAddressDocument for clientID ' + req.session.clientID + ' and error : ' + JSON.stringify(err));
                return res.status(400).json({message: "d"});
            }

            if (req.file && req.file.filename) {
                var document = DocumentMapping();
                document.category = req.params.category;
                document.participantID = req.params.participantID;
                document.clientID = req.session.clientID;
                document.fileName = req.body.fileName;
                document.originFileName = req.file.originalname;
                document.fileID = req.file.filename;
                document.fileType = req.file.mimetype;
                document.createdBy = req.session.userID;
                if(req.body.reviewID) {
                    document.reviewID = (req.body.reviewID)?((req.body.reviewID !== 'null')? req.body.reviewID : ''):'';
                }
                document.created = new Date();

                document.save(function (err, doc) {
                    if (err) {
                        logger.error('Error at address document upload for clientID ' + req.session.clientID + ' and error : ' + JSON.stringify(err));
                        res.status(400).json({message: 'document upload failed'});
                    } else {
                        Activity.log(req.session.clientID, req.session.userID, doc.participantID, doc._id, 'Client', document.category, 'added', 'file');
                        res.status(200).json({message: 'success'});
                    }
                })
            } else {
                logger.error('Error at address document upload for clientID ' + req.session.clientID + ' and error : document not found');
                res.status(400).json({message: 'Participant photo upload error'});
            }
        });

    },

    getParticipantDocuments: function (req, res) {
        if (req.params.participantID != 'review') {
            var query = {
                clientID: mongoose.Types.ObjectId(req.session.clientID),
                participantID: mongoose.Types.ObjectId(req.params.participantID),
                category: req.params.category
            };

            var project = {
                fileID: 1,
                fileName: 1,
                created: 1,
                createdBy: 1,
                fileType: 1,
                reviewID: 1
            };

            DocumentMapping.find(query, project).populate('createdBy', 'displayName -_id').exec(function (err, docs) {
                if (err) {
                    logger.error('Error at getParticipantDocuments for clientID ' + req.session.clientID + ' and error :' + JSON.stringify(err));
                    res.status(400).json({message: 'something went wrong'});
                } else {
                    res.status(200).json(docs);
                }
            })
        } else {
            res.status(200).json([]);
        }
    },

    deleteParticipantDocument: function (req, res) {

        DocumentMapping.findById(mongoose.Types.ObjectId(req.params.docID), function (err, doc) {
            if (err) {
                logger.error('Error during deleteAddressDocument for clientID ' + req.session.clientID + ' and error :' + JSON.stringify(err));
                res.status(400).json({message: 'Unable to delete the document'});
            } else {
                if (!_.isEmpty(doc)) {

                    var docPath = './documents/' + doc.category + '/' + doc.fileID;

                    DocumentMapping.remove({_id: mongoose.Types.ObjectId(doc._id)}, function (err) {
                        if (err) {
                            logger.error('Error at deleteParticipantDocument for clientID ' + req.session.clientID + ' and error :' + JSON.stringify(err));
                            res.status(400).json({message: 'Unable to delete the document'});
                        } else {
                            obj = {
                                "types":"file",
                                "fileName":doc.fileName,
                                "module":"DemographyDeletedDocsHistory"
                            }
                            Activity.log(req.session.clientID, req.session.userID, doc.participantID, doc._id, 'Client', doc.category, 'deleted', obj);
                            res.status(200).json({message: 'success'});
                            //delete the file from the directory
                            fs.unlink(path.resolve(docPath), function (err) {
                                if (err) {
                                    logger.error('Error during deleteAddressDocument for clientID ' + req.session.clientID + ' and error : Unable to delete file from the folder ' + JSON.stringify(err));
                                }
                            });
                        }
                    });
                } else {
                    logger.error('Error during deleteAddressDocument for clientID ' + req.session.clientID + ' and error : document not found');
                    res.status(400).json({message: 'Unable to delete the document'});
                }
            }
        });
    },

    getPrcntInfoForRnr: function (req, res) {
        if(req.params.participantID){
            Participant.aggregate([
                {
                    $match:{
                        "clientID": mongoose.Types.ObjectId(req.session.clientID),
                        "_id": mongoose.Types.ObjectId(req.params.participantID)
                    }
                },
                {
                  $lookup : {
                      "from" : "genders",
                      "localField" : "gender",
                      "foreignField" : "_id",
                      "as" : "gender"
                  }
                },
                {
                  $unwind : {
                      "path": "$gender",
                      "preserveNullAndEmptyArrays": true
                  }
                },
                {
                    $lookup : {
                        "from" : "races",
                        "localField" : "race",
                        "foreignField" : "_id",
                        "as" : "race"
                    }
                },
                {
                    $unwind : {
                        "path": "$race",
                        "preserveNullAndEmptyArrays": true
                    }
                },
                {
                    $project: {
                        gender: "$gender.genderDesc",
                        race: "$race.raceDesc",
                        birthdate: 1,
                        priorArrstsCount: { $size: "$criminaljusticehistory"}
                    }
                }
            ]).exec(function (err, prcntInfo) {
                if (err) {
                    logger.error('Error at getPrcntInfoForRnr for clientID ' + req.session.clientID + ' error: ' + JSON.stringify(err));
                    res.status(400).json({message: 'Something went wrong'});
                } else {
                    if(!_.isEmpty(prcntInfo)){
                        res.status(200).json(prcntInfo[0]);
                    } else {
                        res.status(200).json({});
                    }
                }
            })
        } else {
            res.status(400).json({message: 'ID_NOT_FOUND'});
        }
    },
    //get participants assigned to current user
    getAssignedToUser: function (req, res) {
        User.findOne({_id: mongoose.Types.ObjectId(req.session.userID)}, {isAdmin: true}).exec(function (err, user) {
            if (err || !user) {
                logger.error('Error at getAssignedToUser for clientID ' + req.session.clientID + ' error: ' + JSON.stringify(err));
                res.status(400).json({message: 'Something went wrong'});
            } else {
                if (user.isAdmin) {
                    Participant.aggregate([
                        {
                            $match: req.matchCondObj
                        },
                        {
                            $project: {
                                firstname: 1,
                                lastname: 1,
                                birthdate: 1
                            }
                        }
                    ]).exec(function (err, prcntInfo) {
                        if (err) {
                            logger.error('Error at getAssignedToUser for clientID ' + req.session.clientID + ' error: ' + JSON.stringify(err));
                            res.status(400).json({message: 'Something went wrong'});
                        } else {
                            if (!_.isEmpty(prcntInfo)) {
                                res.status(200).json(prcntInfo);
                            } else {
                                res.status(200).json([]);
                            }
                        }
                    })

                } else {
                    Participant.aggregate([
                        {
                            $match: req.matchCondObj
                        },
                        {
                            $project: {
                                firstname: 1,
                                lastname: 1,
                                birthdate: 1,
                                assignedTo: {
                                    $filter: {
                                        input: "$assignedTo",
                                        as: "user",
                                        cond: { $eq: ['$$user.userID', mongoose.Types.ObjectId(req.session.userID)]}
                                    }
                                }
                            }
                        },
                        {
                            $match: {
                                "assignedTo": { $ne: []}
                            }
                        },
                        {
                            $project: {
                                firstname: 1,
                                lastname: 1,
                                birthdate: 1
                            }
                        }
                    ]).exec(function (err, prcntInfo) {
                        if (err) {
                            logger.error('Error at getAssignedToUser for clientID ' + req.session.clientID + ' error: ' + JSON.stringify(err));
                            res.status(400).json({message: 'Something went wrong'});
                        } else {
                            if (!_.isEmpty(prcntInfo)) {
                                res.status(200).json(prcntInfo);
                            } else {
                                res.status(200).json([]);
                            }
                        }
                    })
                }
            }
        });
    },

    //Function to check the participant region changes and its references in assignments
    participantRegionCheck: function (req, res) {
        var regionStatusOfPart = {
            regionChanged: false,
            assignmentHistory: false
        };
        async.waterfall([
            //To check both regions are different
            function (regionCheck) {
                Participant.findOne({_id: mongoose.Types.ObjectId(req.params.participantID)}, {region: 1})
                    .exec(function (err, existingRegion) {
                        regionCheck(err, existingRegion);
                })
            },
            //if region is different then check the history of assignments
            function (existingRegion, assignmentsCheck) {
                if (!_.isEmpty(existingRegion)) {
                    if (existingRegion.region.toString() != req.params.regionID) {
                        regionStatusOfPart.regionChanged = true;
                        var allowedStatus = ['Completed', 'Dropped'];
                        Participant.aggregate([
                            {
                                $match: {
                                    _id: mongoose.Types.ObjectId(req.params.participantID),
                                    "assignments.region": mongoose.Types.ObjectId(existingRegion.region)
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
                                        from: "assignmentstatuses",
                                        localField: "assignments.status",
                                        foreignField: "_id",
                                        as: "assignmentstatuses"
                                    }
                            },
                            {
                                $unwind: {
                                    path: "$assignmentstatuses",
                                    preserveNullAndEmptyArrays: false // optional
                                }
                            },
                            {
                                $match: {
                                    "assignmentstatuses.assignmentstatusDesc": {$nin: allowedStatus}
                                }
                            },
                        ]).exec(function (err, existingAssignments) {
                            if (!err && !_.isEmpty(existingAssignments)) {
                                regionStatusOfPart.assignmentHistory = true;
                            }
                            assignmentsCheck(err, regionStatusOfPart);
                        })
                    } else {
                        assignmentsCheck(null, regionStatusOfPart);
                    }
                } else {
                    assignmentsCheck('Not found', null);
                }
            }
        ], function (err, result) {
            if (err) {
                logger.error('Error at participantRegionCheck for clientID ' + req.session.clientID + 'participantID ' + req.params.participantID + ' error: ' + JSON.stringify(err));
                res.status(400).json({message: 'Something went wrong'});
            } else {
                res.status(200).json(result);
            }
        });
    },

    setFlag: function (req, res){
        Participant.update({"_id":mongoose.Types.ObjectId(req.params.participantID)},{$set: {"redFlag": req.params.flag}},function(err, doc){
            if (err) {
                logger.error('Error occurred at setFlag for clientID ' + req.session.clientID + ' and userID ' + req.session.userID + 'info ' + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                if (req.params.flag.toString() != "false") {
                    Activity.logStatus(req.session.clientID, req.session.userID, req.params.participantID, req.params.participantID, "", "Client", "Incident Red Flag ", "Added");
                } else {
                    Activity.logStatus(req.session.clientID, req.session.userID, req.params.participantID, req.params.participantID, "", "Client", "Incident Red Flag ", "Removed");
                }
                Participant.find({"_id": mongoose.Types.ObjectId(req.params.participantID)}, {
                    firstname: 1,
                    lastname: 1
                }).exec(function (err, participants) {
                    if (err) {
                        logger.error('Error at setFlag for clientID ' + req.session.clientID + ' ' + JSON.stringify(err));
                        return res.status(400).send({
                            message: errorHandler.getErrorMessage(err)
                        });
                    } else {
                        res.status(200).json(participants[0]);
                    }
                });
            }
        });
    },

    addTransferRegion: function (req, res){
        var trRegion = req.body;
        trRegion._id = mongoose.Types.ObjectId();
        trRegion.created = new Date();
        trRegion.createdBy = req.session.userID;
        trRegion.updated = trRegion.created;
        trRegion.updatedBy = trRegion.createdBy;
        Participant.update({_id:mongoose.Types.ObjectId(req.params.participantID)},{$set:{updated:new Date(),updatedBy:req.session.userID},$push:{"transferRegion":trRegion}},{runValidators: true},function(err,doc){
            if (err) {
                logger.error('Error occurred at addTransferRegion for clientID ' + req.session.clientID + ' and userID ' + req.session.userID + 'info ' + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                Activity.log(req.session.clientID, req.session.userID, req.params.participantID, req.params.participantID, 'Client', 'Demographic', 'Transfer Region Added');
                res.status(200).json({"message": "success"});
            }
        });
    },


    getTransferRegionByID : function (req, res) {
        Participant.findOne({"transferRegion._id": mongoose.Types.ObjectId(req.params.transferRegionID)}, {"_id":0,"transferRegion.$": true}).exec(function (err, participant) {
            if (err) {
                logger.error('editTransferRegion error while getting transferRegion for clientID '+req.session.clientID+' and transfer RegionID '+req.params.transferRegionID+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {

                res.status(200).json(participant);
            }
        });
    },

    updateTransferRegion : function (req, res) {
        var transferRegion = req.body;
        transferRegion.updated = new Date();
        transferRegion.updatedBy = req.session.userID;
        Participant.findOneAndUpdate({"transferRegion._id": req.body._id}, {$set: {"updated": new Date(), "updatedBy":req.session.userID, "transferRegion.$": transferRegion}},{runValidators: true}, function (err, participant) {
            if (err) {
                logger.error('updateParticipant transferRegion error for clientID '+req.session.clientID+' and transferRegionID '+req.body._id+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                Activity.log(req.session.clientID, req.session.userID, participant._id, participant._id, 'Client', 'Demographic','Client Transfer Region Updated');
                res.status(200).json({"message": "success"});
            }
        });
    },

    deleteTransferRegion : function (req, res) {
        Participant.findOneAndUpdate({"transferRegion._id":req.params.transferRegionID}, {$set :{ "updated": new Date(), updatedBy : req.session.userID }, $pull: {"transferRegion": {"_id": req.params.transferRegionID}}}, function (err, doc) {
            if (err) {
                logger.error('Error at delete Participant transferRegion for clientID '+req.session.clientID+' and transferRegionID'+req.params.transferRegionID+' '+JSON.stringify(err));
                return res.status(400).send({message: errorHandler.getErrorMessage(err)
                });
            } else {
                Activity.log(req.session.clientID, req.session.userID, doc._id, doc._id, 'Client', 'Demographic','Client Transfer Region Deleted');
                res.status(200).json({"message": "success"});
            }
        });
    },

    getTransferRegions : function (req, res) {
        Participant.aggregate(
            [
                {
                    $match: {
                        "clientID" : mongoose.Types.ObjectId(req.session.clientID), "_id":mongoose.Types.ObjectId(req.params.participantID)
                    }
                },
                {
                    $project: {
                        _id:1,
                        transferRegion : 1
                    }
                },

                {
                    $unwind: "$transferRegion"
                },
                {
                    $lookup: {
                        "from" : "regions",
                        "localField" : "transferRegion.fromRegion",
                        "foreignField" : "_id",
                        "as" : "regions"
                    }
                },
                {
                    $lookup: {
                        "from" : "regions",
                        "localField" : "transferRegion.toRegion",
                        "foreignField" : "_id",
                        "as" : "toregions"
                    }
                },
                {
                    $project: {
                        _id : "$transferRegion._id",
                        fromRegion : "$regions.regionDesc",
                        toRegion : "$toregions.regionDesc",
                        transferDate: "$transferRegion.transferDate",
                        created: "$transferRegion.created"
                    }
                },
                {
                    $sort : {
                        created : -1
                    }
                }
            ]
        ).exec(function (err, participants) {
            if (err) {
                logger.error('Error at getTransferRegions for clientID '+req.session.clientID+' and transfeRegionID'+req.params.participantID+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(participants);
            }
        });
    }
};

function participantStatistics(client_ID,availableReturn){

    var clientID = mongoose.Types.ObjectId(client_ID);
    async.waterfall([
        //get the participant count from clients
        function getClient(clientInfo) {
            Client.findOne({"_id" : clientID}, { numbParticipants: 1}).exec(function (err, planCount) {
                clientInfo(err, planCount);
            })
        },
        //get the count of participants
        function totCount(planCount, participantCount) {
            Participant.count({"clientID" : clientID, isActive: true}).exec(function (err, prcntCount) {
                participantCount(err, planCount, prcntCount);
            })
        },
        //chec available participant count
        function isAllowed(planCount, prcntCount, availableCount) {
            var aCount = 0;
            if(!_.isEmpty(planCount)){
                aCount = planCount.numbParticipants - prcntCount;
                availableCount(null, aCount);
            } else {
                aCount = -1;
                availableCount(null, aCount);
            }
        }
    ], function (err, result) {
        availableReturn(err, result);
    })
}

function assignedToUsersEmail(clientID, prcntDetail, callback) {
    User.find({
        "client.clientID": mongoose.Types.ObjectId(clientID),
        "status":"Active",
        "_id": {$in: prcntDetail.assignedToAry}
    }, {firstName: 1, lastName: 1, email: 1}, function (err, users) {
        if (err) {
            callback(err, null)
        } else {
            if (!_.isEmpty(users)) {
                _.forEach(users, function (user) {
                    var mailObj = {};
                    mailObj.firstname = user.firstName;
                    mailObj.lastname = user.lastName;
                    mailObj.toaddress = user.email;
                    mailObj.subject = 'New Caseload Assignment';
                    mailObj.prcntDetail = prcntDetail;
                    mailObj.userDetail = user;
                    mailer.sendEmail("ASSIGNEDTO_NOTIFICATION", mailObj, user.client.clientID, user._id);
                });
                callback(null, 'success');
            } else {
                callback(null, 'success');
            }
        }
    })
}

function newAssignedToUsers(existingUser, proposedUser, callback) {
    var distinctUsersAry = [];
    var tempWatcher = true;

    if(_.isEmpty(existingUser)){
        _.forEach(proposedUser, function (newuser) {
            distinctUsersAry.push(mongoose.Types.ObjectId(newuser.userID));
        })
    } else {
        _.forEach(proposedUser, function (newuser) {
            tempWatcher = true;
            _.forEach(existingUser, function (olduser) {
                if(newuser.userID.toString() === olduser.userID.toString()){
                    tempWatcher = false;
                }
            });
            if(tempWatcher){
                distinctUsersAry.push(mongoose.Types.ObjectId(newuser.userID));
            }
        });
    }
    callback(distinctUsersAry);
}

function createCalendarEvent(clientID, userID, participant, dependentName, eventID, eventDate, callback) {
    var toDayDate = new Date(),
        endTime = new Date(eventDate),
        todo = new TodoList();
    try {
        todo.clientID = clientID;
        todo.userID = userID;
        /*todo.users = participant.assignedTo;*/
        todo.start = eventDate;
        todo.end = eventDate;
        todo.startTime = eventDate;
        todo.endTime = endTime.setMinutes(endTime.getMinutes() + 30);
        todo.created = toDayDate;
        todo.updated = toDayDate;
        todo.allDay = false;
        todo.privacy = 'Public';
        todo.title = participant.firstname+' '+ participant.lastname+'('+dependentName+') Custodial Proceeding';
        todo.type = "Litigation";
        todo.groupDateID = eventID;
    } catch (err) {
        callback(err, null);
    }
    callback(null, todo);
}

function getUpdatedTodo(clientID, litigationEventID, callback) {
    TodoList.findOne({
        clientID: mongoose.Types.ObjectId(clientID),
        groupDateID: mongoose.Types.ObjectId(litigationEventID),
        isUpdated: true
    }, function (err, todo) {
        callback(err, todo)
    })
}

function updateParticipantLitigaion(clientID, participantID, dependentID, updateCond, callback) {
    Participant.update({
        clientID: mongoose.Types.ObjectId(clientID),
        _id: mongoose.Types.ObjectId(participantID),
        "dependents._id": mongoose.Types.ObjectId(dependentID)
    }, updateCond, function (err, doc) {
        callback(err, doc)
    })
}

function deleteTodo(clientID, litigationEventID, callback) {
    TodoList.deleteMany({
        clientID: mongoose.Types.ObjectId(clientID),
        groupDateID: mongoose.Types.ObjectId(litigationEventID)
    }, function (err, deleted) {
        callback(err, deleted)
    });
}

function eventsUpdate(clientID, userID, bodyData, dependent, calendarEventOpt, callback) {
    async.waterfall([
        //To delete calendar events
        function deleteCalendarEvent(callback) {
            if (calendarEventOpt === 'DeleteEvents') {
                getUpdatedTodo(clientID, dependent.litigationEventID, function (err, updated) {
                    if (err) {
                        logger.error("Error during getUpdatedTodo in deleteCalendarEvent inside updateParticipant ClientID- " + clientID + " and UserID- " + userID + " Stack" + JSON.stringify(err));
                    } else {
                        updateParticipantLitigaion(clientID, bodyData._id, dependent._id, {$unset: {"dependents.$.litigationEventID": 1}}, function (err, doc) {
                            if (err) {
                                logger.error("Error during updateParticipantLitigaion in updateParticipant ClientID- " + clientID + " and UserID- " + userID + " Stack" + JSON.stringify(err));
                            }
                        });
                        if (_.isEmpty(updated)) {
                            deleteTodo(clientID, dependent.litigationEventID, function (err, deleted) {
                                if (err) {
                                    logger.error("Error occurred during delete calendar events inside updateParticipant for ClientID- " + clientID + " and UserID- " + userID + " Stack " + JSON.stringify(err));
                                }
                            });
                        }
                    }
                })
            } else {
                callback(null, dependent, calendarEventOpt);
            }
        },
        function updateCalendarEvent(dependent, calendarEventOpt, callback) {
            if (calendarEventOpt === 'UpdateEvents') {
                calendarEventOpt = 'CreateEvents';
                getUpdatedTodo(clientID, dependent.litigationEventID, function (err, updated) {
                    if (err) {
                        logger.error("Error during getUpdatedTodo in deleteCalendarEvent inside updateParticipant ClientID- " + clientID + " and UserID- " + userID + " Stack" + JSON.stringify(err));
                    } else {
                        if (_.isEmpty(updated)) {
                            deleteTodo(clientID, dependent.litigationEventID, function (err, deleted) {
                                if (err) {
                                    logger.error("Error occurred during delete calendar events inside updateParticipant for ClientID- " + clientID + " and UserID- " + userID + " Stack " + JSON.stringify(err));
                                } else {
                                    callback(null, dependent, calendarEventOpt);
                                }
                            });
                        } else {
                            callback(null, dependent, calendarEventOpt);
                        }
                    }
                })
            } else {
                callback(null, dependent, calendarEventOpt);
            }
        },
        // to create new calendar events
        function addCalendarEvent(dependent, calendarEventOpt, callback) {
            if (calendarEventOpt === 'CreateEvents') {
                var eventsArr = [];
                dependent.litigationEventID = new ObjectID();
                _.forEach(dependent.litigations, function (cdate) {
                    if (cdate.courtDate) {
                        createCalendarEvent(clientID, userID, bodyData, dependent.dependentName, dependent.litigationEventID, cdate.courtDate, function (err, cal) {
                            if (err) {
                                logger.error("Error during createCalendarEvent function in updateParticipant ClientID- " + clientID + " and UserID- " + userID + " Stack" + JSON.stringify(err));
                            } else {
                                eventsArr.push(cal);
                            }
                        });
                    }
                });
                if (!_.isEmpty(eventsArr)) {
                    TodoList.insertMany(eventsArr, function (err, doc) {
                        if (err) {
                            logger.error("Error during Todolist insertmany function in updateParticipant ClientID- " + clientID + " and UserID- " + userID + " Stack" + JSON.stringify(err));
                        } else {
                            updateParticipantLitigaion(clientID, bodyData._id, dependent._id, {$set: {"dependents.$.litigationEventID": dependent.litigationEventID}}, function (err, doc) {
                                if (err) {
                                    logger.error("Error during updateParticipantLitigaion in updateParticipant ClientID- " + clientID + " and UserID- " + userID + " Stack" + JSON.stringify(err));
                                }
                            });
                        }
                    });
                }
            }
        }
    ], function (err, result) {
        callback(err, result)
    });
}

function getParticipantsInfo(reqMatchCondObj, matchOBJ, dataTableParams, isExcel, callback) {
    var query = [
        {
            $match: reqMatchCondObj
        },
        {
            $lookup: {
                "from":"regions",
                "localField":"region",
                "foreignField":"_id",
                "as":"region"
            }
        },
        {
            $unwind: {
                "path": "$region",
                "preserveNullAndEmptyArrays": true
                    }
        },
        {
            $lookup: {
                "from": "maritalstatuses",
                "localField": "maritalstatus",
                "foreignField": "_id",
                "as": "maritalstatus"
            }
        },
        {
            $project: {
                "clientID": 1,
                "firstname": 1,
                "lastname": 1,
                "participantIDNumber": 1,
                "ssn": {
                    $cond: [{$and: [{$ne: ["$ssn", '']}, {$ne: ["$ssn", null]}]}, {$concat: ["XXX-XX-", {$substr: ["$ssn", 7, 11]}]}, ""]
                },
                "birthdate": "$birthdate",
                //"birthdate": {$dateToString: {format: "%m-%d-%Y", date: "$birthdate"}},
                "state_federal": 1,
                maritalstatus:"$maritalstatus.mstatusDesc",
                "isActive": 1,
                "statusChangeDate": "$statusChangeDate",
                /*"statusChangeDate": {$dateToString: {format: "%m-%d-%Y", date: "$statusChangeDate"}},*/
                "assignedTo.userID": 1,
                region: "$region.regionDesc",
                serviceRegions: 1,
                redFlag: {$ifNull: ["$redFlag", false]},
                created: 1
            }
        },
        {
            $unwind: {
                "path": "$assignedTo",
                "preserveNullAndEmptyArrays": true
            }
        },
        {
            $group: {
                _id: "$_id",
                "clientID": {$first: "$clientID"},
                "firstname": {$first: "$firstname"},
                "lastname": {$first: "$lastname"},
                "participantIDNumber": {$first: "$participantIDNumber"},
                "ssn": {$first: "$ssn"},
                "birthdate": {$first: "$birthdate"},
                "state_federal": {$first: "$state_federal"},
                "maritalstatus": {$first: "$maritalstatus"},
                "isActive": {$first: "$isActive"},
                "statusChangeDate": {$first: "$statusChangeDate"},
                "assignedTo": {
                    $addToSet: {
                        userID: "$assignedTo.userID"
                    }
                },
                "region": {$first: "$region"},
                "serviceRegions": {$first: "$serviceRegions"},
                "redFlag": {$first: "$redFlag"},
                "created": {$first: "$created"}
            }
        },
        {
            $unwind: {
                "path": "$assignedTo",
                "preserveNullAndEmptyArrays": true
            }
        },
        {
            $lookup: {
                "from": "regions",
                "localField": "serviceRegions",
                "foreignField": "_id",
                "as": "serviceRegions"
            }
        },
        {
            $lookup: {
                "from": "users",
                "localField": "assignedTo.userID",
                "foreignField": "_id",
                "as": "users"
            }
        },
        {
            $unwind: {
                "path": "$users",
                "preserveNullAndEmptyArrays": true
            }
        },
        {
            $group: {
                _id: "$_id",
                "clientID": {$first: "$clientID"},
                "firstname": {$first: "$firstname"},
                "lastname": {$first: "$lastname"},
                "participantIDNumber": {$first: "$participantIDNumber"},
                "ssn": {$first: "$ssn"},
                "birthdate": {$first: "$birthdate"},
                "state_federal": {$first: "$state_federal"},
                maritalstatus: {$first: "$maritalstatus"},
                "isActive": {$first: "$isActive"},
                "statusChangeDate": {$first: "$statusChangeDate"},
                "assignedTo": {
                    $addToSet: {
                        $concat: ["$users.firstName", " ", "$users.lastName"]
                    }
                },
                "region": {$first: "$region"},
                "serviceRegions": {
                    $addToSet: "$serviceRegions.regionDesc"
                },
                "redFlag": {$first: "$redFlag"},
                "created": {$first: "$created"}
            }
        },
        {
            $unwind: {
                "path": "$serviceRegions",
                "preserveNullAndEmptyArrays": true
            }
        },
        {
            $sort: dataTableParams.sort
        },
        {
            $project: {
                "_id": 1,
                "clientID": 1,
                "firstname": 1,
                "lastname": 1,
                "participantIDNumber": 1,
                "ssn": 1,
                "birthdate": {$dateToString: {format: "%m-%d-%Y", date: "$birthdate"}},
                "state_federal": 1,
                maritalstatus: 1,
                "isActive": 1,
                "statusChangeDate": {$dateToString: {format: "%m-%d-%Y", date: "$statusChangeDate"}},
                "assignedTo": 1,
                "region": 1,
                "serviceRegions": 1,
                "redFlag": 1,
                "created": {$dateToString: {format: "%m-%d-%Y", date: "$created"}},
                "recordsFiltered": 1
            }
        },
        {$match: matchOBJ},
        {
            $group: {
                _id: "$clientID",
                "recordsFiltered": {$sum: 1},
                "participantInfo": {
                    $push: {
                        "_id": "$_id",
                        "firstname": "$firstname",
                        "lastname": "$lastname",
                        "participantIDNumber": "$participantIDNumber",
                        "ssn": "$ssn",
                        "birthdate": "$birthdate",
                        "state_federal": "$state_federal",
                        "maritalstatus": "$maritalstatus",
                        "isActive": "$isActive",
                        "statusChangeDate": "$statusChangeDate",
                        "assignedTo": "$assignedTo",
                        "region": "$region",
                        "serviceRegions": "$serviceRegions",
                        "redFlag": "$redFlag",
                        "created": "$created"
                    }
                }
            }
        },
        {
            $unwind: {
                "path": "$participantInfo",
                "preserveNullAndEmptyArrays": true
            }
        },
    ];
    if(!isExcel){
        query.push({   $limit: dataTableParams.start + dataTableParams.length });
        query.push({   $skip: dataTableParams.start  });
    }
    query.push({
        $project: {
            "_id": "$participantInfo._id",
            "firstname": "$participantInfo.firstname",
            "lastname": "$participantInfo.lastname",
            "participantIDNumber": "$participantInfo.participantIDNumber",
            "ssn": "$participantInfo.ssn",
            "birthdate": "$participantInfo.birthdate",
            "state_federal": "$participantInfo.state_federal",
            "maritalstatus": "$participantInfo.maritalstatus",
            "isActive": {
                $cond: {
                    if: {$eq: [ "$participantInfo.isActive", true]},
                    then: 'Active',
                    else: 'Inactive'
                }
            },
            "statusChangeDate": "$participantInfo.statusChangeDate",
            "assignedTo": "$participantInfo.assignedTo",
            "region": "$participantInfo.region",
            "serviceRegions": "$participantInfo.serviceRegions",
            "redFlag": "$participantInfo.redFlag",
            "created": "$participantInfo.created",
            "recordsFiltered": 1
        }
    });
    Participant.aggregate(query).collation({
        locale: "en",
        caseFirst: "lower"
    }).exec(function (err, data) {
        callback(err, data)
    })
}
