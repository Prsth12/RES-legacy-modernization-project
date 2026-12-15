var _                       = require('lodash'),
    errorHandler            = require('../errors.server.controller.js'),
    mongoose                = require('mongoose'),
    Log                     = mongoose.model('Log'),
    Attendance              = mongoose.model('Attendance'),
    Participant             = mongoose.model('Participant'),
    Initiative              = mongoose.model('Initiative'),
    async                   = require("async"),
    moment                  = require('moment'),
    logger                  = require('../../logger'),
    Activity                = require('../activity.server.controller'),
    Role                    = mongoose.model('Role');

module.exports = {
    addAttendance: function (req, res) {
        var attends = req.body.unEmptyLog;
        _.forEach(attends, function (plog, index) {
            if (!_.isEmpty(plog.log) || plog.caseNotes != '') {
                var dates = [];
                var atLog = [];
                _.forEach(plog.log, function (sublog) {
                    var log = new Log();
                    log.date = sublog.date;
                    log.status = sublog.status;
                    log.caseNotes = plog.caseNotes;
                    atLog.push(log);
                    dates.push(sublog.date);
                });
                Attendance.findOneAndUpdate({
                    participant: mongoose.Types.ObjectId(plog._id),
                    assignmentID: mongoose.Types.ObjectId(plog.assignmentID)
                }, {
                    $set: {"updated": new Date(), updatedBy: req.session.userID},
                    $setOnInsert: {
                        "clientID": mongoose.Types.ObjectId(req.session.clientID),
                        initiativeID: mongoose.Types.ObjectId(plog.initiativeID),
                        region: mongoose.Types.ObjectId(req.body.attendance.region),
                        "created": new Date(),
                        "createdBy": mongoose.Types.ObjectId(req.session.userID)
                    },
                    $push: {"log": {$each: atLog}}
                }, {upsert: true, new: true, runValidators: true}, function (err, doc) {
                    if (err) {
                        logger.error("Error occurred during addAttendance update or insert query for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                        return res.status(400).send({
                            message: errorHandler.getErrorMessage(err)
                        });
                    } else {
                        Activity.log(req.session.clientID, req.session.userID, plog._id, doc._id, 'Client', 'Attendance', 'added');
                    }
                });
            }
            if (index == attends.length - 1) {
                res.status(200).json({"message": "Attendance added successfully"});
            }
        });
    },

    getAttendanceByPrcnt : function (req, res) {
        var dataTableParams = JSON.parse(req.params.draw);
        var matchOBJ = {};
        var coulmnFilterData = [];
        var searchFilterData = [];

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
                function (getParticipants) {
                    getAttendanceInfo(req.matchCondObj, matchOBJ, dataTableParams, false, function (err, data) {
                        if (err) {
                            logger.error("Error on getAttendanceByPrcnt IF - excel is false block  for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                            getParticipants(err, null);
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
            getAttendanceInfo(req.matchCondObj, matchOBJ, dataTableParams, true, function (err, data) {
                if (err) {
                    logger.error("Error on getAttendanceByPrcnt ELSE - excel is true block  for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                    res.status(400).json({message: "Something went wrong"});
                } else {
                    res.status(200).json({
                        data: data, header: {
                            firstname: "First Name",
                            lastname: "Last Name",
                            initiativename: "Initiative",
                            suppliers: "Partner",
                            track: "Track",
                            region: "Service Regions",
                            startDate: "Start Date",
                            endDate: "End Date",
                            recordedBy:"Recorded By",
                            status: "Status"
                        }
                    });
                }
            });
        }
    },
    getviewAttendanceInitiatives : function (req, res) {
        if (req.matchCondObj["region"]) {
            req.matchCondObj["initiatives.region"] = req.matchCondObj["region"];
            delete req.matchCondObj["region"];
        }
        Attendance.aggregate([
            {
                $match: {
                    "clientID" : mongoose.Types.ObjectId(req.session.clientID)
                }
            },
            {
                $lookup: {
                    "from" :"initiatives",
                    "localField" : "initiativeID",
                    "foreignField" : "_id",
                    "as" : "initiatives"
                }
            },
            {
                $match: req.matchCondObj
            },
            {
                $unwind: {
                    path : "$initiatives",
                    preserveNullAndEmptyArrays : false
                }
            },
            {
                $group: {
                    _id : "$initiatives.initiativename"

                }
            },
            {
                $lookup: {
                    "from" : "initiativelookups",
                    "localField" : "_id",
                    "foreignField" : "_id",
                    "as" : "initiativedet"
                }
            },
            {
                $unwind: "$initiativedet"
            },
            {
                $project: {
                    _id : "$initiativedet._id",
                    initiative : "$initiativedet.initiative"
                }
            }

        ]).exec(function (err, initiatives) {
            if(err){
                logger.error("Error occurred during getviewAttendanceInitiatives for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(initiatives);
            }
        })
    },

    getviewAttendanceSuppliers : function (req, res) {
        req.matchCondObj["supplierdet.clientID"] = req.matchCondObj["clientID"];
        delete req.matchCondObj["clientID"];
        if (req.matchCondObj["region"]) {
            req.matchCondObj["supplierdet.regions"] = req.matchCondObj["region"];
            delete req.matchCondObj["region"];
        }
        Attendance.aggregate([
            {
                $match: {
                    "clientID" : mongoose.Types.ObjectId(req.session.clientID)
                }
            },
            {
                $lookup: {
                    "from" :"initiatives",
                    "localField" : "initiativeID",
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
                    "initiatives.initiativename" : mongoose.Types.ObjectId(req.params.initiativeID)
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
                    "as" : "supplierdet"
                }
            },
            {
                $unwind: "$supplierdet"
            },
            {
                $match: req.matchCondObj
            },
            {
                $project: {
                    _id : "$supplierdet._id",
                    supplier : "$supplierdet.name"
                }
            }
        ]).exec(function (err, supplier) {
            if (err) {
                logger.error("Error occurred during getviewAttendanceSuppliers for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(supplier);
            }
        })
    },

    getViewTracks : function (req, res) {

        Attendance.aggregate([
            {
                $match: {
                    "clientID" : mongoose.Types.ObjectId(req.session.clientID)
                }
            },
            {
                $lookup: {
                    "from" :"initiatives",
                    "localField" : "initiativeID",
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
                    "initiatives.initiativename" : mongoose.Types.ObjectId(req.params.initiativeID),
                    "initiatives.supplier" : mongoose.Types.ObjectId(req.params.supplierID)
                }
            },
            {
                $group: {
                    _id : "$initiatives.initiativename",
                    tracks : {$addToSet:"$initiatives.track"}
                }
            }
        ]).exec(function (err, result) {
            if (err) {
                logger.error("Error occurred during getviewAttendanceSuppliers for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                if(result && result.length > 0){
                    res.status(200).json(result[0].tracks);
                } else {
                    res.status(200).json([]);
                }

            }
        });
        /*Initiative.distinct("track",{"initiativename" : mongoose.Types.ObjectId(req.params.initiativeID), "supplier" : mongoose.Types.ObjectId(req.params.supplierID)}, function (err, tracks) {
            if(err){
                logger.error("Error occurred during getViewTracks for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(tracks);
            }
        })*/
    },

    getAllAttendances : function (req, res) {

        var startDate = moment(new Date(req.params.startDate)).utcOffset("+00:00").startOf('day').toDate();
        var endDate = moment(new Date(req.params.endDate)).utcOffset("+00:00").endOf('day').toDate();

        Attendance.aggregate([
            {
                $match: {
                    "clientID" : mongoose.Types.ObjectId(req.session.clientID)
                }
            },
            {
                $lookup: {
                    "from" : "initiatives",
                    "localField" : "initiativeID",
                    "foreignField" : "_id",
                    "as" : "initiatives"
                }
            },
            {
                $unwind: "$initiatives"
            },
            {
                $match :{
                    "initiatives.initiativename" : mongoose.Types.ObjectId(req.params.initiativeID),
                    "initiatives.supplier" : mongoose.Types.ObjectId(req.params.supplierID),
                    "initiatives.track" : JSON.parse(req.params.track)
                }
            },
            {
                $lookup: {
                    "from" : "participants",
                    "localField" : "participant",
                    "foreignField" : "_id",
                    "as" : "participantDet"
                }
            },
            {
                $unwind: "$participantDet"
            },
            {
                $match: {
                    "participantDet.isActive": true
                }
            },
            {
                $project: {
                    firstname: "$participantDet.firstname",
                    lastname: "$participantDet.lastname",
                    clientID: 1,
                    log: {
                        $filter: {
                            input: "$log",
                            as: "attends",
                            cond: { $and : [{$gte: [ "$$attends.date", startDate ]},{$lte: [ "$$attends.date", endDate ]}] }
                        }
                    },
                    participant: 1,
                    assignmentDet: {
                        $filter: {
                            input: "$participantDet.assignments",
                            as: "assignments",
                            cond: { $and: [ {$eq: ["$$assignments._id", "$assignmentID"]}]}
                        }
                    }
                }
            },
            {
                $unwind: "$assignmentDet"
            },
            {
                $lookup: {
                    "from" : "assignmentstatuses",
                    "localField" : "assignmentDet.status",
                    "foreignField" : "_id",
                    "as" : "assignmentDet.status"
                }
            },
            {
                $unwind: "$assignmentDet.status"
            },
            {
                $project: {
                    firstname: 1,
                    lastname: 1,
                    log: 1,
                    status: "$assignmentDet.status.assignmentstatusDesc"
                }
            }
        ]).exec(function (err, attendences) {
            if(err){
                logger.error("Error occurred during getAllAttendances for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(attendences);
            }
        })
    },

    getAdministratorAccess: function (req, res) {
        var administratorDelete = false;
        var rolesList = [];
        _.forEach(req.session.roleID, function (role) {
            if (role) {
                rolesList.push(mongoose.Types.ObjectId(role));
            }
        });
        Role.find({_id: {$in: rolesList}}, function (err, rols) {
            if (err) {
                logger.error("Error occurred during getAdministratorAccess for ClientID- " + req.session.clientID + " and RoleID- " + rols._id + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                var administratorDelete = false;

                for (var i = 0; i < rols.length; i++) {
                    // const isValidRole = rols[i].roleName === 'SUPERADMIN' || rols[i].roleName === 'Administrator';
                    for (var j = 0; j < rols[i].access.length; j++) {
                        const role = rols[i];
                        const isValidRole = role.roleName === 'SUPERADMIN' || role.roleName === 'Administration';
                        const hasAttendanceWrite = role.access.indexOf('attendances.write') !== -1;
                        if (isValidRole && hasAttendanceWrite) {
                            administratorDelete = true;
                            break;
                        }
                    }
                }
                // Send response with 200 status
                return res.status(200).json({administratorDelete});
            }
        });
    },

    getAttendance:function (req,res) {
        Attendance.aggregate([
            {
                $match: {
                    "clientID" : mongoose.Types.ObjectId(req.session.clientID),"_id" : mongoose.Types.ObjectId(req.params.attendanceID)
                }
            },
            {
                $project: {
                    participant : 1,
                    initiativeID:1,
                    region:1,
                    log:1,
                    attendanceMinDate: {$min: "$log.date"},
                    attendanceMaxDate: {$max: "$log.date"},
                }
            },
            {
                $lookup: {
                    "from" : "participants",
                    "localField" : "participant",
                    "foreignField" : "_id",
                    "as" : "participantdet"
                }
            },
            {
                $unwind: "$participantdet"
            },
            {
                $project: {
                    firstname : "$participantdet.firstname",
                    lastname : "$participantdet.lastname",
                    initiativeID:1,
                    region:1,
                    log : 1,
                    attendanceMinDate:1,
                    attendanceMaxDate:1

                }
            },
            {
                $lookup: {
                    "from" : "initiatives",
                    "localField" : "initiativeID",
                    "foreignField" : "_id",
                    "as" : "initiatives"
                }
            },
            {
                $unwind: "$initiatives"
            },
            {
                $lookup: {
                    "from" : "initiativelookups",
                    "localField" : "initiatives.initiativename",
                    "foreignField" : "_id",
                    "as" : "initiativedet"
                }
            },
            {
                $unwind: "$initiativedet"
            },
            {
                $lookup: {
                    "from" : "suppliers",
                    "localField" : "initiatives.supplier",
                    "foreignField" : "_id",
                    "as" : "supplierdet"
                }
            },
            {
                $unwind: "$supplierdet"
            },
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
                $project: {
                    firstname : 1,
                    lastname : 1,
                    initiative : "$initiativedet.initiative",
                    supplier : "$supplierdet.name",
                    track : "$initiatives.track",
                    region : "$region.regionDesc",
                    log : 1,
                    attendMinDate: {$dateToString: {format: "%m-%d-%Y", date: "$attendanceMinDate"}},
                    attendMaxDate: {$dateToString: {format: "%m-%d-%Y", date: "$attendanceMaxDate"}},

                }
            }
        ]).exec(function (err, attendence) {
            if(err){
                logger.error("Error occurred during getAttendances for ClientID- " + req.session.clientID + " and attendanceID- " + req.body._id + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(attendence[0]);
            }
        });
    },
    updateAttendance:function(req,res){
        var attend = req.body;
        Attendance.aggregate([
            {
                $match: {
                    _id: mongoose.Types.ObjectId(attend._id)
                }
            },
            {
                $project: {
                    log: {
                        "$map": {
                            "input": "$log",
                            "as": "log",
                            "in": {
                                date: {$dateToString: {format: "%Y-%m-%d", date: "$$log.date"}},
                                caseNotes: "$$log.caseNotes",
                                status: "$$log.status",
                                _id: "$$log._id"
                            }
                        }
                    }

                }
            },
        ]).exec(function (err, doc) {
            if (err) {
                logger.error("Error occurred at updateAttendance find query for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                if (!_.isEmpty(doc)) {
                    var exLog = doc[0].log;
                    var upLog = attend.log;
                    _.each(upLog, function (ulog) {
                        _.each(exLog, function (elog) {
                            if (elog.date == ulog.date) {
                                elog.status = ulog.status;
                                elog.caseNotes = ulog.caseNotes;
                            }
                        });
                    });

                    Attendance.findOneAndUpdate({_id: mongoose.Types.ObjectId(attend._id)}, {
                        $set: {
                            "updated": new Date(),
                            updatedBy: req.session.userID,
                            "log": exLog
                        }
                    },{runValidators: true}, function (err, doc) {
                        if (err) {
                            logger.error("Error occurred at updateAttendance update query for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                            return res.status(400).send({
                                message: errorHandler.getErrorMessage(err)
                            });
                        } else {
                            Activity.log(req.session.clientID, req.session.userID, doc.participant, attend._id, 'Client', 'Attendance', 'updated');
                            res.status(200).json({'message': "Attendance updated successfully!"});
                        }
                    });
                }
                else {
                    res.status(400).json({'message': "Attendance List Empty!"});
                }
            }
        });
    },

    deleteAttendance: function (req, res) {
        var idCollection = JSON.parse(req.params.logData);
        if (idCollection.length) {
            Attendance.findOneAndUpdate({_id: mongoose.Types.ObjectId(req.params.logID)}, {$pull: {"log": {"_id": {$in: idCollection}}}}, function (err, doc) {
                if (err) {
                    logger.error("Error occurred at deleteAttendance delete query for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                } else {
                    Activity.log(req.session.clientID, req.session.userID, doc.participant, req.params.logID, 'Client', 'Attendance', 'deleted');
                    res.status(200).json({'message': "Attendance deleted successfully!"});
                }
            });
        } else {
            res.status(400).json({'message': "Attendance Log selection Empty!"});
        }
    },

    deleteAllAttendance: function (req, res) {
        if (req.params.docID) {
            Attendance.findOneAndRemove({
                clientID: mongoose.Types.ObjectId(req.session.clientID),
                _id: mongoose.Types.ObjectId(req.params.docID)
            }, function (err, doc) {
                if (err) {
                    logger.error("Error occurred at deleteAttendance delete query for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                } else {
                    Activity.log(req.session.clientID, req.session.userID, doc.participant, req.params.logID, 'Client', 'Attendance', 'deleted');
                    res.status(200).json({'message': "Attendance deleted successfully!"});
                }
            });
        } else {
            res.status(400).json({'message': "Attendance Log selection Empty!"});
        }
    },

    getInitvesOrPrcnts: function (req, res) {
        var category = req.params.category;
        var matchQuery = {
            $match: {"clientID": mongoose.Types.ObjectId(req.session.clientID)}
        };
        var attendanceQuery = [];
        if (category === 'attendnceRprtByInitve') {
            if (req.matchCondObj["region"]) {
                req.matchCondObj["initiatives.regions"] = req.matchCondObj["region"];
                delete req.matchCondObj["region"];
            }
            attendanceQuery = [
                matchQuery,
                {
                    $lookup: {
                        "from": "initiatives",
                        "localField": "initiativeID",
                        "foreignField": "_id",
                        "as": "initiatives"
                    }
                },
                {
                    $unwind: "$initiatives"
                },
                {
                    $match: req.matchCondObj
                },
                {
                    $group: {
                        _id: "$initiatives.initiativename",
                        count: {$sum: 1}
                    }
                },
                {
                    $lookup: {
                        "from": "initiativelookups",
                        "localField": "_id",
                        "foreignField": "_id",
                        "as": "initiative"
                    }
                },
                {
                    $unwind: "$initiative"
                },
                {
                    $project: {
                        _id: "$initiative._id",
                        initiative: "$initiative.initiative"
                    }
                }];
        } else {
            req.matchCondObj["participant.isActive"] = true;
            if (req.matchCondObj["region"]) {
                req.matchCondObj["participant.region"] = req.matchCondObj["region"];
                delete req.matchCondObj["region"];
            }
            delete req.matchCondObj["clientID"];
            attendanceQuery = [
                matchQuery,
                {
                    $group: {
                        _id: "$participant",
                        count: {$sum: 1}
                    }
                },
                {
                    $lookup: {
                        "from": "participants",
                        "localField": "_id",
                        "foreignField": "_id",
                        "as": "participant"
                    }
                },
                {
                    $unwind: "$participant"
                },
                {
                    $match: req.matchCondObj
                },
                {
                    $project: {
                        _id: "$participant._id",
                        firstname: "$participant.firstname",
                        lastname: "$participant.lastname",
                        birthdate: "$participant.birthdate"
                    }
                }];
        }
        Attendance.aggregate(attendanceQuery).exec(function (err, attendance) {
            if (err) {
                logger.error("Error occurred during getInitvesOrPrcnts for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                res.status(400).json({'message': "Can't get attendance Initiatives/ Participants"});
            } else {
                res.status(200).json(attendance);
            }
        })
    },

    generateAttendance : function (req, res) {
        var startDate = moment(new Date(req.params.startDate)).utcOffset("+0000").startOf('day').toDate();
        var endDate = moment(new Date(req.params.endDate)).utcOffset("+0000").endOf('day').toDate();
        Participant.aggregate([
            {
                $match: {
                    "clientID": mongoose.Types.ObjectId(req.session.clientID), "isActive": true
                }
            },
            {
                $project: {
                    firstname: 1,
                    lastname: 1,
                    state_federal : 1,
                    assignments: 1
                }
            },
            {
                $unwind: "$assignments"
            },
            {
                $match: {
                    "assignments.region": mongoose.Types.ObjectId(req.params.region)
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
            {
                $match: {
                    "initiatives.initiativename": mongoose.Types.ObjectId(req.params.initiativeID),
                    "initiatives.supplier": mongoose.Types.ObjectId(req.params.supplierID),
                    "initiatives.track": JSON.parse(req.params.track)
                }
            },
            {
                $lookup: {
                    "from": "attendances",
                    "localField": "_id",
                    "foreignField": "participant",
                    "as": "attendance"
                }
            },
            {
                $project: {
                    firstname: 1,
                    lastname: 1,
                    state_federal :1,
                    initative: "$initiatives.initativename",
                    supplier: "$initiatives.supplier",
                    track: "$initiatives.track",
                    occurrence: {
                        $filter: {
                            input:"$initiatives.occurrence",
                            as:"init",
                            cond:{$eq: ["$$init.isActive", true]}
                        }
                    },
                    enrolldate: "$assignments.enrolldate",
                    disenrolldate: "$assignments.disenrolldate",
                    enddate: "$assignments.enddate",
                    assignmentID: "$assignments._id",
                    initiativeID: "$assignments.initiativeID",
                    attendance: {
                        $filter: {
                            input: "$attendance",
                            as: "attends",
                            cond: {$eq: ["$$attends.assignmentID", "$assignments._id"]}
                        }
                    }
                }
            },
            {
                $unwind: {
                    path: "$attendance",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $project: {
                    firstname: 1,
                    lastname: 1,
                    state_federal: 1,
                    initative: 1,
                    supplier: 1,
                    track: 1,
                    occurrence: 1,
                    enrolldate: 1,
                    disenrolldate: 1,
                    enddate: 1,
                    assignmentID: 1,
                    initiativeID: 1,
                    log: {
                        $filter: {
                            input: "$attendance.log",
                            as: "attends",
                            cond: {$and: [{$gte: ["$$attends.date", startDate]}, {$lte: ["$$attends.date", endDate]}]}
                        }
                    }
                }
            }

        ]).exec(function (err, attendences) {
            if (err) {
                logger.error("Error occurred during getAllAttendances for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(attendences);
            }
        });

        /*Participant.aggregate([
            {
                $match: {
                    "clientID" : mongoose.Types.ObjectId(req.session.clientID), "isActive" : true
                }
            },
            {
                $project: {
                    firstname: 1,
                    lastname: 1,
                    state_federal: 1,
                    assignmentsInfo: {
                        $filter: {
                            input: "$assignments",
                            as: "assignment",
                            cond: { $and: [ {$eq: ["$$assignment.initiative", mongoose.Types.ObjectId(req.params.initiativeID)]}, {$eq: ["$$assignment.supplier", mongoose.Types.ObjectId(req.params.supplierID)]},
                                {$eq: ["$$assignment.track", req.params.track]}]}
                        }
                    }
                }
            },
            {
                $unwind: "$assignmentsInfo"
            },
            {
                $lookup: {
                    "from" : "attendances",
                    "localField" : "_id",
                    "foreignField" : "participant",
                    "as" : "participant"
                }
            },
            {
                $project: {
                    firstname: 1,
                    lastname: 1,
                    state_federal: 1,
                    assignmentsInfo: 1,
                    attendancesInfo: {
                        $filter: {
                            input: "$participant",
                            as: "attendance",
                            cond: { $and: [ {$eq: ["$$attendance.initiative", mongoose.Types.ObjectId(req.params.initiativeID)]}, {$eq: ["$$attendance.supplier", mongoose.Types.ObjectId(req.params.supplierID)]},
                                {$eq: ["$$attendance.track", req.params.track]}]}
                        }
                    }
                }
            },
            {
                $unwind: {
                    path: "$attendancesInfo",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $project: {
                    firstname: 1,
                    lastname: 1,
                    state_federal: 1,
                    initative: "$assignmentsInfo.initative",
                    supplier: "$assignmentsInfo.supplier",
                    track: "$assignmentsInfo.track",
                    enrolldate: "$assignmentsInfo.enrolldate",
                    disenrolldate: "$assignmentsInfo.disenrolldate",
                    enddate: "$assignmentsInfo.enddate",
                    log: {
                        $filter: {
                            input: "$attendancesInfo.log",
                            as: "attends",
                            cond: { $and : [{$gte: [ "$$attends.date", startDate ]},{$lte: [ "$$attends.date", endDate ]}] }
                        }
                    }
                }
            }
        ]).exec(function (err, attendences) {
            if(err){
                logger.error("Error occurred during getAllAttendances for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(attendences);
            }
        })*/
    },

    getcaseNotesByPrcnt: function (req, res) {
        Attendance.aggregate([
            {
                $match: { "clientID": mongoose.Types.ObjectId(req.session.clientID), "_id": mongoose.Types.ObjectId(req.params.attendanceID)}
            },
            {
                $project: {
                    _id: 1,
                    created: 1,
                    updated: 1,
                    participant: 1,
                    initiativeID: 1,
                    log : {
                        $filter: {
                            input: "$log",
                            as: "item",
                            cond: { $ne: [ "$$item.caseNotes", '' ] }
                        }
                    }
                }
            },
            {
                $lookup: {
                    "from" : "participants",
                    "localField" : "participant",
                    "foreignField" : "_id",
                    "as" : "participant"
                }
            },
            {
                $unwind: "$participant"
            },
            {
                $lookup : {
                    "from" : "initiatives",
                    "localField" : "initiativeID",
                    "foreignField" : "_id",
                    "as" : "initiatives"
                }
            },
            {
                $unwind : "$initiatives"
            },
            {
                $lookup: {
                    "from" : "initiativelookups",
                    "localField" : "initiatives.initiativename",
                    "foreignField" : "_id",
                    "as" : "initiative"
                }
            },
            {
                $unwind: "$initiative"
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
                $project: {
                    firstname: "$participant.firstname",
                    lastname: "$participant.lastname",
                    state_federal: "$participant.state_federal",
                    initiative: "$initiative.initiative",
                    supplier: "$supplier.name",
                    log: 1,
                    track: "$initiatives.track"
                }
            }
        ]).exec(function (err, casenotes) {
            if(err){
                logger.error("Error occurred during getcaseNotesByPrcnt for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                res.status(400).json({message: "something went wrong"});
            } else {
                if(_.isEmpty(casenotes)){
                    res.status(200).json([]);
                } else {
                    res.status(200).json(casenotes[0]);
                }

            }
        })
    },

    getAttendanceParticipants : function (req, res) {
        req.matchCondObj["isActive"]=true;
        Participant.aggregate([
            {
                $match:req.matchCondObj
            },
            {
                $lookup: {
                    "from" : "attendances",
                    "localField" :"_id",
                    "foreignField" :"participant",
                    "as" : "attendances"
                }
            },
            {
                $match: {
                    attendances: { $ne: []}
                }
            },
            {
                $project:{
                    _id:1,
                    firstname:1,
                    lastname:1,
                    birthdate: 1,
                    isActive: 1
                }
            }]).exec(function (err, data) {
            if (err) {
                logger.error("Error on participant find query at view attendance participantID " + req.params.participantID + " for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                res.status(400).json({"message": "Something went wrong. Please try again or contact support!"});
            } else {
                res.status(200).json(data);
            }
        });
    }
};

function getAttendanceInfo(reqMatchCondObj, matchOBJ, dataTableParams, isExcel, callback) {
    var query = [
        {
            $match: {
                "clientID": reqMatchCondObj.clientID
            }
        },
        {
            $lookup: {
                "from": "initiatives",
                "localField": "initiativeID",
                "foreignField": "_id",
                "as": "initiatives"
            }
        },
        {
            $unwind: "$initiatives"
        },
        {
            $lookup: {
                "from": "initiativelookups",
                "localField": "initiatives.initiativename",
                "foreignField": "_id",
                "as": "initiativelookup"
            }
        },
        {
            $unwind: {
                "path": "$initiativelookup",
                "preserveNullAndEmptyArrays": true
            }
        },
        {
            $lookup: {
                "from": "suppliers",
                "localField": "initiatives.supplier",
                "foreignField": "_id",
                "as": "suppliers"
            }
        },
        {
            $unwind: {
                "path": "$suppliers",
                "preserveNullAndEmptyArrays": true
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
                "from": "participants",
                "localField": "participant",
                "foreignField": "_id",
                "as": "participantDet"
            }
        },
        {
            $unwind: "$participantDet"
        },
        {
            $match: {
                "participantDet.isActive": true
            }
        },
        {
            $project: {
                _id: 1,
                firstname: "$participantDet.firstname",
                lastname: "$participantDet.lastname",
                state_federal: "$participantDet.state_federal",
                //regions: "$participantDet.serviceRegions",
                clientID: 1,
                participant: 1,
                initiativename: "$initiativelookup.initiative",
                init_id: "$initiatives._id",
                suppliers: "$suppliers.name",
                supplier_id: "$suppliers._id",
                track: "$initiatives.track",
                region: 1,
                startDate: {$min: "$log.date"},
                endDate: {$max: "$log.date"},
                recordedBy: {$concat: ["$user.firstName", ' ', "$user.lastName"]},
                assignmentDet: {
                    $filter: {
                        input: "$participantDet.assignments",
                        as: "assignments",
                        cond: {$and: [{$eq: ["$$assignments._id", "$assignmentID"]}]}
                    }
                }
            }
        },
        {
            $unwind: "$assignmentDet"
        },
        {
            $lookup: {
                "from": "assignmentstatuses",
                "localField": "assignmentDet.status",
                "foreignField": "_id",
                "as": "assignmentDet.status"
            }
        },
        {
            $unwind: "$assignmentDet.status"
        },
        {
            $project: {
                _id: 1,
                firstname: 1,
                lastname: 1,
                state_federal: 1,
                region: 1,
                clientID: 1,
                participant: 1,
                initiativename: 1,
                init_id: 1,
                suppliers: 1,
                supplier_id: 1,
                track: 1,
                startDate: 1,
                endDate: 1,
                recordedBy:1,
                status: "$assignmentDet.status.assignmentstatusDesc"
            }
        },
        {
            $match: reqMatchCondObj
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
            $project: {
                _id: 1,
                firstname: 1,
                lastname: 1,
                state_federal: 1,
                region: "$regions.regionDesc",
                clientID: 1,
                participant: 1,
                initiativename: 1,
                init_id: 1,
                suppliers: 1,
                supplier_id: 1,
                track: 1,
                startDate: 1,
                endDate: 1,
                recordedBy:1,
                status: 1
            }
        },
        {
            $sort: dataTableParams.sort
        },
        {
            $group: {
                _id: "$clientID",
                "records": {$sum: 1},
                "attendance": {
                    $push: {
                        "_id": "$_id",
                        "firstname": "$firstname",
                        "lastname": "$lastname",
                        "state_federal": "$state_federal",
                        "initiativename": "$initiativename",
                        "suppliers": "$suppliers",
                        "track": "$track",
                        "region": "$region",
                        "status": "$status",
                        "startDate": "$startDate",
                        "endDate": "$endDate",
                        "recordedBy":"$recordedBy",
                    }
                }
            }
        },
        {
            $unwind: {
                "path": "$attendance",
                "preserveNullAndEmptyArrays": true
            }
        },
        {
            $project: {
                clientID: "$_id",
                "_id": "$attendance._id",
                "firstname": "$attendance.firstname",
                "lastname": "$attendance.lastname",
                "state_federal": "$attendance.state_federal",
                "initiativename": "$attendance.initiativename",
                "suppliers": "$attendance.suppliers",
                "track": "$attendance.track",
                "region": "$attendance.region",
                "startDate": {$dateToString: {format: "%m-%d-%Y", date: "$attendance.startDate"}},
                "endDate": {$dateToString: {format: "%m-%d-%Y", date: "$attendance.endDate"}},
                "status": "$attendance.status",
                "recordedBy": "$attendance.recordedBy",
                "records": 1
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
                "attendance": {
                    $push: {
                        "_id": "$_id",
                        "firstname": "$firstname",
                        "lastname": "$lastname",
                        "state_federal": "$state_federal",
                        "initiativename": "$initiativename",
                        "suppliers": "$suppliers",
                        "track": "$track",
                        "region": "$region",
                        "status": "$status",
                        "startDate": "$startDate",
                        "endDate": "$endDate",
                        "recordedBy":"$recordedBy"
                    }
                }
            }
        },
        {
            $unwind: {
                "path": "$attendance",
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
            "_id": "$attendance._id",
            "firstname": "$attendance.firstname",
            "lastname": "$attendance.lastname",
            "state_federal": "$attendance.state_federal",
            "initiativename": "$attendance.initiativename",
            "suppliers": "$attendance.suppliers",
            "track": "$attendance.track",
            "region": "$attendance.region",
            "startDate": "$attendance.startDate",
            "endDate": "$attendance.endDate",
            "status": "$attendance.status",
            "recordedBy":"$attendance.recordedBy",
            "recordsFiltered": 1,
            records: 1
        }
    });
    Attendance.aggregate(query).collation({
        locale: "en",
        caseFirst: "lower"
    }).exec(function (err, data) {
        callback(err, data)
    })
}


