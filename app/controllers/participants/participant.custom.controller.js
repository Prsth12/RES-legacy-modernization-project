var _                                 = require('lodash'),
    errorHandler                      = require('../errors.server.controller.js'),
    errors                            = require('../../errors'),
    mongoose                          = require('mongoose'),
    Participant                       = mongoose.model('Participant'),
    ParticipantNotes                  = mongoose.model('ParticipantNotes'),
    ParticipantAssessments            = mongoose.model('ParticipantAssessments'),
    ParticipantFollowup               = mongoose.model('ParticipantFollowup'),
    ParticipantOutcomeExit            = mongoose.model('ParticipantOutcomeExit'),
    ParticipantEmpEduCredential       = mongoose.model('ParticipantEmpEduCredential'),
    ParticipantTrainingService        = mongoose.model('ParticipantTrainingService'),
    ParticipantCoreService            = mongoose.model('ParticipantCoreService'),
    ParticipantWIOACriminalJustice    = mongoose.model('ParticipantWIOACriminalJustice'),
    ParticipantEmpEduPublicAssistance = mongoose.model('ParticipantEmpEduPublicAssistance'),
    ParticipantDemographic            = mongoose.model('ParticipantDemographic'),
    ParticipantcbiProgram             = mongoose.model('ParticipantcbiProgram'),
    ParticipantLiteYouth              = mongoose.model('ParticipantLiteYouth'),
    logger                         = require('../../logger'),
    Activity                       = require('../activity.server.controller');
    var query = {};

module.exports = {

    getNotes : function (req, res) {
        Participant.aggregate([
            {
                $match: {
                    "clientID": mongoose.Types.ObjectId(req.session.clientID),
                    "_id": mongoose.Types.ObjectId(req.params.participantID)
                }
            },
            {
                $project: {
                    firstname:1,
                    lastname:1,
                    custNotes: 1
                }
            },
            {
                $unwind: {
                    path: "$custNotes",
                    preserveNullAndEmptyArrays: true // optional
                }
            },
            {
                $lookup: {
                    "from": "users",
                    "localField": "custNotes.createdBy",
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
                    firstname:1,
                    lastname:1,
                    _id:"$custNotes._id",
                    notesDate: "$custNotes.notesDate",
                    notes: "$custNotes.notes",
                    created: "$custNotes.created",
                    userFirstName: "$user.firstName",
                    userLastName: "$user.lastName"
                }
            },
            {
                $sort: {
                    notesDate: -1
                }
            }
        ]).exec(function(err, doc){
            if(err){
                logger.error('getParticipantCustNotes error while getting all Notes for clientID '+req.session.clientID+' and participantID'+req.params.participantID+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            }else{
                res.status(200).json(doc);
            }
        });
    },

    addNotes: function (req, res) {
        var notes = new ParticipantNotes(req.body);
        notes._id = mongoose.Types.ObjectId();
        notes.created = new Date();
        notes.createdBy = req.session.userID;
        notes.updated = notes.created;
        notes.updatedBy = notes.createdBy;
        Participant.update({_id: mongoose.Types.ObjectId(req.params.participantID)}, {$set: {updated: new Date(), updatedBy: req.session.userID}, $push: {"custNotes": notes}}, function (err, doc) {
            if (err) {
                logger.error('Error occurred at addCustomNotes for clientID ' + req.session.clientID + ' userID ' + req.session.userID + ' and participantID ' + req.params.participantID + ' ' + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                Activity.log(req.session.clientID, req.session.userID, req.params.participantID, notes._id, 'Client', 'Custom Notes', 'added');
                res.status(200).json({"message": "succcess"});
            }
        });
    },

    updateNotes: function (req, res) {
        var notes = new ParticipantNotes(req.body);
        notes.updated = new Date();
        notes.updatedBy = req.session.userID;
        Participant.findOneAndUpdate({"custNotes._id": req.body._id}, {$set: {"updated": new Date(), "updatedBy":req.session.userID, "custNotes.$": notes}}, function (err, participant) {
            if (err) {
                logger.error('Error at updatenotes participant  query for clientID '+req.session.clientID+' and notesID '+req.body._id+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                var participantid = null;
                participantid  = participant._id;
                Activity.log(req.session.clientID, req.session.userID, participantid, req.body._id, 'Client', 'Notes', 'updated');
                res.status(200).json(participantid);
            }
        });
    },

    deleteNotes: function (req, res) {
        Participant.findOneAndUpdate({"custNotes._id": req.params.notesID}, {$set :{ "updated": new Date(), "updatedBy" : req.session.userID },$pull: {"custNotes": {"_id": req.params.notesID}}}, function (err, participant) {
            if (err) {
                logger.error('Error at deleteNotes participant query for clientID '+req.session.clientID+' and notesID '+req.params.notesID+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                var participantid = null;
                participantid  = participant._id;
                Activity.log(req.session.clientID, req.session.userID, participantid, req.params.notesID, 'Client', 'Notes', 'deleted');
                res.status(200).json(participantid);
            }
        });
    },

    getNotesByID: function (req, res) {
        Participant.findOne({"custNotes._id": mongoose.Types.ObjectId(req.params.notesID)}, {"_id":0,"firstname":1,"lastname":1,"custNotes.$": true}, function (err, participant) {
            if (err) {
                logger.error('Error at editparticipantNotes participant query for clientID '+req.session.clientID+' and notesID '+req.params.notesID+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                if (participant) {
                    if (participant.custNotes) {
                        res.status(200).json(participant);
                    } else {
                        res.status(404).json({"message": "ID_NOT_FOUND"});
                    }
                } else {
                    res.status(404).json({"message": "ID_NOT_FOUND"});
                }

            }
        });
    },

    getCustAssessments : function (req, res) {
        Participant.findOne({_id: mongoose.Types.ObjectId(req.params.participantID)},{"firstname":1,"lastname":1,"custAssessments":1}).exec(function(err, doc){
            if(err){
                logger.error('getAssessments error while getting assessment for clientID '+req.session.clientID+' and participantID'+req.params.participantID+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            }else{
                res.status(200).json(doc);
            }
        });
    },

    addCustAssessments: function (req, res) {
        var assessment = new ParticipantAssessments(req.body);
        if (!_.isEmpty(req.body)) {
            assessment._id = mongoose.Types.ObjectId();
            assessment.created = new Date();
            assessment.createdBy = req.session.userID;
            assessment.updated = assessment.created;
            assessment.updatedBy = assessment.createdBy;
            query = {$set: {"custAssessments": assessment, updated: new Date(), updatedBy: req.session.userID}};
        } else {
            query = {$unset: {"custAssessments": ""}, $set: {updated: new Date(), updatedBy: req.session.userID}};
        }
        Participant.update({_id: mongoose.Types.ObjectId(req.params.participantID)}, query, function (err, doc) {
            if (err) {
                logger.error('Error occurred at addAssessments for clientID ' + req.session.clientID + ' userID ' + req.session.userID + ' and participantID ' + req.params.participantID + ' ' + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                Activity.log(req.session.clientID, req.session.userID, req.params.participantID, assessment._id, 'Client', 'Custom Assessments', 'added');
                res.status(200).json({"message": "succcess"});
            }
        });
    },


    getcbiProgram: function (req, res) {
        req.matchCondObj = {};
        req.matchCondObj["_id"] = mongoose.Types.ObjectId(req.params.participantID);
        Participant.findOne(req.matchCondObj, { "firstname": 1, "lastname": 1, "custCBIPrograms": 1 }).exec(function (err, doc) {
            if (err) {
                logger.error('getcbiProgram error while getting all Educations for clientID ' + req.session.clientID + ' and participantID' + req.params.participantID + ' ' + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(doc);
            }
        });
    },

       
    
    addcbiProgram: function (req, res) {
        var cbiprogram = new ParticipantcbiProgram(req.body);
        cbiprogram._id = mongoose.Types.ObjectId();
        cbiprogram.created = new Date();
        cbiprogram.createdBy = req.session.userID;
        Participant.findOneAndUpdate({ _id: mongoose.Types.ObjectId(req.params.participantID) }, { $set: { updated: new Date(), updatedBy: req.session.userID }, $push: { "custCBIPrograms": cbiprogram } }, { new: true, runValidators: true }, function (err, doc) {
            if (err) {
                logger.error('Error at addcbiprogram for clientID ' + req.session.clientID + ' and participantID' + req.params.participantID + ' ' + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                Activity.log(req.session.clientID, req.session.userID, req.params.participantID, cbiprogram._id, 'Client', 'CBI Program Participant', 'added');
                res.status(200).json({ "message": "succcess" });
            }
        });
    },

    getcbiProgramByID: function (req, res) {        
        Participant.findOne({ "custCBIPrograms._id": mongoose.Types.ObjectId(req.params.participantID) }, { "_id": 0, "firstname": 1, "lastname": 1, "custCBIPrograms.$": true }, function (err, participant) {
            if (err) {
                logger.error('Error at getcbiProgramByID Participant.findOne  for clientID ' + req.session.clientID + ' and  prereleaseContactID' + req.params.participantID + ' ' + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                if (participant) {                    
                    if (participant.custCBIPrograms) {
                        res.status(200).json(participant);
                    } else {
                        res.status(404).json({ "message": "ID_NOT_FOUND" });
                    }
                } else {
                    res.status(404).json({ "message": "ID_NOT_FOUND" });
                }
            }
        });
    },

    updatecbiProgram: function (req, res) {        
        var cbiProgram = new ParticipantcbiProgram(req.body);
        cbiProgram.updated = new Date();
        cbiProgram.updatedBy = req.session.userID;

        Participant.findOneAndUpdate({ "custCBIPrograms._id": req.body._id }, { $set: { "updated": new Date, "updatedBy": req.session.userID, "custCBIPrograms.$": cbiProgram } }, { runValidators: true }, function (err, participant) {
            if (err) {
                logger.error('Error at updatecbiProgram Participant.findOneAndUpdate  for clientID ' + req.session.clientID + ' and  custCBIPrograms' + req.body._id + ' ' + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                var participantid = null;
                participantid = participant._id;
                Activity.log(req.session.clientID, req.session.userID, participant._id, req.body._id, 'Client', 'CBI Program Participant', 'updated');
                res.status(200).json(participantid);
            }
        });
    },

    deletecbiProgram: function (req, res) {
        Participant.findOneAndUpdate({ "custCBIPrograms._id": req.params.participantID }, { $set: { "updated": new Date(), "updatedBy": req.session.userID }, $pull: { "custCBIPrograms": { "_id": req.params.participantID } } }, function (err, participant) {
            if (err) {
                logger.error('Error at deletecbiProgram Participant.findOneAndUpdate  for clientID ' + req.session.clientID + ' and  custCBIPrograms' + req.params.participantID + ' ' + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                var participantid = null;
                participantid = participant._id;
                Activity.log(req.session.clientID, req.session.userID, participant._id, req.params.participantID, 'Client', 'CBI Program Participant', 'deleted');
                res.status(200).json(participantid);
            }
        });
    },

    getLiteYouthParent : function (req, res) {
        Participant.findOne({_id: mongoose.Types.ObjectId(req.params.participantID)},{"firstname":1,"lastname":1,"custLiteYouth":1}).exec(function(err, doc){
            if(err){
                logger.error('getLiteYouthParent error while getting assessment for clientID '+req.session.clientID+' and participantID'+req.params.participantID+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            }else{
                res.status(200).json(doc);
            }
        });
    },

    addLiteYouthParent: function (req, res) {
        var youthParent = new ParticipantLiteYouth(req.body);
        if (!_.isEmpty(req.body)) {
            youthParent._id = mongoose.Types.ObjectId();
            youthParent.created = new Date();
            youthParent.createdBy = req.session.userID;
            youthParent.updated = youthParent.created;
            youthParent.updatedBy = youthParent.createdBy;
            query = {$set: {"custLiteYouth": youthParent, updated: new Date(), updatedBy: req.session.userID}};
        } else {
            query = {$unset: {"custLiteYouth": ""}, $set: {updated: new Date(), updatedBy: req.session.userID}};
        }
        Participant.update({_id: mongoose.Types.ObjectId(req.params.participantID)}, query, function (err, doc) {
            if (err) {
                logger.error('Error occurred at addLiteYouthParent for clientID ' + req.session.clientID + ' userID ' + req.session.userID + ' and participantID ' + req.params.participantID + ' ' + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                Activity.log(req.session.clientID, req.session.userID, req.params.participantID, youthParent._id, 'Client', 'Custom Lite Youth Parent', 'added');
                res.status(200).json({"message": "succcess"});
            }
        });
    },
    
    getFollowup : function (req, res) {
        Participant.findOne({_id: mongoose.Types.ObjectId(req.params.participantID)},{"firstname":1,"lastname":1,"custFollowup":1}).exec(function(err, doc){
            if(err){
                logger.error('getFollowup error while getting followup for clientID '+req.session.clientID+' and participantID'+req.params.participantID+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            }else{
                res.status(200).json(doc);
            }
        });
    },

    addFollowup: function (req, res) {
        if (!_.isEmpty(req.body)) {
            var followup = new ParticipantFollowup(req.body);
            followup._id = mongoose.Types.ObjectId();
            followup.created = new Date();
            followup.createdBy = req.session.userID;
            followup.updated = followup.created;
            followup.updatedBy = followup.createdBy;
            query = {$set: {"custFollowup": followup, updated: new Date(), updatedBy: req.session.userID}};
        } else {
            query = {$unset: {"custFollowup": ""}, $set: {updated: new Date(), updatedBy: req.session.userID}};
        }
        Participant.update({_id: mongoose.Types.ObjectId(req.params.participantID)}, query, function (err, doc) {
            if (err) {
                logger.error('Error occurred at addFollowup for clientID ' + req.session.clientID + ' userID ' + req.session.userID + ' and participantID ' + req.params.participantID + ' ' + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                Activity.log(req.session.clientID, req.session.userID, req.params.participantID, followup._id, 'Client', 'Custom Followup', 'added');
                res.status(200).json({"message": "succcess"});
            }
        });
    },

    getOutcomeExit : function (req, res) {
        Participant.findOne({_id: mongoose.Types.ObjectId(req.params.participantID)},{"firstname":1,"lastname":1,"custOutcomeExit":1}).exec(function(err, doc){
            if(err){
                logger.error('getOutcomeExit error while getting assessment for clientID '+req.session.clientID+' and participantID'+req.params.participantID+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            }else{
                res.status(200).json(doc);
            }
        });
    },

    addOutcomeExit: function (req, res) {
        var outcomeExit = new ParticipantOutcomeExit(req.body);
        if (!_.isEmpty(req.body)) {
            outcomeExit._id = mongoose.Types.ObjectId();
            outcomeExit.created = new Date();
            outcomeExit.createdBy = req.session.userID;
            outcomeExit.updated = outcomeExit.created;
            outcomeExit.updatedBy = outcomeExit.createdBy;
            query = {$set: {"custOutcomeExit": outcomeExit, updated: new Date(), updatedBy: req.session.userID}};
        } else {
            query = {$unset: {"custOutcomeExit": ""}, $set: {updated: new Date(), updatedBy: req.session.userID}};
        }
        Participant.update({_id: mongoose.Types.ObjectId(req.params.participantID)}, query, function (err, doc) {
            if (err) {
                logger.error('Error occurred at addAssessments for clientID ' + req.session.clientID + ' userID ' + req.session.userID + ' and participantID ' + req.params.participantID + ' ' + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                Activity.log(req.session.clientID, req.session.userID, req.params.participantID, outcomeExit._id, 'Client', 'Custom OutcomeExit', 'added');
                res.status(200).json({"message": "succcess"});
            }
        });
    },

    getEmpEduCredentials : function (req, res) {
        Participant.findOne({_id: mongoose.Types.ObjectId(req.params.participantID)},{"firstname":1,"lastname":1,"custEmpEduCredential":1}).exec(function(err, doc){
            if(err){
                logger.error('getEmpEduCredentials error while getting employee for clientID '+req.session.clientID+' and participantID'+req.params.participantID+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            }else{
                res.status(200).json(doc);
            }
        });
    },

    addEmpEduCredentials: function (req, res) {
        var empEduCredential = new ParticipantEmpEduCredential(req.body);
        if (!_.isEmpty(req.body)) {
            empEduCredential._id = mongoose.Types.ObjectId();
            empEduCredential.created = new Date();
            empEduCredential.createdBy = req.session.userID;
            empEduCredential.updated = empEduCredential.created;
            empEduCredential.updatedBy = empEduCredential.createdBy;
            query = {$set: {"custEmpEduCredential": empEduCredential, updated: new Date(), updatedBy: req.session.userID}};
        } else {
            query = {$unset: {"custEmpEduCredential": ""}, $set: {updated: new Date(), updatedBy: req.session.userID}};
        }
        Participant.update({_id: mongoose.Types.ObjectId(req.params.participantID)}, query, function (err, doc) {
            if (err) {
                logger.error('Error occurred at addEmpEduCredentials for clientID ' + req.session.clientID + ' userID ' + req.session.userID + ' and participantID ' + req.params.participantID + ' ' + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                Activity.log(req.session.clientID, req.session.userID, req.params.participantID, empEduCredential._id, 'Client', 'Custom Employee Education Credential', 'added');
                res.status(200).json({"message": "succcess"});
            }
        });
    },

    getTrainingService : function (req, res) {
        Participant.findOne({_id: mongoose.Types.ObjectId(req.params.participantID)},{"firstname":1,"lastname":1,"custTrainingService":1}).exec(function(err, doc){
            if(err){
                logger.error('getTrainingservice error while getting trainingservice  for clientID '+req.session.clientID+' and participantID'+req.params.participantID+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            }else{
                res.status(200).json(doc);
            }
        });
    },

    addTrainingService: function (req, res) {
        var tngService = new ParticipantTrainingService(req.body);
        if (!_.isEmpty(req.body)) {
            tngService._id = mongoose.Types.ObjectId();
            tngService.created = new Date();
            tngService.createdBy = req.session.userID;
            tngService.updated = tngService.created;
            tngService.updatedBy = tngService.createdBy;
            query = {$set: {"custTrainingService": tngService, updated: new Date(), updatedBy: req.session.userID}};
        } else {
            query = {$unset: {"custTrainingService": ""}, $set: {updated: new Date(), updatedBy: req.session.userID}};
        }
        Participant.update({_id: mongoose.Types.ObjectId(req.params.participantID)}, query, function (err, doc) {
            if (err) {
                logger.error('Error occurred at addTrainingService for clientID ' + req.session.clientID + ' userID ' + req.session.userID + ' and participantID ' + req.params.participantID + ' ' + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                Activity.log(req.session.clientID, req.session.userID, req.params.participantID, tngService._id, 'Client', 'Custom Training Service', 'added');
                res.status(200).json({"message": "succcess"});
            }
        });
    },

    getCoreService : function (req, res) {
        Participant.findOne({_id: mongoose.Types.ObjectId(req.params.participantID)},{"firstname":1,"lastname":1,"custCoreService":1}).exec(function(err, doc){
            if(err){
                logger.error('getCoreService error while getting coreservice for clientID '+req.session.clientID+' and participantID'+req.params.participantID+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            }else{
                res.status(200).json(doc);
            }
        });
    },

    addCoreService: function (req, res) {
        var coreService = new ParticipantCoreService(req.body);
        if (!_.isEmpty(req.body)) {
            coreService._id = mongoose.Types.ObjectId();
            coreService.created = new Date();
            coreService.createdBy = req.session.userID;
            coreService.updated = coreService.created;
            coreService.updatedBy = coreService.createdBy;
            query = {$set: {"custCoreService": coreService, updated: new Date(), updatedBy: req.session.userID}};
        } else {
            query = {$unset: {"custCoreService": ""}, $set: {updated: new Date(), updatedBy: req.session.userID}};
        }
        Participant.update({_id: mongoose.Types.ObjectId(req.params.participantID)}, query, function (err, doc) {
            if (err) {
                logger.error('Error occurred at addCoreService for clientID ' + req.session.clientID + ' userID ' + req.session.userID + ' and participantID ' + req.params.participantID + ' ' + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                Activity.log(req.session.clientID, req.session.userID, req.params.participantID, coreService._id, 'Client', 'Custom Core Service', 'added');
                res.status(200).json({"message": "succcess"});
            }
        });
    },

    getWIOACriminalJusctice : function (req, res) {
        Participant.findOne({_id: mongoose.Types.ObjectId(req.params.participantID)},{"firstname":1,"lastname":1,"custWIOACriminalJustice":1}).exec(function(err, doc){
            if(err){
                logger.error('getWIOACriminalJusctice error while getting criminal justice for clientID '+req.session.clientID+' and participantID'+req.params.participantID+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            }else{
                res.status(200).json(doc);
            }
        });
    },

    addWIOACriminalJusctice: function (req, res) {
        var criminalJustice = new ParticipantWIOACriminalJustice(req.body);
        if (!_.isEmpty(req.body)) {
            criminalJustice._id = mongoose.Types.ObjectId();
            criminalJustice.created = new Date();
            criminalJustice.createdBy = req.session.userID;
            criminalJustice.updated = criminalJustice.created;
            criminalJustice.updatedBy = criminalJustice.createdBy;
            query = {$set: {"custWIOACriminalJustice": criminalJustice, updated: new Date(), updatedBy: req.session.userID}};
        } else {
            query = {$unset: {"custWIOACriminalJustice": ""}, $set: {updated: new Date(), updatedBy: req.session.userID}};
        }
        Participant.update({_id: mongoose.Types.ObjectId(req.params.participantID)}, query, function (err, doc) {
            if (err) {
                logger.error('Error occurred at addWIOACriminalJustice for clientID ' + req.session.clientID + ' userID ' + req.session.userID + ' and participantID ' + req.params.participantID + ' ' + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                Activity.log(req.session.clientID, req.session.userID, req.params.participantID, criminalJustice._id, 'Client', 'Custom WIOA Criminal Justice', 'added');
                res.status(200).json({"message": "succcess"});
            }
        });
    },

    getEmpEduPublicAssistance : function (req, res) {
        Participant.findOne({_id: mongoose.Types.ObjectId(req.params.participantID)},{"firstname":1,"lastname":1,"custEmpEduPublicAssistance":1}).exec(function(err, doc){
            if(err){
                logger.error('getEmpPublicAssistance error while getting details for clientID '+req.session.clientID+' and participantID'+req.params.participantID+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            }else{
                res.status(200).json(doc);
            }
        });
    },

    addEmpEduPublicAssistance: function (req, res) {
        var publicAssist = new ParticipantEmpEduPublicAssistance(req.body);
        if (!_.isEmpty(req.body)) {
            publicAssist._id = mongoose.Types.ObjectId();
            publicAssist.created = new Date();
            publicAssist.createdBy = req.session.userID;
            publicAssist.updated = publicAssist.created;
            publicAssist.updatedBy = publicAssist.createdBy;
            query = {$set: {"custEmpEduPublicAssistance": publicAssist, updated: new Date(), updatedBy: req.session.userID}};
        } else {
            query = {$unset: {"custEmpEduPublicAssistance": ""}, $set: {updated: new Date(), updatedBy: req.session.userID}};
        }
        Participant.update({_id: mongoose.Types.ObjectId(req.params.participantID)}, query, function (err, doc) {
            if (err) {
                logger.error('Error occurred at addEmpEduPublicAssistance for clientID ' + req.session.clientID + ' userID ' + req.session.userID + ' and participantID ' + req.params.participantID + ' ' + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                Activity.log(req.session.clientID, req.session.userID, req.params.participantID, publicAssist._id, 'Client', 'Custom Public Assisstance', 'added');
                res.status(200).json({"message": "succcess"});
            }
        });
    },

    getNewDemographic : function (req, res) {
        Participant.findOne({_id: mongoose.Types.ObjectId(req.params.participantID)},{"firstname":1,"lastname":1,"custDemographic":1}).exec(function(err, doc){
            if(err){
                logger.error('getNewDemographic error while getting demographic for clientID '+req.session.clientID+' and participantID'+req.params.participantID+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            }else{
                res.status(200).json(doc);
            }
        });
    },

    addNewDemographic: function (req, res) {
        var newDemo = new ParticipantDemographic(req.body);
        if (!_.isEmpty(req.body)) {
            newDemo._id = mongoose.Types.ObjectId();
            newDemo.created = new Date();
            newDemo.createdBy = req.session.userID;
            newDemo.updated = newDemo.created;
            newDemo.updatedBy = newDemo.createdBy;
            query = {$set: {"custDemographic": newDemo, updated: new Date(), updatedBy: req.session.userID}};
        } else {
            query = {$unset: {"custDemographic": ""}, $set: {updated: new Date(), updatedBy: req.session.userID}};
        }
        Participant.update({_id: mongoose.Types.ObjectId(req.params.participantID)}, query, function (err, doc) {
            if (err) {
                logger.error('Error occurred at addNewDemographic for clientID ' + req.session.clientID + ' userID ' + req.session.userID + ' and participantID ' + req.params.participantID + ' ' + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                Activity.log(req.session.clientID, req.session.userID, req.params.participantID, newDemo._id, 'Client', 'Custom New Demographic', 'added');
                res.status(200).json({"message": "succcess"});
            }
        });
    }

};