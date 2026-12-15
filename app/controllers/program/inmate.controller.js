var _                   = require('lodash'),
    errorHandler        = require('../errors.server.controller.js'),
    mongoose            = require('mongoose'),
    Participant         = mongoose.model('Participant'),
    InmateProgram       = mongoose.model('InmateProgram'),
    uuid                = require('node-uuid'),
    path                = require("path"), 
    logger              = require('../../logger'),
    Activity                    = require('../activity.server.controller');


module.exports = {

    addInmateProgram : function (req, res) {

        var inprogram = new InmateProgram(req.body);
        inprogram._id = mongoose.Types.ObjectId();
        inprogram.created = new Date();
        inprogram.createdBy = req.session.userID;

        Participant.update({_id:mongoose.Types.ObjectId(req.params.participantID)},{$set:{updated:new Date(),updatedBy:req.session.userID},$push:{"inmateprograms":inprogram}},function(err,doc){
            if (err) {
                logger.error('Error at addInmateProgram for clientID '+req.session.clientID+' and participantID'+req.params.participantID+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                Activity.log(req.session.clientID, req.session.userID, req.params.participantID, inprogram._id, 'Client', 'Inmate Program', 'added');
                res.status(200).json({"message": "succcess"});
            }
        });
    },

    getInmateProgramByID : function (req, res) {

        Participant.findOne({"inmateprograms._id": mongoose.Types.ObjectId(req.params.inmateProgramID)}, {"_id":0,"firstname":1,"lastname":1,"inmateprograms.$": true})
            .exec(function (err, participant) {
                if (err) {
                    logger.error("Error occurred in getInmateProgramByID during find InmateProgramID- " + req.params.inmateProgramID + " for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                } else {
                    if (participant) {
                        if (participant.inmateprograms) {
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

    viewInmateProgram:function (req, res) {

        Participant.findOne({"inmateprograms._id": mongoose.Types.ObjectId(req.params.inmateProgramID)}, {"_id":0,"firstname":1,"lastname":1,"inmateprograms.$": true}).populate('inmateprograms.program','internalProgramNameDesc')
            .exec(function (err, participant) {
                if (err) {
                    logger.error("Error occurred in viewInmateProgram during find InmateProgramID- " + req.params.inmateProgramID + " for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                } else {
                    if (participant) {
                        if (participant.inmateprograms) {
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

    updateInmateProgram : function (req, res) {

        var inprogram = new InmateProgram(req.body);
        inprogram.updated = new Date();
        inprogram.updatedBy = req.session.userID;
        Participant.findOneAndUpdate({"inmateprograms._id": req.body._id}, {$set: {"updated": new Date, "updatedBy":req.session.userID, "inmateprograms.$": inprogram}}, function (err, participant) {
            if (err) {
                logger.error("Error occurred during updateInmateProgram InmateProgramID- " + req.body._id + " for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                var participantid = null;
                participantid  = participant._id;
                Activity.log(req.session.clientID, req.session.userID, participant._id, req.body._id, 'Client', 'Inmate Program', 'updated');
                res.status(200).json(participantid);
            }
        });
    },

    deleteInmateProgram : function (req, res) {

        Participant.findOneAndUpdate({"inmateprograms._id":req.params.inmateProgramID}, {$set :{ "updated": new Date(), "updatedBy" : req.session.userID }, $pull: {"inmateprograms": {"_id": req.params.inmateProgramID}}}, function (err, participant) {
            if (err) {
                logger.error("Error occurred during deleteInmateProgram InmateProgramID- " + req.params.inmateProgramID + " for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                var participantid = null;
                participantid  = participant._id;
                Activity.log(req.session.clientID, req.session.userID, participant._id, req.params.inmateProgramID, 'Client', 'Inmate Program', 'deleted');
                res.status(200).json(participantid);
            }
        });
    },

    getInmateProgramParticipants: function (req, res) {

        Participant.aggregate(
            [
                {
                    $match: req.matchCondObj

                },
                {
                    $project: {
                        firstname: 1,
                        lastname: 1,
                        state_federal: 1,
                        isActive: 1,
                        inmateprograms: 1
                    }
                },
                {
                    $sort: {
                        firstname: 1
                    }
                },
                {
                    $unwind: "$inmateprograms"
                },
                {
                    $lookup:
                    {
                        "from" : "internalprogramnames",
                        "localField" : "inmateprograms.program",
                        "foreignField" : "_id",
                        "as" : "program"
                    }

                },
                {
                    $unwind: "$program"
                },
                {
                    $project: {
                        firstname : 1,
                        lastname :1,
                        state_federal: 1,
                        isActive: 1,
                        _id : "$inmateprograms._id",
                        program : "$program.internalProgramNameDesc",
                        completedAt : "$inmateprograms.completedAt",
                        dateCompleted : "$inmateprograms.dateCompleted"
                    }
                }
            ]
        ).exec(function (err, participants) {
            if (err) {
                logger.error("Error occurred during getInmateProgramParticipants for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(participants);
            }
        });
    }
}
