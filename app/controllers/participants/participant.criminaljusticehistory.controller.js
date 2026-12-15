var _                           = require('lodash'),
    errorHandler                = require('../errors.server.controller.js'),
    errors                      = require('../../errors'),
    mongoose                    = require('mongoose'),
    Participant                 = mongoose.model('Participant'),
    Criminaljusticehistory      = mongoose.model('Criminaljusticehistory'),
    logger                      = require('../../logger'),
    Activity                    = require('../activity.server.controller');


module.exports = {

    getCriminalJusticeHistory : function (req, res) {
        req.matchCondObj["_id"] = mongoose.Types.ObjectId(req.params.participantID);
        Participant.findOne(req.matchCondObj,{"firstname":1,"lastname":1,"criminaljusticehistory":1}).exec(function(err, doc){
            if(err){
                logger.error('getCriminalJusticeHistory error while getting all Educations for clientID '+req.session.clientID+' and participantID'+req.params.participantID+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            }else{
                res.status(200).json(doc);
            }
        });
    },

    addcriminalJusticeHistory : function (req, res) {

        var criminaljustice = new Criminaljusticehistory(req.body);
        criminaljustice._id = mongoose.Types.ObjectId();
        criminaljustice.created = new Date();
        criminaljustice.createdBy = req.session.userID;
        criminaljustice.updated = criminaljustice.created;
        criminaljustice.updatedBy = criminaljustice.createdBy;
        Participant.update({_id:mongoose.Types.ObjectId(req.params.participantID)},{$set:{updated:new Date(),updatedBy:req.session.userID},$push:{"criminaljusticehistory":criminaljustice}},function(err,doc){
            if (err) {
                logger.error('Error at addcriminalJusticeHistory for clientID '+req.session.clientID+' and participantID'+req.params.participantID+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                Activity.log(req.session.clientID, req.session.userID, req.params.participantID, criminaljustice._id, 'Client', 'Criminal Justice', 'added');
                res.status(200).json({"message": "succcess"});
            }
        });
    },

    editCriminalJusticeHistory : function (req, res) {
        Participant.findOne({"criminaljusticehistory._id": mongoose.Types.ObjectId(req.params.criminaljusticehistoryID)}, {"firstname":1,"lastname":1,"_id":0,"criminaljusticehistory.$": true})
            .populate("criminaljusticehistory.probationOfficer.userID","_id firstName lastName").populate("criminaljusticehistory.probationOfficer.roleID","_id roleName")
            .exec(function (err, participant) {
            if (err) {
                logger.error('Error at editCriminalJusticeHistory for clientID '+req.session.clientID+' and criminaljusticehistoryID '+req.params.criminaljusticehistoryID+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                if(participant){
                    if (participant.criminaljusticehistory) {
                        res.status(200).json(participant);
                    } else {
                        res.status(404).json({"message": "ID_NOT_FOUND"});
                    }
                }else{
                    res.json({"message":"ID_NOT_FOUND"});
                }
            }
        });
    },

    updateCriminalJusticeHistory : function (req, res) {
        var criminaljustice = new Criminaljusticehistory(req.body);
        criminaljustice.updated = new  Date();
        criminaljustice.updatedBy = req.session.userID;

        Participant.findOneAndUpdate({"criminaljusticehistory._id": req.body._id}, {$set: {"updated": new Date(), "updatedBy":req.session.userID, "criminaljusticehistory.$": criminaljustice}}, function (err, participant) {
            if (err) {
                logger.error('Error at updateCriminalJusticeHistory for clientID '+req.session.clientID+' and criminaljusticehistoryID '+req.body._id+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                var participantid = null;
                participantid  = participant._id;
                Activity.log(req.session.clientID, req.session.userID, participant._id, req.body._id, 'Client', 'Criminal Justice', 'updated');
                res.status(200).json(participantid);
            }
        });
    },

    deleteCriminalJusticeHistory : function (req, res) {

        Participant.findOneAndUpdate({"criminaljusticehistory._id":req.params.criminaljusticehistoryID}, {$set :{ "updated": new Date(), "updatedBy" : req.session.userID }, $pull: {"criminaljusticehistory": {"_id": req.params.criminaljusticehistoryID}}}, function (err, participant) {
            if (err) {
                logger.error('Error at deleteCriminalJusticeHistory for clientID '+req.session.clientID+' and criminaljusticehistoryID '+req.params.criminaljusticehistoryID+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                var participantid = null;
                participantid  = participant._id;
                Activity.log(req.session.clientID, req.session.userID, participant._id, req.params.criminaljusticehistoryID, 'Client', 'Criminal Justice', 'deleted');
                res.status(200).json(participantid);
            }
        });
    },

    /*getAssignedCriminaljusticeParticipants : function(req,res){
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
                        criminaljusticehistory : 1
                    }
                },
                {
                    $sort: {
                        firstname : 1
                    }
                },
                {
                    $unwind: "$criminaljusticehistory"
                },
                {
                    $project: {
                        firstname : 1,
                        lastname :1,
                        _id : "$criminaljusticehistory._id",
                        crime : "$criminaljusticehistory.crime",
                        status : "$criminaljusticehistory.status",
                        crimetype : "$criminaljusticehistory.crimetype",
                        offensedate : "$criminaljusticehistory.offensedate",
                        cddate : "$criminaljusticehistory.cddate"
                    }
                }
            ]
        ).exec(function (err, participants) {
            if (err) {
                logger.error('Error at getAssignedCriminaljusticeParticipants for clientID '+req.session.clientID+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(participants);
            }
        });
    },*/
    //This method is for report
    getCriminaljusticeAssignedParticipants : function (req, res) {
        Participant.find({"clientID" : req.session.clientID, "isActive": true, "criminaljusticehistory" : {$exists : true}, $where : 'this.criminaljusticehistory.length >= 1'},{firstname : 1, lastname :1, state_federal: 1}, function (err, participants) {
            if(err){
                logger.error("Error occurred in getCriminaljusticeAssignedParticipants for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            }
            else {
                res.status(200).json(participants);
            }
        })
    }
}