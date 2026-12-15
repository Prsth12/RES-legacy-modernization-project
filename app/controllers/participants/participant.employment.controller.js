var _                           = require('lodash'),
    errorHandler                = require('../errors.server.controller.js'),
    errors                      = require('../../errors'),
    mongoose                    = require('mongoose'),
    Participant                 = mongoose.model('Participant'),
    Employment                  = mongoose.model('Employment'),
    logger                      = require('../../logger'),
    Activity                    = require('../activity.server.controller');


module.exports = {

    getParticipantEmployments : function (req, res) {
        req.matchCondObj["_id"] = mongoose.Types.ObjectId(req.params.participantID);
        Participant.findOne(req.matchCondObj,{"firstname":1,"lastname":1,"employments":1}).populate('employments.emptype','employmenttypeDesc').exec(function(err, doc){
            if(err){
                logger.error('getParticipantEmployments error while getting all employment for clientID '+req.session.clientID+' and participantID'+req.params.participantID+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            }else{
                res.status(200).json(doc);
            }
        });
    },

    addCurrentEmployment : function (req, res) {

        var employment = new Employment(req.body);
        employment._id = mongoose.Types.ObjectId();
        employment.created = new Date();
        employment.createdBy = req.session.userID;
        employment.updated = employment.created;
        employment.updatedBy = employment.createdBy;
        Participant.update({_id:mongoose.Types.ObjectId(req.params.participantID)},{$set:{updated:new Date(),updatedBy:req.session.userID},$push:{"employments":employment}},{runValidators: true},function(err,doc){
            if (err) {
                logger.error('Error occurred at addCurrentEmployment for clientID '+req.session.clientID+' and participantID '+req.params.participantID+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                Activity.log(req.session.clientID, req.session.userID, req.params.participantID, employment._id, 'Client', 'Employment', 'added');
                res.status(200).json({"message": "succcess"});
            }
        });
    },

    editEmployment : function (req, res) {
        Participant.findOne({"employments._id": mongoose.Types.ObjectId(req.params.employmentID)}, {"_id":0,"firstname":1,"lastname":1,"employments.$": true}, function (err, participant) {
            if (err) {
                logger.error('Error at editEmployment participant findone query for clientID '+req.session.clientID+' and employmentID '+req.params.employmentID+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                if (participant) {
                    if (participant.employments) {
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

    viewEmployment : function (req, res) {

        Participant.findOne({"employments._id": mongoose.Types.ObjectId(req.params.employmentID)}, {"_id":0,"firstname":1,"lastname":1,"employments.$": true}).populate('employments.jobcode','jobDesc').populate('employments.state','stateDesc').populate('employments.emptype','employmenttypeDesc').exec(function (err, participant) {
            if (err) {
                logger.error('Error at viewEmployment participant findone query for clientID '+req.session.clientID+' and employmentID '+req.params.employmentID+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                if (participant) {
                    if (participant.employments) {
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

    updateEmployment : function (req, res) {
        var employment = new Employment(req.body);
        employment.updated = new Date();
        employment.updatedBy = req.session.userID;

        Participant.findOneAndUpdate({"employments._id": req.body._id}, {$set: {"updated": new Date(), "updatedBy":req.session.userID, "employments.$": employment}},{runValidators:true}, function (err, participant) {
            if (err) {
                logger.error('Error at updateEmployment participant findOneAndUpdate query for clientID '+req.session.clientID+' and employmentID '+req.body._id+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                var participantid = null;
                participantid  = participant._id;
                Activity.log(req.session.clientID, req.session.userID, participantid, req.body._id, 'Client', 'Address', 'updated');
                res.status(200).json(participantid);
            }
        });
    },

    deleteEmployment : function (req, res) {
        Participant.findOneAndUpdate({"employments._id":req.params.employmentID}, {$set :{ "updated": new Date(), "updatedBy" : req.session.userID }, $pull: {"employments": {"_id": req.params.employmentID}}}, function (err, participant) {
            if (err) {
                logger.error('Error at deleteEmployment participant findOneAndUpdate query for clientID '+req.session.clientID+' and employmentID '+req.params.employmentID+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                var participantid = null;
                participantid  = participant._id;
                Activity.log(req.session.clientID, req.session.userID, participantid, req.params.employmentID, 'Client', 'Address', 'deleted');
                res.status(200).json(participantid);
            }
        });
    },

    getAssignedEmploymentParticipants : function(req,res){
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
                        employments : 1
                    }
                },
                {
                    $sort: {
                        firstname : 1
                    }
                },
                {
                    $unwind: "$employments"
                },
                {
                    $lookup: {
                        "from" : "employmenttypes",
                        "localField" : "employments.emptype",
                        "foreignField" : "_id",
                        "as" : "employmenttypes"
                    }
                },
                {
                    $unwind: "$employmenttypes"
                },
                {
                    $lookup: {
                        "from" : "employers",
                        "localField" : "employments.employer",
                        "foreignField" : "_id",
                        "as" : "employers"
                    }
                },
                {
                    $unwind: "$employers"
                },
                {
                    $project: {
                        firstname : 1,
                        lastname :1,
                        _id : "$employments._id",
                        jobtitle : "$employments.jobtitle",
                        startdate : "$employments.startdate",
                        employer : "$employers.empName",
                        phone : "$employments.phone",
                        emptype : "$employmenttypes.employmenttypeDesc",
                        isEmployed : "$employments.isEmployed"
                    }
                }
            ]
        ).exec(function (err, participants) {
            if (err) {
                logger.error('Error at getAssignedEmploymentParticipants for clientID '+req.session.clientID+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(participants);
            }
        });
    }

}