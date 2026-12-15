var _                       = require('lodash'),
    errorHandler            = require('../errors.server.controller.js'),
    mongoose                = require('mongoose'),
    Assignment              = mongoose.model('Assignment'),
    Participant             = mongoose.model('Participant'),
    AssignmentStatus        = mongoose.model('AssignmentStatus'),
    AssessmentFrequency     = mongoose.model('AssessmentFrequency'),
    Initiative              = mongoose.model('Initiative'),
    InitiativeLookup        = mongoose.model('InitiativeLookup'),
    Attendance              = mongoose.model('Attendance'),
    async                   = require('async'),
    TodoList                = mongoose.model('TodoList'),
    ObjectID                = require('mongodb').ObjectID,
    logger                  = require('../../logger'),
    moment                  = require('moment'),
    Activity                = require('../activity.server.controller');
    require('moment-recur2');

module.exports = {

    addAssignments: function (req, res) {
        var bodyData = req.body;
        var clientID = req.session.clientID;
        var userID = req.session.userID;
        var assingmentAdded = [];
        var assingmentFailed = [];
        async.waterfall([
            function getInitiativeInfo(addAssignments) {
                // get initiative details for calendar
                findInitiative(bodyData.initiative, bodyData.supplier, bodyData.track, clientID, function (err, program) {
                    if (err || _.isEmpty(program)) {
                        logger.error("Error occurred in getInitiativeDetails in add assignments for ClientID- " + clientID + " and UserID- " + userID + " Stack" + JSON.stringify(err));
                        res.status(400).json({message: "Unable to create assignments. please try again!"});
                    } else {
                        addAssignments(null, program);
                    }
                });
            },
            function addAssignments(program, checkAssignStatus) {
                if (!_.isEmpty(bodyData.participant)) {
                    _.forEach(bodyData.participant, function (part, index) {
                        var assignment = new Assignment(bodyData);
                        assignment.created = new Date();
                        assignment.createdBy = userID;
                        assignment.updated = assignment.created;
                        assignment.updatedBy = assignment.createdBy;
                        assignment.initiativeID = program._id;
                        //assignment.participantRegion = program.region;

                        /*if(program.region.toString() != part.region){
                            logger.error("In addAssignments initiative and participant region are not equal for ParticipantID- " + part._id + " Initiative ID- " + program._id + " ClientID- " + clientID + " and UserID- " + userID );
                        }*/

                        Participant.findOneAndUpdate({_id: mongoose.Types.ObjectId(part._id)}, {
                            $set: {
                                updated: new Date(),
                                updatedBy: userID
                            }, $push: {"assignments": assignment}
                        }, {
                            fields: {
                                "firstname": 1,
                                "lastname": 1,
                                "assignedTo.userID": 1,
                            }
                        }).exec(function (err, doc) {
                            if (err) {
                                logger.error("Error occurred in addAssignments for ParticipantID- " + part._id + " ClientID- " + clientID + " and UserID- " + userID + " Stack" + JSON.stringify(err));
                                assingmentFailed.push({participantID: part._id});
                            } else {
                                // Log activity for each participant assignment
                                Activity.log(clientID, userID, part._id, assignment._id, 'Client', 'Assignment', 'added');
                                //push assignment details in an array to create calendar event later
                                var calendarObj = {
                                    _id: doc._id,
                                    firstname: doc.firstname,
                                    lastname: doc.lastname,
                                    assignedTo: doc.assignedTo,
                                    assignmentID: assignment._id
                                };
                                assingmentAdded.push(calendarObj);
                            }
                            if ((bodyData.participant.length - 1) == index) {
                                // Update available capacity async
                                updateAvailableCapacity(clientID, program._id, function (err, doc) {
                                    if (err) {
                                        logger.error("Error occurred during update available capacity - assignmentID-" + assignment._id + "  for  ClientID- " + clientID + " and UserID- " + userID + " Stack" + JSON.stringify(err));
                                    }
                                });
                                // Create calendar event async
                                if (!_.isEmpty(assingmentAdded)) {
                                    res.status(200).json({message: "success"});
                                    checkAssignStatus(null, assingmentAdded, program);
                                } else {
                                    res.status(400).json({message: "Unable to add assignments"});
                                }
                            }
                        });
                    });
                } else {
                    logger.error("Participant data is empty in add Assignments for  ClientID- " + clientID + " and UserID- " + userID + " Stack" + JSON.stringify(err));
                    res.status(400).json({message: "Participants field can't be empty!"});
                }
            },

            function checkAssignStatus(assingmentAdded, program, getReviewFreq) {
                //if review frequency is not null, then check status is assigned
                if (bodyData.frequency) {
                    checkAssignmentStatus(bodyData.status, clientID, function (err, assigned) {
                        if (assigned || err) {
                            getReviewFreq(err, assingmentAdded, program);
                        }
                    });
                }
            },
            function getReviewFreq(assingmentAdded, program, calculateDates) {
                // get review frequency
                getReviewFrequency(bodyData.frequency, clientID, function (err, freq) {
                    if (!_.isEmpty(freq) || err) {
                        calculateDates(err, assingmentAdded, program, freq);
                    }

                });
            },
            function calculateDates(assingmentAdded, program, freq, populateCalEvents) {
                // calculate calendar start and end dates based on review frequency
                calcCalendarDates(program, freq, bodyData.enrolldate,bodyData.customdate, function (err, dateObj) {
                    if (!_.isEmpty(dateObj.recurrences) || err) {
                        var programName = program.initiativename.initiative;
                        populateCalEvents(err, assingmentAdded, programName, dateObj)
                    }
                });
            },
            function populateCalEvents(assingmentAdded, programName, dateObj, createCalEvents) {
                var calendarRefs = [];
                var calendarArr = [];
                /*var errorsArr = [];*/
                _.forEach(assingmentAdded, function (part) {
                    var prcnt = {};
                    prcnt.firstname = part.firstname;
                    prcnt.lastname = part.lastname;
                    prcnt.assignedTo = part.assignedTo;
                    var assignmentEventID = ObjectID();
                    calendarRefs.push({assignmentID: part.assignmentID, assignmentEventID: assignmentEventID});
                    _.forEach(dateObj.recurrences, function (date) {
                        createCalendarEvent(clientID, userID, prcnt, programName, date, assignmentEventID, function (err, cal) {
                            if (err) {
                                /* errorsArr.push({assignmentID: part.assignmentID, assignmentEventID: assignmentEventID});*/
                                logger.error("Error during createCalendarEvent function in add assignments ClientID- " + clientID + " and UserID- " + userID + " Stack" + JSON.stringify(err));
                                createCalEvents(err);
                            } else {
                                calendarArr.push(cal);
                            }
                        });
                    });
                });
                // if there is no error when populating calendar array then insert to todolist
                if (!_.isEmpty(calendarArr)) {
                    createCalEvents(null, calendarArr, calendarRefs);
                }
            },
            function createCalEvents(calendarArr, calendarRefs, updateCalendarRefs) {
                TodoList.insertMany(calendarArr, function (err, doc) {
                    if (err) {
                        logger.error("Error during Todolist insertmany function in add assignments ClientID- " + clientID + " and UserID- " + userID + " Stack" + JSON.stringify(err));
                        var delRefs = [];
                        forEach(calendarRefs, function (ref) {
                            delRefs.push(ref);
                        });
                        TodoList.deleteMany({groupDateID: {$in: delRefs}}, function (err, del) {
                            if (err) {
                                logger.error("Error during Todolist deleteMany function in add assignments ClientID- " + clientID + " and UserID- " + userID + " Stack" + JSON.stringify(err));
                            }
                        });
                    } else {
                        updateCalendarRefs(null, calendarRefs);
                    }
                });
            },
            // used to map assignment and calendar events
            function updateCalendarRefs(calendarRefs, done) {
                _.forEach(calendarRefs, function (ref) {
                    Participant.findOneAndUpdate({"assignments._id": mongoose.Types.ObjectId(ref.assignmentID)}, {
                        $set: {
                            "assignments.$.assignmentEventID": ref.assignmentEventID
                        }
                    }).exec(function (err, doc) {
                        if (err) {
                            logger.error("Error during assignmentEventID update in  add assignments ClientID- " + clientID + " and UserID- " + userID + " Stack" + JSON.stringify(err));
                        }
                        done();
                    });
                });

            }
        ], function done(err, doc) {
            if (err) {
                logger.error("Error during add assignments ClientID- " + clientID + " and UserID- " + userID + " Stack" + JSON.stringify(err));
            }
        })
    },

    getAssignedInitiatives: function (req, res) {
        var dataTableParams = JSON.parse(req.params.draw);
        var matchOBJ = {};
        var coulmnFilterData = [];
        var searchFilterData = [];
        if(req.matchCondObj["region"]){
            req.matchCondObj["assignments.region"] = req.matchCondObj["region"];
            delete req.matchCondObj["region"];
        }
        //To generate match condotion for column filter search
        dataTableParams.columns.forEach(function (column) {
            var tempOBJ = {};
            if (column.name && column.search.value) {
                        tempOBJ[column.name] = {
                            "$regex": column.search.value.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&'),
                            "$options": "i"
                        }
                coulmnFilterData.push(tempOBJ);
            }
            tempOBJ = {};
            if (column.name && dataTableParams.search.value && dataTableParams.search.value != 'NULL') {
                tempOBJ[column.name] = {
                    "$regex": dataTableParams.search.value.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&'),
                    "$options": "i"
                };
                searchFilterData.push(tempOBJ);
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
                function (getAssignments) {
                    getAssignenmentInfo(req.matchCondObj, matchOBJ, dataTableParams, false, function (err, data) {
                        if (err) {
                            logger.error("Error on getAssignedInitiatives IF - excel is false block  for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                            getAssignments(err, null);
                        } else {
                            var out = {
                                "draw" : dataTableParams.draw,
                                "data" : data,
                                "recordsTotal" : 0,
                                "recordsFiltered" : 0
                            };
                            if(!_.isEmpty(data)){
                                out.recordsTotal = data[0].records || 0 ;
                                out.recordsFiltered = data[0].recordsFiltered || 0;
                            }
                            res.status(200).json(out);
                        }
                    });
                }
            ], function (err, result) {
                if (err) {
                    res.status(400).json({message: "Something went wrong"});
                }
            });
        } else {
            getAssignenmentInfo(req.matchCondObj, matchOBJ, dataTableParams, true, function (err, data) {
                if (err) {
                    logger.error("Error on getAssignedInitiatives - excel is true block  for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                    res.status(400).json({message: "Something went wrong"});
                } else {
                    res.status(200).json({
                        data: data, header: {
                            clientname: "Client Name",
                            initiativeName: "Initiative",
                            supplierName: "Partner",
                            track: "Track",
                            region: "Service Regions",
                            enrolldate: "Enrollment Date",
                            enddate: "Completion Date",
                            disenrolldate: "Disenroll Date",
                            assignmentStatus: "Status"
                        }
                    });
                }
            });
        }
    },

    getAssignmentByID : function (req, res) {

        Participant.aggregate([
            {
                $match: {"assignments._id": mongoose.Types.ObjectId(req.params.assignmentID)}
            },
            {
                $unwind: "$assignments"
            },
            {
                $match: {"assignments._id": mongoose.Types.ObjectId(req.params.assignmentID)}
            },
            {
                $project: {
                    firstname : 1,
                    lastname : 1,
                    "assignments":1

                }
            },
            {
                $lookup: {
                    "from" : "initiatives",
                    "localField" : "assignments.initiativeID",
                    "foreignField" : "_id",
                    "as" : "initiatives"
                }
            },
            {
                $unwind: {
                    "path": "$initiatives",
                    "preserveNullAndEmptyArrays": true
                }
            },
            {
                $project: {
                    "_id" : 0,
                    "firstname": 1,
                    "lastname": 1,
                    "assignments":1,
                    "initiativeNameID" : "$initiatives.initiativename",
                    "programNameID" : "$initiatives.programname",
                    "supplierID" : "$initiatives.supplier",
                    "track" : "$initiatives.track"
                }
            },
            {
                $lookup: {
                    "from" : "initiativelookups",
                    "localField" : "initiativeNameID",
                    "foreignField" : "_id",
                    "as" : "initiative"
                }
            },
            {
                $unwind: {
                    "path": "$initiative",
                    "preserveNullAndEmptyArrays": true
                }
            },
            {
                $lookup: {
                    "from" : "programnames",
                    "localField" : "programNameID",
                    "foreignField" : "_id",
                    "as" : "service"
                }
            },
            {
                $unwind: {
                    "path": "$service",
                    "preserveNullAndEmptyArrays": true
                }
            },
            {
                $lookup: {
                    "from" : "suppliers",
                    "localField" : "supplierID",
                    "foreignField" : "_id",
                    "as" : "supplier"
                }
            },
            {
                $unwind: {
                    "path": "$supplier",
                    "preserveNullAndEmptyArrays": true
                }
            },
            {
                $lookup: {
                    "from" : "assignmentstatuses",
                    "localField" : "assignments.status",
                    "foreignField" : "_id",
                    "as" : "astatus"
                }
            },
            {
                $unwind: {
                    "path": "$astatus",
                    "preserveNullAndEmptyArrays": false
                }
            },
            {
                $project: {
                    "_id": "$assignments._id",
                    "firstname": 1,
                    "lastname": 1,
                    "assignments": 1,
                    "initiativeID": "$assignemnts.initiativeID",
                    "initiative": `$initiative.initiative`,
                    "service": "$service.programNameDesc",
                    "supplier": "$supplier.name",
                    "track": 1,
                    "region": "$assignments.region",
                    "disableAStatus": {$cond: [{$or: [{$eq: ["$astatus.assignmentstatusDesc", 'Completed']}, {$eq: ["$astatus.assignmentstatusDesc", 'Dropped']}]},
                            true, false]}
                }
            },
            /*{
                $lookup: {
                    "from" : "regions",
                    "localField" : "region",
                    "foreignField" : "_id",
                    "as" : "region"
                }
            },
            {
                $unwind: "$region"
            },*/
        ]).exec(function (err, assignment) {
            if (err) {
                logger.error("Error occurred in getAssignmentByID during find AssignmentID- " + req.params.assignmentID + " for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                if(assignment){
                    res.status(200).json(assignment[0]);
                }
            }
        });
    },

    viewAssignmentDetailsById : function (req, res) {

        Participant.aggregate([
            {
                $match: {"assignments._id": mongoose.Types.ObjectId(req.params.assignmentID)}
            },
            {
                $unwind: "$assignments"
            },
            {
                $match: {"assignments._id": mongoose.Types.ObjectId(req.params.assignmentID)}
            },
            {
                $project: {
                    firstname : 1,
                    lastname : 1,
                    "assignments":1

                }
            },
            {
                $lookup: {
                    "from" : "initiatives",
                    "localField" : "assignments.initiativeID",
                    "foreignField" : "_id",
                    "as" : "initiatives"
                }
            },
            {
                $unwind: {
                    "path": "$initiatives",
                    "preserveNullAndEmptyArrays": true
                }
            },
            {
                $project: {
                    "_id" : 0,
                    "firstname": 1,
                    "lastname": 1,
                    "assignments":1,
                    "initiativeNameID" : "$initiatives.initiativename",
                    "programNameID" : "$initiatives.programname",
                    "supplierID" : "$initiatives.supplier",
                    "track" : "$initiatives.track"
                }
            },
            {
                $lookup: {
                    "from" : "initiativelookups",
                    "localField" : "initiativeNameID",
                    "foreignField" : "_id",
                    "as" : "initiative"
                }
            },
            {
                $unwind: {
                    "path": "$initiative",
                    "preserveNullAndEmptyArrays": true
                }
            },
            {
                $lookup: {
                    "from" : "programnames",
                    "localField" : "programNameID",
                    "foreignField" : "_id",
                    "as" : "service"
                }
            },
            {
                $unwind: {
                    "path": "$service",
                    "preserveNullAndEmptyArrays": true
                }
            },
            {
                $lookup: {
                    "from" : "assignmentstatuses",
                    "localField" : "assignments.status",
                    "foreignField" : "_id",
                    "as" : "assignmentstatus"
                }
            },
            {
                $unwind: {
                    "path": "$assignmentstatus",
                    "preserveNullAndEmptyArrays": true
                }
            },
            {
                $lookup: {
                    "from" : "assessmentfrequencies",
                    "localField" : "assignments.frequency",
                    "foreignField" : "_id",
                    "as" : "assessmentfrequency"
                }
            },
            {
                $unwind: {
                    "path": "$assessmentfrequency",
                    "preserveNullAndEmptyArrays": true
                }
            },
            {
                $lookup: {
                    "from" : "suppliers",
                    "localField" : "supplierID",
                    "foreignField" : "_id",
                    "as" : "supplier"
                }
            },
            {
                $unwind: {
                    "path": "$supplier",
                    "preserveNullAndEmptyArrays": true
                }
            },
            {
                $lookup: {
                    "from" : "regions",
                    "localField" : "assignments.region",
                    "foreignField" : "_id",
                    "as" : "region"
                }
            },
            {
                $unwind: "$region"
            },
            {
                $project: {
                    "_id" : "$assignments._id",
                    "firstname": 1,
                    "lastname": 1,
                    "assignments":1,
                    "initiativeID" : "$assignemnts.initiativeID",
                    "initiative" : "$initiative.initiative",
                    "service":"$service.programNameDesc",
                    "supplier" : "$supplier.name",
                    "track" : 1,
                    "region" : "$region.regionDesc",
                    "assignmentStatus" : "$assignmentstatus.assignmentstatusDesc",
                    "assessmentFreq" : "$assessmentfrequency.assessmentfrequencyDesc"
                }
            }
        ]).exec(function (err, assignment) {
            if (err) {
                logger.error("Error occurred in viewAssignmentDetailsById during find AssignmentID- " + req.params.assignmentID + " for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                if(assignment){
                    res.status(200).json(assignment[0]);
                }
            }
        });
    },

    updateAssignment: function (req, res) {
        var clientID = req.session.clientID,
            userID = req.session.userID,
            bodyData = req.body.assignments;

        async.waterfall([
            function getAssignmentStatuses(callback) {
                AssignmentStatus.find({clientID: mongoose.Types.ObjectId(clientID)}, {
                    _id: 1,
                    assignmentstatusDesc: 1
                }, function (err, statuses) {
                    if (_.isEmpty(statuses)) {
                        logger.error("Error occurred during updateAssignment AssignmentID- " + bodyData._id + " for ClientID- " + clientID + " and UserID- " + userID + " Stack - Assignment statuses is empty");
                        res.status(400).json({message: "Unable to update Assignments"});
                    } else {
                        callback(err, statuses);
                    }
                })
            },
            function getAssignmentInfo(statuses, callback) {
                Participant.findOne({
                    "clientID": mongoose.Types.ObjectId(clientID),
                    "assignments._id": bodyData._id
                }, {
                    "_id": 1,
                    "firstname": 1,
                    "lastname": 1,
                    "assignedTo": 1,
                    "assignments.$": 1
                }, function (err, participantInfo) {
                    if (_.isEmpty(participantInfo)) {
                        logger.error("Error occurred during updateAssignment AssignmentID- " + bodyData._id + " for ClientID- " + clientID + " and UserID- " + userID + " Stack - Participant info not available to this assignment");
                        res.status(400).json({message: "Unable to update Assignments"});
                    } else if (_.isEmpty(participantInfo.assignments)) {
                        logger.error("Error occurred during updateAssignment AssignmentID- " + bodyData._id + " for ClientID- " + clientID + " and UserID- " + userID + " Stack - Assignment info not available to this assignment");
                        res.status(400).json({message: "Unable to update Assignments"});
                    } else {
                        callback(err, statuses, participantInfo);
                    }
                });
            },
            // To decide to do update availbale capcity
            function isAllowUpdateAvail(statuses, participantInfo, callback) {
                var calendarEventOpt = '';
                var statusesDesc = {};
                statusesDesc.isAllowUpdateAvail = false;

                _.find(statuses, function (status) {
                    if (status._id.toString() === participantInfo.assignments[0].status.toString()) {
                        statusesDesc.existingStatus = status.assignmentstatusDesc;
                    }
                    if (status._id.toString() === bodyData.status.toString()) {
                        statusesDesc.incomingStatus = status.assignmentstatusDesc;
                    }
                });

                if (statusesDesc.existingStatus === 'Assigned') {
                    if (statusesDesc.incomingStatus === 'Assigned') {
                        if (bodyData.frequency) {
                            calendarEventOpt = 'UpdateEvents';
                        } else {
                            calendarEventOpt = 'DeleteEvents';
                        }
                    } else {
                        calendarEventOpt = 'DeleteEvents';
                        statusesDesc.isAllowUpdateAvail = true;
                    }
                } else {
                    if (statusesDesc.incomingStatus === 'Assigned') {
                        if (bodyData.frequency) {
                            calendarEventOpt = 'CreateEvents';
                        }
                        statusesDesc.isAllowUpdateAvail = true;
                    }
                }
                callback(null, participantInfo, statusesDesc, calendarEventOpt);
            },
            function getInitiativeInfo(participantInfo, statusesDesc, calendarEventOpt, callback) {
                getInitiativeDetails(clientID, bodyData.initiativeID, function (err, program) {
                    if (_.isEmpty(program)) {
                        logger.error("Error occurred during updateAssignment AssignmentID- " + bodyData._id + " for ClientID- " + clientID + " and UserID- " + userID + " Stack - Initiative info not available to this assignment");
                        res.status(400).json({message: "Unable to update Assignments"});
                    } else {
                        callback(err, participantInfo, statusesDesc, program, calendarEventOpt);
                    }
                });
            },

            function updateAssignment(participantInfo, statusesDesc, program, calendarEventOpt, callback) {
                if ((program.availableCapacity > 0) || ((program.availableCapacity === 0) && (statusesDesc.incomingStatus !== 'Assigned' || statusesDesc.existingStatus === 'Assigned'))) {
                    //update Participant Assignment
                    var assignment = new Assignment(bodyData);
                    assignment.updated = new Date();
                    assignment.updatedBy = userID;
                    Participant.findOneAndUpdate({"assignments._id": bodyData._id}, {
                        $set: {
                            "updated": new Date(),
                            "updatedBy": userID,
                            "assignments.$": assignment
                        }
                    }, function (err, doc) {
                        if (err) {
                            callback(err);
                        } else {
                            Activity.log(clientID, userID, participantInfo._id, bodyData._id, 'Client', 'Assignment', 'updated');
                            res.status(200).json({message: "Assignment updated successfully"});
                            if (statusesDesc.isAllowUpdateAvail) {
                                // Update available capacity async
                                updateAvailableCapacity(clientID, bodyData.initiativeID, function (err, program) {
                                    if (err) {
                                        logger.error("Error occurred during updateAssignment AssignmentID- " + bodyData._id + " for ClientID- " + clientID + " and UserID- " + userID + " Stack" + JSON.stringify(err));
                                    }
                                });
                            }

                            if (calendarEventOpt) {
                                callback(null, participantInfo, statusesDesc, program, calendarEventOpt);
                            }
                        }
                    });
                } else {
                    // logger
                    res.status(400).json({message: "Status should not be 'Assigned', since program capacity is full."});
                }
            },
            // delete calendar events
            function deleteCalendar(participantInfo, statusesDesc, program, calendarEventOpt, callback) {
                if (calendarEventOpt == 'DeleteEvents') {
                    if (participantInfo.assignments[0].assignmentEventID) {
                        updateCalendarRefs(clientID, bodyData._id, {$unset: {"assignments.$.assignmentEventID": ""}}, function (err, doc) {
                            if (err) {
                                logger.error("Error occurred during deleteEvents- updateAssignmentRef inside updateAssignment  AssignmentID- " + bodyData._id + " for ClientID- " + clientID + " and UserID- " + userID + " Stack" + JSON.stringify(err));
                            } else {
                                deleteCalendarEvents(clientID, participantInfo.assignments[0].assignmentEventID, function (err, doc) {
                                    if (err) {
                                        logger.error("Error occurred during deleteEvents inside updateAssignment  AssignmentID- " + bodyData._id + " for ClientID- " + clientID + " and UserID- " + userID + " Stack" + JSON.stringify(err));
                                    }
                                });
                            }
                        });
                    } else {
                        logger.error("Error occurred during deleteEvents inside updateAssignment  AssignmentID- " + bodyData._id + " for ClientID- " + clientID + " and UserID- " + userID + " Stack - assignmentEventId is null");
                    }
                } else {
                    callback(null, participantInfo, statusesDesc, program, calendarEventOpt)
                }
            },
            // update calendar event
            function updateCalendar(participantInfo, statusesDesc, program, calendarEventOpt, callback) {

                if (calendarEventOpt == 'UpdateEvents') {
                    calendarEventOpt = 'CreateEvents';
                    if (participantInfo.assignments[0].assignmentEventID) {
                        TodoList.findOne({
                            clientID: mongoose.Types.ObjectId(clientID),
                            groupDateID: mongoose.Types.ObjectId(participantInfo.assignments[0].assignmentEventID),
                            isUpdated: true
                        }, function (err, doc) {
                            if (err) {
                                logger.error("Error occurred during updateCalendar inside updateAssignment  AssignmentID- " + bodyData._id + " for ClientID- " + clientID + " and UserID- " + userID + " Stack " + JSON.stringify(err));
                            } else {
                                // if calendar events not updated  then delete calendar events
                                if (_.isEmpty(doc)) {
                                    TodoList.deleteMany({
                                        clientID: mongoose.Types.ObjectId(clientID),
                                        groupDateID: mongoose.Types.ObjectId(participantInfo.assignments[0].assignmentEventID)
                                    }, function (err, deleted) {
                                        if (err) {
                                            logger.error("Error occurred during delete calendar events inside updateAssignment  AssignmentID- " + bodyData._id + " for ClientID- " + clientID + " and UserID- " + userID + " Stack " + JSON.stringify(err));
                                        } else {
                                            callback(null, participantInfo, statusesDesc, program, calendarEventOpt);
                                        }
                                    });
                                } else {
                                    callback(null, participantInfo, statusesDesc, program, calendarEventOpt);
                                }
                            }
                        });
                    } else {
                        callback(null, participantInfo, statusesDesc, program, calendarEventOpt);
                    }
                } else {
                    callback(null, participantInfo, statusesDesc, program, calendarEventOpt);
                }
            },

            function calendarEvent(participantInfo, statusesDesc, program, calendarEventOpt, callback) {
                if (calendarEventOpt == 'CreateEvents') {
                    // get review frequency
                    getReviewFrequency(bodyData.frequency, clientID, function (err, freq) {
                        if (err) {
                            logger.error("Error occurred during getReviewFrequency inside updateAssignment  AssignmentID- " + bodyData._id + " for ClientID- " + clientID + " and UserID- " + userID + " Stack " + JSON.stringify(err));
                        } else {
                            calcCalendarDates(program, freq, bodyData.enrolldate,bodyData.customdate, function (err, dateObj) {
                                if (err) {
                                    logger.error("Error occurred during calcCalendarDates inside updateAssignment  AssignmentID- " + bodyData._id + " for ClientID- " + clientID + " and UserID- " + userID + " Stack " + JSON.stringify(err));
                                } else {
                                    if (!_.isEmpty(dateObj.recurrences)) {
                                        var programName = program.initiativename.initiative;
                                        var calendarArr = [];
                                        var assignmentEventID = ObjectID();

                                        _.forEach(dateObj.recurrences, function (date, index) {
                                            createCalendarEvent(clientID, userID, participantInfo, programName, date, assignmentEventID, function (err, cal) {
                                                if (err) {
                                                    logger.error("Error occurred during create calendar objects inside updateAssignment  AssignmentID- " + bodyData._id + " for ClientID- " + clientID + " and UserID- " + userID + " Stack " + JSON.stringify(err));
                                                } else {
                                                    calendarArr.push(cal);
                                                    if ((dateObj.recurrences.length - 1) == index) {
                                                        if (!_.isEmpty(calendarArr)) {
                                                            callback(null, calendarArr, assignmentEventID);
                                                        }
                                                    }
                                                }
                                            });
                                        });
                                    } else {
                                        logger.error("Error occurred during calcCalendarDates inside updateAssignment  AssignmentID- " + bodyData._id + " for ClientID- " + clientID + " and UserID- " + userID + " Stack - calendar dates empty");
                                    }
                                }
                            });
                        }
                    });
                }
            },
            function insertCalendar(calendarArr, assignmentEventID, callback) {
                TodoList.insertMany(calendarArr, function (err, doc) {
                    if (err) {
                        logger.error("Error during Todolist insertmany function in add assignments ClientID- " + clientID + " and UserID- " + userID + " Stack" + JSON.stringify(err));
                        TodoList.deleteMany({groupDateID: mongoose.Types.ObjectId(assignmentEventID)}, function (err, del) {
                            if (err) {
                                logger.error("Error during Todolist deleteMany function in updateAssignment ClientID- " + clientID + " and UserID- " + userID + " Stack" + JSON.stringify(err));
                            }
                        });
                    } else {
                        //set calendar reference in assignments
                        updateCalendarRefs(clientID, bodyData._id, {$set: {"assignments.$.assignmentEventID": assignmentEventID}}, function (err, doc) {
                            if (err) {
                                logger.error("Error occurred during deleteEvents- updateAssignmentRef inside updateAssignment  AssignmentID- " + bodyData._id + " for ClientID- " + clientID + " and UserID- " + userID + " Stack" + JSON.stringify(err));
                            }
                        });
                    }
                });
            },
        ], function done(err, result) {
            if (err) {
                logger.error("Error occurred during updateAssignment AssignmentID- " + bodyData._id + " for ClientID- " + clientID + " and UserID- " + userID + " Stack" + JSON.stringify(err));
                res.status(400).json({message: "Something went wrong"});
            }
        })
    },

    deleteAssignment: function (req, res) {
        var clientID = req.session.clientID;
        var userID = req.session.userID;
        if (req.params.assignmentID) {
            async.waterfall([
                function checkProgramUpdate(callback){
                    Participant.find({clientID:mongoose.Types.ObjectId(req.session.clientID),"programreviews.assignmentID":mongoose.Types.ObjectId(req.params.assignmentID)},{_id:1}, function(err, docs){
                        if(err){
                            res.status(400).json({message:"Something went wrong while checking program update!"});
                            callback(err);
                        } else if(docs) {
                            if(docs.length > 0) {
                                res.status(400).json({message:"The Assignment for this participant cannot be deleted as there are existing records in Attendance or Contacts & Reviews (Program Update) corresponding to the program assignment."});
                                callback("Assignment used in program update");
                            } else {
                                callback(null);
                            }
                        }
                    });
                },
                function checkAttendance(callback){
                    Attendance.find({clientID:mongoose.Types.ObjectId(req.session.clientID),"assignmentID":mongoose.Types.ObjectId(req.params.assignmentID)},{_id:1}, function(err, docs){
                        if(err){
                            res.status(400).json({message:"Something went wrong while checking attendance!"});
                            callback(err);
                        } else if(docs) {
                            if(docs.length > 0) {
                                res.status(400).json({message:"The Assignment for this participant cannot be deleted as there are existing records in Attendance or Contacts & Reviews (Program Update) corresponding to the program assignment."});
                                callback("Assignment used in attendance");
                            } else {
                                callback(null);
                            }
                        }
                    });
                },
                function deleteAssignment(callback) {
                    Participant.findOneAndUpdate({
                        "assignments._id":
                            mongoose.Types.ObjectId(req.params.assignmentID)
                    }, {
                        $set: {
                            "updated": new Date(),
                            updatedBy: userID
                        }, $pull: {
                            "assignments": {
                                "_id": req.params.assignmentID
                            }
                        }
                    }, {fields: {'assignments.$': 1}}, function (err, doc) {
                        if (err) {
                            logger.error("Error occurred during deleteAssignment for ClientID- " + clientID + " and UserID- " + userID + " Stack" + JSON.stringify(err));
                            res.status(400).send({"message": "Unable to delete assignment"});
                        } else {
                            // add activity code
                            res.status(200).json({"message": "Assignment deleted successfully!"});
                            if (!_.isEmpty(doc.assignments)) {
                                callback(null, doc.assignments[0]);
                            }
                        }
                    });
                },
                function updateCapacity(initiativeInfo, callback) {
                    //update available capacity
                    updateAvailableCapacity(clientID, initiativeInfo.initiativeID, function (err, doc) {
                        if (err) {
                            callback(err);
                        } else {
                            if (initiativeInfo.assignmentEventID) {
                                callback(null, initiativeInfo.assignmentEventID);
                            }
                        }
                    });
                },
                function deleteEvents(assignmentEventID, callback) {
                    TodoList.deleteMany({
                        "groupDateID": mongoose.Types.ObjectId(assignmentEventID)
                    }, function (err, doc) {
                        callback(err);
                    });
                }
            ], function (err, result) {
                if (err) {
                    logger.error("Error occurred during deleteAssignment for ClientID- " + clientID + " and UserID- " + userID + " Stack" + JSON.stringify(err));
                }
            })
        } else {
            logger.error("Invalid input param assignmentID for delete assignment  for ClientID- " + clientID + " and UserID- " + userID + " Stack" + JSON.stringify(err));
            res.status(400).send({"message": "Unable to delete assignment"});
        }
    },

    getAssignedRegionsForAtnce: function (req, res) {

        Participant.aggregate([
            {
                $match: {
                    "clientID": mongoose.Types.ObjectId(req.session.clientID)
                }
            },
            {
                $project: {
                    assignments: 1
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
                        "from": "initiatives",
                        "localField": "assignments.initiativeID",
                        "foreignField": "_id",
                        "as": "initiatives"
                    }
            },
            {
                $unwind: {
                    path: "$initiatives",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $match: {
                    // enter query here
                    "initiatives.initiativename": mongoose.Types.ObjectId(req.params.initiativeID),
                    "initiatives.supplier": mongoose.Types.ObjectId(req.params.supplierID),
                    "initiatives.track": JSON.parse(req.params.track)
                }
            },
            {
                $group: {
                    _id: {regions: "$assignments.region"}
                }
            },
            {
                $project: {
                    regions: "$_id.regions"
                }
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
                $unwind: "$regions"
            },
            {
                $project: {
                    _id: "$regions._id",
                    regionDesc: "$regions.regionDesc"
                }
            },
        ]).exec(function (err, regions) {
            if (err) {
                logger.error("Error occurred during getAssignedRegionsForAtnce for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(regions);
            }
        })
    },

    getAssignedInitiativesForAtnce: function (req, res) {
        if (req.matchCondObj["region"]) {
            req.matchCondObj["assignments.region"] = req.matchCondObj["region"];
            delete req.matchCondObj["region"];
        }
        Participant.aggregate([
            {
                $match: {
                    "clientID": mongoose.Types.ObjectId(req.matchCondObj["clientID"])
                }
            },
            {
                $unwind: "$assignments"
            },
            {
                $match: {
                    "assignments.region": mongoose.Types.ObjectId(req.params.regionID)
                }
            },
            {
                $lookup: {
                    "from": "initiatives",
                    "localField": "assignments.initiativeID",
                    "foreignField": "_id",
                    "as": "initiatives"
                }
            },
            {
                $unwind: "$initiatives"
            },
            /*{
                $match: req.matchCondObj
            },*/
            {
                $group: {
                    _id: {initiative: "$initiatives.initiativename"}
                }
            },
            {
                $lookup: {
                    "from": "initiativelookups",
                    "localField": "_id.initiative",
                    "foreignField": "_id",
                    "as": "initiative"
                }
            },
            {
                $unwind: "$initiative"
            },
            {
                $project: {
                    _id: "$_id.initiative",
                    initiative: "$initiative.initiative"
                }
            }
        ]).exec(function (err, initiatives) {
            if (err) {
                logger.error("Error occurred during getAssignedInitiativesForAtnce for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(initiatives);
            }
        })
    },

    getSupplierByAssignInit : function (req, res) {
        req.matchCondObj["supplier.clientID"] = req.matchCondObj["clientID"];
        delete req.matchCondObj["clientID"];
        if (req.matchCondObj["region"]) {
            //req.matchCondObj["supplier.regions"] = req.matchCondObj["region"];
            delete req.matchCondObj["region"];
        }
        Participant.aggregate([
                {
                    $unwind: "$assignments"
                },
                {
                    $project: {
                        firstname : 1,
                        lastname : 1,
                        assignments : 1
                    }
                },
                {
                    $lookup: {
                        "from" : "initiatives",
                        "localField" : "assignments.initiativeID",
                        "foreignField" : "_id",
                        "as" : "initiatives"
                    }
                },
                {
                    $unwind: {
                        path : "$initiatives",
                        preserveNullAndEmptyArrays : false
                    }
                },
                {
                    $match: {
                        "initiatives.initiativename" :  mongoose.Types.ObjectId(req.params.initiativeID),
                        "assignments.region": mongoose.Types.ObjectId(req.params.regionID)
                    }
                },
                {
                    $group: {
                        _id : "$initiatives.supplier"
                    }
                },
                {
                    $lookup: {
                        "from" : "suppliers",
                        "localField" : "_id",
                        "foreignField" : "_id",
                        "as" : "supplier"
                    }
                },
                {
                    $unwind: "$supplier"
                },
                {
                    $match: req.matchCondObj
                },
                {
                    $project: {
                        name : "$supplier.name"
                    }
                }
            ]).exec(function (err, supplier) {
            if(err){
                logger.error("Error occurred during getSupplierByAssignInit for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            }else {
                res.status(200).json(supplier);
            }
        })
    },

    getParticipantsByInitSupplier : function (req, res) {
        var assignment = JSON.parse(req.params.assignment);
        Initiative.findOne({initiativename:mongoose.Types.ObjectId(assignment.initiative),supplier:mongoose.Types.ObjectId(assignment.supplier),track:assignment.track, regions: {$in: [mongoose.Types.ObjectId(assignment.region)]}}).lean().exec(function(err, doc){
            if(err) {
                logger.error("Error occurred at initiativeID find for getParticipantsByInitSupplier for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else  if(doc){
                req.matchCondObj["isActive"] = true;
                //req.matchCondObj["assignments.initiativeID"] = mongoose.Types.ObjectId(doc._id);
                //req.matchCondObj["assignments.status"] = {$in: ['Completed', 'Dropped']};
                /*Participant.find({ $and: [ req.matchCondObj, { serviceRegions: mongoose.Types.ObjectId(assignment.region)}]},
                    {firstname : 1, lastname : 1, birthdate: 1, serviceRegions: 1},function (err, participant) {*/
                Participant.aggregate([
                    {
                        $match: { $and: [ req.matchCondObj, { serviceRegions: mongoose.Types.ObjectId(assignment.region)}]}
                    },
                    {
                        $project: {
                            firstname : 1,
                            lastname : 1,
                            birthdate: 1,
                            serviceRegions: 1,
                            assignments: 1
                        }
                    },
                    {
                        $unwind: {
                            path : "$assignments",
                            preserveNullAndEmptyArrays : true // optional
                        }
                    },
                    {
                        $lookup:
                            {
                                "from": "assignmentstatuses",
                                "localField": "assignments.status",
                                "foreignField": "_id",
                                "as": "status"
                            }
                    },
                    {
                        $unwind: {
                            path : "$status",
                            preserveNullAndEmptyArrays : true // optional
                        }
                    },
                    {
                        $project: {
                            firstname : 1,
                            lastname : 1,
                            birthdate: 1,
                            serviceRegions: 1,
                            assignments: {
                                initiativeID: {$ifNull: ["$assignments.initiativeID", ""]},
                                status: {$ifNull: ["$status.assignmentstatusDesc", ""]},
                                alreadyAssigned: {
                                    $cond: {
                                        if: {$and: [{$eq: ["$assignments.initiativeID", mongoose.Types.ObjectId(doc._id)]}, {$ne: ["$status.assignmentstatusDesc", "Completed"]}, {$ne: ["$status.assignmentstatusDesc", "Dropped"]}]},
                                        then: true,
                                        else: false,
                                    }
                                }
                            }
                        }
                    },
                    {
                        $group: {
                            "_id": "$_id",
                            "firstname":{"$first":"$firstname"},
                            "birthdate":{"$first":"$birthdate"},
                            "lastname":{"$first":"$lastname"},
                            "assignments":{
                                $push : {"initiativeID": "$assignments.initiativeID","status" : "$assignments.status","alreadyAssigned": "$assignments.alreadyAssigned"}
                            }
                        }
                    },
                    {
                        $match: { $or: [  { "assignments.initiativeID": ""},{"assignments.alreadyAssigned": {$ne:true}}]}
                    }
                ]).exec(function (err, participant) {
                    if (err){
                        logger.error("Error occurred during getParticipantsByInitSupplier for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                        return res.status(400).send({
                            message: errorHandler.getErrorMessage(err)
                        });
                    } else {
                        res.status(200).json(participant);
                    }
                });
            } else {
                res.status(400).send({
                    message: "Not retrieved any participants!"
                });
            }
        });
    },

    getAttendanceTracks : function (req, res) {

        Participant.aggregate([
            {
                $match: {
                    "clientID" : mongoose.Types.ObjectId(req.session.clientID)
                }
            },
            {
                $unwind: "$assignments"
            },
            {
                $project: {
                    firstname : 1,
                    lastname : 1,
                    assignments : 1
                }
            },
            {
                $lookup: {
                    "from" : "initiatives",
                    "localField" : "assignments.initiativeID",
                    "foreignField" : "_id",
                    "as" : "initiatives"
                }
            },
            {
                $unwind: {
                    path : "$initiatives",
                    preserveNullAndEmptyArrays : false
                }
            },
            {
                $match: {
                    "initiatives.initiativename" :  mongoose.Types.ObjectId(req.params.initiativeID),
                    "initiatives.supplier" : mongoose.Types.ObjectId(req.params.supplierID),
                    "assignments.region": mongoose.Types.ObjectId(req.params.regionID)
                }
            },
            {
                $lookup: {
                    "from" : "suppliers",
                    "localField" : "initiatives.supplier",
                    "foreignField" : "_id",
                    "as" : "supplier"
                }
            },
            {
                $unwind: "$supplier"
            },
            {
                $group: {
                    _id : {track : "$initiatives.track"}
                }
            },
            {
                $project: {
                    _id : 0,
                    track : "$_id.track"
                }
            }
        ]).exec(function (err, tracks) {
            if(err){
                logger.error("Error occurred during getAttendanceTracks for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            }   else {
                res.status(200).json(tracks);
            }
        })
    },

    /*getAssignmentDetailForAtt : function (req, res) {

        async.waterfall([
            function(attendanceCB){
                Participant.aggregate([
                    {
                        $match: {
                            "clientID" : mongoose.Types.ObjectId(req.session.clientID), isActive: true,"assignments.initiative" : mongoose.Types.ObjectId(req.params.initiativeID),"assignments.supplier" : mongoose.Types.ObjectId(req.params.supplierID), "assignments.track" : req.params.track
                        }
                    },
                    {
                        $unwind: "$assignments"
                    },
                    {
                        $lookup: {
                            "from" : "assignmentstatuses",
                            "localField" : "assignments.status",
                            "foreignField" : "_id",
                            "as" : "assignments.status"
                        }
                    },
                    {
                        $unwind: "$assignments.status"
                    },
                    {
                        $match: {
                            "assignments.initiative" : mongoose.Types.ObjectId(req.params.initiativeID),"assignments.supplier" : mongoose.Types.ObjectId(req.params.supplierID),"assignments.track" : req.params.track
                        }
                    },
                    {
                        $project: {
                            "_id" : 1,
                            "firstname": 1,
                            "lastname": 1,
                            "assignmentid":"$assignments._id",
                            "enrolldate":"$assignments.enrolldate",
                            "disenrolldate":"$assignments.disenrolldate",
                            "enddate":"$assignments.enddate",
                            "status":"$assignments.status.assignmentstatusDesc"
                        }
                    }
                ]).exec(function (err, attendances) {
                    attendanceCB(err, attendances)
                })
            },
            function (attendances,resultCB){
                Attendance.find({"clientID" : mongoose.Types.ObjectId(req.session.clientID),"initiative" : mongoose.Types.ObjectId(req.params.initiativeID),"supplier" : mongoose.Types.ObjectId(req.params.supplierID), "track" : req.params.track},{participant:1,caseNotes:1},function(err,result){
                    if(err){
                        logger.error("Error occurred during getAssignmentDetailForAtt caseNotes fetch query for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                    }
                    var combinedResult={};
                    combinedResult.attendances=attendances;
                    combinedResult.casenotes=result;
                    resultCB(null,combinedResult);
                })
            }
        ],function (err,result) {
            if(err){
                logger.error("Error occurred during getAssignmentDetailForAtt for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            }else {
                res.status(200).json(result);
            }
        });


    },*/

    getAssignedInitByPart : function (req, res) {
        if(req.params.regionID != 'undefined'){
            req.matchCondObj["assignments.region"] = mongoose.Types.ObjectId(req.params.regionID);
        }
        if (req.matchCondObj["region"]) {
            //req.matchCondObj["initiatives.region"] = req.matchCondObj["region"];
            delete req.matchCondObj["region"];
        }
        Participant.aggregate([
            {
                $match: {
                    "_id" : mongoose.Types.ObjectId(req.params.participantID)
                }
            },
            {
                $unwind: "$assignments"
            },
            {
                $match: req.matchCondObj
            },
            {
                $lookup : {
                    "from" : "initiatives",
                    "localField" : "assignments.initiativeID",
                    "foreignField" : "_id",
                    "as" : "initiatives"
                }
            },
            {
                $unwind : "$initiatives"
            },
            {
                $group: {
                    _id : {initiative : "$initiatives.initiativename"}
                }
            },
            {
                $lookup: {
                    "from" : "initiativelookups",
                    "localField" : "_id.initiative",
                    "foreignField" : "_id",
                    "as" : "initiative"
                }
            },
            {
                $unwind: "$initiative"
            },
            {
                $project: {
                    _id : "$initiative._id",
                    initiative : "$initiative.initiative"
                }
            }
        ]).exec(function (err, initiative) {
            if(err){
                logger.error("Error occurred during getAssignedInitByPart for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            }   else {
                res.status(200).json(initiative);
            }
        })
    },

    getSupplierByAssigendInitPart : function (req, res) {
        req.matchCondObj["initiatives.initiativename"]= mongoose.Types.ObjectId(req.params.initiativeID);
        req.matchCondObj["assignments.region"] = mongoose.Types.ObjectId(req.params.regionID);
        if (req.matchCondObj["region"]) {
            //req.matchCondObj["initiatives.region"] = req.matchCondObj["region"];
            delete req.matchCondObj["region"];
        }
        Participant.aggregate([
                {
                    $match: {
                        "_id" : mongoose.Types.ObjectId(req.params.participantID)
                    }
                },
                {
                    $unwind: "$assignments"
                },
                {
                    $lookup : {
                        "from" : "initiatives",
                        "localField" : "assignments.initiativeID",
                        "foreignField" : "_id",
                        "as" : "initiatives"
                    }
                },
                {
                    $unwind : "$initiatives"
                },
                {
                  $match : req.matchCondObj
                },
                {
                    $group: {
                        _id : {supplier : "$initiatives.supplier"}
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
                    $project: {
                        _id : "$supplier._id",
                        name : "$supplier.name"
                    }
                }
            ]).exec(function (err, supplier) {
                if(err){
                    logger.error("Error occurred during getSupplierByAssigendInitPart for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                }   else {
                    res.status(200).json(supplier);
                }
        })
    },

    getPgmReviewTracks : function (req, res) {

        Participant.aggregate([
                {
                    $match: {
                        "_id" : mongoose.Types.ObjectId(req.params.participantID)
                    }
                },
                {
                    $unwind: "$assignments"
                },
                {
                    $lookup : {
                        "from" : "initiatives",
                        "localField" : "assignments.initiativeID",
                        "foreignField" : "_id",
                        "as" : "initiatives"
                    }
                },
                {
                    $unwind : "$initiatives"
                },
                {
                    $match : {
                        "initiatives.initiativename": mongoose.Types.ObjectId(req.params.initiativeID),
                        "initiatives.supplier" : mongoose.Types.ObjectId(req.params.supplierID),
                        "assignments.region" : mongoose.Types.ObjectId(req.params.regionID)
                    }
                },
                {
                    $group: {
                        _id : {track : "$initiatives.track"}
                    }
                },
                {
                    $project: {
                        _id : 0,
                        track : "$_id.track"
                    }
                }
            ]).exec(function (err, tracks) {
                if(err){
                    logger.error("Error occurred during getPgmReviewTracks for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                }   else {
                    res.status(200).json(tracks);
                }
        })

    }
}

function updateAvailableCapacity(clientID,initiativeID, returnCB){
    async.waterfall([

        function(statusCB){
            AssignmentStatus.findOne({clientID:mongoose.Types.ObjectId(clientID),assignmentstatusDesc:"Assigned"},{_id:1},function(err,statusInfo){
                if(_.isEmpty(statusInfo)){
                    statusCB(true,'Not available');
                } else {
                    statusCB(err,statusInfo);
                }

            })
        },
        function (statusInfo,countCB) {
/*
            Participant.find({$and:[{"assignments.supplier":mongoose.Types.ObjectId(supplierID)},{"assignments.initiative":mongoose.Types.ObjectId(initiativeID)},{"assignments.track":track}, {"assignments.status":mongoose.Types.ObjectId(statusInfo._id)}]}).count(function(err,count){
*/
            Participant.find({assignments: {$elemMatch: {"initiativeID":mongoose.Types.ObjectId(initiativeID),"status":mongoose.Types.ObjectId(statusInfo._id)}}}).count(function(err,count){
                countCB(err,count);
            });
        },
        function (count,availableCB){
            Initiative.findOne({"_id":mongoose.Types.ObjectId(initiativeID)},{"_id":1,"capacity":1},function(err,totalCapacity){
                availableCB(err,count,totalCapacity);
            })
        },
        function (count,totalCapacity,updateCB){
            var currentAvailable=parseInt(totalCapacity.capacity)-parseInt(count);
            Initiative.update({"_id":mongoose.Types.ObjectId(totalCapacity._id)},{$set:{"availableCapacity":currentAvailable}},function(err,upd){
                updateCB(err,upd);
            })
        }
    ],function(err,result){
        if(err){
            returnCB(err,null);
        }else{
            returnCB(null,result);
        }
    });
}

function allowEventCreation(bodyData, clientID, callback){

       var repeat = '',
        program = {
            startDate: null,
            endDate: null
        },
        recurrences = [],
        tempObj = {};

    if(bodyData.status && bodyData.frequency){
        AssignmentStatus.findOne({clientID: mongoose.Types.ObjectId(clientID), _id: mongoose.Types.ObjectId(bodyData.status)}).exec(function (err, status) {
            if(!err){
                if(!_.isEmpty(status)){
                    if(status.assignmentstatusDesc === 'Assigned'){
                        AssessmentFrequency.findOne({clientID: mongoose.Types.ObjectId(clientID), _id: mongoose.Types.ObjectId(bodyData.frequency)}).exec(function (err, frequency) {
                            if(!err) {
                                if (!_.isEmpty(frequency)) {
                                    repeat = frequency.assessmentfrequencyDesc || 'Daily';
                                    Initiative.aggregate([
                                        {
                                            $match: {
                                                clientID:  mongoose.Types.ObjectId(clientID),initiativename: mongoose.Types.ObjectId(bodyData.initiative),
                                                supplier: mongoose.Types.ObjectId(bodyData.supplier),track: bodyData.track
                                            }
                                        },
                                        {
                                            $lookup:
                                                {
                                                    "from" : "initiativelookups",
                                                    "localField" : "initiativename",
                                                    "foreignField" : "_id",
                                                    "as" : "initiativenew"
                                                }
                                        },
                                        {
                                            $unwind:{
                                                "path": "$initiativenew",
                                                "preserveNullAndEmptyArrays": true
                                            }
                                        }
                                    ]).exec(function (err, initiative) {
                                        if(err){
                                            tempObj.allowEvent = false;
                                            callback(tempObj);
                                        } else {
                                            if(!_.isEmpty(initiative)){
                                                program.name = initiative[0].initiativenew.initiative;
                                                program.endDate = initiative[0].endDate;
                                                var recurrence = moment();
                                                program.startDateCpy = new Date(bodyData.enrolldate);
                                                program.startDate = new Date(bodyData.enrolldate);

                                                switch (repeat){
                                                    case 'Daily':

                                                        if(program.endDate){
                                                            program.endDate = new Date(program.endDate);
                                                        } else {
                                                            program.endDate = program.startDateCpy;
                                                            program.endDate = new Date(program.endDate.setDate(program.startDateCpy.getDate() + 5));
                                                        }
                                                        recurrences = recurrence.recur({ start: program.startDate, end : program.endDate }).every(1).day();
                                                        break;
                                                    case 'Biweekly':
                                                        if(program.endDate){
                                                            program.endDate = new Date(program.endDate);
                                                        } else {
                                                            program.endDate = program.startDateCpy;
                                                            program.endDate = new Date(program.endDate.setDate(program.startDateCpy.getDate() + 15));
                                                        }
                                                        recurrences = recurrence.recur({ start: program.startDate, end : program.endDate }).every(3, "days");
                                                        break;
                                                    case 'Weekly':
                                                        if(program.endDate){
                                                            program.endDate = new Date(program.endDate);
                                                        } else {
                                                            program.endDate = program.startDateCpy;
                                                            program.endDate = new Date(program.endDate.setDate(program.startDateCpy.getDate() + 35));
                                                        }
                                                        recurrences = recurrence.recur({ start: program.startDate, end : program.endDate }).every(1).week();
                                                        break;
                                                    case 'Monthly':
                                                        if(program.endDate){
                                                            program.endDate = new Date(program.endDate);
                                                        } else {
                                                            program.endDate = program.startDateCpy;
                                                            program.endDate = new Date(program.endDate.setMonth(program.startDateCpy.getMonth() + 5));
                                                        }
                                                        recurrences = recurrence.recur({ start: program.startDate, end : program.endDate }).every(1).month();
                                                        break;
                                                }
                                                tempObj.allowEvent = true;
                                                tempObj.program = program;
                                                tempObj.recurrences = recurrences.all("MM-DD-YYYY");
                                                if(tempObj.recurrences.length <= 0){
                                                    tempObj.allowEvent = false;
                                                }
                                                callback(tempObj);
                                            } else {
                                                tempObj.allowEvent = false;
                                                callback(tempObj);
                                            }
                                        }
                                    });
                                } else {
                                    tempObj.allowEvent = false;
                                    callback(tempObj);
                                }
                            } else {
                                tempObj.allowEvent = false;
                                callback(tempObj);
                            }
                        });
                    } else {
                        tempObj.allowEvent = false;
                        callback(tempObj);
                    }
                } else {
                    tempObj.allowEvent = false;
                    callback(tempObj);
                }
            } else {
                tempObj.allowEvent = false;
                callback(tempObj);
            }
        });
    } else {
        tempObj.allowEvent = false;
        callback(tempObj);
    }
}

/*function getAssignmentInfo(assignmentID, callback){
    Participant.findOne({"assignments._id" : mongoose.Types.ObjectId(assignmentID)},{"assignments.$": 1}, function (err, assignmentsDetails) {
        if(err){
            callback(err, null);
        } else {
            callback(null, assignmentsDetails);
        }
    })
}*/

function deleteCalendarEvents(clientID, eventID, callback) {
    TodoList.remove({
        clientID: mongoose.Types.ObjectId(clientID),
        "groupDateID": mongoose.Types.ObjectId(eventID)
    }, function (err, doc) {
        callback(err, doc);
    });
}

function updateCalendarRefs(clientID, assignmentID, updateObj, callback) {
    Participant.update({clientID: mongoose.Types.ObjectId(clientID),
        "assignments._id": assignmentID}, updateObj, function (err, doc) {
        callback(err, doc);
    });
}


function checkAssignmentStatus(statusID, clientID, callback) {
    AssignmentStatus.findOne({
        _id: mongoose.Types.ObjectId(statusID),
        clientID: mongoose.Types.ObjectId(clientID)
    }).exec(function (err, status) {
        var isAssigned = false;
        if (!err) {
            isAssigned = status.assignmentstatusDesc == 'Assigned' ? true : false;
        }
        callback(err, isAssigned);
    });
}

function findInitiative(initiative, supplier, track, clientID, callback) {
    Initiative.findOne({
        clientID: mongoose.Types.ObjectId(clientID),
        initiativename: mongoose.Types.ObjectId(initiative),
        supplier: mongoose.Types.ObjectId(supplier),
        track: track
    }, {
        initiativename: 1,
        startDate: 1,
        endDate: 1,
        availableCapacity: 1,
        region: 1
    }).populate('initiativename', 'initiative _id').exec(function (err, program) {
        callback(err, program);
    });
}

function getInitiativeDetails(clientID, initiativeID, callback) {
    Initiative.findOne({
        clientID: mongoose.Types.ObjectId(clientID),
        _id: mongoose.Types.ObjectId(initiativeID)
    }, {
        initiativename: 1,
        startDate: 1,
        endDate: 1,
        availableCapacity: 1
    }).populate('initiativename', 'initiative _id').exec(function (err, program) {
        callback(err, program);
    });
}

function getReviewFrequency(freqID, clientID, callback) {
    AssessmentFrequency.findOne({
        clientID: mongoose.Types.ObjectId(clientID),
        _id: mongoose.Types.ObjectId(freqID)
    }).exec(function (err, freq) {
        callback(err, freq);
    })
}

function calcCalendarDates(program, freq, enrolldate,customdate, callback) {
    try {
        var recurrence = moment();
        var dateObj = {};
        dateObj.recurrences = [];
        dateObj.startDate = new Date(enrolldate);
        dateObj.customDate = new Date(customdate);

        if (program.endDate) {
            dateObj.endDate = program.endDate;
        }

        switch (freq.assessmentfrequencyDesc) {
            case 'Daily':
                if (!program.endDate) {
                    dateObj.endDate = new Date(enrolldate);
                    dateObj.endDate.setDate(dateObj.endDate.getDate() + 5);
                }
                dateObj.recurrences = recurrence.recur({start: dateObj.startDate, end: dateObj.endDate}).every(1).day();
                break;
            case 'Biweekly':
                if (!program.endDate) {
                    dateObj.endDate = new Date(enrolldate);
                    dateObj.endDate.setDate(dateObj.endDate.getDate() + 15);
                }
                dateObj.recurrences = recurrence.recur({
                    start: dateObj.startDate,
                    end: dateObj.endDate
                }).every(3, "days");
                break;
            case 'Weekly':
                if (!program.endDate) {
                    dateObj.endDate = new Date(enrolldate);
                    dateObj.endDate.setDate(dateObj.endDate.getDate() + 35);
                }
                dateObj.recurrences = recurrence.recur({
                    start: dateObj.startDate,
                    end: dateObj.endDate
                }).every(1).week();
                break;
            case 'Monthly':
                if (!program.endDate) {
                    dateObj.endDate = new Date(enrolldate);
                    dateObj.endDate.setMonth(dateObj.endDate.getMonth() + 5);
                }
                dateObj.recurrences = recurrence.recur({
                    start: dateObj.startDate,
                    end: dateObj.endDate
                }).every(1).month();
                break;
            case 'Other':
                dateObj.recurrences = recurrence.recur({
                    start: dateObj.customDate,
                    end: dateObj.customDate
                });
                break;
        }
        dateObj.recurrences = dateObj.recurrences.all("MM-DD-YYYY");
        callback(null, dateObj);
    } catch (err) {
        callback(err, null);
    }

}

// Create calendar event for assignment
function createCalendarEvent(clientID, userID, participant, programname, eventDate, assignmentEventID, callback) {
    var todo = new TodoList();
    var endTime = new Date(eventDate);
    try {
        todo.clientID = clientID;
        todo.userID = userID;
        todo.users = participant.assignedTo;
        todo.start = eventDate;
        todo.end = eventDate;
        todo.startTime = eventDate;
        todo.endTime = endTime.setMinutes(endTime.getMinutes() + 30);
        todo.created = new Date();
        todo.updated = new Date();
        todo.allDay = false;
        todo.privacy = 'Public';
        todo.title = programname + " Update with " + participant.firstname + ' ' + participant.lastname;
        todo.type = "Assignment";
        todo.groupDateID = assignmentEventID;
    } catch (err) {
        callback(err, null);
    }
    callback(null, todo);


    /*todo.save(function (err, doc) {
        callback(err);
    });*/
}

// Set or Unset followUpEventID
function updateFollowUpID(reviewID, qry, callback) {
    Participant.update({"caseMgntReviews._id": reviewID}, qry).exec(function (err, doc) {
        callback(err, doc);
    })
}

function getAssignenmentInfo(reqMatchCondObj, matchOBJ, dataTableParams, isExcel, callback) {
    var query = [
        {
            $unwind: "$assignments"
        },
        {
            $match: reqMatchCondObj
        },
        {
            $lookup: {
                "from": "initiatives",
                "localField": "assignments.initiativeID",
                "foreignField": "_id",
                "as": "initiatives"
            }
        },
        {
            $unwind: {
                "path": "$initiatives",
                "preserveNullAndEmptyArrays": true
            }
        },
        {
            $project: {
                "firstname": 1,
                "lastname": 1,
                "isActive": 1,
                "clientID": 1,
                "assignmentID":"$assignments._id",
                "initiativeLookup":"$initiatives.initiativename",
                "supplierLookup":"$initiatives.supplier",
                "track" : "$initiatives.track",
                "region" : "$assignments.region",
                "assignmentStatusID" : "$assignments.status",
                "assignmentFreqID" : "$assignments.frequency",
                "enrolldate" : "$assignments.enrolldate",
                "enddate" : "$assignments.enddate",
                "disenrolldate" : "$assignments.disenrolldate"
            }
        },
        {
            $lookup: {
                "from" : "regions",
                "localField" : "region",
                "foreignField" : "_id",
                "as" : "regions"
            }
        },
        {
            $unwind: {
                "path": "$regions",
                "preserveNullAndEmptyArrays": true
            }
        },
        {
            $lookup: {
                "from" : "initiativelookups",
                "localField" : "initiativeLookup",
                "foreignField" : "_id",
                "as" : "initiativeName"
            }
        },
        {
            $unwind: {
                "path": "$initiativeName",
                "preserveNullAndEmptyArrays": true
            }
        },
        {
            $project: {
                "firstname": 1,
                "lastname": 1,
                "isActive": 1,
                "clientID": 1,
                "assignmentID":1,
                "initiativeName":"$initiativeName.initiative",
                "region":"$regions.regionDesc",
                "supplierLookup":1,
                "track" : 1,
                "assignmentStatusID" : 1,
                "assignmentFreqID" : 1,
                "enrolldate" : 1,
                "enddate" : 1,
                "disenrolldate" : 1
            }
        },
        {
            $lookup: {
                "from" : "suppliers",
                "localField" : "supplierLookup",
                "foreignField" : "_id",
                "as" : "supplierInfo"
            }
        },
        {
            $unwind: {
                "path": "$supplierInfo",
                "preserveNullAndEmptyArrays": true
            }
        },
        {
            $project: {
                "firstname": 1,
                "lastname": 1,
                "isActive": 1,
                "clientID": 1,
                "assignmentID":1,
                "initiativeName":1,
                "supplierName":"$supplierInfo.name",
                "track" : 1,
                "region" : 1,
                "assignmentStatusID" : 1,
                "assignmentFreqID" : 1,
                "enrolldate" : 1,
                "enddate" : 1,
                "disenrolldate" : 1
            }
        },
        {
            $lookup: {
                "from" : "assignmentstatuses",
                "localField" : "assignmentStatusID",
                "foreignField" : "_id",
                "as" : "assignmentstatus"
            }
        },
        {
            $unwind: {
                "path": "$assignmentstatus",
                "preserveNullAndEmptyArrays": true
            }
        },
        {
            $project: {
                "clientname": {$concat: ["$firstname", " ", "$lastname"]},
                "isActive": 1,
                "clientID": 1,
                "assignmentID":1,
                "initiativeName":1,
                "supplierName":1,
                "track" : 1,
                "region" : 1,
                "assignmentStatus" : "$assignmentstatus.assignmentstatusDesc",
                "enrolldate" : 1,
                "enddate" : 1,
                "disenrolldate" : 1
            }
        },
        {
            $sort: dataTableParams.sort
        },
        {
            $group: {
                _id: "$clientID",
                "records": {$sum: 1},
                "assignments": {
                    $push: {
                        "_id": "$assignmentID",
                        "clientname": "$clientname",
                        "isActive": "$isActive",
                        "initiativeName": "$initiativeName",
                        "supplierName": "$supplierName",
                        "track" : "$track",
                        "region" : "$region",
                        "assignmentStatus" : "$assignmentStatus",
                        "enrolldate" : "$enrolldate",
                        "enddate" : "$enddate",
                        "disenrolldate" : "$disenrolldate"
                    }
                }
            }
        },
        {
            $unwind: {
                "path": "$assignments",
                "preserveNullAndEmptyArrays": true
            }
        },
        {
            $project: {
                clientID: "_id",
                "assignmentID": "$assignments._id",
                "clientname": "$assignments.clientname",
                "isActive": "$assignments.isActive",
                "initiativeName": "$assignments.initiativeName",
                "supplierName": "$assignments.supplierName",
                "track" : "$assignments.track",
                "region" : "$assignments.region",
                "assignmentStatus" : "$assignments.assignmentStatus",
                "enrolldate" : {$dateToString: {format: "%m-%d-%Y", date: "$assignments.enrolldate"}},
                "enddate" : {$dateToString: {format: "%m-%d-%Y", date: "$assignments.enddate"}},
                "disenrolldate" : {$dateToString: {format: "%m-%d-%Y", date: "$assignments.disenrolldate"}},
                records: 1
            }
        },
        {
            $match: matchOBJ
        },
        {
            $group: {
                _id: "$clientID",
                "recordsFiltered": {$sum: 1},
                "records": {"$first": "$records"},
                "assignments": {
                    $push: {
                        "_id": "$assignmentID",
                        "clientname": "$clientname",
                        "isActive": "$isActive",
                        "initiativeName": "$initiativeName",
                        "supplierName": "$supplierName",
                        "track" : "$track",
                        "region" : "$region",
                        "assignmentStatus" : "$assignmentStatus",
                        "enrolldate" : "$enrolldate",
                        "enddate" : "$enddate",
                        "disenrolldate" : "$disenrolldate"
                    }
                }
            }
        },
        {
            $unwind: {
                "path": "$assignments",
                "preserveNullAndEmptyArrays": true
            }
        }
    ];
    if(!isExcel){
        query.push({   $limit: dataTableParams.start + dataTableParams.length });
        query.push({   $skip: dataTableParams.start  });
    }
    query.push({
        $project: {
            "_id": "$assignments._id",
            "clientname": "$assignments.clientname",
            "isActive": "$assignments.isActive",
            "initiativeName": "$assignments.initiativeName",
            "supplierName": "$assignments.supplierName",
            "track" : "$assignments.track",
            "region" : "$assignments.region",
            "assignmentStatus" : "$assignments.assignmentStatus",
            "enrolldate" : "$assignments.enrolldate",
            "enddate" : "$assignments.enddate",
            "disenrolldate" : "$assignments.disenrolldate",
            recordsFiltered: 1,
            records: 1
        }
    });
    Participant.aggregate(query).collation({
        locale: "en",
        caseFirst: "lower"
    }).exec(function (err, data) {
        callback(err, data)
    })
}