var _                           = require('lodash'),
    errorHandler                = require('../errors.server.controller.js'),
    errors                      = require('../../errors'),
    mongoose                    = require('mongoose'),
    Participant                 = mongoose.model('Participant'),
    ParticipantAssessments      = mongoose.model('ParticipantAssessments'),
    logger                      = require('../../logger'),
    Activity                    = require('../activity.server.controller');


module.exports = {

    getAssessments : function (req, res) {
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

    addAssessments: function (req, res) {
        var assessment = new ParticipantAssessments(req.body);
        assessment._id = mongoose.Types.ObjectId();
        assessment.created = new Date();
        assessment.createdBy = req.session.userID;
        assessment.updated = assessment.created;
        assessment.updatedBy = assessment.createdBy;
        Participant.update({_id: mongoose.Types.ObjectId(req.params.participantID)}, {$set: {"custAssessments": assessment,updated: new Date(), updatedBy: req.session.userID}},{upsert: true }, function (err, doc) {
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

};