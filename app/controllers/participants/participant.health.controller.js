var _                           = require('lodash'),
    errorHandler                = require('../errors.server.controller.js'),
    errors                      = require('../../errors'),
    mongoose                    = require('mongoose'),
    Participant                 = mongoose.model('Participant'),
    ChronicIllness              = mongoose.model('ChronicIllness'),
    PhysicalDisability          = mongoose.model('PhysicalDisability'),
    MentalHealth                = mongoose.model('MentalHealth'),
    SubstanceAbuse              = mongoose.model('SubstanceAbuse'),
    async                       = require("async"),
    path                        = require("path"),
    multer                      = require('multer'),
    fs                          = require("fs"),
    ObjectID                    = require('mongodb').ObjectID,
    Urinalysis                  = mongoose.model('Urinalysis'),
    upload                      = multer({ dest: './images/participants/urinalysis/'}),
    logger                      = require('../../logger'),
    Activity                    = require('../activity.server.controller'),
    Medication                  = mongoose.model('Medication'),
    LogMedication               = mongoose.model('LogMedication');


module.exports = {

    addChronicIllness : function (req, res) {

        var illness = new ChronicIllness(req.body);
        illness._id = mongoose.Types.ObjectId();
        illness.created = new Date();
        illness.createdBy = req.session.userID;
        illness.updated = illness.created;
        illness.updatedBy = illness.createdBy;
        Participant.update({_id:mongoose.Types.ObjectId(req.params.participantID)},{$set:{updated:new Date(),updatedBy:req.session.userID},$push:{"chronicillnesses":illness}},function(err,doc){
            if (err) {
                logger.error('Error occurred at addChronicIllness for clientID '+req.session.clientID+' and participantID '+req.params.participantID+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                Activity.log(req.session.clientID, req.session.userID, req.params.participantID, illness._id, 'Client', 'Chronic Illness', 'added');
                res.status(200).json({"message": "succcess"});
            }
        });
    },

    getChronicIllnessByID : function (req, res) {
        Participant.findOne({"chronicillnesses._id": mongoose.Types.ObjectId(req.params.chronicIllnessID)}, {"chronicillnesses.$": true})
            .exec(function (err, participant) {
                if (err) {
                    logger.error('Error on getChronicIllnessByID Participant.findOne query for clientID '+req.session.clientID+' and chronicIllnessID '+req.params.chronicIllnessID+' '+JSON.stringify(err));
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                } else {
                    if (participant) {
                        if (participant.chronicillnesses) {
                            res.status(200).json(participant.chronicillnesses[0]);
                        } else {
                            res.status(404).json({"message": "ID_NOT_FOUND"});
                        }
                    } else {
                        res.status(404).json({"message": "ID_NOT_FOUND"});
                    }
                }
            });
    },

    updateChronicIllness : function (req, res) {
        var illness = new ChronicIllness(req.body);
        illness.updated = new Date();
        illness.updatedBy = req.session.userID;

        Participant.findOneAndUpdate({"chronicillnesses._id": req.body._id}, {$set: {"updated": new Date(), "updatedBy":req.session.userID, "chronicillnesses.$": illness}}, function (err, participant) {
            if (err) {
                logger.error('Error on updateChronicIllness Participant.update query for clientID '+req.session.clientID+' and chronicIllnessID '+req.body._id+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                Activity.log(req.session.clientID, req.session.userID, participant._id, req.body._id, 'Client', 'Chronic Illness', 'updated');
                res.status(200).json({"message": "succcess"});
            }
        });
    },

    deleteChronicIllness : function (req, res) {
        Participant.findOneAndUpdate({"chronicillnesses._id":req.params.chronicIllnessID}, {$set :{ "updated": new Date(), "updatedBy" : req.session.userID }, $pull: {"chronicillnesses": {"_id": req.params.chronicIllnessID}}}, function (err, participant) {
            if (err) {
                logger.error('Error on deleteChronicIllness Participant.update query for clientID '+req.session.clientID+' and chronicIllnessID '+req.params.chronicIllnessID+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                Activity.log(req.session.clientID, req.session.userID, participant._id, req.params.chronicIllnessID, 'Client', 'Chronic Illness', 'deleted');
                res.status(200).json({"message": "succcess"});
            }
        });
    },

    getAllChronicIllnesses : function (req, res) {
        req.matchCondObj["_id"] = mongoose.Types.ObjectId(req.params.participantID);
        Participant.findOne(req.matchCondObj,{"firstname":1, "lastname":1, "chronicillnesses.illness":1, "chronicillnesses.receivingTreatment":1, "chronicillnesses.hasPrescribedMedications":1, "chronicillnesses._id":1, "_id":0})
            .exec(function (err, participant) {
                if (err) {
                    logger.error('Error on getAllChronicIllnesses Participant.findById query for clientID '+req.session.clientID+' and participantID '+req.params.participantID+' '+JSON.stringify(err));
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                } else {
                    res.status(200).json(participant);
                }
            });
    },

    addPhysicalDisability : function (req, res) {

        var disability = new PhysicalDisability(req.body);
        disability._id = mongoose.Types.ObjectId();
        disability.created = new Date();
        disability.createdBy = req.session.userID;
        disability.updated = disability.created;
        disability.updatedBy = disability.createdBy;
        Participant.update({_id:mongoose.Types.ObjectId(req.params.participantID)},{$set:{updated:new Date(),updatedBy:req.session.userID},$push:{"physicalDisabilities":disability}},function(err,doc){
            if (err) {
                logger.error('Error occurred at addPhysicalDisability for clientID '+req.session.clientID+' and participantID '+req.params.participantID+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                Activity.log(req.session.clientID, req.session.userID, req.params.participantID, disability._id, 'Client', 'Physical Disability', 'added');
                res.status(200).json({"message": "succcess"});
            }
        });
    },

    getPhysicalDisabilityByID : function (req, res) {

        Participant.findOne({"physicalDisabilities._id":  mongoose.Types.ObjectId(req.params.disabilityID)}, {"physicalDisabilities.$": true})
            .exec(function (err, participant) {
                if (err) {
                    logger.error('Error on addPhysicalDisability Participant.findOne query for clientID '+req.session.clientID+' and disabilityID '+req.params.disabilityID+' '+JSON.stringify(err));
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                } else {
                    if (participant) {
                        if (participant.physicalDisabilities) {
                            res.status(200).json(participant.physicalDisabilities[0]);
                        } else {
                            res.status(404).json({"message": "ID_NOT_FOUND"});
                        }
                    } else {
                        res.status(404).json({"message": "ID_NOT_FOUND"});
                    }
                }
            });
    },

    updatePhysicalDisability : function (req, res) {
        var disability = new PhysicalDisability(req.body);
        disability.updated = new Date();
        disability.updatedBy = req.session.userID;

        Participant.findOneAndUpdate({"physicalDisabilities._id": req.body._id}, {$set: {"updated": new Date(), "updatedBy":req.session.userID, "physicalDisabilities.$": disability}}, function (err, participant) {
            if (err) {
                logger.error('Error on updatePhysicalDisability Participant.update query for clientID '+req.session.clientID+' and disabilityID '+req.body._id+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                Activity.log(req.session.clientID, req.session.userID, participant._id, req.body._id, 'Client', 'Physical Disability', 'updated');
                res.status(200).json({"message": "succcess"});
            }
        });
    },

    deletePhysicalDisability : function (req, res) {

        Participant.findOneAndUpdate({"physicalDisabilities._id":req.params.disabilityID}, {$set :{ "updated": new Date(), "updatedBy" : req.session.userID }, $pull: {"physicalDisabilities": {"_id": req.params.disabilityID}}}, function (err, participant) {
            if (err) {
                logger.error('Error on deletePhysicalDisability Participant.update query for clientID '+req.session.clientID+' and disabilityID '+req.params.disabilityID+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                Activity.log(req.session.clientID, req.session.userID, participant._id, req.params.disabilityID, 'Client', 'Physical Disability', 'deleted');
                res.status(200).json({"message": "succcess"});
            }
        });
    },

    getAllPhysicalDisabilities : function (req, res) {
        req.matchCondObj["_id"] = mongoose.Types.ObjectId(req.params.participantID);
        Participant.findOne(req.matchCondObj,{"physicalDisabilities._id":1, "physicalDisabilities.physicaldisability":1, "physicalDisabilities.receivingTreatment":1, "physicalDisabilities.hasPrescribedMedications":1, "_id":0})
            .exec(function (err, participant) {
                if (err) {
                    logger.error('Error on deletePhysicalDisability Participant.findById query for clientID '+req.session.clientID+' and participantID '+req.params.participantID+' '+JSON.stringify(err));
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                } else {
                    if (participant) {
                        var docs = participant.physicalDisabilities;
                        res.status(200).json(docs);
                    } else {
                        res.status(404).json({"message": "CLIENT_NOT_FOUND"});
                    }
                }
            });
    },

    //Mental Health
    addMentalHealth : function (req, res) {

        var mhealth = new MentalHealth(req.body);
        mhealth._id = mongoose.Types.ObjectId();
        mhealth.created = new Date();
        mhealth.createdBy = req.session.userID;
        mhealth.updated = mhealth.created;
        mhealth.updatedBy = mhealth.createdBy;
        Participant.update({_id:mongoose.Types.ObjectId(req.params.participantID)},{$set:{updated:new Date(),updatedBy:req.session.userID},$push:{"mentalhealths":mhealth}},function(err,doc){
            if (err) {
                logger.error('Error occurred at addMentalHealth for clientID '+req.session.clientID+' and participantID '+req.params.participantID+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                Activity.log(req.session.clientID, req.session.userID, req.params.participantID, mhealth._id, 'Client', 'Mental Health', 'added');
                res.status(200).json({"message": "succcess"});
            }
        });
    },

    getMentalHealthByID : function (req, res) {
        Participant.findOne({"mentalhealths._id": mongoose.Types.ObjectId(req.params.mentalhealthID)}, {"mentalhealths.$": true})
            .exec(function (err, participant) {
                if (err) {
                    logger.error('Error on getMentalHealthByID Participant.findOne query for clientID '+req.session.clientID+' and mentalhealthID '+req.params.mentalhealthID+' '+JSON.stringify(err));
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                } else {
                    if (participant) {
                        if (participant.mentalhealths) {
                            res.status(200).json(participant.mentalhealths[0]);
                        } else {
                            res.status(404).json({"message": "ID_NOT_FOUND"});
                        }
                    } else {
                        res.status(404).json({"message": "ID_NOT_FOUND"});
                    }

                }
            });
    },

    updateMentalHealth : function (req, res) {
        var mhealth = new MentalHealth(req.body);
        mhealth.updated = new Date();
        mhealth.updatedBy = req.session.userID;

        Participant.findOneAndUpdate({"mentalhealths._id": req.body._id}, {$set: {"updated": new Date(), "updatedBy":req.session.userID, "mentalhealths.$": mhealth}}, function (err, participant) {
            if (err) {
                logger.error('Error on updateMentalHealth Participant.update query for clientID '+req.session.clientID+' and mentalhealthID '+req.body._id+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                Activity.log(req.session.clientID, req.session.userID, participant._id, req.body._id, 'Client', 'Mental Health', 'updated');
                res.status(200).json({"message": "succcess"});
            }
        });
    },

    deleteMentalHealth : function (req, res) {
        Participant.findOneAndUpdate({"mentalhealths._id":req.params.mentalhealthID}, { $set :{ "updated": new Date(), "updatedBy" : req.session.userID }, $pull: {"mentalhealths": {"_id": req.params.mentalhealthID}}}, function (err, participant) {
            if (err) {
                logger.error('Error on deleteMentalHealth Participant.update query for clientID '+req.session.clientID+' and mentalhealthID '+req.params.mentalhealthID+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                Activity.log(req.session.clientID, req.session.userID, participant._id, req.params.mentalhealthID, 'Client', 'Mental Health', 'deleted');
                res.status(200).json({"message": "succcess"});
            }
        });
    },

    getAllParticipantMentalHealth: function (req, res) {
        Participant.aggregate([
            {
                $match: {_id : mongoose.Types.ObjectId(req.params.participantID)}
            },
            {
                $project: {
                    firstname: 1,
                    lastname: 1,
                    mentalhealths: 1
                }
            },
            {
                $unwind: {
                    path: "$mentalhealths",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $group: {
                    _id: "$_id",
                    firstname: {"$first": "$firstname"},
                    lastname: {"$first": "$lastname"},
                    mentalhealths: {
                        $push: {
                            _id: "$mentalhealths._id",
                            isMentalHealthHistory: "$mentalhealths.isMentalHealthHistory",
                            isHospitalized: "$mentalhealths.isHospitalized",
                            typeOfTreatment: "$mentalhealths.typeOfTreatment",
                            treatmentFacility: "$mentalhealths.treatmentFacility",
                            treatmentDuration: "$mentalhealths.treatmentDuration",
                            prescribedMedications: "$mentalhealths.prescribedMedications.type",
                        }
                    }
                }
            },
            {
                $project: {
                    firstname: 1,
                    lastname: 1,
                    mentalhealths: {
                        $cond: {
                            if: {$eq: ["$mentalhealths", [{}]]}, then: [], else: "$mentalhealths"
                        }
                    }
                }
            },
        ]).exec(function (err, participant) {
            if (err) {
                logger.error('Error on getAllParticipantMentalHealth Participant.findById query for clientID ' + req.session.clientID + ' and participantID ' + req.params.participantID + ' ' + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(participant[0]);
            }
        });
    },

    addSubstanceAbuse : function (req, res) {

        var subabuse = new SubstanceAbuse(req.body);
        subabuse._id = mongoose.Types.ObjectId();
        subabuse.created = new Date();
        subabuse.createdBy = req.session.userID;
        subabuse.updated = subabuse.created;
        subabuse.updatedBy = subabuse.createdBy;
        Participant.update({_id:mongoose.Types.ObjectId(req.params.participantID)},{$set:{updated:new Date(),updatedBy:req.session.userID},$push:{"substanceabuses":subabuse}},function(err,doc){
            if (err) {
                logger.error('Error occurred at addSubstanceAbuse for clientID '+req.session.clientID+' and participantID '+req.params.participantID+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                Activity.log(req.session.clientID, req.session.userID, req.params.participantID, subabuse._id, 'Client', 'Substance Use', 'added');
                res.status(200).json({"message": "succcess"});
            }
        });
    },

    getSubstanceAbuseByID : function (req, res) {
        Participant.findOne({"substanceabuses._id": mongoose.Types.ObjectId(req.params.substanceAbuseID)}, {"substanceabuses.$": true})
            .exec(function (err, participant) {
                if (err) {
                    logger.error('Error on getSubstanceAbuseByID Participant.findOne query for clientID '+req.session.clientID+' and substanceAbuseID '+req.params.substanceAbuseID+' '+JSON.stringify(err));
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                } else {
                    if (participant) {
                        if (participant.substanceabuses) {
                            res.status(200).json(participant.substanceabuses[0]);
                        } else {
                            res.status(404).json({"message": "ID_NOT_FOUND"});
                        }
                    } else {
                        res.status(404).json({"message": "ID_NOT_FOUND"});
                    }

                }
            });

    },

    updateSubstanceAbuse : function (req, res) {
        var subabuse = new SubstanceAbuse(req.body);
        subabuse.updated = new Date();
        subabuse.updatedBy = req.session.userID;

        Participant.findOneAndUpdate({"substanceabuses._id": req.body._id}, {$set: {"updated": new Date(), "updatedBy":req.session.userID, "substanceabuses.$": subabuse}}, function (err, participant) {
            if (err) {
                logger.error('Error on updateSubstanceAbuse Participant.update query for clientID '+req.session.clientID+' and substanceAbuseID '+req.body._id+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                Activity.log(req.session.clientID, req.session.userID, participant._id, req.body._id, 'Client', 'Substance Use', 'updated');
                res.status(200).json({"message": "succcess"});
            }
        });
    },

    deleteSubstanceAbuse : function (req, res) {
        Participant.findOneAndUpdate({"substanceabuses._id":req.params.substanceAbuseID}, {$set :{ "updated": new Date(), "updatedBy" : req.session.userID }, $pull: {"substanceabuses": {"_id": req.params.substanceAbuseID}}}, function (err, participant) {
            if (err) {
                logger.error('Error on deleteSubstanceAbuse Participant.update query for clientID '+req.session.clientID+' and substanceAbuseID '+req.params.substanceAbuseID+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                Activity.log(req.session.clientID, req.session.userID, participant._id, req.params.substanceAbuseID, 'Client', 'Substance Use', 'deleted');
                res.status(200).json({"message": "succcess"});
            }
        });

    },

    getAllParticipantSubstanceAbuse: function (req, res) {
        Participant.findById(req.params.participantID, {"substanceabuses": 1, "firstname": 1, "lastname": 1, "_id": 0})
            .exec(function (err, participant) {
                if (err) {
                    logger.error('Error on getAllParticipantSubstanceAbuse Participant.findById query for clientID ' + req.session.clientID + ' and participantID ' + req.params.participantID + ' ' + JSON.stringify(err));
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                } else {
                    res.status(200).json(participant);
                }
            });
    },

    getAllParticipantsHealths : function (req, res) {
        Participant.find({$or:[{chronicillnesses : {$exists:true}, $where:'this.chronicillnesses.length >= 1'},{mentalhealths : {$exists:true}, $where:'this.mentalhealths.length >= 1'},{physicalDisabilities : {$exists:true}, $where:'this.physicalDisabilities.length >= 1'},{substanceabuses : {$exists:true}, $where:'this.substanceabuses.length >= 1'}] ,"clientID": req.session.clientID },{firstname : 1, lastname :1}, function (err, adminuser) {
            if (err) {
                logger.error('Error on getAllParticipantsHealths Participant.find query for clientID '+req.session.clientID+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.json(adminuser);
            }
        });
    },

    addUrinalysis : function (req, res) {
        var urinalysis = new Urinalysis(req.body);
        urinalysis._id = mongoose.Types.ObjectId();
        urinalysis.created = new Date();
        urinalysis.participantID = req.params.participantID;
        urinalysis.clientID = req.session.clientID;
        urinalysis.createdBy = req.session.userID;
        urinalysis.updated = urinalysis.created;
        urinalysis.updatedBy = urinalysis.createdBy;
        urinalysis.save(function(err,doc){
            if (err) {
                logger.error('Error occurred at addUrinalysis for clientID '+req.session.clientID+' and participantID '+req.params.participantID+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                Activity.log(req.session.clientID, req.session.userID, req.params.participantID, urinalysis._id, 'Client', 'Urinalysis', 'added');
                res.status(200).json({"message": "success",doc:doc});
            }
        });
    },

    getUrinalysisByID: function (req, res) {
        Urinalysis.findOne({"_id": mongoose.Types.ObjectId(req.params.urinalysisID)}).exec(function (err, urinalysis) {
            if (err) {
                logger.error('Error on getUrinalysisByID for clientID ' + req.session.clientID + ' and urinalysisID ' + req.params.urinalysisID + ' ' + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(urinalysis);
            }
        });
    },

    updateUrinalysis : function (req, res) {
        Urinalysis.findOneAndUpdate({"_id": req.body._id}, {$set: req.body, "updated": new Date(), "updatedBy":req.session.userID}, function (err, participant) {
            if (err) {
                logger.error('Error on updateUrinalysis for clientID '+req.session.clientID+' and urinalysisID '+req.body._id+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                Activity.log(req.session.clientID, req.session.userID, participant._id, req.body._id, 'Client', 'Urinalysis', 'updated');
                res.status(200).json({"message": "succcess"});
            }
        });
    },

    deleteUrinalysis : function (req, res) {
        Urinalysis.remove({"_id":req.params.urinalysisID} , function (err, participant) {
            if (err) {
                logger.error('Error on deleteUrinalysis for clientID '+req.session.clientID+' and urinalysisID '+req.params.urinalysisID+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                Activity.log(req.session.clientID, req.session.userID, participant._id, req.params.urinalysisID, 'Client', 'Urinalysis', 'deleted');
                res.status(200).json({"message": "succcess"});
            }
        });
    },

    getAllParticipantUrinalysis: function (req, res) {
        Urinalysis.aggregate([
            {
                $match: {
                    participantID : mongoose.Types.ObjectId(req.params.participantID),
                    clientID: mongoose.Types.ObjectId(req.session.clientID),
                }
            },
            {
                $lookup: {
                    "from": "users",
                    "localField": "administrator",
                    "foreignField": "_id",
                    "as": "user"
                }
            },

            {
                $unwind: {
                    path: "$user",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $lookup: {
                    "from": "nonaccountusers",
                    "localField": "nonadministratorID",
                    "foreignField": "_id",
                    "as": "nonuser"
                }
            },

            {
                $unwind: {
                    path: "$nonuser",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $project:
                    {
                        administrator: 1,
                        nonadministratorID: 1,
                        administratorName: {
                            $cond:
                                {
                                    if: { $eq: ["$nonAccountUser", true] }, then: { $concat: ["$nonuser.firstName", " ", "$nonuser.lastName"] },
                                    else: { $concat: ["$user.firstName", " ", "$user.lastName"] }
                                }
                        },
                        roleType:"$nonuser.roleType",
                        nonAccountUser: 1,
                        nonUser: {
                            $cond:
                                {
                                    if: { $eq: ["$nonAccountUser", true] }, then: 'Yes', else: 'No'
                                }
                        },
                        administeredDate: 1,
                        facilityName: 1,
                        numberoftest: 1,
                        result: 1,
                        document:1,
                        fileName:1,
                        lincadminName:1
                    }
            }
        ]).exec(function (err, participant) {
            if (err) {
                logger.error('Error on getAllParticipantUrinalysis for clientID ' + req.session.clientID + ' and participantID ' + req.params.participantID + ' ' + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(participant);
            }
        });
    },

    urinalysisDocumentUpload: function (req, res) {
        var matchCon = {};
        async.waterfall([
            //unlink urinalysis Document
            function unlinkDocument(callback) {
                if (req.params.remove == 'true') {
                    matchCon = {$unset: {document: '',fileName:''}}
                    var docPath = './images/participants/urinalysis/' + req.params.docID;
                    fs.unlink(path.resolve(docPath), function (err) {
                        if (err) {
                            logger.error('Error unlinkdocument for clientID ' + req.session.clientID + ' and error : Unable to delete photo from the folder ' + JSON.stringify(err));
                            callback(err, null)
                        }else{
                            callback(null, {})
                        }
                    });
                }else{
                    callback(null, {})
                }
            },
            //upload participant photo
            function uploadDocument(remove, callback) {
                if (req.params.remove != 'true') {
                 var result = upload.single('doc');
                 result(req, res, function (err) {
                        if (err) {
                            logger.error('Error at uploaddocument for clientID ' + req.session.clientID + ' and error : ' + JSON.stringify(err));
                            callback(err, {})
                        }else{

                            matchCon = {$set: {document: req.file.filename,fileName:req.file.originalname}}
                            callback(err, req.file)
                        }
                    });
                } else {
                    callback(null, {})
                }
            },
            //update participant
            function updateUrinAnalysis(photoInfo, callback) {
                if (matchCon) {
                    Urinalysis.update(
                        {_id: mongoose.Types.ObjectId(req.params.urinalysisID)},
                        matchCon,
                        function (err, result) {
                            if (err || result == null) {
                                logger.error('Error at updateUrinanalysis docuemnt for clientID ' + req.session.clientID + ' error :' + JSON.stringify(err));
                                callback(err, {})
                            } else {
                                callback(err, result);
                            }
                        }
                    );
                } else {
                    callback(null, {})
                }
            }
        ], function (err, result) {
            if (err) {
                logger.error('Error at urinanalysis docuemnt upload for clientID ' + req.session.clientID + ' error :' + JSON.stringify(err));
                res.status(400).json({message: 'Urinanalysis document upload error'});
            } else {
                res.status(200).json({message: 'OK'});
            }
        })
    },

        getAllMedicationHistory: function (req, res) {
        Participant.aggregate([
            {
                $match: {
                    _id: mongoose.Types.ObjectId(req.params.participantID),
                    clientID:mongoose.Types.ObjectId(req.session.clientID)
                }
            },
            {
                $project:
                    {
                        _id: 1,
                        chronicillnesses: {
                            $map: {
                                input: "$chronicillnesses",
                                as: "chronicillness",
                                in: {
                                    "typeName": "Chronic Illnesses",
                                    "prescribedMedications": "$$chronicillness.prescribedMedications",
                                }
                            },
                        },
                        physicalDisabilities: {
                            $map: {
                                input: "$physicalDisabilities",
                                as: "physicalDisabilitie",
                                in: {
                                    "typeName": "Physical Disabilitie",
                                    "prescribedMedications": "$$physicalDisabilitie.prescribedMedications",
                                }
                            },
                        },
                        mentalhealths: {
                            $map: {
                                input: "$mentalhealths",
                                as: "mentalhealth",
                                in: {
                                    "typeName": "Mental Health",
                                    "prescribedMedications": "$$mentalhealth.prescribedMedications",
                                }
                            }
                        },
                        substanceabuses: {
                            $map: {
                                input: "$substanceabuses",
                                as: "substanceabuse",
                                in: {
                                    "typeName": "Substance Use",
                                    "prescribedMedications": "$$substanceabuse.prescribedMedications",
                                }
                            }
                        }

                    }
            },
            {
                $project:
                    {
                        _id: 1,
                        result: {$concatArrays: ["$chronicillnesses", "$physicalDisabilities", "$mentalhealths", "$substanceabuses"]}

                    }
            },
            {
                $unwind: {
                    "path": "$result",
                    "preserveNullAndEmptyArrays": true
                }
            }, {
                $unwind: {
                    "path": "$result.prescribedMedications",
                    // "preserveNullAndEmptyArrays" : true
                }
            },
            {
                $project:
                    {
                        _id: 1,
                        "typeName": "$result.typeName",
                        "type": "$result.prescribedMedications.type",
                        "dosage": "$result.prescribedMedications.dosage"

                    }
            },
            {
                $match: {
                    "type": {$ne: ""},
                    "dosage": {$ne: ""}
                }
            },
        ]).exec(function (err, doc) {
            if (err) {
                logger.error("Error occurred during getAllMedicationHistory for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(doc);
            }
        })
    },

    getAllParticipantMedications: function (req, res) {
        Medication.aggregate([
            {
              $match: {
                participantID: mongoose.Types.ObjectId(req.params.participantID),
                clientID: mongoose.Types.ObjectId(req.session.clientID)
              }
            },
            {
              $sort: { created: -1 } // Optional: keeps most recent records first
            },
            {
              $project: {
                _id: 1,
                drugName: 1,
                frequency: 1,
                quantity: 1,
                dosage: 1
              }
            }
          ]).exec(function (err, participant) {
            if (err) {
                logger.error('Error on getAllParticipantMedications for clientID ' + req.session.clientID + ' and participantID ' + req.params.participantID + ' ' + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(participant);
            }
        });
    },

    addMedication : function (req, res) {
       var medication = new Medication(req.body);
        medication._id = mongoose.Types.ObjectId();
        medication.created = new Date();
        medication.participantID = req.params.participantID;
        medication.clientID = req.session.clientID;
        medication.createdBy = req.session.userID;
        medication.updated = medication.created;
        medication.updatedBy = medication.createdBy;
        medication.save(function(err,doc){
            if (err) {
                logger.error('Error occurred at addMedications for clientID '+req.session.clientID+' and participantID '+req.params.participantID+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                Activity.log(req.session.clientID, req.session.userID, req.params.participantID, medication._id, 'Client', 'Medication', 'added');
                res.status(200).json({"message": "success"});
            }
        });
    },

    getMedicationsByID: function (req, res) {
        Medication.findOne({"_id": mongoose.Types.ObjectId(req.params.activemedicationID)}).exec(function (err, medication) {
            if (err) {
                logger.error('Error on getMedicationsByID for clientID ' + req.session.clientID + ' and getMedicationsByID ' + req.params.activemedicationID + ' ' + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(medication);
            }
        });
    },

    updateMedication : function (req, res) {
        Medication.findOneAndUpdate({"_id": req.body._id}, {$set: req.body, "updated": new Date(), "updatedBy":req.session.userID}, function (err, participant) {
            if (err) {
                logger.error('Error on updateMedication for clientID '+req.session.clientID+' and medicationID '+req.body._id+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                Activity.log(req.session.clientID, req.session.userID, participant._id, req.body._id, 'Client', 'Medication', 'updated');
                res.status(200).json({"message": "succcess"});
            }
        });
    },

    deleteMedication : function (req, res) {
        Medication.remove({"_id":req.params.activemedicationID} , function (err, participant) {
            if (err) {
                logger.error('Error on deleteMedication for clientID '+req.session.clientID+' and activemedicationID '+req.params.activemedicationID+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                Activity.log(req.session.clientID, req.session.userID, participant._id, req.params.activemedicationID, 'Client', 'Medication', 'deleted');
                res.status(200).json({"message": "succcess"});
            }
        });
    },



    addLogMedication: function (req, res) {
        var drugID = req.body.drugID;
        var quantity = req.body.quantity;
        Medication.findById(drugID, function (err, medication) {
            if (err || !medication) {
                logger.error('Medication not found or error occurred: ' + JSON.stringify(err));
                return res.status(400).send({ message: 'Medication not found' });
            }

            const remainingQuantity = medication.quantity - quantity;

            if (remainingQuantity < 0) {
                return res.status(400).send({ message: 'Insufficient medication quantity' });
            }
                medication.quantity = remainingQuantity;
            medication.updated = new Date();
            medication.updatedBy = req.session.userID;

            medication.save(function (err) {
                if (err) {
                    logger.error('Error updating medication quantity: ' + JSON.stringify(err));
                    return res.status(400).send({ message: 'Failed to update medication' });
                }

                // Step 4: Save log entry
                const logmedication = new LogMedication(req.body);
                logmedication._id = mongoose.Types.ObjectId();
                logmedication.created = new Date();
                logmedication.participantID = req.params.participantID;
                logmedication.clientID = req.session.clientID;
                logmedication.createdBy = req.session.userID;
                logmedication.updated = logmedication.created;
                logmedication.updatedBy = logmedication.createdBy;

                logmedication.save(function (err, doc) {
                    if (err) {
                        logger.error('Error occurred at addLogMedications for clientID ' + req.session.clientID + ' and participantID ' + req.params.participantID + ' ' + JSON.stringify(err));
                        return res.status(400).send({ message: errorHandler.getErrorMessage(err) });
                    } else {
                        Activity.log(req.session.clientID, req.session.userID, req.params.participantID, logmedication._id, 'Client', 'LogMedication', 'added');
                        res.status(200).json({ message: 'success' });
                    }
                });
            });
        });
    },

    getAllLogMedications: function (req, res) {
        var offsetMinutes = parseInt(req.query.timeOffset) || 0;
        var offsetMs = offsetMinutes * 60000;
        LogMedication.aggregate([
            {
                $match: {
                    participantID: mongoose.Types.ObjectId(req.params.participantID),
                    clientID: mongoose.Types.ObjectId(req.session.clientID)
                }
            },
            {
                $sort: { created: -1 } // Optional: keeps most recent records first
            },
            {
                $lookup: {
                    from: "users",
                    localField: "createdBy",
                    foreignField: "_id",
                    as: "userInfo"
                }
            },
            {
                $unwind: {
                    path: "$userInfo",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $lookup: {
                    from: "clients",
                    localField: "clientID",
                    foreignField: "_id",
                    as: "clientInfo"
                }
            },
            {
                $unwind: {
                    path: "$clientInfo",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $lookup: {
                    from: "participants",
                    localField: "participantID",
                    foreignField: "_id",
                    as: "participantInfo"
                }
            },
            {
                $unwind: {
                    path: "$participantInfo",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $project: {
                    _id: 1,
                    drugName: 1,
                    quantity: 1,
                    /*created: {
                        $dateToString: {
                            format: "%m-%d-%Y %H:%M:%S",
                            date: "$created",
                        }
                    },*/
                    created: {
                        $dateToString: {
                            format: "%m-%d-%Y %H:%M:%S",
                            date: {
                                $add: ["$created", offsetMs]
                            }
                        }
                    },
                    createdBy: 1,
                    username: "$userInfo.displayName",
                    clientID: 1,
                    clientName: "$clientInfo.clientName",
                    participantName: {
                        $concat: ["$participantInfo.firstname", " ", "$participantInfo.lastname"]
                    }
                }
            }

        ]).exec(function (err, participant) {
            if (err) {
                logger.error('Error on getAllLogMedications for clientID ' + req.session.clientID + ' and participantID ' + req.params.participantID + ' ' + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(participant);
            }
        });
    },

}
