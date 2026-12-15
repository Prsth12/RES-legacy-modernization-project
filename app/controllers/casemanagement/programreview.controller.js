var _                   = require('lodash'),
    errorHandler        = require('../errors.server.controller.js'),
    mongoose            = require('mongoose'),
    Participant         = mongoose.model('Participant'),
    ProgramReview       = mongoose.model('ProgramReview'),
    unid                = require('uniqid'),
    logger              = require('../../logger'),
    Activity            = require('../activity.server.controller'),
    Async               = require('async'),
    Initiative          = mongoose.model('Initiative');

module.exports = {

    addProgramReview : function (req, res) {

        Async.waterfall([
            function getInitiativeID(callback){
                Initiative.findOne({clientID:mongoose.Types.ObjectId(req.session.clientID),initiativename:mongoose.Types.ObjectId(req.body.initiative),supplier:mongoose.Types.ObjectId(req.body.supplier),track:req.body.track},{_id:1}).lean().exec(function(err, doc) {
                    if(err){
                        callback(err);
                    } else {
                      callback(null, doc._id);
                    }
                });
            },
            function getAssignmentID(initiativeID, callback){
                Participant.findOne({_id:mongoose.Types.ObjectId(req.params.participantID),clientID:mongoose.Types.ObjectId(req.session.clientID),"assignments.initiativeID":mongoose.Types.ObjectId(initiativeID)},{"assignments.$":1}).lean().exec(function(err, doc){
                    if(err) {
                        callback(err);
                    } else {
                        var assignmentID = "";
                        if(doc.assignments) {
                            if(doc.assignments.length > 0) {
                                assignmentID = doc.assignments[0]._id;
                            }
                        }
                        if(assignmentID !==""){
                            callback(null, initiativeID, assignmentID);
                        } else {
                            callback({message:"Can't find assignment with this initiative, supplier, track combination!"});
                        }
                    }
                });
            },
            function addProgramUpdate(initiativeID, assignmentID, callback){
                var preview = new ProgramReview(req.body);
                preview._id = mongoose.Types.ObjectId();
                preview.initiativeID = initiativeID;
                preview.assignmentID = assignmentID;
                preview.created = new Date();
                preview.createdBy = req.session.userID;
                preview.updated = preview.created;
                preview.updatedBy = preview.createdBy;
                preview.reviewID = unid();
                Participant.update({_id:mongoose.Types.ObjectId(req.params.participantID)},{$set:{updated:new Date(),updatedBy:req.session.userID},$push:{"programreviews":preview}},{runValidators: true},function(err,doc){
                    if (err) {
                        logger.error('Error at addProgramReview for clientID '+req.session.clientID+' and participantID'+req.params.participantID+' '+JSON.stringify(err));
                        callback(err);
                    } else {
                        Activity.log(req.session.clientID, req.session.userID, req.params.participantID, preview._id, 'Client', 'Program Review', 'added');
                        callback(null);
                    }
                });
            }
        ], function done(err, result) {
            if (err) {
                logger.error('Error at addProgramReview for clientID '+req.session.clientID+' and participantID'+req.params.participantID+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json({"message": "success"});
            }
        });
    },

    getProgramReviewByID : function (req, res) {

        Participant.aggregate(
            [
                {
                    $match: {
                        "programreviews._id":mongoose.Types.ObjectId(req.params.programReviewID)
                    }
                },
                {
                    $project: {
                        programreviews:1
                    }
                },
                {
                    $unwind: "$programreviews"
                },
                {
                    $match: {
                        "programreviews._id":mongoose.Types.ObjectId(req.params.programReviewID)
                    }
                },
                {
                    $lookup: {
                        "from" : "initiatives",
                        "localField" : "programreviews.initiativeID",
                        "foreignField" : "_id",
                        "as" : "initiative"
                    }
                },
                {
                    $unwind: {
                        path : "$initiative",
                        preserveNullAndEmptyArrays : false
                    }
                },
                {
                    $lookup: {
                        "from" : "gdsources",
                        "localField" : "programreviews.gdSource",
                        "foreignField" : "_id",
                        "as" : "gdsource"
                    }
                },
                {
                    $lookup: {
                        "from" : "users",
                        "localField" : "programreviews.reviewedBy",
                        "foreignField" : "_id",
                        "as" : "reviewedBy"
                    }
                },
                {
                    $project: {
                        "topic": "$programreviews.topic",
                        "notes": "$programreviews.notes",
                        "timeSpent": "$programreviews.timeSpent",
                        "reviewID": "$programreviews.reviewID",
                        "assignmentID": "$programreviews.assignmentID",
                        "initiativeID": "$programreviews.initiativeID",
                        "date": "$programreviews.date",
                        "type": "$programreviews.type",
                        "reviewedBy": {
                            "$map": {
                                "input": "$reviewedBy",
                                "as": "review",
                                "in": {
                                    _id: "$$review._id",
                                    firstName: "$$review.firstName",
                                    lastName: "$$review.lastName",
                                    email: "$$review.email"
                                }
                            }
                        },
                        "_id": "$programreviews._id",
                        "initiative": "$initiative.initiativename",
                        "supplier": "$initiative.supplier",
                        "track": "$initiative.track",
                        "region": "$programreviews.region",
                        "isAdditionalCost": "$programreviews.isAdditionalCost",
                        "need": "$programreviews.need",
                        "additionalCost": "$programreviews.additionalCost",
                        "gdSource":{
                            "$map": {
                                "input": "$gdsource",
                                "as": "source",
                                "in":
                                    "$$source._id"
                            }
                        },
                    }
                }
            ]).exec(function(err, docs){
            if(err){
                logger.error("Error occurred in getProgramReviewByID during find ProgramreviewID- " + req.params.programReviewID + " for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                if(docs && docs.length > 0){
                    res.status(200).json(docs[0]);
                } else {
                    res.status(404).json({"message": "ID_NOT_FOUND"});
                }
            }
        });
    },

    updateProgramReview : function (req, res) {

        Async.waterfall([
            function getInitiativeID(callback){
                Initiative.findOne({clientID:mongoose.Types.ObjectId(req.session.clientID),initiativename:mongoose.Types.ObjectId(req.body.initiative),supplier:mongoose.Types.ObjectId(req.body.supplier),track:req.body.track},{_id:1}).lean().exec(function(err, doc) {
                    if(err){
                        callback(err);
                    } else {
                        callback(null, doc._id);
                    }
                });
            },
            function getAssignmentID(initiativeID, callback){
                Participant.aggregate([
                    {
                        $match : {
                            "programreviews._id": mongoose.Types.ObjectId(req.body._id)
                        }
                    },
                    {
                        $project : {
                            assignments : 1
                        }
                    },
                    {
                        $unwind : "$assignments"
                    },
                    {
                        $match : {
                            "assignments.initiativeID" : mongoose.Types.ObjectId(initiativeID)
                        }
                    },
                    {
                        $project : {
                            "assignmentID" : "$assignments._id"
                        }
                    }
                ]).exec(function(err, docs){
                    if(err || !docs) {
                        callback(err);
                    } else {
                        var assignmentID = "";
                        if(docs.length > 0) {
                            assignmentID = docs[0].assignmentID;
                        }
                        if(assignmentID !==""){
                            callback(null, initiativeID, assignmentID);
                        } else {
                            callback({message:"Can't find assignment with this initiative, supplier, track combination!"});
                        }
                    }
                });

            },
            function updateProgReview(initiativeID, assignmentID, callback){
                var preview = new ProgramReview(req.body);
                preview.initiativeID = initiativeID;
                preview.assignmentID = assignmentID;
                preview.updated = new  Date();
                preview.updatedBy = req.session.userID;
                if(!preview.reviewID || preview.reviewID === null){
                    preview.reviewID = unid();
                }
                Participant.findOneAndUpdate({"programreviews._id": req.body._id}, {$set: {"updated": new Date(), "updatedBy":req.session.userID, "programreviews.$": preview}},{runValidators: true},function (err, participant) {
                    if (err) {
                        logger.error("Error occurred during updateProgramReview ProgramreviewID- " + req.body._id + " for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                       callback(err);
                    } else {
                        Activity.log(req.session.clientID, req.session.userID, participant._id, req.body._id, 'Client', 'Program Review', 'updated');
                        callback(null)
                    }
                });
            }
        ], function done(err, result) {
            if (err) {
                logger.error("Error at update programUpdate ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json({"message": "success"});
            }
        });
       /* var preview = new ProgramReview(req.body);
        preview.updated = new  Date();
        preview.updatedBy = req.session.userID;
        if(!preview.reviewID || preview.reviewID === null){
            preview.reviewID = unid();
        }
        Participant.findOneAndUpdate({"programreviews._id": req.body._id}, {$set: {"updated": new Date(), "updatedBy":req.session.userID, "programreviews.$": preview}}, function (err, participant) {
            if (err) {
                logger.error("Error occurred during updateProgramReview ProgramreviewID- " + req.body._id + " for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                Activity.log(req.session.clientID, req.session.userID, participant._id, req.body._id, 'Participant', 'Program Review', 'updated');
                res.status(200).json({"message": "succcess"});
            }
        });*/
    },

    deleteProgramReview : function (req, res) {

        Participant.findOneAndUpdate({"programreviews._id":req.params.programReviewID}, {$set :{ "updated": new Date(), "updatedBy" : req.session.userID }, $pull: {"programreviews": {"_id": req.params.programReviewID}}}, function (err, participant) {
            if (err) {
                logger.error("Error occurred during deleteProgramReview ProgramreviewID- " + req.params.programReviewID + " for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                Activity.log(req.session.clientID, req.session.userID, participant._id, req.params.programReviewID, 'Client', 'Program Review', 'deleted');
                res.status(200).json({"message": "succcess"});
            }
        });
    },

    getAllParticipantProgramReview : function (req, res) {
        if (req.matchCondObj["region"]) {
            //req.matchCondObj["initiative.regions"] = req.matchCondObj["region"];
            req.matchCondObj["programreviews.region"] = req.matchCondObj["region"];
            delete req.matchCondObj["region"];
        }
        if (req.params.participantID != 'review') {
            Participant.aggregate(
                [
                    {
                        $match: {
                            clientID: mongoose.Types.ObjectId(req.matchCondObj["clientID"]),
                            _id: mongoose.Types.ObjectId(req.params.participantID)
                        }
                    },
                    {
                        $unwind: {
                            path : "$programreviews"
                        }
                    },
                    /*{
                        $lookup:
                            {
                                from: "initiatives",
                                localField: "programreviews.initiativeID",
                                foreignField: "_id",
                                as: "initiative"
                            }
                    },
                    {
                        $unwind: {
                            path : "$initiative"
                        }
                    },*/
                    {
                        $lookup:
                            {
                                from: "participants",
                                localField: "programreviews.assignmentID",
                                foreignField: "assignments._id",
                                as: "participants.assignments"
                            }
                    },
                    {
                        $unwind: {
                            path : "$participants.assignments",
                            preserveNullAndEmptyArrays: true
                        }
                    },
                    {
                        $match: req.matchCondObj
                    },
                    {
                        $lookup:
                            {
                                from: "users",
                                localField: "programreviews.reviewedBy",
                                foreignField: "_id",
                                as: "programreviews.reviewedBy"
                            }
                    },
                    {
                        $project: {
                            _id: 1,
                            isActive: 1,
                            firstname: 1,
                            lastname: 1,
                            birthdate: 1,
                            "programreviews": {
                                _id: 1,
                                reviewedBy: {
                                    "$map": {
                                        "input": "$programreviews.reviewedBy",
                                        "as": "review",
                                        "in": {
                                            _id: "$$review._id",
                                            firstName: "$$review.firstName",
                                            lastName: "$$review.lastName"
                                        }
                                    }
                                },
                                date: 1,
                                type: 1,
                                reviewID: 1
                            },
                        }
                    },
                    {
                        $group :{
                            "_id": "$_id",
                            "programreviews" : {$push : "$programreviews"},
                            "isActive" : {$first : "$isActive"},
                            "firstname":{$first : "$firstname"},
                            "lastname":{$first : "$lastname"},
                            "birthdate":{$first : "$birthdate"}
                        }
                    }
                ]
            ).exec(function (err, participant) {
                    if (err) {
                        logger.error("Error occurred during getAllParticipantProgramReview ParticipantID- " + req.params.participantID + " for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                        return res.status(400).send({
                            message: errorHandler.getErrorMessage(err)
                        });
                    } else {
                        if (!_.isEmpty(participant)) {
                            res.status(200).json(participant[0]);
                        } else {
                            res.status(200).json([]);
                        }
                    }
                });
        } else {
            res.status(200).json([]);
        }
    },

    getPgmRivwAtchmtSuprtIds: function (req, res) {

        Participant.aggregate([
            {
                $match : {
                    _id : mongoose.Types.ObjectId(req.params.participantID)
                }
            },
            {
                $project : {
                    "programreviews.reviewID" :1
                }
            },
            {
                $unwind : "$programreviews"
            },
            {
                $group : {
                    "_id":"$_id",
                    "reviewID":{ $push:"$programreviews.reviewID" }
                }
            }
        ]).exec(function(err, docs){
            if(err){
                logger.error("Error occurred during getPgmRivwAtchmtSuprtIds ParticipantID- " + req.params.participantID + " for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({"message": "Something went wrong."});
            } else {
                if (docs && docs.length>0){
                    res.status(200).json(docs[0]);
                } else {
                    var docs = [];
                    res.status(200).json(docs);
                }
            }

        });

    }

}

