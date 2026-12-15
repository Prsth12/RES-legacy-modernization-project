var _                           = require('lodash'),
    errorHandler                = require('../errors.server.controller.js'),
    errors                      = require('../../errors'),
    mongoose                    = require('mongoose'),
    Participant                 = mongoose.model('Participant'),
    PrereleaseContactInfo       = mongoose.model('PrereleaseContactInfo'),
    Activity                    = require('../activity.server.controller'),
    logger                      = require('../../logger');


module.exports = {

    getAssignedPrereleaseContactParticipants : function(req,res){
        Participant.aggregate(
            [
                {
                    $match: {
                        "clientID" : mongoose.Types.ObjectId(req.session.clientID), "isActive": true
                    }
                },
                {
                    $project: {
                        firstname : 1,
                        lastname :1,
                        prereleasecontacts : 1
                    }
                },
                {
                    $sort: {
                        firstname : 1
                    }
                },
                {
                    $unwind: "$prereleasecontacts"
                },
                {
                    $lookup: {
                        "from" : "states",
                        "localField" : "prereleasecontacts.state",
                        "foreignField" : "_id",
                        "as" : "states"
                    }
                },
                {
                    $unwind: "$states"
                },
                {
                    $project: {
                        participantID:"$_id",
                        firstname : 1,
                        lastname :1,
                        _id : "$prereleasecontacts._id",
                        contactname : "$prereleasecontacts.contactname",
                        phone :{
                            $filter:{
                                input: "$prereleasecontacts.phone",
                                as: "phone",
                                cond: { $ne: [ "$$phone.phoneNum", '']}
                            }
                        },
                        city : "$prereleasecontacts.city",
                        state : "$states.stateDesc",
                        zip : "$prereleasecontacts.zip",
                        releaseDate: "$prereleasecontacts.releaseDate",
                        relationship : "$prereleasecontacts.relationship"
                    }
                }
            ]
        ).exec(function (err, participants) {
            if (err) {
                logger.error('Error at getAssignedPrereleaseContactParticipants for clientID '+req.session.clientID+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(participants);
            }
        });
    },

    getPrereleaseContact : function (req, res) {
        req.matchCondObj["_id"] = mongoose.Types.ObjectId(req.params.participantID);
        Participant.findOne(req.matchCondObj,{"firstname":1,"lastname":1,"prereleasecontacts":1}).populate('prereleasecontacts.state','stateDesc -_id').exec(function(err, doc){
            if(err){
                logger.error('getPrereleaseContact error while getting all Educations for clientID '+req.session.clientID+' and participantID'+req.params.participantID+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            }else{
                res.status(200).json(doc);
            }
        });
    },

    addPrereleaseContact : function (req, res) {

        var prereleaseContact = new PrereleaseContactInfo(req.body);
        prereleaseContact._id = mongoose.Types.ObjectId();
        prereleaseContact.created = new Date();
        prereleaseContact.createdBy = req.session.userID;

        Participant.findOneAndUpdate({_id:mongoose.Types.ObjectId(req.params.participantID)},{$set:{updated:new Date(),updatedBy:req.session.userID},$push:{"prereleasecontacts":prereleaseContact}},{ new: true, runValidators: true },function(err,doc){
            if (err) {
                logger.error('Error at addPrereleaseContact for clientID '+req.session.clientID+' and participantID'+req.params.participantID+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                Activity.log(req.session.clientID, req.session.userID, req.params.participantID, prereleaseContact._id, 'Client', 'Pre-Release Home Plan', 'added');
                res.status(200).json({"message": "succcess"});
            }
        });
    },

    editPrereleaseContact : function (req, res) {
        Participant.findOne({"prereleasecontacts._id":  mongoose.Types.ObjectId(req.params.prereleaseContactID)}, {"_id":0,"firstname":1,"lastname":1,"prereleasecontacts.$": true}, function (err, participant) {
            if (err) {
                logger.error('Error at editPrereleaseContact Participant.findOne  for clientID '+req.session.clientID+' and  prereleaseContactID'+req.params.prereleaseContactID+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                if (participant) {
                    if (participant.prereleasecontacts) {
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

    updatePrereleaseContact : function (req, res) {
        var prereleaseContact = new PrereleaseContactInfo(req.body);
        prereleaseContact.updated = new Date();
        prereleaseContact.updatedBy = req.session.userID;

        Participant.findOneAndUpdate({"prereleasecontacts._id": req.body._id}, {$set: {"updated": new Date, "updatedBy":req.session.userID, "prereleasecontacts.$": prereleaseContact}},{runValidators: true}, function (err, participant) {
            if (err) {
                logger.error('Error at updatePrereleaseContact Participant.findOneAndUpdate  for clientID '+req.session.clientID+' and  prereleaseContactID'+req.body._id+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                var participantid = null;
                participantid  = participant._id;
                Activity.log(req.session.clientID, req.session.userID, participant._id, req.body._id, 'Client', 'Pre-Release Home Plan', 'updated');
                res.status(200).json(participantid);
            }
        });
    },

    deletePrereleaseContact : function (req, res) {
        Participant.findOneAndUpdate({"prereleasecontacts._id":req.params.prereleaseContactID}, {$set :{ "updated": new Date(), "updatedBy" : req.session.userID }, $pull: {"prereleasecontacts": {"_id": req.params.prereleaseContactID}}}, function (err, participant) {
            if (err) {
                logger.error('Error at deletePrereleaseContact Participant.findOneAndUpdate  for clientID '+req.session.clientID+' and  prereleaseContactID'+req.params.prereleaseContactID+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                var participantid = null;
                participantid  = participant._id;
                Activity.log(req.session.clientID, req.session.userID, participant._id, req.params.prereleaseContactID, 'Client', 'Pre-Release Home Plan', 'deleted');
                res.status(200).json(participantid);
            }
        });
    },
    viewPrereleaseContact : function(req,res){

        Participant.find({"_id": mongoose.Types.ObjectId(req.params.participantID),"clientID" : mongoose.Types.ObjectId(req.session.clientID)},{firstname:1,lastname:1,prereleasecontacts:1}).populate('prereleasecontacts.state','stateDesc').exec(function(err,doc){
            if (err) {
                logger.error('Error at viewPrereleaseContact Participant.find  for clientID '+req.session.clientID+' and  participantID'+req.params.participantID+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(doc[0]);
            }
        });
    }

}