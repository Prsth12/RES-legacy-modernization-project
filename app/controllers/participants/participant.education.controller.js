var _                           = require('lodash'),
    errorHandler                = require('../errors.server.controller.js'),
    errors                      = require('../../errors'),
    mongoose                    = require('mongoose'),
    Participant                 = mongoose.model('Participant'),
    ParticipantEducation        = mongoose.model('ParticipantEducation'),
    logger                      = require('../../logger'),
    Activity                    = require('../activity.server.controller');


module.exports = {

    getParticipantEducations : function (req, res) {
        req.matchCondObj["_id"] = mongoose.Types.ObjectId(req.params.participantID);
        Participant.findOne(req.matchCondObj,{"firstname":1,"lastname":1,"educations":1}).populate('educations.state','stateDesc').exec(function(err, doc){
            if(err){
                logger.error('getParticipantEducations error while getting all Educations for clientID '+req.session.clientID+' and participantID'+req.params.participantID+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            }else{
                res.status(200).json(doc);
            }
        });
    },

    getMandatoryEducType:function (req, res) {
        var showMandatoryLinc = false;
        if(req.session.clientID =='6033cd829a349d3909bb8ced' || req.session.clientID =='62010b10b84ad802600dcd18' || req.session.clientID =='690df9f2f3380f3cf256f0a9'
            || req.session.clientID =='682da90d1ce74132461a2525'
        ){
            showMandatoryLinc = true;
        }
        res.status(200).json(showMandatoryLinc);
    },

    addParticipantEducation: function (req, res) {

        var education = new ParticipantEducation(req.body);
        education._id = mongoose.Types.ObjectId();
        education.created = new Date();
        education.createdBy = req.session.userID;
        education.updated = education.created;
        education.updatedBy = education.createdBy;
        Participant.update({_id: mongoose.Types.ObjectId(req.params.participantID)}, {$set: {updated: new Date(), updatedBy: req.session.userID}, $push: {"educations": education}}, function (err, doc) {
            if (err) {
                logger.error('Error occurred at addParticipantEducation for clientID ' + req.session.clientID + ' userID ' + req.session.userID + ' and participantID ' + req.params.participantID + ' ' + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                Activity.log(req.session.clientID, req.session.userID, req.params.participantID, education._id, 'Client', 'Education', 'added');
                res.status(200).json({"message": "succcess"});
            }
        });
    },

    editParticipantEducation: function (req, res) {
        Participant.findOne({"educations._id": mongoose.Types.ObjectId(req.params.educationID)}, {"_id":0,"firstname":1,"lastname":1,"educations.$": true}, function (err, participant) {
            if (err) {
                logger.error('Error at editParticipantEducation participant findone query for clientID '+req.session.clientID+' and educationID '+req.params.educationID+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                if (participant) {
                    if (participant.educations) {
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

    updateParticipantEdcuation: function (req, res) {
        var education = new ParticipantEducation(req.body);
        education.updated = new Date();
        education.updatedBy = req.session.userID;
        Participant.findOneAndUpdate({"educations._id": req.body._id}, {$set: {"updated": new Date(), "updatedBy":req.session.userID, "educations.$": education}}, function (err, participant) {
            if (err) {
                logger.error('Error at updateParticipantEdcuation participant findoneandupdate query for clientID '+req.session.clientID+' and educationID '+req.body._id+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                var participantid = null;
                participantid  = participant._id;
                Activity.log(req.session.clientID, req.session.userID, participantid, req.body._id, 'Client', 'Education', 'updated');
                res.status(200).json(participantid);
            }
        });
    },

    deleteParticipantEducation: function (req, res) {
        Participant.findOneAndUpdate({"educations._id": req.params.educationID}, {$set :{ "updated": new Date(), "updatedBy" : req.session.userID },$pull: {"educations": {"_id": req.params.educationID}}}, function (err, participant) {
            if (err) {
                logger.error('Error at deleteParticipantEducation participant findoneandupdate query for clientID '+req.session.clientID+' and educationID '+req.params.educationID+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                var participantid = null;
                participantid  = participant._id;
                Activity.log(req.session.clientID, req.session.userID, participantid, req.params.educationID, 'Client', 'Education', 'deleted');
                res.status(200).json(participantid);
            }
        });
    },

    getAssignedEducationParticipants: function (req, res) {
        Participant.aggregate(
            [
                {
                    $match: {
                        "clientID" : mongoose.Types.ObjectId(req.session.clientID)
                    }
                },
                {
                    $project: {
                        firstname : 1,
                        lastname :1,
                        educations : 1
                    }
                },
                {
                    $sort: {
                        firstname : 1
                    }
                },
                {
                    $unwind: "$educations"
                },
                {
                    $lookup: {
                        "from" : "states",
                        "localField" : "educations.state",
                        "foreignField" : "_id",
                        "as" : "states"
                    }
                },
                {
                    $unwind: "$states"
                },
                {
                    $project: {
                        firstname : 1,
                        lastname :1,
                        _id : "$educations._id",
                        schoolName : "$educations.schoolName",
                        city : "$educations.city",
                        state : "$states.stateDesc",
                        year : "$educations.year",
                        diplomaOrCertification : "$educations.diplomaOrCertification",
                        startDate : "$educations.startDate",
                        endDate  : "$educations.endDate"
                    }
                }
            ]
        ).exec(function (err, participants) {
            if (err) {
                logger.error('Error at getAssignedEducationParticipants for clientID '+req.session.clientID+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(participants);
            }
        });
    }
};