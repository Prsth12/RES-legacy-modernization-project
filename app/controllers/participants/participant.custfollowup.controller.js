var _                           = require('lodash'),
    errorHandler                = require('../errors.server.controller.js'),
    errors                      = require('../../errors'),
    mongoose                    = require('mongoose'),
    Participant                 = mongoose.model('Participant'),
    ParticipantFollowup      = mongoose.model('ParticipantFollowup'),
    logger                      = require('../../logger'),
    Activity                    = require('../activity.server.controller');


module.exports = {

    getFollowup : function (req, res) {
        console.log("req",req.params);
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
        var followup = new ParticipantFollowup(req.body);
        followup._id = mongoose.Types.ObjectId();
        followup.created = new Date();
        followup.createdBy = req.session.userID;
        followup.updated = followup.created;
        followup.updatedBy = followup.createdBy;
        console.log("foo",followup);
        Participant.update({_id: mongoose.Types.ObjectId(req.params.participantID)}, {$set: {"custFollowup": followup,updated: new Date(), updatedBy: req.session.userID}},{upsert: true }, function (err, doc) {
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

};