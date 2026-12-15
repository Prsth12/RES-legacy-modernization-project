var _                   = require('lodash'),
    errorHandler        = require('../errors.server.controller.js'),
    mongoose            = require('mongoose'),
    Participant         = mongoose.model('Participant'),
    IncidentMgntReport  = mongoose.model('IncidentMgnt'),
    logger              = require('../../logger'),
    unid                = require('uniqid'),
    async               = require('async'),
    Activity            = require('../activity.server.controller');


module.exports = {

    addIncidentManagement: function (req, res) {
        var incidentMngt = new IncidentMgntReport(req.body);
        incidentMngt._id = mongoose.Types.ObjectId();
        incidentMngt.created = new Date();
        incidentMngt.createdBy = req.session.userID;
        incidentMngt.updated = incidentMngt.created;
        incidentMngt.updatedBy = incidentMngt.createdBy;
        incidentMngt.reviewID = unid();
        Participant.update({_id:mongoose.Types.ObjectId(req.params.participantID)},{$set:{updated:new Date(),updatedBy:req.session.userID},$push:{"incidentMgnts":incidentMngt}},{runValidators: true},function(err,doc){
            if (err) {
                logger.error('Error at addIncidentManagement for clientID '+req.session.clientID+' and participantID'+req.params.participantID+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                Activity.log(req.session.clientID, req.session.userID, req.params.participantID, incidentMngt._id, 'Client', 'Incident Management', 'added');
                res.status(200).json({"message": "succcess"});
            }
        });
    },
    getIncidentMgntByID: function (req, res) {

        Participant.findOne({"incidentMgnts._id": mongoose.Types.ObjectId(req.params.incidentMgntID)}, {"incidentMgnts.$": true})
            .exec(function (err, participant) {
                if (err) {
                    logger.error("Error occurred in getCustodyReviewByID during find incidentMgntID- " + req.params.incidentMgntID + " for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                } else {
                    if (participant) {
                        if (participant.incidentMgnts) {
                            res.status(200).json(participant.incidentMgnts[0]);
                        } else {
                            res.status(404).json({"message": "ID_NOT_FOUND"});
                        }
                    } else {
                        res.status(404).json({"message": "ID_NOT_FOUND"});
                    }
                }
            });

    },
    getAllParticipantIncidentMgnt: function (req, res) {
        if(req.params.participantID != 'review'){
            Participant.findById(req.params.participantID, {"incidentMgnts": 1, "_id": 1, "firstname":1, "lastname":1, "isActive": 1, "birthdate": 1})
               .exec(function (err, participant) {
                    if (err) {
                        logger.error("Error occurred during getAllParticipantIncidentMgnt ParticipantID- " + req.params.participantID + " for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                        return res.status(400).send({
                            message: errorHandler.getErrorMessage(err)
                        });
                    } else {
                        if (participant) {
                            res.status(200).json(participant);
                        } else {
                            res.status(404).json({"message": "PARTICIPANT_NOT_FOUND"});
                        }
                    }
                });
        }else{
            res.status(200).json([]);
        }

    },

    updateIncidentMgnt: function (req, res) {

        var incidentMngt = new IncidentMgntReport(req.body);
        incidentMngt.updated = new Date();
        incidentMngt.updatedBy = req.session.userID;
        Participant.findOneAndUpdate({"incidentMgnts._id": req.body._id}, {$set: {"updated": new Date(), "updatedBy":req.session.userID, "incidentMgnts.$": incidentMngt}},{runValidators: true}, function (err, participant) {
            if (err) {
                logger.error("Error occurred during updateIncidentMgnt IncidentMgntID- " + req.body._id + " for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                Activity.log(req.session.clientID, req.session.userID, participant._id, req.body._id, 'Client', 'Incident Management', 'updated');
                res.status(200).json({"message": "succcess"});
            }
        });
    },

    deleteIncidentMgnt: function (req, res) {
        Participant.findOneAndUpdate({"incidentMgnts._id": req.params.incidentMgntID}, {$set :{ "updated": new Date(), "updatedBy" : req.session.userID }, $pull: {"incidentMgnts": {"_id": req.params.incidentMgntID}}}, function (err, participant) {
            if (err) {
                logger.error("Error occurred during deleteIncidentMgnt IncidentmgntID- " + req.params.incidentmgntID + " for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                Activity.log(req.session.clientID, req.session.userID, participant._id, req.params.incidentmgntID, 'Client', 'Incident Management', 'deleted');
                res.status(200).json({"message": "succcess"});
            }
        });
    },
}