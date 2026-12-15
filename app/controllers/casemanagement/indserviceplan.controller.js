var Mongoose = require('mongoose');
var IndServicePlan = Mongoose.model('IndServicePlan');
var Logger = require('../../logger');
var _ = require('lodash');
var Activity = require('../activity.server.controller');
var Participant = Mongoose.model('Participant');
var PDFGen = require('../../services/pdfgenerator');
var Path = require('path');

module.exports = {
    getIndServicePlans: function (req, res) {
        if (req.matchCondObj["region"]) {
            req.matchCondObj["participants.region"] = req.matchCondObj["region"];
            delete req.matchCondObj["region"];
        }
        IndServicePlan.aggregate([
            {
                $match: {
                    clientID: Mongoose.Types.ObjectId(req.session.clientID)
                }
            },
            {
                $lookup: {
                    from: "participants",
                    localField: "participantID",
                    foreignField: "_id",
                    as: "participants"
                }
            },
            {
                $unwind: {
                    path: "$participants"
                }
            },
            {
                $match: req.matchCondObj
            },
            {
                $project: {
                    participantName: {$concat: ["$participants.firstname", " ", "$participants.lastname"]},
                    state_federal: "$participants.state_federal",
                    participantStatus: "$participants.isActive",
                    created: 1,
                    updated: 1
                }
            }
        ]).exec(function (err, servicePlans) {
            if (err) {
                Logger.error("Error occurred at getIndServicePlans for client " + req.session.clientID + " error " + JSON.stringify(err));
                return res.status(400).json({message: "Unable to get Individualized Service Plan"})
            } else {
                return res.json(servicePlans);
            }
        });
    },

    addIndServicePlan: function (req, res) {
        var bodyData = req.body;

        if (bodyData.page === 1) {
            delete bodyData.domesticViolence;
            delete bodyData.childSupport;
        } else if (bodyData.page === 2) {
            delete bodyData.parentSkillDev;
            delete bodyData.effectiveCoParent;
            delete bodyData.employment;
            delete bodyData.education;
        } else if (bodyData.page === 3) {
            delete bodyData.domesticViolence;
            delete bodyData.childSupport;
            delete bodyData.parentSkillDev;
            delete bodyData.effectiveCoParent;
            delete bodyData.employment;
            delete bodyData.education;
        } else {
            return res.status(400).json({message: "Please choose the Individualized Service Plan"});
        }

        delete bodyData.created;
        delete bodyData.createdBy;
        bodyData.clientID = req.session.clientID;
        bodyData.updated = new Date();
        bodyData.updatedBy = req.session.userID;
        if (!bodyData._id) {
            bodyData._id = Mongoose.Types.ObjectId();
        }

        IndServicePlan.findOneAndUpdate({clientID: bodyData.clientID, _id: bodyData._id}, {
            $set: bodyData,
            $setOnInsert: {
                created: new Date(),
                createdBy: req.session.userID
            }
        }, {upsert: true, new: true, runValidators: true}, function (err, serviceplan) {
            if (err) {
                Logger.error("Error occurred at addIndServicePlan for client " + bodyData.clientID + " error " + JSON.stringify(err));
                return res.status(400).json({message: "Unable to add Individualized Service Plan"});
            } else {
                Activity.log(bodyData.clientID, bodyData.updatedBy, serviceplan.participantID, serviceplan._id, 'Client', 'Individualized Service Plan', 'added');
                if (_.isEmpty(serviceplan)) {
                    return res.status(400).json({message: "Individualized Service Plan added failed"});
                }
                return res.json({_id: serviceplan._id, message: "Individualized Service Plan added successfully"});
            }
        })
    },

    deleteIndServicePlan: function (req, res) {
        IndServicePlan.findOneAndRemove({
            clientID: req.session.clientID,
            _id: Mongoose.Types.ObjectId(req.params.indServicePlanID)
        }, function (err, doc) {
            if (err) {
                logger.error("Error at deleteIndServicePlan for planID " + req.params.indServicePlanID + " and ClientID- " + req.session.clientID + ", UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).json({message: "Unable to delete Individualized Service Plan"});
            } else {
                Activity.log(req.session.clientID, req.session.userID, doc.participantID, req.params.indServicePlanID, 'Client', 'Individualized Service Plan', 'deleted');
                return res.json({message: "Individualized Service Plan deleted successfully!"});
            }
        });
    },

    getIndServicePlan: function (req, res) {
        IndServicePlan.findOne({
            clientID: req.session.clientID,
            _id: Mongoose.Types.ObjectId(req.params.indServicePlanID)
        }, '-created -createdBy -updated -updatedBy -__v').populate({
            path: 'participantID',
            select: 'participantIDNumber _id'
        }).exec(function (err, servicePlan) {
            if (err) {
                logger.error("Error at getIndServicePlan for planID " + req.params.indServicePlanID + " and ClientID- " + req.session.clientID + ", UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).json({message: "Unable to get Individualized Service Plan"});
            } else {
                return res.json(servicePlan);
            }
        });
    },

    getIndServicePlanDL: function (req, res) {
        IndServicePlan.aggregate([
            {
                $match: {
                    _id: Mongoose.Types.ObjectId(req.params.indServicePlanID)
                }
            },
            {
                $lookup: {
                    "from": "participants",
                    "localField": "participantID",
                    "foreignField": "_id",
                    "as": "participantInfo"
                }
            },
            {
                $unwind: "$participantInfo"
            },
            {
                $project: {
                    "clientName": {$concat: ["$participantInfo.firstname", " ", "$participantInfo.lastname"]},
                    "clientID": "$participantInfo.participantIDNumber",
                    "formAction": {$ifNull: ["$formAction", ""]},
                    "contactType": {$ifNull: ["$contactType", ""]},
                    psdTable: {
                        data: [{$ifNull: ["$parentSkillDev.goal", ""]}, {
                            $ifNull: [{
                                $dateToString: {
                                    format: "%m/%d/%Y",
                                    date: "$parentSkillDev.toBeCompletedBy"
                                }
                            }, ""]
                        }],
                        steps: {
                            $map: {
                                input: "$parentSkillDev.steps",
                                as: "psd",
                                in: [
                                    {$ifNull: ["$$psd.need", ""]},
                                    {$ifNull: ["$$psd.help", ""]},
                                    {$ifNull: ["$$psd.progress", ""]},
                                ]

                            }
                        }
                    },
                    ecpTable: {
                        data: [{$ifNull: ["$effectiveCoParent.goal", ""]}, {
                            $ifNull: [{
                                $dateToString: {
                                    format: "%m/%d/%Y",
                                    date: "$effectiveCoParent.toBeCompletedBy"
                                }
                            }, ""]
                        }],
                        steps: {
                            $map: {
                                input: "$effectiveCoParent.steps",
                                as: "psd",
                                in: [
                                    {$ifNull: ["$$psd.need", ""]},
                                    {$ifNull: ["$$psd.help", ""]},
                                    {$ifNull: ["$$psd.progress", ""]},
                                ]
                            }
                        }
                    },
                    empTable: {
                        data: [{$ifNull: ["$employment.goal", ""]}, {
                            $ifNull: [{
                                $dateToString: {
                                    format: "%m/%d/%Y",
                                    date: "$employment.toBeCompletedBy"
                                }
                            }, ""]
                        }],
                        steps: {
                            $map: {
                                input: "$employment.steps",
                                as: "psd",
                                in: [
                                    {$ifNull: ["$$psd.need", ""]},
                                    {$ifNull: ["$$psd.help", ""]},
                                    {$ifNull: ["$$psd.progress", ""]},
                                ]
                            }
                        }
                    },
                    eduTable: {
                        data: [{$ifNull: ["$education.goal", ""]}, {
                            $ifNull: [{
                                $dateToString: {
                                    format: "%m/%d/%Y",
                                    date: "$education.toBeCompletedBy"
                                }
                            }, ""]
                        }],
                        steps: {
                            $map: {
                                input: "$education.steps",
                                as: "psd",
                                in: [
                                    {$ifNull: ["$$psd.need", ""]},
                                    {$ifNull: ["$$psd.help", ""]},
                                    {$ifNull: ["$$psd.progress", ""]},
                                ]

                            }
                        }
                    },
                    dvTable: {
                        data: [{$ifNull: ["$domesticViolence.goal", ""]}, {
                            $ifNull: [{
                                $dateToString: {
                                    format: "%m/%d/%Y",
                                    date: "$domesticViolence.toBeCompletedBy"
                                }
                            }, ""]
                        }],
                        steps: {
                            $map: {
                                input: "$domesticViolence.steps",
                                as: "psd",
                                in: [
                                    {$ifNull: ["$$psd.need", ""]},
                                    {$ifNull: ["$$psd.help", ""]},
                                    {$ifNull: ["$$psd.progress", ""]},
                                ]

                            }
                        }
                    },
                    csTable: {
                        data: [{$ifNull: ["$childSupport.goal", ""]}, {
                            $ifNull: [{
                                $dateToString: {
                                    format: "%m/%d/%Y",
                                    date: "$childSupport.toBeCompletedBy"
                                }
                            }, ""]
                        }],
                        steps: {
                            $map: {
                                input: "$childSupport.steps",
                                as: "psd",
                                in: [
                                    {$ifNull: ["$$psd.need", ""]},
                                    {$ifNull: ["$$psd.help", ""]},
                                    {$ifNull: ["$$psd.progress", ""]},
                                ]
                            }
                        }
                    },
                    officeData: {
                        completedBy: {
                            $ifNull: ["$officeData.completedBy", ""]
                        },
                        completedDate: {
                            $ifNull: [{
                                $dateToString: {
                                    format: "%m/%d/%Y",
                                    date: "$officeData.completedDate"
                                }
                            }, ""]
                        },
                        timeFrame: {
                            $ifNull: ["$officeData.timeFrame", ""]
                        },
                    }
                }
            }
        ]).exec(function (err, servicePlanDL) {
            if (err) {
                Logger.error("Error at getIndServicePlanDL for planID " + req.params.indServicePlanID + " and ClientID- " + req.session.clientID + ", UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).json({message: "Unable to download Individualized Service Plan"});
            } else {
                return res.json(_.isEmpty(servicePlanDL) ? {} : servicePlanDL[0]);
            }
        })
    },

    getDisclosureFormDL: function (req, res) {
        var clientID = req.session.clientID;
        var participantID = req.params.participantID;
        Participant.aggregate([
            {
                $match: {
                    clientID: Mongoose.Types.ObjectId(clientID),
                    _id: Mongoose.Types.ObjectId(participantID)
                }
            },
            {
                $project: {
                    _id: 1,
                    firstname: 1,
                    lastname: 1,
                    birthdate: {
                        $ifNull: [{
                            $dateToString: {
                                format: "%m/%d/%Y",
                                date: "$birthdate"
                            }
                        }, ""]
                    },
                    ssn: 1,
                    state_federal: 1
                }
            }
        ]).exec(function (err, participant) {
            if (err) {
                Logger.error("Error at getDisclosureFormDL query for participantID " + participantID + " and ClientID- " + clientID + ", UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).json({message: "Unable to generate PDF"});
            } else {
                var temp = {
                    data: _.isEmpty(participant) ? {} : participant[0]
                };
                temp.data.logoPath = "file:///" + Path.resolve('./public/img/rccc_disclosure_logo.png');
                PDFGen.generatePDF(temp, 'disclosure', clientID, req.session.userID, 'disclosure').then(function (pdfData) {
                    return res.json(pdfData);
                }).catch(function (error) {
                    Logger.error("Error at getDisclosureFormDL pdf for participantID " + participantID + " and ClientID- " + clientID + ", UserID- " + req.session.userID + " Stack" + JSON.stringify(error));
                    return res.status(400).json({message: "Unable to generate PDF"});
                })
            }
        })
    }
}