var _                                = require('lodash'),
    errorHandler                     = require('../errors.server.controller.js'),
    errors                           = require('../../errors'),
    mongoose                         = require('mongoose'),
    Participant                      = mongoose.model('Participant'),
    ParticipantEmpEduCredential    = mongoose.model('ParticipantEmpEduCredential'),
    logger                           = require('../../logger'),
    Activity                         = require('../activity.server.controller');


module.exports = {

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
        empEduCredential._id = mongoose.Types.ObjectId();
        empEduCredential.created = new Date();
        empEduCredential.createdBy = req.session.userID;
        empEduCredential.updated = empEduCredential.created;
        empEduCredential.updatedBy = empEduCredential.createdBy;
        console.log("foo",empEduCredential);
        Participant.update({_id: mongoose.Types.ObjectId(req.params.participantID)}, {$set: {"custEmpEduCredential": empEduCredential,updated: new Date(), updatedBy: req.session.userID}},{upsert: true }, function (err, doc) {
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

};