var _                           = require('lodash'),
    errorHandler                = require('../errors.server.controller.js'),
    errors                      = require('../../errors'),
    mongoose                    = require('mongoose'),
    Participant                 = mongoose.model('Participant'),
    ParticipantOutcomeExit     = mongoose.model('ParticipantOutcomeExit'),
    logger                      = require('../../logger'),
    Activity                    = require('../activity.server.controller');


module.exports = {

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
        outcomeExit._id = mongoose.Types.ObjectId();
        outcomeExit.created = new Date();
        outcomeExit.createdBy = req.session.userID;
        outcomeExit.updated = outcomeExit.created;
        outcomeExit.updatedBy = outcomeExit.createdBy;
        console.log("Exit",outcomeExit);
        Participant.update({_id: mongoose.Types.ObjectId(req.params.participantID)}, {$set: {"custOutcomeExit": outcomeExit,updated: new Date(), updatedBy: req.session.userID}},{upsert: true }, function (err, doc) {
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

};