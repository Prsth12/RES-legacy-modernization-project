var _ = require('lodash'),
    logger = require('../../logger'),
    mailer = require('../email.server.controller'),
    config = require('../../config'),
    errorHandler = require('../errors.server.controller.js'),
    mongoose = require('mongoose'),
    Finalmeasures = mongoose.model('Finalmeasures'),
    Participant = mongoose.model('Participant'),
    Answers = mongoose.model('Answers'),
    Questions = mongoose.model('Questions'),
    Assessment = mongoose.model('Assessment'),
    AssessmentQuestions = mongoose.model('AssessmentQuestions'),
    DocumentMapping = mongoose.model('DocumentMapping'),
    multer = require('multer'),
    fs = require("fs"),
    path = require("path"),
    Activity = require('../activity.server.controller'),
    moment = require('moment'),
    async = require("async"),
    EmailTemplate = require('email-templates').EmailTemplate,
    templatesDir = path.resolve('./public', 'report_templates'),
    crypto = require('crypto'),
    pdf = require('html-pdf');

function randomString(length) {
    var result = '';
    var chars = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
    for (var i = length; i > 0; --i) result += chars[Math.floor(Math.random() * chars.length)];
    return result;
}

module.exports = {

    sendAssessmentLink: function (req, res) {
        var participantID = req.body.participantID;
        var username = req.body.email;
        var firstName = req.body.firstname;
        var clientID = req.matchCondObj.clientID;
        var expiry = new Date().setHours(new Date().getHours() + 1);
        var token = {id: randomString(20), expiry: expiry, by: req.session.userID,assmnttype:req.body.assessmenttype};
        var subject="";
        var linkname="";
        var mailSubjet="";
        switch (req.body.assessmenttype) {
            case 'selfassessment':
                subject = "Self-Assessment Link";
                linkname="self_assessment";
                 mailSubjet="Self-Assessment";
                break;
            case 'mentalhealth':
                subject = "Mental Health AssessmentLink";
                linkname="mentalhealth_assessment";
                mailSubjet="Mental Health Assessment";
                break;
            case 'socialandfamilialInfluence':
                subject = "Social and Familial Influence Assessment Link";
                linkname="socialandfamilialInfluence_assessment";
                 mailSubjet="Social and Familial Influence Assessment";
                break;
            case 'substanceuse':
                subject = "Substance Use Assessment Link";
                linkname="substanceuse_assessment";
                mailSubjet="Substance Use Assessment";
                break;
            case 'directtraumaassessment':
                subject = "DirectTrauma Assessment Link";
                linkname="directtrauma_assessment";
                mailSubjet="DirectTrauma Assessment";
                break;
            case 'lifestabilizers':
                subject = "Life Stabilizers Assessment Link";
                linkname="lifestabilizers_assessment";
                mailSubjet="Life Stabilizers Assessment";
                break;
            case 'cognitivebehvlthinking':
                subject = "Cognitive and Behavioral Thinking Assessment Link";
                linkname="cogandbehvlthinking_assessment";
                mailSubjet="Cognitive and Behavioral Thinking Assessment";
                break;
            case 'uricaAssessment':
                subject = "URICA Scale Assessment Link";
                linkname="urica_assessment";
                 mailSubjet="URICA Scale Assessment";
                break;
            case 'clientperiodicalprogress':
                subject = "Client Periodical Progress Assessment Link";
                linkname="cppa_assessment";
                mailSubjet="Client Periodical Progress Assessment";
                break;
            case 'ace':
                subject = "Adverse Childhood Experience Assessment Link";
                linkname="ace_assessment";
                mailSubjet="Adverse Childhood Experience Assessment";
                break;
            default:
                break;
        }

        Participant.update({_id: participantID}, {$push: {assessmentToken: token}}).exec()
            .then(function () {
                var mailObj = {};
                mailObj.toaddress = username;
                mailObj.subject = subject;
                mailObj.name = firstName;
                mailObj.appName = config.app.title;
                mailObj.url = 'https://' + config.host + '/#/'+linkname+'/' + token.id;
                mailObj.title=mailSubjet;
                mailer.sendEmail("ASSESSMENT", mailObj, clientID, req.session.userID);
                res.send({
                    message: 'Assessment link sent via email'
                });
                return null;
            }).catch(function (err) {
            console.log(err);
        });
    },

    getAssessmentQuestions: function (req, res) {
        var userID;
        var clientID;
        if(req.query.via === "link"){
            userID = "";
            var token = req.params.token;
            Participant.findOne({'assessmentToken.id' : token.toString()}).exec().then(function (value) {
                clientID = value.clientID;
                getQuestions();
                return null;
            }).catch(function (reason) {
                console.log(reason);
            })
        }else{
            clientID = req.session.clientID;
            userID = req.session.userID;
            getQuestions();
        }

        function getQuestions() {
            AssessmentQuestions.aggregate(
                [
                    {
                        $match: {
                            "clientID": mongoose.Types.ObjectId(clientID), "type": req.params.type
                        }
                    },
                    {
                        $sort: {order: 1}
                    },
                    {
                        $group: {
                            _id: {type: "$type", category: "$category"},
                            categoryInfo: {
                                $addToSet: "$categoryInfo"
                            },
                            questions: {
                                $push: {
                                    _id: "$_id",
                                    question: "$question",
                                    heading: "$heading",
                                    questionType: "$questionType",
                                    questionCode: "$questionCode",
                                    subquestionCode: "$subquestionCode",
                                    order: "$order",
                                    specialCategory: "$specialCategory",
                                    needCategory: "$needCategory",
                                    needAnalysis: "$needAnalysis",
                                    needAnalysisReq: "$needAnalysisReq",
                                    rnrSkip: "$rnrSkip",
                                    /*needAnalysisIsMan : { $cond: { if: { $eq: [ req.params.isReq, 'true' ] }, then: true, else: false }},*/
                                    answer: "$answer"
                                }
                            },
                            count: {$sum: 1}
                        }
                    },
                    {
                        $sort: {"questions.order": 1}
                    },
                    {
                        $project: {
                            category: "$_id.category",
                            type: "$_id.type",
                            categoryInfo: {
                                $filter: {
                                    "input": "$categoryInfo",
                                    as: "categoryInfo",
                                    cond: {$ne: ["$$categoryInfo", []]}
                                }
                            },
                            questions: 1,
                            count: 1,
                            _id: 0
                        }
                    }
                ]
            ).exec(function (err, questions) {

                if (err) {
                    logger.error("Error on getAssessmentQuestions for clientID " + clientID + " userID " + userID + " stack " + JSON.stringify(err));
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                } else {
                    if (!_.isEmpty(questions)) {
                        var groupeddata = _.groupBy(questions, 'type');
                        res.status(200).json(groupeddata);
                    } else {
                        logger.error("Getting questions to assessments for clientID " + clientID + " userID " + userID + " stack " + JSON.stringify(err));
                        res.status(400).json({"message": "Assessment questions not available"});
                    }
                }
            })
        }

    },

    addAssessment: function (req, res) {
        var access = req.session.rols;
        async.waterfall([
            function (addAssess) {
                var possiblePoints = 0,
                    answerPoints = 0;

                var bodydata = [];
                bodydata = req.body.questions;
                var assessment = new Assessment();
                assessment._id = mongoose.Types.ObjectId();
                assessment.created = new Date();
                assessment.cppaAssesDate = req.body.questions[0].cppaAssesDate;
                assessment.createdBy = req.session.userID;
                assessment.updated = assessment.created;
                assessment.updatedBy = assessment.createdBy;
                assessment.type = req.body.questions[0].type;
                assessment.status = req.body.status;
                assessment.hasPrevCurrent = req.body.hasPrevCurrent;

                _.forEach(bodydata, function (category) {
                    _.forEach(category.questions, function (addcategory)    {
                        var questions = new Questions();
                        questions.category = category.category;
                        questions.categoryInfo = category.categoryInfo ? category.categoryInfo[0] : [];
                        questions.question = addcategory.question;
                        questions.heading = addcategory.heading;
                        questions.questionType = addcategory.questionType;
                        questions.needAnalysis = addcategory.needAnalysis;
                        questions.needAnalysisReq = addcategory.needAnalysisReq;
                        questions.needCategory = addcategory.needCategory;
                        questions.specialCategory = addcategory.specialCategory;
                        questions.rnrSkip = addcategory.rnrSkip;
                        questions.order = addcategory.order;
                        questions.questionCode = addcategory.questionCode;
                        if (addcategory.subquestionCode) {
                            questions.subquestionCode = addcategory.subquestionCode;
                        }
                        _.forEach(addcategory.answer, function (addanswers) {
                            var answers = new Answers();
                            answers.name = addanswers.name;
                            answers.answered = addanswers.answered;
                            answers.specify = addanswers.specify;
                            answers.specifyAns = addanswers.specifyAns;
                            answers.value = addanswers.value;
                            if (assessment.status === 'Completed') {
                                if (answers.value > 0) {
                                    switch (questions.questionType) {
                                        case 'checkbox':
                                            possiblePoints = possiblePoints + answers.value;
                                            break;
                                        case 'radiobutton':
                                            possiblePoints = (answers.value > possiblePoints) ? answers.value : possiblePoints;
                                            break;
                                        default:
                                            possiblePoints = answers.value;
                                    }
                                }
                                if (answers.answered) {
                                    answerPoints = answerPoints + answers.value;
                                }
                            }
                            questions.answers.push(answers);
                        });
                        questions.possiblePoints = possiblePoints;
                        questions.answerPoints = answerPoints;
                        possiblePoints = 0;
                        answerPoints = 0;
                        assessment.results.push(questions);
                    });
                });

                Participant.update({_id: mongoose.Types.ObjectId(req.params.participantID)}, {
                    $set: {
                        updated: new Date(),
                        updatedBy: req.session.userID
                    }, $push: {"assessments": assessment}
                }, function (err, doc) {
                    if (err) {
                        logger.error("Error on addAssessment for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                        addAssess("Unable to save assessment");
                    } else {
                        Activity.log(req.session.clientID, req.session.userID, req.params.participantID, assessment._id, 'Client', 'Assessment', 'added');
                        if ((assessment.type == 'ace' || assessment.type == 'uricaAssessment' || assessment.type == 'clientperiodicalprogress') && (assessment.status == 'Completed')) {
                            addAssess(null, assessment._id, assessment.type);
                        } else {
                            res.status(200).json({"message": "success"});
                        }
                    }
                });
            },
            function (assessmentID, assessmentType, uricaCalc) {
                if (assessmentType == "uricaAssessment") {
                    uricaCalculation(assessmentID, function (err, avgUricaResult) {
                        if (err) {
                            logger.error("Error on addAssessment inside calculation of RCCC for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                            uricaCalc("Unable to calculate Readiness for Change");
                        } else {
                            res.status(200).json(avgUricaResult);
                        }
                    });
                } else {
                    uricaCalc(null, assessmentID, assessmentType);
                }
            },
            function (assessmentID, assessmentType, aceCalc) {
                if (assessmentType == "ace") {
                    aceCalculation(assessmentID, function (err, totCount) {
                        if (err) {
                            logger.error("Error on addAssessment inside calculation of RCCC for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                            aceCalc("Unable to calculate Readiness for  Change");
                        } else {
                            res.status(200).json(totCount);
                        }
                    });
                }
                else {
                    aceCalc(null, assessmentID, assessmentType);
                }
            },
            function (assessmentID, assessmentType, cppaCalc) {
                cppaCalculation(assessmentID, function (err, cppa) {
                    if (err) {
                        logger.error("Error on addAssessment inside calculation of RCCC for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                        cppaCalc("Unable to calculate Readiness for Change");
                    } else {
                        res.status(200).json(cppa);
                    }
                });
            }
        ], function (err, result) {
            if (err) {
                res.status(400).send({message: err});
            } else {
                res.status(200).json({"message": "success"});
            }
        })
    },

    addFinalAssessment: function (req, res) {
        var assessment = req.body;
        if (assessment.finalMeasures) {
            var result = {
                status: assessment.status,
                created: new Date(),
                createdBy: req.session.userID,
                updated: new Date(),
                updatedBy: req.session.userID,
                results: assessment.finalMeasures,
            }
            Finalmeasures.update({participantID: mongoose.Types.ObjectId(assessment.participantID)}, {
                $set: {
                    clientID: req.session.clientID,
                    participantID: assessment.participantID,
                    type: 'finalmeasures'
                }, $push: {"finalMeasures": result}
            }, {upsert: true}, function (err, doc) {
                if (err) {
                    logger.error("Error on addfinalAssessment for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                } else {
                    Activity.log(req.session.clientID, req.session.userID, req.params.participantID, assessment._id, 'Client', 'Assessment', 'added');
                    res.status(200).json({"message": "success"});
                }
            });
        }
    },

    getFmAssessmentByID: function (req, res) {
        findFmAssessmentByID(req.session.clientID, req.params.assessmentID, function (err, assessments) {
            if (err) {
                logger.error("Error occured during getFmAssessmentByID for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                var assessment = assessments[0];
                res.status(200).json(assessment);
            }
        })
    },

    getAllParticipantAssessments: function (req, res) {
        var dataTableParams = JSON.parse(req.params.draw);
        var matchOBJ = {};
        var coulmnFilterData = [];
        var searchFilterData = [];

        //To generate match condotion for column filter search
        dataTableParams.columns.forEach(function (column) {
            var tempOBJ = {};
            if (column.name && column.search.value) {
                tempOBJ[column.name] = {
                    "$regex": column.search.value.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&'),
                    "$options": "i"
                }
                coulmnFilterData.push(tempOBJ);
            }
            tempOBJ = {};
            if (column.name && dataTableParams.search.value && dataTableParams.search.value != 'NULL') {
                tempOBJ[column.name] = {
                    "$regex": dataTableParams.search.value.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&'),
                    "$options": "i"
                };
                searchFilterData.push(tempOBJ);
            }
        });
        if (!_.isEmpty(searchFilterData)) {
            matchOBJ["$or"] = searchFilterData;
        }
        if (!_.isEmpty(coulmnFilterData)) {
            matchOBJ["$and"] = coulmnFilterData;
        }
        if (req.params.isExcel == 'false') {
            async.waterfall([
                function (getAssessments) {
                    getAssessmentsInfo(req.matchCondObj, matchOBJ, dataTableParams, false, function (err, data) {
                        if (err) {
                            logger.error("Error on getAllParticipantAssessments IF - excel is false block  for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                            getAssessments(err, null);
                        } else {
                            var out = {
                                "draw": dataTableParams.draw,
                                "data": data,
                                "recordsTotal": 0,
                                "recordsFiltered": 0
                            };
                            if (!_.isEmpty(data)) {
                                out.recordsTotal = data[0].records || 0;
                                out.recordsFiltered = data[0].recordsFiltered || 0;
                            }
                            res.status(200).json(out);
                        }
                    });
                }
            ], function (err, result) {
                if (err) {
                    res.status(400).json({message: "Something went wrong"});
                }
            });
        } else {
            getAssessmentsInfo(req.matchCondObj, matchOBJ, dataTableParams, true, function (err, data) {
                if (err) {
                    logger.error("Error on getAllParticipantAssessments ELSE - excel is true block  for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                    res.status(400).json({message: "Something went wrong"});
                } else {
                    res.status(200).json({
                        data: data, header: {
                            firstname: "First Name",
                            lastname: "Last Name",
                            type: "Type",
                            status: "Status",
                            created: "Created Date",
                            updated: "Updated Date",
                        }
                    });
                }
            });
        }
    },

    getAssessmentByID: function (req, res) {

        findAssessmentByID(req.session.clientID, req.params.assessmentID, function (err, assessments) {
            if (err) {
                logger.error("Error occured during getAssessmentByID for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                Participant.findOne({"assessments._id": mongoose.Types.ObjectId(req.params.assessmentID)}, {
                    "_id": 0,
                    "firstname": 1,
                    "lastname": 1,
                    "assessments.$": true
                }).exec(function (err, participant) {
                    if (err) {
                        logger.error("Error occured during getAssessmentByID to find participant details for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                        return res.status(400).send({
                            message: errorHandler.getErrorMessage(err)
                        });
                    } else {
                        if (participant) {
                            var assessment = {};
                            assessment._id = req.params.assessmentID;
                            assessment.category = assessments;
                            assessment.status = participant.assessments[0].status;
                            assessment.hasPrevCurrent = participant.assessments[0].hasPrevCurrent;
                            assessment.type = participant.assessments[0].type;
                            assessment.firstname = participant.firstname;
                            assessment.lastname = participant.lastname;
                            assessment.created = participant.assessments[0].created;
                            assessment.updated = participant.assessments[0].updated;
                            res.status(200).json(assessment);
                        } else {
                            res.status(404).json({"message": "ID_NOT_FOUND"});
                        }
                    }
                });
            }
        })
    },

    updateAssessment: function (req, res) {

        if (!_.isEmpty(req.body)) {
            async.waterfall([
                function (updateAssess) {
                    var possiblePoints = 0,
                        answerPoints = 0;
                    var bodydata = [];
                    bodydata = req.body.questions.category;
                    var results = [];
                    _.forEach(bodydata, function (category) {
                        _.forEach(category.questions, function (addcategory) {
                            var questions = new Questions(addcategory);
                            questions.category = category.category;
                            questions.categoryInfo = category.categoryInfo ? category.categoryInfo[0] : [];
                            _.forEach(addcategory.answer, function (addanswers) {
                                var answers = new Answers(addanswers);
                                questions.answers.push(answers);
                                if (req.body.status === 'Completed') {
                                    if (answers.value > 0) {
                                        switch (questions.questionType) {
                                            case 'checkbox':
                                                possiblePoints = possiblePoints + answers.value;
                                                break;
                                            case 'radiobutton':
                                                possiblePoints = (answers.value > possiblePoints) ? answers.value : possiblePoints;
                                                break;
                                            default:
                                                possiblePoints = answers.value;
                                        }
                                    }
                                    if (answers.answered) {
                                        answerPoints = answerPoints + answers.value;
                                    }
                                }
                            });
                            questions.possiblePoints = possiblePoints;
                            questions.answerPoints = answerPoints;
                            possiblePoints = 0;
                            answerPoints = 0;
                            results.push(questions);
                        });
                    });
                    var newassessment = {
                        updated: new Date(),
                        updatedBy: req.session.userID,
                        status: req.body.status,
                        hasPrevCurrent: req.body.hasPrevCurrent,
                        results: results
                    };
                    var updateAssessment = new Assessment(newassessment);
                    Participant.findOneAndUpdate({"assessments._id": mongoose.Types.ObjectId(req.params.assessmentID)}, {
                        $set: {
                            "updated": new Date(),
                            "updatedBy": req.session.userID,
                            "assessments.$.results": updateAssessment.results,
                            "assessments.$.status": updateAssessment.status,
                            "assessments.$.hasPrevCurrent": updateAssessment.hasPrevCurrent,
                            "assessments.$.updated": updateAssessment.updated,
                            "assessments.$.updatedBy": updateAssessment.updatedBy
                        }
                    }, function (err, assessment) {
                        if (err) {
                            logger.error("Error occured during updateAssessment for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                            updateAssess("Unable to update assessment");
                        } else {
                            Activity.log(req.session.clientID, req.session.userID, assessment._id, req.params.assessmentID, 'Client', 'Assessment', 'updated');
                            if ((req.body.questions.type == 'uricaAssessment' || req.body.questions.type == 'clientperiodicalprogress') && (req.body.status == 'Completed')) {
                                updateAssess(null, req.params.assessmentID, req.body.questions.type);
                            } else {
                                res.status(200).json({"message": "success"});
                            }
                        }
                    });
                },
                function (assessmentID, assessmentType, uricaCalc) {
                    if (assessmentType == "uricaAssessment") {
                        uricaCalculation(assessmentID, function (err, avgUricaResult) {
                            if (err) {
                                logger.error("Error on updateAssessment inside calculation of URICA for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                                uricaCalc("Unable to calculate Readiness for Change");
                            } else {
                                res.status(200).json(avgUricaResult);
                            }
                        });
                    } else {
                        uricaCalc(null, assessmentID, assessmentType);
                    }
                },
                function (assessmentID, assessmentType, cppaCalc) {
                    cppaCalculation(assessmentID, function (err, cppa) {
                        if (err) {
                            logger.error("Error on updateAssessment inside calculation of CPPA for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                            cppaCalc("Unable to calculate Readiness for Change");
                        } else {
                            res.status(200).json(cppa);
                        }
                    });
                }
            ], function (err, result) {
                if (err) {
                    res.status(400).send({message: err});
                } else {
                    res.status(200).json({"message": "success"});
                }
            });
        }
    },

    updateFinalAssessment: function (req, res) {
        if (!_.isEmpty(req.body)) {
            var updateFinalAssessment = req.body;
            Finalmeasures.findOneAndUpdate({"finalMeasures._id": mongoose.Types.ObjectId(req.params.assessmentID)}, {
                $set: {
                    "finalMeasures.$.results": updateFinalAssessment.finalMeasures,
                    "finalMeasures.$.status": updateFinalAssessment.status,
                    "finalMeasures.$.updated": new Date(),
                    "finalMeasures.$.updatedBy": req.session.userID
                }
            }, function (err, assessment) {
                if (err) {
                    logger.error("Error occured during updateFinalAssessment for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                    res.status(400).json({"message": "failed"});
                } else {
                    Activity.log(req.session.clientID, req.session.userID, assessment._id, req.params.assessmentID, 'Client', 'Assessment', 'updated');
                    res.status(200).json({"message": "success"});
                }
            });
        } else {
            res.status(400).json({"message": "failed"});
        }
    },

    deleteFinalAssessment: function (req, res) {
        Finalmeasures.findOneAndUpdate({"finalMeasures._id": req.params.assessmentID}, {$pull: {"finalMeasures": {"_id": req.params.assessmentID}}}, function (err, data) {
            if (err) {
                logger.error('Error at deleteFinalAssessment for clientID ' + req.session.clientID + ' and assessment id ' + req.params.assessmentID + ' ' + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                if (data.finalMeasures.length <= 1) {
                    Finalmeasures.remove({"_id": mongoose.Types.ObjectId(data._id)}, function (err, result) {
                        Activity.log(req.session.clientID, req.session.userID, data.participantID, req.params.assessmentID, 'Client', 'Assessment', 'deleted');
                        res.status(200).json({message: "success"});
                    });
                } else {
                    Activity.log(req.session.clientID, req.session.userID, data.participantID, req.params.assessmentID, 'Client', 'Assessment', 'deleted');
                    res.status(200).json({message: "success"});
                }
            }
        });
    },

    deleteAssessment: function (req, res) {
        Participant.findOneAndUpdate({"assessments._id": req.params.assessmentID}, {
            $set: {
                "updated": new Date(),
                updatedBy: req.session.userID
            }, $pull: {"assessments": {"_id": req.params.assessmentID}}
        }, function (err, participant) {
            if (err) {
                logger.error('Error at deleteAssessment for clientID ' + req.session.clientID + ' and assessment id ' + req.params.assessmentID + ' ' + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                Activity.log(req.session.clientID, req.session.userID, participant._id, req.params.assessmentID, 'Client', 'Assessment', 'deleted');
                res.status(200).json({message: "success"});
            }
        });
    },

    uploadFormTmpt: function (req, res) {
        var upload = multer({dest: './documents/' + req.params.category + '/'}).single('document');
        upload(req, res, function (err) {
            if (err) {
                logger.error('Error at upload file templates for clientID ' + req.session.clientID + ' and error : ' + JSON.stringify(err));
                return res.status(400).json({message: "File templates upload error'"});
            }

            if (req.file && req.file.filename) {
                var document = DocumentMapping();
                document.category = req.params.category;
                /*document.participantID = req.params.participantID;*/
                document.clientID = req.session.clientID;
                document.fileName = req.body.fileName;
                document.originFileName = req.file.originalname;
                document.fileID = req.file.filename;
                document.fileType = req.file.mimetype;
                document.createdBy = req.session.userID;
                document.created = new Date();

                document.save(function (err) {
                    if (err) {
                        logger.error('Error at save file templates upload for clientID ' + req.session.clientID + ' and error : ' + JSON.stringify(err));
                        res.status(400).json({message: 'File templates upload failed'});
                    } else {
                        res.status(200).json({message: 'success'});
                    }
                })
            } else {
                logger.error('Error at file templates upload for clientID ' + req.session.clientID + ' and error : document not found');
                res.status(400).json({message: 'File templates upload error'});
            }
        });
    },

    getFormTmpts: function (req, res) {
        var query = {
            clientID: mongoose.Types.ObjectId(req.session.clientID),
            category: req.params.category
        };

        var project = {
            fileID: 1,
            fileName: 1,
            created: 1,
            createdBy: 1
        }

        DocumentMapping.find(query, project).populate('createdBy displayName').exec(function (err, docs) {
            if (err) {
                logger.error('Error during get form templates for clientID ' + req.session.clientID + ' and error :' + JSON.stringify(err));
                res.status(400).json({message: 'something went wrong'});
            } else {
                if (_.isEmpty(docs)) {
                    res.status(200).json([]);
                } else {
                    var arr = [];
                    _.forEach(docs, function (el, index) {
                        var dt = {};
                        dt._id = el._id;
                        dt.fileName = el.fileName;
                        dt.created = el.created;
                        dt.createdBy = el.createdBy.displayName;
                        //dt.fileURL = path.resolve('./documents/residential_info/'+el.fileID);
                        arr.push(dt);

                        if (index == docs.length - 1) {
                            res.status(200).json(arr);
                        }
                    })
                }

            }
        })
    },

    deleteFormTmpt: function (req, res) {

        DocumentMapping.findById(mongoose.Types.ObjectId(req.params.docID), function (err, doc) {
            if (err) {
                logger.error('Error during delete form templates for clientID ' + req.session.clientID + ' and error :' + JSON.stringify(err));
                res.status(400).json({message: 'Unable to delete the document'});
            } else {
                if (!_.isEmpty(doc)) {

                    var docPath = './documents/' + doc.category + '/' + doc.fileID;

                    DocumentMapping.remove({_id: mongoose.Types.ObjectId(doc._id)}, function (err) {
                        if (err) {
                            logger.error('Error during delete form templates for clientID ' + req.session.clientID + ' and error :' + JSON.stringify(err));
                            res.status(400).json({message: 'Unable to delete the document'});
                        } else {
                            res.status(200).json({message: 'success'});
                            //delete the file from the directory
                            fs.unlink(path.resolve(docPath), function (err) {
                                if (err) {
                                    logger.error('Error during delete form templates for clientID ' + req.session.clientID + ' and error : Unable to delete file from the folder ' + JSON.stringify(err));
                                }
                            });
                        }
                    });
                } else {
                    logger.error('Error during delete form templates for clientID ' + req.session.clientID + ' and error : document not found');
                    res.status(400).json({message: 'Unable to delete the document'});
                }
            }
        });
    },

    getAssessmentDates: function (req, res) {

        var condObj = {};
        if (req.params.type === 'All') {
            condObj = {
                $and: [{$eq: ["$$assmnt.status", "Completed"]}, {$ne: ["$$assmnt.type", "fatherhoodPreAssessment"]},
                    {$ne: ["$$assmnt.type", "fatherhoodPostAssessment"]}, {$ne: ["$$assmnt.type", "motherhoodPreAssessment"]},
                    {$ne: ["$$assmnt.type", "motherhoodPostAssessment"]}, {$ne: ["$$assmnt.type", "uricaAssessment"]}, {$ne: ["$$assmnt.type", "clientperiodicalprogress"]},{$ne: ["$$assmnt.type", "ace"]}]
            };
        } else {
            condObj = {$and: [{$eq: ["$$assmnt.status", "Completed"]}, {$eq: ["$$assmnt.type", req.params.type]}]};
        }

        Participant.aggregate([
            {
                $match: {
                    "clientID": mongoose.Types.ObjectId(req.session.clientID),
                    "_id": mongoose.Types.ObjectId(req.params.participantID)
                }
            },
            {
                $project: {
                    firstname: 1,
                    lastname: 1,
                    assessment: {
                        $filter: {
                            input: "$assessments",
                            as: "assmnt",
                            cond: condObj
                        }
                    }
                }
            },
            {
                $unwind: "$assessment"
            },
            {
                $sort: {
                    "assessment.updated": -1
                }
            },
            {
                $group: {
                    _id: {category: "$assessment.type"},
                    dates: {
                        $push:
                            {
                                _id: "$assessment._id",
                                date: "$assessment.updated"
                            }
                    }
                }
            }
        ]).exec(function (err, dates) {
            if (err) {
                logger.error("Error occured during getAssessmentDates for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                res.status(400).json(err);
            } else {
                _.forEach(dates, function (ass) {
                    _.forEach(ass.dates, function (dateObj) {
                        dateObj.date = moment(new Date(dateObj.date)).local().format('MM-DD-YYYY HH:mm');
                    });
                });
                res.status(200).json(dates);
            }
        })
    },

    getUricaScore: function (req, res) {
        if (req.params.assessmentID) {
            async.waterfall([
                function getUricaCalc(uricaCalc) {
                    uricaCalculation(req.params.assessmentID, function (err, avgUricaResult) {
                        uricaCalc(err, avgUricaResult);
                    });
                },
                function uricaQuestAns(avgUricaResult, getUricaQuestAns) {
                    findAssessmentByID(req.session.clientID, req.params.assessmentID, function (err, assessments) {
                        getUricaQuestAns(err, {avgUricaResult: avgUricaResult, assessments: assessments});
                    })
                }
            ], function (err, result) {
                if (err) {
                    logger.error("Error on getUricaScore calculation of RCCC for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                    res.status(400).json({message: "Unable to calculate Readiness for Change"});
                } else {
                    var urica = {
                        uricaAnalysis: [],
                        uricaQuestAns: [],
                        avg: 0
                    };
                    if (!_.isEmpty(result)) {
                        urica.uricaQuestAns = result.assessments ? result.assessments : [];
                        if (!_.isEmpty(result.avgUricaResult)) {
                            urica.uricaAnalysis = result.avgUricaResult.uricaAnalysis ? result.avgUricaResult.uricaAnalysis : [];
                            urica.avg = result.avgUricaResult.avg;
                            urica.firstname = result.avgUricaResult.firstname;
                            urica.lastname = result.avgUricaResult.lastname;
                            urica.birthdate = result.avgUricaResult.birthdate;
                            urica.assessmentDate = result.avgUricaResult.assessmentDate;
                            urica.user = result.avgUricaResult.user;
                            urica.assessmentID = result.avgUricaResult.assessmentID;
                        }
                    }
                    res.status(200).json(urica);
                }
            })
        } else {
            res.status(400).json({message: "Invalid data"});
        }
    },

    getUricaScorePdf: function (req, res) {
        if (req.params.assessmentID) {
            async.waterfall([
                function getUricaCalc(uricaCalc) {
                    uricaCalculation(req.params.assessmentID, function (err, avgUricaResult) {
                        uricaCalc(err, avgUricaResult);
                    });
                },
                function uricaQuestAns(avgUricaResult, getUricaQuestAns) {
                    findAssessmentByID(req.session.clientID, req.params.assessmentID, function (err, assessments) {
                        getUricaQuestAns(err, {avgUricaResult: avgUricaResult, assessments: assessments});
                    })
                },
                function (result, createUricaPdf) {
                    var urica = {
                        uricaAnalysis: [],
                        uricaQuestAns: [],
                        avg: 0
                    };
                    if (!_.isEmpty(result)) {
                        urica.uricaQuestAns = result.assessments ? result.assessments : [];
                        if (!_.isEmpty(result.avgUricaResult)) {
                            urica.uricaAnalysis = result.avgUricaResult.uricaAnalysis ? result.avgUricaResult.uricaAnalysis : [];
                            urica.avg = result.avgUricaResult.avg;
                            urica.firstname = result.avgUricaResult.firstname;
                            urica.lastname = result.avgUricaResult.lastname;
                            urica.birthdate = result.avgUricaResult.birthdate;
                            urica.assessmentDate = result.avgUricaResult.assessmentDate;
                            urica.user = result.avgUricaResult.user;
                        }
                    }

                    generatePDF(urica, 'urica', req.session.clientID, req.session.userID, 'urica-analysis', function (err, data) {
                        createUricaPdf(err, result);
                    })
                }
            ], function (err, result) {
                if (err) {
                    logger.error("Error on getUricaScorePdf calculation of RCCC for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                    res.status(400).json({message: "failed"});
                } else {
                    res.status(200).json({message: "created"});
                }
            })
        } else {
            res.status(400).json({message: "Invalid data"});
        }
    },

    getFinalMeasurePdf: function (req, res) {
        Finalmeasures.aggregate(
            [
                {
                    $unwind: {
                        path: "$finalMeasures",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $match: {
                        "clientID": mongoose.Types.ObjectId(req.session.clientID),
                        "finalMeasures._id": mongoose.Types.ObjectId(req.params.assessmentID)
                    }
                },
                {
                    $lookup: {
                        from: "participants",
                        localField: "participantID",
                        foreignField: "_id",
                        as: "participant"
                    }
                },
                {
                    $unwind: {
                        path: "$participant",
                        preserveNullAndEmptyArrays: true
                    }
                },
                {
                    $project: {
                        "assessments": {
                            "finalMeasures": "$finalMeasures.results",
                            "created": {$dateToString: {format: "%m-%d-%Y", date: "$finalMeasures.created"}},
                            "updated": {$dateToString: {format: "%m-%d-%Y", date: "$finalMeasures.updated"}}
                        },
                        "status": "$finalMeasures.status",
                        "type": "$type",
                        "firstname": "$participant.firstname",
                        "lastname": "$participant.lastname",
                        "isActive": "$participant.isActive"
                    }
                }
            ]).exec(function (err, data) {
            generatePDF(data[0], 'finalmeasure', req.session.clientID, req.session.userID, 'finalmeasure', function (err, data) {
                if (err) {
                    logger.error("Error on getfinalmeasurePdf for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                    res.status(400).json({message: "failed"});
                } else {
                    res.status(200).json({message: "created"});
                }
            })
        });

    },

    getCPPAScore: function (req, res) {
        if (req.params.assessmentID) {
            cppaCalculation(req.params.assessmentID, function (err, cppa) {
                if (err) {
                    logger.error("Error on getCPPAScore inside calculation of CPPA for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                    res.status(400).json({message: "Something went wrong"});
                } else {
                    res.status(200).json(cppa);
                }
            });
        } else {
            res.status(400).json({message: "Invalid data"});
        }
    },

    getCppaProgression: function (req, res) {
        Participant.aggregate(
            [
                {
                    $match: {
                        "_id": mongoose.Types.ObjectId(req.params.participantID)
                    }
                },
                {
                    $unwind: {
                        path: "$assessments"
                    }
                },
                {
                    $match: {
                        "assessments.type": 'clientperiodicalprogress', "assessments.status": "Completed"
                    }
                },
                {
                    $sort: {
                        "assessments.updated": -1
                    }
                },
                {
                    $limit: 5
                },
                {
                    $unwind: {
                        path: "$assessments.results"
                    }
                },
                {
                    $project: {
                        firstname: 1,
                        lastname: 1,
                        assessments: {
                            _id: 1,
                            updated: 1,
                            results: {
                                order: 1,
                                question: 1,
                                specialCategory: 1,
                                answers: {
                                    $filter: {
                                        input: "$assessments.results.answers",
                                        as: "answer",
                                        cond: {$eq: ["$$answer.answered", true]}
                                    }
                                }
                            }
                        }
                    }
                },
                {
                    $unwind: {
                        path: "$assessments.results.answers"
                    }
                },
                {
                    $group: {
                        _id: {order: "$assessments.results.order", category: "$assessments.results.specialCategory"},
                        date: {
                            $push: {$dateToString: {format: "%m-%d-%Y", date: "$assessments.updated"}}
                        },
                        data1: {
                            $push: {
                                name: "$assessments.results.question",
                                y: "$assessments.results.answers.value"
                            }
                        }
                    }
                },
                {
                    $group: {
                        _id: "$_id.category",
                        createdDate: {$first: "$date"},
                        info: {
                            $push: {
                                name: "$_id.order",
                                data: "$data1"
                            }
                        }
                    }
                },
                {
                    $project: {
                        category: "$_id",
                        createdDate: 1,
                        info: 1
                    }
                }
            ]).exec(function (err, results) {
            if (err) {
                logger.error("Error on getAssessment Graph for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                if (!_.isEmpty(results)) {
                    res.status(200).json(results);
                } else {
                    logger.error("Getting questions to assessments for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                    res.status(400).json({"message": "Assessment questions not available"});
                }
            }
        })
    },

    getPrograms: function (req, res) {
        var clientID = req.session.clientID;
        var type = 'clientperiodicalprogress';
        var findPrograms = {'clientID': mongoose.Types.ObjectId(clientID), 'type': type};
        AssessmentQuestions.find(findPrograms, {
            "_id": 0,
            question: 1,
            order: 1
        }).sort('order').exec().then(function (value) {
            res.json(value);
        }).catch(function (reason) {
            logger.error("Error on getPrograms for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
            return res.status(400).send({
                message: errorHandler.getErrorMessage(err)
            });
        });
    },

    getCPPAParticipants: function (req, res) {
        req.matchCondObj["assessments.type"] = "clientperiodicalprogress";
        req.matchCondObj["assessments.status"] = "Completed";
        Participant.find(req.matchCondObj, {firstname: 1, lastname: 1, birthdate: 1}).exec(function (err, prcntInfo) {
            if (err || !prcntInfo) {
                logger.error('Error at getCPPAParticipants for clientID ' + req.session.clientID + ' error: ' + JSON.stringify(err));
                res.status(400).json({message: 'Something went wrong'});
            } else {
                res.status(200).json(prcntInfo);
            }
        });
    },

    getPdfDocDownload: function (req, res) {
        const participantIDs = req.body.participantIDs;
        const clientID = req.session.clientID;
        generateParticipantPDFs(clientID, participantIDs)
            .then(function(participantPDFs) {
                res.status(200).json(participantPDFs);
            })
            .catch(err => {
                console.error('Error:', err);
                logger.error('Error at getPdfDocDownload for clientID ' + req.session.clientID + ' error: ' + JSON.stringify(err));
                res.status(400).json({message: 'Something went wrong'});
            });

    },

    getAceScoreOrPdf: function (req, res) {
        if (req.params.assessmentID) {
            async.waterfall([
                function getAceCalc(aceCalc) {
                   aceCalculation(req.params.assessmentID, function (err, avgACEResult) {
                       aceCalc(err, avgACEResult);
                    });
                },
                function getACEQuestAns(avgACEResult, ACEQuestAns) {
                    findAceAssessmentByID(req.session.clientID, req.params.assessmentID, function (err, assessments) {
                        ACEQuestAns(err, {avgACEResult: avgACEResult, assessments: assessments});
                    })
                },
                function (result, createACEPdf) {
                    var ace = {
                        aceAnalysis: [],
                        aceQuestAns: [],
                    };
                    if (!_.isEmpty(result)) {
                        ace.aceQuestAns = result.assessments ? result.assessments : [];
                        if (!_.isEmpty(result.avgACEResult)) {
                            ace.aceAnalysis = result.avgACEResult.aceAnalysis ? result.avgACEResult.aceAnalysis : [];
                            ace.firstname = result.avgACEResult.firstname;
                            ace.lastname = result.avgACEResult.lastname;
                            ace.birthdate = result.avgACEResult.birthdate;
                            ace.assessmentDate = result.avgACEResult.assessmentDate;
                            ace.user = result.avgACEResult.user;
                            ace.assessmentID = result.avgACEResult.assessmentID;
                        }
                    }
                    if(req.params.type == "acePdf"){
                        generatePDF(ace, 'ace', req.session.clientID, req.session.userID, 'ace-analysis', function (err, data) {
                            createACEPdf(err, result);
                        })
                    }else{
                        res.status(200).json(ace);
                    }
                }
            ], function (err, result) {
                if (err) {
                    logger.error("Error on getACEScoreOrPdf calculation  for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                    res.status(400).json({message: "failed"});
                } else {
                    res.status(200).json({message: "created"});
                }
            })
        } else {
            res.status(400).json({message: "Invalid data"});
        }
    },

    updateArchiveAssessment: function (req, res) {
        if(req.body.assessmentType == 'Final Measures'){
            Finalmeasures.findOneAndUpdate({"finalMeasures._id": mongoose.Types.ObjectId(req.body.assessmentID)}, {
                $set: {
                    "finalMeasures.$.archive": req.body.archive,
                    "finalMeasures.$.updated": new Date(),
                    "finalMeasures.$.updatedBy": req.session.userID
                }
            }, function (err, assessment) {
                if (err) {
                    logger.error("Error occured during updateArchiveAssessment for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                    return res.status(400).send({message: errorHandler.getErrorMessage(err)});
                } else {
                    Activity.log(req.session.clientID, req.session.userID, assessment._id, req.body.assessmentID, 'Client', 'Assessment', 'archiveUpdated');
                    if(req.body.archive == 'true'){
                        res.status(200).json({"message": "Archived successfully"});
                    }else{
                        res.status(200).json({"message": "Undo archive successfully"});
                    }
                }
            });
        }else{
            Participant.findOneAndUpdate({"assessments._id": mongoose.Types.ObjectId(req.body.assessmentID)}, {
                $set: {
                    "updated": new Date(),
                    "updatedBy": req.session.userID,
                    "assessments.$.archive": req.body.archive,
                    "assessments.$.updated": new Date(),
                    "assessments.$.updatedBy": req.session.userID
                }
            }, function (err, assessment) {
                if (err) {
                    logger.error("Error occured during updateArchiveAssessment for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                    return res.status(400).send({message: errorHandler.getErrorMessage(err)});
                } else {
                    Activity.log(req.session.clientID, req.session.userID, assessment._id, req.body.assessmentID, 'Client', 'Assessment', 'archiveUpdated');
                    if(req.body.archive == 'true'){
                        res.status(200).json({"message": "Archived successfully"});
                    }else{
                        res.status(200).json({"message": "Undo archive successfully"});
                    }
                }
            });
        }
    }
};

function uricaCalculation(assessmentID, callback) {
    Participant.aggregate([
        {
            $match: {
                "assessments._id": mongoose.Types.ObjectId(assessmentID)
            }
        },
        {
            $project: {
                firstname: 1,
                lastname: 1,
                birthdate: 1,
                assessments: {
                    $filter: {
                        input: "$assessments",
                        as: "assess",
                        cond: {$and: [{$eq: ["$$assess._id", mongoose.Types.ObjectId(assessmentID)]}, {$eq: ["$$assess.type", "uricaAssessment"]}, {$eq: ["$$assess.status", "Completed"]}]}
                    }
                }
            }
        },
        {
            $unwind: "$assessments"
        },
        {
            $unwind: "$assessments.results"
        },
        {
            $sort: {"assessments.results.order": 1}
        },
        {
            $match: {
                "assessments.results.specialCategory": {$exists: true}
            }
        },
        {
            $project: {
                firstname: 1,
                lastname: 1,
                birthdate: 1,
                assessmentDate: "$assessments.updated",
                assessmentUser: "$assessments.updatedBy",
                assessments: {
                    _id: 1,
                    status: 1,
                    type: 1,
                    results: {
                        order: 1,
                        category: 1,
                        specialCategory: 1,
                        possiblePoints: 1,
                        answerPoints: 1,
                        answers:
                            {
                                $filter: {
                                    input: "$assessments.results.answers",
                                    as: "assmnt",
                                    cond: {$eq: ["$$assmnt.answered", true]}
                                }
                            }
                    }
                }
            }
        },
        {
            $group: {
                _id: {
                    category: "$assessments.results.category",
                    specialCategory: "$assessments.results.specialCategory"
                },
                analysis: {
                    $push: {
                        questNo: "$assessments.results.order",
                        ansPoint: "$assessments.results.answerPoints"
                    }
                },
                totAnswerPoints: {$sum: "$assessments.results.answerPoints"},
                cLength: {$sum: 1},
                firstname: {$first: "$firstname"},
                lastname: {$first: "$lastname"},
                birthdate: {$first: "$birthdate"},
                assessmentDate: {$first: "$assessmentDate"},
                assessmentUser: {$first: "$assessmentUser"},
                assessmentID: {$first: "$assessments._id"}
            }
        },
        {
            $group: {
                _id: "$_id.category",
                firstname: {$first: "$firstname"},
                lastname: {$first: "$lastname"},
                birthdate: {$first: "$birthdate"},
                assessmentDate: {$first: "$assessmentDate"},
                assessmentUser: {$first: "$assessmentUser"},
                assessmentID: {$first: "$assessmentID"},
                uricaAnalysis: {
                    $push: {
                        specialCategory: "$_id.specialCategory",
                        analysis: "$analysis",
                        totAnswerPoints: "$totAnswerPoints",
                        cLength: "$cLength"
                    }
                }
            }
        },
        {
            $lookup: {
                "from": "users",
                "localField": "assessmentUser",
                "foreignField": "_id",
                "as": "user"
            }
        },
        {
            $unwind: {
                path: "$user"
            }
        },
        {
            $project: {
                _id: 1,
                firstname: 1,
                lastname: 1,
                birthdate: 1,
                assessmentDate: 1,
                assessmentID: 1,
                user: {$concat: ["$user.firstName", " ", "$user.lastName"]},
                uricaAnalysis: {
                    "$map": {
                        "input": "$uricaAnalysis",
                        "as": "urica",
                        "in": {
                            category: "$$urica.specialCategory",
                            analysis: "$$urica.analysis",
                            totAnswerPoints: "$$urica.totAnswerPoints",
                            cLength: "$$urica.cLength",
                            categoryPer: {$divide: ["$$urica.totAnswerPoints", "$$urica.cLength"]}
                        }
                    }
                }
            }
        }
    ]).exec(function (err, doc) {
        if (err) {
            callback(err, null);
        } else {
            var uricaData = {};
            if (!_.isEmpty(doc)) {
                uricaData = doc[0];
                uricaData.assessmentDate = uricaData.assessmentDate ? moment(new Date(uricaData.assessmentDate)).local().format('MM-DD-YYYY hh:mm A') : '';
            }
            callback(null, uricaData);
        }
    })
}

function generateParticipantPDFs(clientID, participantIDs) {
    const participantPDFPromises = participantIDs.map(participantID => {
        return new Promise((resolve, reject) => {
            Participant.aggregate([
                {$match: {"_id": mongoose.Types.ObjectId(participantID)}},
                {$unwind: "$assessments"},
                {$match: {"assessments.status": "Completed"}},
                {$unwind: "$assessments.results"},
                {
                    $project: {
                        clientName: {$concat: ["$firstname", " ", "$lastname"]},
                        assessments: 1,
                        created: {$dateToString: {format: "%m-%d-%Y", date: "$assessments.created"}}
                    }
                },
                {
                    $group: {
                        _id: {
                            clientName: "$clientName",
                            assessmentID: "$assessments._id",
                            category: "$assessments.results.category",
                            fileType: "$assessments.type",
                            created: "$created",
                            hasPrevCurrent: "$assessments.hasPrevCurrent",
                        },
                        questions: {
                            $push: {
                                _id: "$assessments.results._id",
                                question: "$assessments.results.question",
                                questionType: "$assessments.results.questionType",
                                questionCode: "$assessments.results.questionCode",
                                subquestionCode: "$assessments.results.subquestionCode",
                                order: "$assessments.results.order",
                                needCategory: "$assessments.results.needCategory",
                                needAnalysisReq: "$assessments.results.needAnalysisReq",
                                answer: "$assessments.results.answers"
                            }
                        },
                        count: {$sum: 1}
                    }
                },
                {
                    $sort: {"questions.order": 1}
                },
                {
                    $group: {
                        _id: {clientName: "$_id.clientName", assessmentID: "$_id.assessmentID"},
                        assessments: {
                            $push: {
                                assessmentID: "$_id.assessmentID",
                                questions: "$questions",
                                count: "$count",
                                category: "$_id.category",
                                fileType: "$_id.fileType",
                                hasPrevCurrent: "$_id.hasPrevCurrent",
                                created: "$_id.created"
                            }
                        }
                    }
                },
                {
                    $group: {
                        _id: "$_id.clientName",
                        assessments: {$push: "$assessments"}
                    }
                },
                {
                    $project: {
                        _id: 0,
                        participantID: participantID,
                        clientName: "$_id",
                        assessments: 1
                    }
                }
            ]).exec((err, results) => {
                if (err) {
                    logger.error(`Error processing participant ${participantID}: ${err.message}`);
                    reject(err);
                } else {
                    // Transform results to include participantID
                    const transformedResults = results.map(result => ({
                        participantID: participantID,
                        clientName: result.clientName,
                        assessments: result.assessments
                    }));

                    resolve(transformedResults);
                }
            });
        });
    });

    // Return a promise that resolves when all aggregation promises are resolved
    return Promise.all(participantPDFPromises)
        .then(results => Array.prototype.concat.apply([], results)) // Flatten the array of arrays
        .catch(err => {
            console.error('Error generating participant PDFs:', err);
            throw err; // Rethrow the error to be handled elsewhere
        });
}

function findAssessmentByID(clientID, assessmentID, callback) {
    Participant.aggregate([
        {
            $match: {
                $and: [{"clientID": mongoose.Types.ObjectId(clientID)}, {"assessments._id": mongoose.Types.ObjectId(assessmentID)}]
            }
        },
        {
            $project: {
                assessments: 1,
                firstname: 1,
                lastname: 1
            }
        },
        {
            $unwind: "$assessments"
        },
        {
            $match: {
                "assessments._id": mongoose.Types.ObjectId(assessmentID)
            }
        },
        {
            $unwind: "$assessments.results"
        },
        {
            $group: {
                _id: {category: "$assessments.results.category"},
                categoryInfo: {
                    $addToSet: "$assessments.results.categoryInfo"
                },
                questions: {
                    $push: {
                        _id: "$assessments.results._id",
                        question: "$assessments.results.question",
                        heading: "$assessments.results.heading",
                        questionType: "$assessments.results.questionType",
                        questionCode: "$assessments.results.questionCode",
                        subquestionCode: "$assessments.results.subquestionCode",
                        order: "$assessments.results.order",
                        needCategory: "$assessments.results.needCategory",
                        specialCategory: "$assessments.results.specialCategory",
                        needAnalysisReq: "$assessments.results.needAnalysisReq",
                        rnrSkip: "$assessments.results.rnrSkip",
                        answer: "$assessments.results.answers"
                    }
                },
                count: {$sum: 1}
            }
        },
        {
            $sort: {"questions.order": 1}
        },
        {
            $project: {
                category: "$_id.category",
                categoryInfo: 1,
                questions: 1,
                count: 1,
                _id: 0
            }
        }
    ]).exec(function (err, assessments) {
        callback(err, assessments);
    });
}

function findFmAssessmentByID(clientID, assessmentID, callback) {
    Finalmeasures.aggregate(
        [
            {
                $match: {
                    "clientID": mongoose.Types.ObjectId(clientID),
                    "finalMeasures._id": mongoose.Types.ObjectId(assessmentID)
                }
            },
            {
                $unwind: {
                    path: "$finalMeasures",
                    preserveNullAndEmptyArrays: false // optional
                }
            },
            {
                $match: {
                    "finalMeasures._id": mongoose.Types.ObjectId(assessmentID)
                }
            },
            {
                $lookup:
                    {
                        from: "participants",
                        localField: "participantID",
                        foreignField: "_id",
                        as: "participant"
                    }
            },
            {
                $unwind: {
                    path: "$participant",
                    preserveNullAndEmptyArrays: false // optional
                }
            },
            {
                $project: {
                    _id: 1,
                    type: 1,
                    status: "$finalMeasures.status",
                    finalMeasuresID: "$finalMeasures._id",
                    finalMeasures: "$finalMeasures.results",
                    firstname: "$participant.firstname",
                    lastname: "$participant.lastname"
                }
            }
        ]
    ).exec(function (err, assessments) {
        callback(err, assessments);
    });
}

function generatePDF(data, templatePath, clientID, userID, fileName, callback) {
    var pageSize = 'A4';
    var temp = {};
    temp.arr = data;
    temp.moment = moment;
    var template = new EmailTemplate(path.join(templatesDir, templatePath));
    template.render(temp, function (err, results) {
        if (err) {
            logger.error("Error occurred in generatePDF -" + templatePath + " for ClientID- " + clientID + " and UserID- " + userID + " Stack" + JSON.stringify(err));
            callback(err, null);
        } else {
            var options = {
                format: pageSize,
                "header": {
                    "height": "14mm"
                },
                "footer": {
                    "height": "14mm",
                    "contents": '<div id="pageFooter" style="text-align: center;font-size: 10px; font-style: italic">www.reentrysoftware.com</div>'
                }
            };
            pdf.create(results.html, options).toFile(path.resolve('./reports/' + fileName + '-' + clientID + '.pdf'), function (err, pdfStream) {
                if (err) {
                    logger.error("Error occurred in generatePDF -" + templatePath + " for ClientID- " + clientID + " and UserID- " + userID + " Stack" + JSON.stringify(err));
                    callback(err, null);
                } else {
                    callback(null, {message: "created"});
                }
            });
        }
    });
}

function cppaCalculation(assessmentID, callback) {
    var commonQueryStages = [
        {
            $match: {
                "assessments._id": mongoose.Types.ObjectId(assessmentID)
            }
        },
        {
            $project: {
                firstname: 1,
                lastname: 1,
                birthdate: 1,
                assessments: {
                    $filter: {
                        input: "$assessments",
                        as: "assess",
                        cond: {$and: [{$eq: ["$$assess._id", mongoose.Types.ObjectId(assessmentID)]}, {$eq: ["$$assess.type", "clientperiodicalprogress"]}, {$eq: ["$$assess.status", "Completed"]}]}
                    }
                }
            }
        },
        {
            $unwind: "$assessments"
        },
        {
            $unwind: "$assessments.results"
        },
        {
            $project: {
                firstname: 1,
                lastname: 1,
                birthdate: 1,
                assessmentDate: "$assessments.updated",
                assessmentUser: "$assessments.updatedBy",
                assessments: {
                    _id: 1,
                    status: 1,
                    type: 1,
                    results: {
                        order: 1,
                        category: 1,
                        question: 1,
                        answers:
                            {
                                $filter: {
                                    input: "$assessments.results.answers",
                                    as: "assmnt",
                                    cond: {$eq: ["$$assmnt.answered", true]}
                                }
                            }
                    }
                }
            }
        },
        {
            $unwind: {
                path: "$assessments.results.answers",
                preserveNullAndEmptyArrays: true // optional
            }
        },
        {
            $sort: {"assessments.results.answers.value": 1}
        },
    ];
    async.parallel({
        cppaQuestion: function (callback) {
            var questionsQuery = [{
                $group: {
                    _id: "$_id",
                    firstname: {$first: "$firstname"},
                    lastname: {$first: "$lastname"},
                    birthdate: {$first: "$birthdate"},
                    assessmentDate: {$first: "$assessmentDate"},
                    assessmentUser: {$first: "$assessmentUser"},
                    assessmentID: {$first: "$assessments._id"},
                    questions: {
                        $push: {
                            name: "$assessments.results.question",
                            order: "$assessments.results.order",
                            value: "$assessments.results.answers.value",
                            y: {$literal: 3},
                            color: {
                                $cond: {
                                    if: {$eq: ["$assessments.results.answers.value", 1]}, then: "red", else: {
                                        $cond: {
                                            if: {$eq: ["$assessments.results.answers.value", 2]},
                                            then: "orange",
                                            else: {
                                                $cond: {
                                                    if: {$eq: ["$assessments.results.answers.value", 3]},
                                                    then: "yellow",
                                                    else: {
                                                        $cond: {
                                                            if: {$eq: ["$assessments.results.answers.value", 4]},
                                                            then: "lightgreen",
                                                            else: "green"
                                                        }
                                                    }
                                                }
                                            }
                                        }
                                    }
                                }
                            }
                        }
                    }
                }
            },
                {
                    $project: {
                        _id: 1,
                        firstname: 1,
                        lastname: 1,
                        birthdate: 1,
                        assessmentDate: 1,
                        assessmentUser: 1,
                        assessmentID: 1,
                        questions: {
                            $filter: {
                                input: "$questions",
                                as: "assmnt",
                                cond: {$ne: ["$$assmnt.value", 0]}
                            }
                        }
                    }
                },
                {
                    $lookup: {
                        "from": "users",
                        "localField": "assessmentUser",
                        "foreignField": "_id",
                        "as": "user"
                    }
                },
                {
                    $unwind: {
                        path: "$user"
                    }
                },
                {
                    $project: {
                        _id: 1,
                        firstname: 1,
                        lastname: 1,
                        birthdate: 1,
                        assessmentDate: 1,
                        assessmentID: 1,
                        questions: 1,
                        user: {$concat: ["$user.firstName", " ", "$user.lastName"]}
                    }
                }
            ];
            Participant.aggregate(commonQueryStages.concat(questionsQuery)).exec(function (err, cppaQuestions) {
                if (err) {
                    callback(err, null);
                } else {
                    if (!_.isEmpty(cppaQuestions)) {
                        callback(null, {
                            participantID: cppaQuestions[0]._id,
                            firstname: cppaQuestions[0].firstname,
                            lastname: cppaQuestions[0].lastname,
                            birthdate: cppaQuestions[0].birthdate,
                            assessmentDate: moment(new Date(cppaQuestions[0].assessmentDate)).local().format('MM-DD-YYYY hh:mm A'),
                            assessmentID: cppaQuestions[0].assessmentID,
                            questions: cppaQuestions[0].questions || [],
                            user: cppaQuestions[0].user
                        });
                    } else {
                        callback(null, cppaQuestions);
                    }
                }
            });
        },
        cppaScore: function (callback) {
            var questionsQuery = [
                {
                    $match: {"assessments.results.answers.value": {$ne: 0}}
                },
                {
                    $group: {
                        _id: "$assessments.results.answers.value",
                        totalAnswers: {$sum: 1},
                        questions: {
                            $push: "$assessments.results.question"
                        }
                    }
                },
                {
                    $project: {
                        _id: 1,
                        totalAnswers: 1,
                        totalPoints: {$multiply: ["$totalAnswers", "$_id"]},
                        questions: 1
                    }
                },
                {
                    $sort: {
                        _id: 1
                    }
                }
            ];
            Participant.aggregate(commonQueryStages.concat(questionsQuery)).exec(function (err, cppaScore) {
                if (err) {
                    callback(err, null);
                } else {
                    callback(null, cppaScore);
                }
            });
        }
    }, function (err, result) {
        if (err) {
            logger.error("Error occurred during cppaCalculation inside callback by supplierID- " + req.params.supplierID + " for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
            callback(err, null);
        } else {
            if (result) {
                if (result.cppaQuestion.length <= 0) {
                    callback('Data not available', null);
                } else {
                    callback(null, result);
                }
            } else {
                callback('Not Found', null);
            }
        }
    });
}

function getAssessmentsInfo(reqMatchCondObj, matchOBJ, dataTableParams, isExcel, callback) {
    var query = [
        {
            $match: reqMatchCondObj
        },
        {
            $project: {
                _id: 1,
                clientID: 1,
                assessments: {
                    _id: 1,
                    created: 1,
                    updated: 1,
                    type: 1,
                    status: 1,
                    archive: 1
                },
                firstname: 1,
                lastname: 1,
                isActive: 1
            }
        },
        {
            $lookup: {
                from: "finalmeasures",
                localField: "_id",
                foreignField: "participantID",
                as: "finalMeasures"
            }
        },
        {
            $unwind: {
                path: "$finalMeasures",
                preserveNullAndEmptyArrays: true
            }
        },
        {
            $unwind: {
                path: "$finalMeasures.finalMeasures",
                preserveNullAndEmptyArrays: true
            }
        },
        {
            $group: {
                _id: "$_id",
                firstname: {"$first": "$firstname"},
                lastname: {"$first": "$lastname"},
                clientID: {"$first": "$clientID"},
                isActive: {"$first": "$isActive"},
                assessment: {"$first": "$assessments"},
                cjm: {
                    $push: {
                        type: "$finalMeasures.type",
                        _id: "$finalMeasures.finalMeasures._id",
                        created: "$finalMeasures.finalMeasures.created",
                        updated: "$finalMeasures.finalMeasures.updated",
                        status: "$finalMeasures.finalMeasures.status",
                        archive: "$finalMeasures.finalMeasures.archive"
                    }
                }
            }
        },
        {
            $match: {
                $or: [{assessment: {$ne: []}}, {cjm: {$ne: {}}}]
            }
        },
        {
            $project: {
                _id: 1,
                clientID: 1,
                firstname: 1,
                lastname: 1,
                isActive: 1,
                assessments: {$concatArrays: ["$assessment", "$cjm"]}
            }
        },
        {
            $unwind: {
                path: "$assessments",
                preserveNullAndEmptyArrays: true
            }
        },
        {
            $match: {
                $and: [{assessments: {$ne: {}}}, {"assessments.archive": {$ne: true}}]
            }
        },
        {
            $project: {
                _id: 1,
                firstname: 1,
                lastname: 1,
                isActive: 1,
                clientID: 1,
                assessmentID: "$assessments._id",
                created: "$assessments.created",
                updated: "$assessments.updated",
                type: {
                    "$switch": {
                        "branches": [
                            {
                                "case": {"$eq": ["$assessments.type", 'selfassessment']},
                                "then": "Client Self Assessment"
                            },
                            {
                                "case": {"$eq": ["$assessments.type", 'mentalhealth']},
                                "then": "Mental Health"
                            },
                            {
                                "case": {"$eq": ["$assessments.type", 'socialandfamilialInf']},
                                "then": "Social and Familial Influences"
                            },
                            {
                                "case": {"$eq": ["$assessments.type", 'substanceuse']},
                                "then": "Substance Use"
                            },
                            {
                                "case": {"$eq": ["$assessments.type", 'directtraumaassessment']},
                                "then": "Direct Trauma Assessment"
                            },
                            {
                                "case": {"$eq": ["$assessments.type", 'lifestabilizers']},
                                "then": "Life Stabilizers"
                            },
                            {
                                "case": {"$eq": ["$assessments.type", 'cogandbehvlthinking']},
                                "then": "Cognitive and Behavioral Thinking"
                            },
                            {
                                "case": {"$eq": ["$assessments.type", 'fatherhoodPreAssessment']},
                                "then": "Fatherhood Pre-Assessment"
                            },
                            {
                                "case": {"$eq": ["$assessments.type", 'fatherhoodPostAssessment']},
                                "then": "Fatherhood Post-Assessment"
                            },
                            {
                                "case": {"$eq": ["$assessments.type", 'motherhoodPreAssessment']},
                                "then": "Motherhood Pre-Assessment"
                            },
                            {
                                "case": {"$eq": ["$assessments.type", 'motherhoodPostAssessment']},
                                "then": "Motherhood Post-Assessment"
                            },
                            {
                                "case": {"$eq": ["$assessments.type", 'uricaAssessment']},
                                "then": "URICA Scale"
                            },
                            {
                                "case": {"$eq": ["$assessments.type", 'clientperiodicalprogress']},
                                "then": "Client Periodical Progress Assessment"
                            },
                            {
                                "case": {"$eq": ["$assessments.type", 'finalmeasures']},
                                "then": "Final Measures"
                            },
                            {
                                "case": {"$eq": ["$assessments.type", 'ace']},
                                "then": "Adverse Childhood Experience"
                            }
                        ],
                        "default": ""
                    }
                },
                status: "$assessments.status"
            }
        },
        {
            $sort: dataTableParams.sort
        },
        {
            $group: {
                _id: "$clientID",
                "records": {$sum: 1},
                "assessments": {
                    $push: {
                        "_id": "$assessmentID",
                        "firstname": "$firstname",
                        "lastname": "$lastname",
                        "type": "$type",
                        "status": "$status",
                        "updated": "$updated",
                        "created": "$created",
                        "isActive": "$isActive"
                    }
                }
            }
        },
        {
            $unwind: {
                "path": "$assessments",
                "preserveNullAndEmptyArrays": true
            }
        },
        {
            $project: {
                "assessmentID": "$assessments._id",
                "firstname": "$assessments.firstname",
                "lastname": "$assessments.lastname",
                "created": {$dateToString: {format: "%m-%d-%Y", date: "$assessments.created"}},
                "updated": {$dateToString: {format: "%m-%d-%Y", date: "$assessments.updated"}},
                "type": "$assessments.type",
                "status": "$assessments.status",
                "isActive": "$assessments.isActive",
                "clientID": "$_id",
                records: 1
            }
        },
        {
            $match: matchOBJ
        },
        {
            $group: {
                _id: "$clientID",
                "recordsFiltered": {$sum: 1},
                "records": {"$first": "$records"},
                "assessments": {
                    $push: {
                        "_id": "$assessmentID",
                        "firstname": "$firstname",
                        "lastname": "$lastname",
                        "type": "$type",
                        "status": "$status",
                        "updated": "$updated",
                        "created": "$created",
                        "isActive": "$isActive"
                    }
                }
            }
        },
        {
            $unwind: {
                "path": "$assessments",
                "preserveNullAndEmptyArrays": true
            }
        }
    ];
    if (!isExcel) {
        query.push({$limit: dataTableParams.start + dataTableParams.length});
        query.push({$skip: dataTableParams.start});
    }
    query.push({
        $project: {
            "_id": "$assessments._id",
            "firstname": "$assessments.firstname",
            "lastname": "$assessments.lastname",
            "created": "$assessments.created",
            "updated": "$assessments.updated",
            "type": "$assessments.type",
            "status": "$assessments.status",
            "isActive": "$assessments.isActive",
            recordsFiltered: 1,
            records: 1
        }
    });
    Participant.aggregate(query).collation({
        locale: "en",
        caseFirst: "lower"
    }).exec(function (err, data) {
        callback(err, data)
    })
}
function aceCalculation(assessmentID, callback) {

    Participant.aggregate([
            {
                $match: {
                    "assessments._id":mongoose.Types.ObjectId(assessmentID)
                }
            },
            {
                $project: {
                    firstname: 1,
                    lastname: 1,
                    birthdate: 1,
                    assessments: {
                        $filter: {
                            input: "$assessments",
                            as: "assess",
                            cond: {$and: [{$eq: ["$$assess._id", mongoose.Types.ObjectId(assessmentID)]}, {$eq: ["$$assess.type", "ace"]}, {$eq: ["$$assess.status", "Completed"]}]}
                        }
                    }
                }
            },
            {
                $unwind: "$assessments"
            },
            {
                $unwind: "$assessments.results"
            },
            {
                $sort: {"assessments.results.order": 1}
            },
            {
                $project: {
                    firstname: 1,
                    lastname: 1,
                    birthdate: 1,
                    assessmentDate: "$assessments.updated",
                    assessmentUser: "$assessments.updatedBy",
                    assessments: {
                        _id: 1,
                        status: 1,
                        type: 1,
                        results: {
                            order: 1,
                            category: 1,
                            specialCategory: 1,
                            possiblePoints: 1,
                            answerPoints: 1,
                            answers:
                                {
                                    $filter: {
                                        input: "$assessments.results.answers",
                                        as: "assmnt",
                                        cond: {$eq: ["$$assmnt.answered", true]}
                                    }
                                }
                        }
                    }
                }
            },
            {
                $group: {
                    _id: {
                        category: "$assessments.results.category"
                    },
                    analysis: {
                        $push: {
                            questNo: "$assessments.results.order",
                            ansPoint: "$assessments.results.answerPoints"
                        }
                    },
                    totAnswerPoints: {$sum: "$assessments.results.answerPoints"},
                    cLength: {$sum: 1},
                    firstname: {$first: "$firstname"},
                    lastname: {$first: "$lastname"},
                    birthdate: {$first: "$birthdate"},
                    assessmentDate: {$first: "$assessmentDate"},
                    assessmentUser: {$first: "$assessmentUser"},
                    assessmentID: {$first: "$assessments._id"}
                }
            },
            {
                $group: {
                    _id: "$_id.category",
                    firstname: {$first: "$firstname"},
                    lastname: {$first: "$lastname"},
                    birthdate: {$first: "$birthdate"},
                    assessmentDate: {$first: "$assessmentDate"},
                    assessmentUser: {$first: "$assessmentUser"},
                    assessmentID: {$first: "$assessmentID"},
                    aceAnalysis: {
                        $push: {
                            totAnswerPoints: "$totAnswerPoints",
                            cLength: "$cLength"
                        }
                    }
                }
            },
            {
                $lookup: {
                    "from": "users",
                    "localField": "assessmentUser",
                    "foreignField": "_id",
                    "as": "user"
                }
            },
            {
                $unwind: {
                    path: "$user"
                }
            },
            {
                $project: {
                    _id: 1,
                    firstname: 1,
                    lastname: 1,
                    birthdate: 1,
                    assessmentDate: 1,
                    assessmentID: 1,
                    user: {$concat: ["$user.firstName", " ", "$user.lastName"]},
                    aceAnalysis: {
                        "$map": {
                            "input": "$aceAnalysis",
                            "as": "ace",
                            "in": {
                                totAnswerPoints: "$$ace.totAnswerPoints",
                                cLength: "$$ace.cLength",
                                categoryPer: {$divide: ["$$ace.totAnswerPoints", "$$ace.cLength"]}
                            }
                        }
                    }
                }
            }
    ]).exec(function (err, doc) {
        if (err) {
            callback(err, null);
        } else {
            var aceData = {};
            if (!_.isEmpty(doc)) {
                aceData = doc[0];
                aceData.assessmentDate = aceData.assessmentDate ? moment(new Date(aceData.assessmentDate)).local().format('MM-DD-YYYY hh:mm A') : '';
            }

            callback(null, aceData);
        }
    })
}

function findAceAssessmentByID(clientID, assessmentID, callback) {
    Participant.aggregate([
        {
            $match: {
                $and: [{"clientID":mongoose.Types.ObjectId(clientID)}, {"assessments._id": mongoose.Types.ObjectId(assessmentID)}]
            }
        },
        {
            $project: {
                assessments: 1,
                firstname: 1,
                lastname: 1
            }
        },
        {
            $unwind: "$assessments"
        },
        {
            $match: {
                "assessments._id":mongoose.Types.ObjectId(assessmentID)
            }
        },
        {
            $unwind: "$assessments.results"
        },
        {
            $group: {
                _id: {category: "$assessments.results.category"},
                questions: {
                    $push: {
                        _id: "$assessments.results._id",
                        question: "$assessments.results.question",
                        heading: "$assessments.results.heading",
                        questionType: "$assessments.results.questionType",
                        questionCode: "$assessments.results.questionCode",
                        subquestionCode: "$assessments.results.subquestionCode",
                        order: "$assessments.results.order",
                        needCategory: "$assessments.results.needCategory",
                        specialCategory: "$assessments.results.specialCategory",
                        needAnalysisReq: "$assessments.results.needAnalysisReq",
                        rnrSkip: "$assessments.results.rnrSkip",
                        answer: "$assessments.results.answers"
                    }
                },
                count: {$sum: 1}
            }
        },
        {
            $sort: {"questions.order": 1}
        },
        {
            $project: {
                category: "$_id.category",
                categoryInfo: 1,
                questions: 1,
                count: 1,
                _id: 0
            }
        }
    ]).exec(function (err, assessments) {
        callback(err, assessments);
    });
}