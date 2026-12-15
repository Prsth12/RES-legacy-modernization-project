var _                           = require('lodash'),
    errorHandler                = require('../errors.server.controller.js'),
    errors                      = require('../../errors'),
    mongoose                    = require('mongoose'),
    Participant                 = mongoose.model('Participant'),
    ParticipantNotes            = mongoose.model('ParticipantNotes'),
    logger                      = require('../../logger'),
    Activity                    = require('../activity.server.controller');


module.exports = {

    getNotes : function (req, res) {
        Participant.findOne({_id: mongoose.Types.ObjectId(req.params.participantID)},{"firstname":1,"lastname":1,"custNotes":1}).exec(function(err, doc){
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
};