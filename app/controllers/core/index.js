var _                   = require('lodash'),
    mailer              = require('../email.server.controller.js'),
    path                = require("path"),
    mongoose            = require('mongoose'),
    Plan                = mongoose.model('Plan'),
    DocumentMapping     = mongoose.model('DocumentMapping'),
    Participant         = mongoose.model('Participant'),
    Assessment          = mongoose.model('Assessment'),
    Questions           = mongoose.model('Questions'),
    Answers             = mongoose.model('Answers'),
    Referral            = mongoose.model('Referral'),
    Activity            = require('../activity.server.controller'),
    logger              = require('../../logger'),
    multer              = require('multer'),
    fs                  = require('fs'),
    async               = require("async"),
    nnrj                = require("../../logger/nnrj_index.js"),
    Participant         = mongoose.model('Participant'),
    Client              = mongoose.model('Client'),
    Race                = mongoose.model('Race'),
    Region              = mongoose.model('Region'),
    MaritalStatus       = mongoose.model('MaritalStatus'),
    NativeLanguage      = mongoose.model('NativeLanguage'),
    Assessment          = mongoose.model('Assessment'),
    Gender              = mongoose.model('Gender'),
    User                = mongoose.model('User'),
    Urinalysis                  = mongoose.model('Urinalysis'),
    Activity            = require('../activity.server.controller'),
    State               = mongoose.model('State'),
    StateBackup         = mongoose.model('StateBackup'),
    Mandatoryfield 				= mongoose.model('MandatoryFields'),
    moment              = require('moment'),
    crypto              = require('crypto');

module.exports = {

    index: function (req, res) {
        res.render('index', {
            user: req.user || null,
            request: req
        });
    },

    contact: function (req, res) {
        //var ip = req.headers['x-forwarded-for'] || req.connection.remoteAddress;
        var mailObj = {};
        mailObj.fromaddress = req.body.name + '<' + req.body.email + '>';
        mailObj.subject = "ReEntry-Enquiry";
        mailObj.organization = req.body.organization;
        mailObj.message = req.body.message;
        mailObj.toaddress = "support@reentrysoftware.com";
        //mailObj.ip = ip;
        mailer.sendEmail("CONTACT_US", mailObj);
        res.json({"status": "success", "message": "Thank you for getting in touch. We received your mail.!"});
    },

    careers: function (req, res) {
        var upload = multer({dest: './careers'}).single('document');
        upload(req, res, function (err) {
            if (err) {
                logger.error('Error at careers error : ' + JSON.stringify(err));
                return res.status(400).json({message: "File templates upload error'"});
            }
            if (req.file && req.file.filename) {
                var mailObj = {};
                mailObj.fromaddress = req.body.name + '<' + req.body.email + '>';
                mailObj.name = req.body.name,
                    mailObj.appliedFor = req.body.appliedFor,
                    mailObj.email = req.body.email,
                    mailObj.subject = "ReEntry-Careers";
                mailObj.message = req.body.message;
                mailObj.toaddress = "info@datacaliper.com";
                mailObj.phone = req.body.phone;
                mailObj.attachments = [{
                    filename: req.file.originalname,
                    file: req.file.filename,
                    path: './careers/' + req.file.filename
                }];
                mailer.sendEmail("CAREERS", mailObj);
                res.json({"status": "success", "message": "We received your mail. Our team will contact you soon!"});
            } else {
                logger.error('Error at careers - else error : document not found');
                res.status(400).json({message: 'File careers upload error'});
            }
        });
    },

    downloadParticipantsErrorFile: function (req, res) {
        var filePath = "error-" + req.session.clientID + ".xlsx";
        res.sendFile(path.join(__dirname, '../../../uploads/', filePath));
    },

    getPlans: function (req, res) {
        var cond = {status: "Active", newPlan: {$ne: true}}
        if(req.params.isNewPlan == 'true'){
            cond = {status: "Active", newPlan: true}
        }
        Plan.find(cond, {"newPlan": 0, "updatedDate": 0, "createdDate": 0, "status": 0}, function (err, planinfo) {
            if (err) {
                logger.error('Error occurred at getPlans ' + JSON.stringify(err));
                res.status(400).json({'status': 'error', 'message': "Can't fetch plan info"});
            } else {
                res.status(200).json({'status': 'success', 'plans': planinfo});
            }
        });
    },

    downloadUploadedDocument: function (req, res) {
        DocumentMapping.findOne({
            "clientID": mongoose.Types.ObjectId(req.session.clientID),
            "_id": mongoose.Types.ObjectId(req.params.documentID)
        }, {fileID: 1, originFileName: 1, category: 1}, function (err, doc) {
            if (err) {
                logger.error('Error at downloadUploadedDocument for clientID ' + req.session.clientID + ' and error :' + JSON.stringify(err));
                res.status(400).json({message: 'something went wrong'});
            } else {
                var filePath = './documents/' + doc.category + '/' + doc.fileID;
                res.setHeader('Content-disposition', 'attachment; filename=' + doc.originFileName);
                res.sendFile(path.resolve(filePath));
            }
        })
    },

    downloadUploadedUADocument: function (req, res) {
        Urinalysis.findOne({
            "clientID": mongoose.Types.ObjectId(req.session.clientID),
            "_id": mongoose.Types.ObjectId(req.params.documentID)
        }, {document: 1,fileName:1}, function (err, doc) {
            if (err) {
                logger.error('Error at downloadUploadedDocument for clientID ' + req.session.clientID + ' and error :' + JSON.stringify(err));
                res.status(400).json({message: 'something went wrong'});
            } else {
                var filePath = './images/participants/urinalysis/' + doc.document;
                res.setHeader('Content-disposition', 'attachment; filename=' + doc.fileName);
                res.sendFile(path.resolve(filePath));
            }
        })
    },

    downloadSTAttchment: function (req, res) {
        var fileID = req.params.fileID;
        var fileName = req.params.fileName;
        res.setHeader('Content-disposition', 'attachment; filename=' + fileName);
        res.sendFile(path.resolve('./supportticket/' + fileID));
    },

    copyUploadedDocument: function (req, res) {
        var dir = './temp';
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir);
        }
        DocumentMapping.findById(mongoose.Types.ObjectId(req.params.documentID), function (err, doc) {
            if (doc.fileType === 'application/pdf') {
                var docPath = './documents/' + doc.category + '/' + doc.fileID;
                var filename = req.session.userID + '.pdf';
                var tempPath = './temp/' + filename;
                fs.readFile(docPath, function (err, data) {
                    if (err) {
                        logger.error('Error at copyUploadedDocument for clientID ' + req.session.clientID + ' and error :' + JSON.stringify(err));
                        res.status(400).json({message: 'Not able to read uploaded file, please try download!'});
                    } else {
                        fs.writeFile(tempPath, data, function (err) {
                            if (err) {
                                logger.error('Error at copyUploadedDocument for clientID ' + req.session.clientID + ' and error :' + JSON.stringify(err));
                                res.status(400).json({message: 'Not able to generate view, please download!'});
                            } else {
                                res.status(200).json({path: '/participants/document/view/' + filename});
                            }
                        });
                    }

                });
            } else {
                res.status(400).json({message: 'Only PDF documents can be viewed!'});
            }
        });
    },

    viewDocument: function (req, res) {
        var filePath = './temp/' + req.params.filename;
        res.sendFile(path.resolve(filePath));
    },

    downloadPDFReport: function (req, res) {
        res.sendFile(path.resolve('./reports/' + req.params.reportname + '-' + req.session.clientID + '.pdf'));
    },

    downloadDisclosureForm: function (req, res) {
        res.header('Content-Type', 'application/pdf');
        res.header('Content-disposition', 'attachment; filename=disclosure'+ req.params.participantID +'.pdf');
        res.sendFile(path.resolve('./reports/disclosure-' + req.params.participantID + '.pdf'));
    },

    downloadUserAgreement: function (req, res) {
        res.header('Content-Type', 'application/pdf');
        res.header('Content-disposition', 'attachment; filename=useragreement.pdf');
        res.sendFile(path.resolve('./reports/user-agreement-' + req.params.clientID + '.pdf'));
    },

    downloadReferralDoc: function (req, res) {
        Referral.findOne({
            "clientID": mongoose.Types.ObjectId(req.session.clientID),
            "attachments._id": mongoose.Types.ObjectId(req.params.documentID)
        }, {"attachments.$": true}, function (err, doc) {
            if (err) {
                logger.error('Error at downloadReferralDoc for clientID ' + req.session.clientID + ' and error :' + JSON.stringify(err));
                res.status(400).json({message: 'something went wrong'});
            } else {
                if (!_.isEmpty(doc.attachments)) {
                    var filePath = './documents/refattachments/' + doc.attachments[0].file;
                    res.setHeader('Content-disposition', 'attachment; filename=' + doc.attachments[0].filename);
                    res.sendFile(path.resolve(filePath));
                }
            }
        })
    },

    downloadDocument: function (req, res) {
        var folder = req.params.folder;
        var filename = req.params.filename;
        res.setHeader('Content-disposition', 'attachment');
        res.sendFile(path.resolve('./' + folder + '/' + filename));
    },

    downloadDoc: function (req, res) {
        var folder = req.params.folder;
        var filename = req.params.filename;
        var file= req.params.file;
        res.setHeader('Content-disposition', 'attachment');
        res.sendFile(path.resolve('./' + folder + '/' + filename+'/' +file));
    },

    validateToken: function (req, res, next) {
        var currentTime = new Date().getTime();
        var token = req.params.token;
        Participant.findOne({'assessmentToken.id': token.toString()}).exec().then(function (value) {
            if(value) {
                for (var i = 0; i < value.assessmentToken.length; i++) {
                    if (req.params.token== value.assessmentToken[i].id) {
                    var expiryTime = value.assessmentToken[i].expiry.getTime();
                    if (expiryTime >= currentTime) {
                        // console.log('Token Not Expired');
                        if (_.find(value.assessments, {token: token})) {
                            // console.log('Assessment Already Submitted');
                            res.status(401).json({message: "Assessment already submitted using this link"});
                        } else {
                            next();
                        }
                    } else {
                        // console.log('Token Expired');
                        res.status(401).json({message: "Token expired. Please contact your Manager to request new link!"});
                    }
                }
            }
            }else{
                res.status(401).json({message: "Invalid token. Please contact your Manager to request new link!"});
            }
        }, function (err) {
            logger.error("Error on validateToken stack " + JSON.stringify(err));
            res.status(400).json({message: "Unable to validate token"});
        });
    },

    selfAssessmentFBFromLink: function (req, res) {
        var clientID, userID, participantID;
        var token = req.params.token;
        Participant.findOne({'assessmentToken.id': token.toString()}).exec().then(function (value) {
            clientID = value.clientID;
            for (var i = 0; i < value.assessmentToken.length; i++) {
                if (req.params.token == value.assessmentToken[i].id) {
                    userID = value.assessmentToken[i].by;
                }
            }
            participantID = value._id;
            var possiblePoints = 0, answerPoints = 0;
            var bodydata = [];
            bodydata = req.body.questions;
            var assessment = new Assessment();
            assessment._id = mongoose.Types.ObjectId();
            assessment.created = new Date();
            assessment.createdBy = userID;
            assessment.updated = assessment.created;
            assessment.updatedBy = assessment.createdBy;
            assessment.type = req.body.questions[0].type;
            assessment.status = req.body.status;
            assessment.hasPrevCurrent = req.body.hasPrevCurrent;
            assessment.token = token;

            _.forEach(bodydata, function (category) {
                _.forEach(category.questions, function (addcategory) {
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

            Participant.update({'assessmentToken.id': token.toString()}, {
                $set: {
                    updated: new Date(),
                    updatedBy: userID
                }, $push: {"assessments": assessment}
            }, function (err, doc) {
                if (err) {
                    logger.error("Error on addSelfAssessment for clientID " + clientID + " userID " + userID + " stack " + JSON.stringify(err));

                    res.status(400).send({message: "Unable to save assessment"});
                } else {
                    Activity.log(clientID, userID, participantID, assessment._id, 'Client', 'Assessment', 'added via link');
                    res.status(200).json({"message": "success"});
                }
            });

            return null;
        }).catch(function (err) {
            logger.error("Error on addAssessment for clientID " + clientID + " userID " + userID + " stack " + JSON.stringify(err));
            res.status(400).send({message: "Unable to save assessment"});
        });
    },

    getMandatoryField: function (req, res) {
        Mandatoryfield.findOne({"clientID": mongoose.Types.ObjectId(req.session.clientID)}, function (err, doc) {
            if (err) {
                logger.error("Error on getMandatoryField for clientID " + req.session.clientID + " userID " + req.session.userID + " stack "  + JSON.stringify(err));
                res.status(400).json({
                    message: errorHandler.getErrorMessage(err)
                });
            }else{
                res.status(200).json(doc);
            }
        })
    },

    addParticipants : function (req, res, next) {
        nnrj.info("Request bodyData -"+ JSON.stringify(req.body));
        nnrj.info("Request headers - "+JSON.stringify(req.headers));
        var key = req.headers['x-api-key'];
        var type = req.headers['content-type'];
        if(key && type && type.indexOf('application/json') > -1){
            nnrj.info('Valid headers parameter');
            async.waterfall([
                //To check Mandatory fields
                function checkMandatoryfields(callback) {
                    if(!_.isEmpty(req.body)){
                        if(!req.body.reqtimestamp){
                            callback("reqtimestamp is required", null);
                        }else if(!req.body.reentrysoftwareuserid){
                            callback("reentrysoftwareuserid is required", null);
                        }else if(!req.body.sourcesystemid){
                            callback("sourcesystemid is required", null);
                        } else {
                            callback(null, true);
                        }
                    } else{
                        callback("Empty request body", null);
                    }
                },
                // To check api-key
                function checkAPIKey(value, callback) {
                    Client.findOne({"clientName": "Northern Neck Regional Jail"},{_id:1, apisecretkey:1}, function (err, client) {
                        if (err) {
                            callback("Error at checkAPIKey", null);
                        } else {
                            if(client){
                                var securityKey = crypto.createHash('sha1').update(client._id+client.apisecretkey+moment(new Date(req.body.reqtimestamp.trim())).format('YYYYMMDDHHmmss')).digest('hex');
                                nnrj.info('securityKey - '+securityKey);
                                if(key == securityKey){
                                    nnrj.info('Valid API key');
                                    callback(null, client);
                                }else{
                                    callback("Invalid API key", null);
                                }
                            }else{
                                callback("Client not found", null);
                            }
                        }
                    });
                },
                // check userID
                function checkuserID(client, callback) {
                    User.findOne({"client.clientID": mongoose.Types.ObjectId(client._id), "email":req.body.reentrysoftwareuserid.trim()},{_id:1}, function (err, user) {
                        if (err) {
                            callback("Error at getuserID", null);
                        } else {
                            if(user){
                                nnrj.info('Valid reentrysoftwareuserid');
                                callback(null, client, user);
                            }else{
                                callback("reentrysoftwareuserid is not found", null);
                            }
                        }
                    });
                },
                // To add participant
                function addParticipant(client, user, callback) {
                    var clientID = mongoose.Types.ObjectId(client._id),
                        userID = mongoose.Types.ObjectId(user._id),
                        bodyData = req.body.participants,
                        response = [],
                        partCount = 0;
                    if(_.isArray(bodyData) && !_.isEmpty(bodyData) && bodyData.length <= 50){
                        _.forEach(bodyData , function(participantData){
                            async.waterfall([
                                // To check count of participants
                                function checkParticipantsCount(callback) {
                                    participantStatistics(clientID, function (err, stat) {
                                        if (err) {
                                            callback("Not able to get available clients count", null);
                                        } else {
                                            if (stat > 0) {
                                                callback(null, stat);
                                            } else {
                                                callback("Upgrade your plan to add more clients", null);
                                            }
                                        }
                                    });
                                },
                                // check participantIDNumber
                                function checkParticipantID(stat, callback) {
                                    if (!_.isEmpty(participantData)) {
                                        if(stat){
                                            if(participantData.participantIDNumber){
                                                checkUniqueParticipantID(clientID, participantData.participantIDNumber.toLowerCase(),function (err, data) {
                                                    if(err){
                                                        callback("Error at checkUniqueParticipantID", null);
                                                    }else{
                                                        if(_.isEmpty(data)){
                                                            // validate participant
                                                            fieldValidation(clientID, participantData, function (err, data, valid) {
                                                                if (valid) {
                                                                    var participant = new Participant(data);
                                                                    participant.created = new Date();
                                                                    participant.clientID = clientID;
                                                                    participant.createdBy = userID;
                                                                    participant.updated = participant.created;
                                                                    participant.updatedBy = participant.createdBy;
                                                                    participant.statusChangeDate = new Date();
                                                                    participant.participantIDNumber = data.participantIDNumber;
                                                                    participant.sourcesystemid = req.body.sourcesystemid;
                                                                    nnrj.info("client details parsed successfully - "+participant);
                                                                    participant.save(function (err, doc) {
                                                                        if (err) {
                                                                            if ((err.code == 11000) || (err.code == 11001)) {
                                                                                callback("Already exists client details (firstname -"+participant.firstname +", lastname -"+participant.lastname+", birthdate - "+moment(participant.birthdate).format('MM-DD-YYYY')+")", null);
                                                                            } else {
                                                                                callback("participantIDNumber -"+participant.participantIDNumber+", Unable to add client details - "+err, null);
                                                                            }
                                                                        }else {
                                                                            Activity.log(clientID, userID, participant._id, participant._id, 'Client', 'Demographic', 'added-API');
                                                                            callback(null, "participantIDNumber -"+participant.participantIDNumber+", Client added successfully");
                                                                        }
                                                                    }).catch(function() {});
                                                                }else{
                                                                    callback("participantIDNumber -"+participantData.participantIDNumber+", " +err, null);
                                                                }
                                                            });
                                                        }else{
                                                            async.waterfall([
                                                                // get the participant details
                                                                function getParticipant(callback) {
                                                                    Participant.findOne({"participantIDNumber":participantData.participantIDNumber}, {
                                                                        firstname: 1,
                                                                        lastname: 1,
                                                                        birthdate: 1,
                                                                        participantIDNumber: 1,
                                                                        isActive: 1
                                                                    }).lean().exec( function (err, participant) {
                                                                        if (err || _.isEmpty(participant)) {
                                                                            callback("participantIDNumber -"+participantData.participantIDNumber+", Client not found", null);
                                                                        } else {
                                                                            if (stat > 0 || !participantData.isActive || (stat == 0 && (participant.isActive == participantData.isActive))) {
                                                                                if (participant.isActive != participantData.isActive) {
                                                                                    participantData.statusChangeDate = new Date();
                                                                                }
                                                                                callback(null, participant);
                                                                            } else {
                                                                                callback("participantIDNumber -"+participantData.participantIDNumber+", Upgrade your plan to add more clients", null);
                                                                            }
                                                                        }
                                                                    });
                                                                },
                                                                // update participants
                                                                function updateParticipants(participant, callback) {
                                                                    buildQuery(clientID, participantData, function (err, data, valid) {
                                                                        if(valid){
                                                                            nnrj.info("client details parsed successfully - "+JSON.stringify(data))
                                                                            Participant.findOneAndUpdate({"clientID" :clientID,"participantIDNumber": participantData.participantIDNumber}, {
                                                                                $set: data,
                                                                                "updated": new Date(),
                                                                                "updatedBy": userID
                                                                            },{runValidators: true}, function (err, doc) {
                                                                                if (err) {
                                                                                    if ((err.code == 11000) || (err.code == 11001)) {
                                                                                        callback("Already exists client details (firstname -"+participant.firstname +", lastname -"+participant.lastname+", birthdate - "+moment(participant.birthdate).format('MM-DD-YYYY')+")", null);
                                                                                    } else {
                                                                                        callback("participantIDNumber -"+participantData.participantIDNumber+", Unable to update client details - "+err, null);
                                                                                    }
                                                                                } else {
                                                                                   Activity.log(clientID, userID, participant._id, participant._id, 'Client', 'Demographic', 'updated-API');
                                                                                   callback(null, "participantIDNumber -"+participantData.participantIDNumber+", Client updated successfully");
                                                                                }
                                                                            });
                                                                        }else{
                                                                            callback("participantIDNumber -"+participant.participantIDNumber+", "+err, null);
                                                                        }
                                                                    });
                                                                }
                                                            ],function (err, updateResult) {
                                                                if(err){
                                                                    callback(err, null);
                                                                }else{
                                                                    callback(null, updateResult);
                                                                }
                                                            });
                                                        }
                                                    }
                                                });
                                            }else{
                                                callback("participantIDNumber is required", null);
                                            }
                                        }else {
                                            callback("Upgrade your plan to add more clients", null);
                                        }
                                    } else {
                                        callback("Empty client not allowed", null);
                                    }
                                }
                            ], function (err, result) {
                                partCount++;
                                if (err) {
                                    nnrj.info(err);
                                    response.push(err);
                                }else{
                                    nnrj.info(result);
                                    response.push(result)
                                }
                                if(partCount == bodyData.length){
                                    callback(null, response);
                                }
                            });
                        })
                    }else {
                        if(bodyData && bodyData.length) {
                            callback('Maximum 50 clients allowed', null);
                        }else {
                            callback("Invalid JSON format or empty participants", null);
                        }
                    }
                }
            ], function (err, result) {
                if (err) {
                    nnrj.error('Error at addParticipants -' + JSON.stringify(err));
                    res.status(400).send({message: err});
                }else{
                    res.status(200).json({"message": result});
                }
            });
        }else{
            nnrj.error('Invalid headers parameter');
            res.status(400).send({message: "Valid headers parameter is required"});
        }
    },
};

function fieldValidation(clientID, participant, callback) {
    var fieldNames = ['firstname', 'lastname', 'birthdate', 'gender', 'race', 'isActive', 'admitDate']
    for (i = 0; i < fieldNames.length; i++) {
        if (!participant[fieldNames[i]] && participant[fieldNames[i]] !== false) {
            return callback(fieldNames[i] + ' is required', participant, false)
        } else if (fieldNames[i] == 'gender') {
            if (participant[fieldNames[i]].toLowerCase().trim() == 'm' || participant[fieldNames[i]].toLowerCase().trim() == 'male') {
                participant[fieldNames[i]] = 'Male';
            } else if (participant[fieldNames[i]].toLowerCase().trim() == 'f' || participant[fieldNames[i]].toLowerCase().trim() == 'female') {
                participant[fieldNames[i]] = 'Female';
            } else if (participant[fieldNames[i]].toLowerCase().trim() == 't' || participant[fieldNames[i]].toLowerCase().trim() == 'transgender') {
                participant[fieldNames[i]] = 'Transgender';
            } else if (participant[fieldNames[i]].toLowerCase().trim() == 'u' || participant[fieldNames[i]].toLowerCase().trim() == 'unknown') {
                participant[fieldNames[i]] = 'Unknown';
            } else {
                return callback(fieldNames[i] + ' is invalid', participant, false)
            }
        } else if (fieldNames[i] == 'race') {
            if (participant[fieldNames[i]].toLowerCase().trim() == 'b' || participant[fieldNames[i]].toLowerCase().trim() == 'black-origins of africa') {
                participant[fieldNames[i]] = 'Black-origins of Africa';
            } else if (participant[fieldNames[i]].toLowerCase().trim() == 'w' || participant[fieldNames[i]].toLowerCase().trim() == 'white/eurp/ n.afr/mid eas') {
                participant[fieldNames[i]] = 'White/Eurp/ N.Afr/Mid Eas';
            } else if (participant[fieldNames[i]].toLowerCase().trim() == 'i' || participant[fieldNames[i]].toLowerCase().trim() == 'amer indian/alaska native') {
                participant[fieldNames[i]] = 'Amer Indian/Alaska Native';
            } else if (participant[fieldNames[i]].toLowerCase().trim() == 'a' || participant[fieldNames[i]].toLowerCase().trim() == 'asian or pacific islander') {
                participant[fieldNames[i]] = 'Asian or Pacific Islander';
            } else {
                return callback(fieldNames[i] + ' is invalid', participant, false)
            }
        } else if (fieldNames[i] == 'isActive') {
            if (participant[fieldNames[i]] == true) {
                participant[fieldNames[i]] = true;
            } else if (participant[fieldNames[i]] == false) {
                participant[fieldNames[i]] = false;
            } else {
                return callback(fieldNames[i] + ' is invalid', participant, false)
            }
        } else if (fieldNames[i] == 'birthdate' || fieldNames[i] == 'admitDate') {
            if (new Date(participant[fieldNames[i]].trim()).toDateString() === 'Invalid Date' || !participant[fieldNames[i]].trim().match(/^[0-9]{1,2}[\-][0-9]{1,2}[\-][0-9]{4}$/)) {
                return callback(fieldNames[i] + ' is invalid', participant, false)
            }
        }
    }
    if (participant.veteran) {
        if (participant.veteran.toLowerCase().trim() == 'y' || participant.veteran.toLowerCase().trim() == 'yes') {
            participant.veteran = 'Yes';
        } else if (participant.veteran.toLowerCase().trim() == 'n' || participant.veteran.toLowerCase().trim() == 'no') {
            participant.veteran = 'No';
        }else {
            return callback('veteran is invalid', participant, false)
        }
    }
    if (participant.branch) {
        if (participant.branch.toUpperCase().trim() == 'AIR FORCE' || participant.branch.toUpperCase().trim() == 'ARMY' || participant.branch.toUpperCase().trim() == 'NAVY' || participant.branch.toUpperCase().trim() == 'MARINES' || participant.branch.toUpperCase().trim() == 'COAST GUARD' || participant.branch.toUpperCase().trim() == 'NATIONAL GUARD') {
            participant.branch = participant.branch.toLowerCase().trim().replace(/(?:^|\s)\S/g, function(a) { return a.toUpperCase(); });
        } else {
            return callback('branch is invalid', participant, false)
        }
    }
    if (participant['maritalstatus'] || (participant['maritalstatus'] !== undefined && participant['maritalstatus'].trim() == '')) {
        if (participant['maritalstatus'].toLowerCase().trim() == 's' || participant['maritalstatus'].toLowerCase().trim() == 'single') {
            participant['maritalstatus'] = 'Single';
        } else if (participant['maritalstatus'].toLowerCase().trim() == 'm' || participant['maritalstatus'].toLowerCase().trim() == 'married') {
            participant['maritalstatus'] = 'Married';
        } else if (participant['maritalstatus'].toLowerCase().trim() == 'd' || participant['maritalstatus'].toLowerCase().trim() == 'divorced') {
            participant['maritalstatus'] = 'Divorced';
        } else if (participant['maritalstatus'].toLowerCase().trim() == 'dp' || participant['maritalstatus'].toLowerCase().trim() == 'domestic partnership') {
            participant['maritalstatus'] = 'Domestic Partnership';
        } else if (participant['maritalstatus'].toLowerCase().trim() == 'u' || participant['maritalstatus'].toLowerCase().trim() == 'unspecified') {
            participant['maritalstatus'] = 'Unspecified';
        } else if (participant['maritalstatus'].toLowerCase().trim() == 'x' || participant['maritalstatus'].toLowerCase().trim() == 'separated') {
            participant['maritalstatus'] = 'Separated';
        } else if (participant['maritalstatus'].toLowerCase().trim() == 'w' || participant['maritalstatus'].toLowerCase().trim() == 'widow') {
            participant['maritalstatus'] = 'Widow';
        } else if (participant['maritalstatus'].trim() == ''){
            participant['maritalstatus'] = null;
        } else {
            return callback('maritalstatus is invalid', participant, false)
        }
    }
    if (participant['phone']) {
        if(_.isArray(participant['phone']) && participant['phone'].length){
            _.forEach(participant['phone'], function (phone) {
                if (!_.isEmpty(phone) && phone.phoneNum) {
                    if (phone.phoneNum.trim().match(/^\d{10}$/)) {
                        var phoneNum = phone.phoneNum.trim().match(/(\d{3})(\d{3})(\d{4})/);
                        phone.phoneNum = phoneNum[1] + "-" + phoneNum[2] + "-" + phoneNum[3];
                    } else if (!phone.phoneNum.trim().match(/^[0-9]{3}[/-][0-9]{3}[/-][0-9]{4}$/)) {
                        participant['phone'] = [];
                        callback('Invalid phone number', participant, false);
                    }
                } else {
                    participant['phone'] = [];
                    callback('Empty phone number not allowed', participant, false);
                }
            })
        }else{
            callback('Invalid phone array or empty array', participant, false);
        }
    }
    if(participant['ssn']){
        if (participant['ssn'].trim().match(/^\d{9}$/)) {
            var ssn = participant['ssn'].trim().match(/(\d{3})(\d{2})(\d{4})/);
            participant['ssn'] = ssn[1] + "-" + ssn[2] + "-" + ssn[3];
        } else if (!participant['ssn'].trim().match(/^[0-9]{3}[/-][0-9]{2}[/-][0-9]{4}$/)) {
            participant['ssn'] = [];
            callback('Invalid ssn number', participant, false);
        }
    }
    async.waterfall([
        // Get gender _id
        function getgenderID(genderID) {
            Gender.findOne({
                "clientID": clientID,
                "genderDesc": participant['gender']
            }, {"_id": 1}, function (err, gender) {
                if (gender) {
                    participant['gender'] = gender._id;
                    genderID(null, gender);
                } else {
                    callback('gender is invalid', participant, false);
                }
            });
        },
        // Get race _id
        function getraceID(gender, raceID) {
            Race.findOne({"clientID": clientID, "raceDesc": participant['race']}, {"_id": 1}, function (err, race) {
                if (race) {
                    participant['race'] = race._id;
                    raceID(null, race);
                } else {
                    callback('race is invalid', participant, false);
                }
            });
        },
        // Get maritalstatus _id
        function getmaritalstatusID(race, mstatusID) {
            if(participant['maritalstatus']){
                MaritalStatus.findOne({
                    "clientID": clientID,
                    "mstatusDesc": participant['maritalstatus']
                }, {"_id": 1}, function (err, mstatus) {
                    if (mstatus) {
                        participant['maritalstatus'] = mstatus._id;
                        mstatusID(null, mstatus);
                    } else {
                        callback('maritalstatus is invalid', participant, false);
                    }
                });
            }else{
                mstatusID(null, []);
            }
        },
        //Get region _id
        function getregionID(mstatus, regionID) {
            Region.findOne({"clientID": clientID, "regionDesc": 'United States'}, {"_id": 1}, function (err, region) {
                if (region) {
                    participant['region'] = region._id;
                    participant['serviceRegions'] = [region._id];
                    if(participant['committedbyagency']){
                        var regionStr = '';
                        if(participant['committedbyagency'].toLowerCase().trim().startsWith("westmoreland")){
                            regionStr = 'westmoreland';
                        }else if(participant['committedbyagency'].toLowerCase().trim().startsWith("gloucester")){
                            regionStr = 'gloucester';
                        }else if(participant['committedbyagency'].toLowerCase().trim().startsWith("northumberland")){
                            regionStr = 'northumberland';
                        }else if(participant['committedbyagency'].toLowerCase().trim().startsWith("richmond")){
                            regionStr = 'richmond';
                        }else {
                            regionStr = 'united states';
                        }
                        if(regionStr){
                            Region.findOne({"clientID": clientID, "regionDesc": {'$regex': regionStr,$options:'i'}}, {"_id": 1}, function (err, cregion) {
                                if (cregion) {
                                    participant['region'] = cregion._id;
                                    participant['serviceRegions'] = [cregion._id];
                                }
                                regionID(null, region);
                            });
                        }else{
                            callback('Region value not matched with lookup,Kindly add this at lookup setting', participant, false);
                        }
                    }else{
                        regionID(null, region);
                    }
                } else {
                    callback('committedbyagency not found', participant, false);
                }
            });
        },
        //Get state _id
        function getstateID(region, stateID) {
            if(participant['addresses']){
                if(_.isArray(participant['addresses']) &&  !_.isEmpty(participant['addresses'])){
                    _.forEach(participant['addresses'], function (address, index) {
                        if (!_.isEmpty(address) && (address.address1 || address.city || address.state || address.zip || address.county)) {
                            if (address.county) {
                                address.country = address.county;
                            }
                            if(address.zip && address.zip.trim().length != 5){
                                participant['addresses'] = [];
                                callback('zip code is invalid', participant, false);
                            }
                            if (address.state) {
                                StateBackup.findOne({$or: [{"stateCode": address.state.trim()}, {"stateDesc": address.state.trim()}]}, {"stateDesc": 1}, function (err, state) {
                                    if (state) {
                                        State.findOne({
                                            "clientID": clientID,
                                            "stateDesc": state.stateDesc
                                        }, {"_id": 1}, function (err, stateDesc) {
                                            if (stateDesc) {
                                                address.state = stateDesc._id;
                                                if (index == participant['addresses'].length - 1) {
                                                    stateID(null, participant)
                                                }
                                            } else {
                                                callback('state not found', participant, false);
                                            }
                                        });
                                    } else {
                                        callback('state not found', participant, false);
                                    }
                                });
                            } else {
                                address.state = null;
                                if (index == participant['addresses'].length - 1) {
                                    stateID(null, participant)
                                }
                            }
                        } else {
                            participant['addresses'] = [];
                            callback('Empty addresses not allowed', participant, false);
                        }
                    })
                }else{
                    callback('Empty addresses or Invalid format not allowed', participant, false);
                }
            }else{
                stateID(null, participant)
            }
        },
        //Set photo unique name
        function uniquephotoName(participant, pname) {
            if(participant.photo){
                var photo = new Buffer(participant.photo,'base64');
                try {
                    fs.writeFile('./images/participants/'+participant.participantIDNumber, photo, function(err) {
                        if(err){
                            nnrj.error("Error at uniquephotoName");
                            pname(null, participant)
                        } else {
                            participant.photo = participant.participantIDNumber;
                            pname(null, participant)
                        }
                    });
                } catch(e) {
                    nnrj.error("Error at uniquephotoName");
                    pname(null, participant);
                }
            }else {
                pname(null, participant)
            }
        }
    ], function (err, result) {
        if (err) {
            callback(err, participant, false)
        } else {
            callback(null, participant, true)
        }
    });
}

function buildQuery(clientID, participant, callback) {
    var fieldNames = ['firstname', 'lastname', 'birthdate', 'gender', 'race', 'isActive', 'admitDate']
    _.forEach(participant, function(value, key){
        if(fieldNames.indexOf(key) >-1){
            if(_.isEmpty(participant[key].toString())){
                return callback(key+' is required', participant, false)
            }else if(key == 'gender'){
                if(participant[key].toLowerCase().trim() == 'm' || participant[key].toLowerCase().trim() == 'male'){
                    participant[key] = 'Male';
                }else if(participant[key].toLowerCase().trim() == 'f' || participant[key].toLowerCase().trim() == 'female'){
                    participant[key] = 'Female';
                }else if(participant[key].toLowerCase().trim() == 't' || participant[key].toLowerCase().trim() == 'transgender'){
                    participant[key] = 'Transgender';
                }else if(participant[key].toLowerCase().trim() == 'u' || participant[key].toLowerCase().trim() == 'unknown'){
                    participant[key] = 'Unknown';
                }else{
                    return callback(key+' is invalid', participant, false)
                }
            }else if(key == 'race'){
                if(participant[key].toLowerCase().trim() == 'b' || participant[key].toLowerCase().trim() == 'black-origins of africa'){
                    participant[key] = 'Black-origins of Africa';
                }else if(participant[key].toLowerCase().trim() == 'w' || participant[key].toLowerCase().trim() == 'white/eurp/ n.afr/mid eas\n'){
                    participant[key] = 'White/Eurp/ N.Afr/Mid Eas';
                }else if(participant[key].toLowerCase().trim() == 'i' || participant[key].toLowerCase().trim() == 'amer indian/alaska native'){
                    participant[key] = 'Amer Indian/Alaska Native';
                }else if(participant[key].toLowerCase().trim() == 'a' || participant[key].toLowerCase().trim() == 'asian or pacific islander'){
                    participant[key] = 'Asian or Pacific Islander';
                }else{
                    return callback(key+' is invalid', participant, false)
                }
            }else if(key == 'isActive'){
                if(participant[key] == true){
                    participant[key] = true;
                }else if(participant[key] == false){
                    participant[key] = false;
                }else{
                    return callback(key+' is invalid', participant, false)
                }
            }else if(key == 'birthdate' || key == 'admitDate'){
                if(new Date(participant[key].trim()).toDateString() === 'Invalid Date' || !participant[key].trim().match(/^[0-9]{1,2}[\-][0-9]{1,2}[\-][0-9]{4}$/)){
                    return callback(key+' is invalid', participant, false)
                }
            }
        }else if(key == 'committedbyagency'){
            if(participant['committedbyagency'].toLowerCase().trim().startsWith("westmoreland")){
                participant['committedbyagency'] = 'westmoreland';
            }else if(participant['committedbyagency'].toLowerCase().trim().startsWith("gloucester")){
                participant['committedbyagency'] = 'gloucester';
            }else if(participant['committedbyagency'].toLowerCase().trim().startsWith("northumberland")){
                participant['committedbyagency'] = 'northumberland';
            }else if(participant['committedbyagency'].toLowerCase().trim().startsWith("richmond")){
                participant['committedbyagency'] = 'richmond';
            }else if(participant['committedbyagency']){
                participant['committedbyagency'] = 'united states';
            }else{
                return callback("Empty region not allowed", participant, false)
            }
        }else if(key == 'maritalstatus'){
            if(participant.maritalstatus.toLowerCase().trim() == 's' || participant.maritalstatus.toLowerCase().trim() == 'single'){
                participant.maritalstatus = 'Single';
            }else if(participant.maritalstatus.toLowerCase().trim() == 'm' || participant.maritalstatus.toLowerCase().trim() == 'married'){
                participant.maritalstatus = 'Married';
            }else if(participant.maritalstatus.toLowerCase().trim() == 'd' || participant.maritalstatus.toLowerCase().trim() == 'divorced'){
                participant.maritalstatus = 'Divorced';
            } else if (participant.maritalstatus.toLowerCase().trim() == 'x' || participant.maritalstatus.toLowerCase().trim() == 'separated') {
                participant.maritalstatus = 'Separated';
            } else if (participant.maritalstatus.toLowerCase().trim() == 'w' || participant.maritalstatus.toLowerCase().trim() == 'widow') {
                participant.maritalstatus = 'Widow';
            }else if(participant.maritalstatus.toLowerCase().trim() == 'dp' || participant.maritalstatus.toLowerCase().trim() == 'domestic partnership'){
                participant.maritalstatus = 'Domestic Partnership';
            }else if(participant.maritalstatus.toLowerCase().trim() == 'u' || participant.maritalstatus.toLowerCase().trim() == 'unspecified'){
                participant.maritalstatus = 'Unspecified';
            }else if (participant.maritalstatus.trim() == '' || !participant.maritalstatus){
                participant['maritalstatus'] = null;
            } else{
                return callback('maritalstatus is invalid', participant, false)
            }
        }else if(key == 'veteran'){
            if(participant.veteran.toLowerCase().trim() == 'y' || participant.veteran.toLowerCase().trim() == 'yes'){
                participant.veteran = 'Yes';
            }else if(participant.veteran.toLowerCase().trim() == 'n' || participant.veteran.toLowerCase().trim() == 'no'){
                participant.veteran = 'No';
            }else if (participant.veteran.trim() == '' || !participant.veteran){
                participant.veteran = '';
            } else{
                return callback('veteran is invalid', participant, false)
            }
        }else if(key == 'branch') {
            if (participant.branch.toUpperCase().trim() == 'AIR FORCE' || participant.branch.toUpperCase().trim() == 'ARMY' || participant.branch.toUpperCase().trim() == 'NAVY' || participant.branch.toUpperCase().trim() == 'MARINES' || participant.branch.toUpperCase().trim() == 'COAST GUARD' || participant.branch.toUpperCase().trim() == 'NATIONAL GUARD') {
                participant.branch = participant.branch.toLowerCase().trim().replace(/(?:^|\s)\S/g, function(a) { return a.toUpperCase(); });
            }else if (participant.branch.trim() == '' || !participant.branch){
                participant.branch = '';
            } else {
                return callback('branch is invalid', participant, false)
            }
        }else if(key == 'ssn'){
            if (participant['ssn'].trim().match(/^\d{9}$/)) {
                var ssn = participant['ssn'].trim().match(/(\d{3})(\d{2})(\d{4})/);
                participant['ssn'] = ssn[1] + "-" + ssn[2] + "-" + ssn[3];
            }else if (participant['ssn'].trim() == ''){
                participant.ssn = '';
            } else if (!participant['ssn'].trim().match(/^[0-9]{3}[/-][0-9]{2}[/-][0-9]{4}$/)) {
                participant['ssn'] = [];
                return callback('Invalid ssn number', participant, false);
            }
        }else if (key == 'phone' && participant['phone']) {
            if(_.isArray(participant['phone']) && participant['phone'].length){
                _.forEach(participant['phone'], function (phone) {
                    if (!_.isEmpty(phone) && phone.phoneNum) {
                        if (phone.phoneNum.trim().match(/^\d{10}$/)) {
                            var phoneNum = phone.phoneNum.trim().match(/(\d{3})(\d{3})(\d{4})/);
                            phone.phoneNum = phoneNum[1] + "-" + phoneNum[2] + "-" + phoneNum[3];
                        } else if (!phone.phoneNum.trim().match(/^[0-9]{3}[/-][0-9]{3}[/-][0-9]{4}$/)) {
                            participant['phone'] = [];
                            return callback('Invalid phone number', participant, false);
                        }
                    } else {
                        participant['phone'] = [];
                        return callback('Empty phone number not allowed', participant, false);
                    }
                })
            }else{
                return callback('Invalid phone array or empty array', participant, false);
            }
        }
    })
    async.waterfall([
        // Get gender _id
        function getgenderID(genderID) {
            if (participant['gender']) {
                Gender.findOne({"clientID": clientID, "genderDesc": participant['gender']}, {"_id": 1}, function (err, gender) {
                    if (gender) {
                        participant['gender'] = gender._id;
                        genderID(null, gender);
                    } else {
                        callback('gender is invalid', participant, false);
                    }
                });
            } else {
                genderID(null, []);
            }
        },
        // Get race _id
        function getraceID(gender, raceID) {
            if(participant['race']){
                Race.findOne({"clientID": clientID,"raceDesc": participant['race'] }, {"_id": 1}, function (err, race) {
                    if(race){
                        participant['race'] = race._id;
                        raceID(null, race);
                    }else{
                        callback('race is invalid', participant, false);
                    }
                });
            }else{
                raceID(null, []);
            }
        },
        // Get maritalstatus _id
        function getmaritalstatusID(race, mstatusID) {
            if(participant['maritalstatus']){
                MaritalStatus.findOne({"clientID": clientID,"mstatusDesc": participant['maritalstatus'] }, {"_id": 1}, function (err, mstatus) {
                    if(mstatus){
                        participant['maritalstatus'] = mstatus._id;
                        mstatusID(null, mstatus);
                    }else{
                        callback('maritalstatus is invalid', participant, false);
                    }
                });
            }else{
                mstatusID(null, []);
            }
        },
        //Get region _id
        function getregionID(mstatus, regionID) {
            if(participant['committedbyagency']){
                Region.findOne({"clientID": clientID, "regionDesc": {'$regex': participant['committedbyagency'],$options:'i'}}, {"_id": 1}, function (err, cregion) {
                    if (cregion) {
                        participant['region'] = cregion._id;
                        regionID(null, cregion);
                    }else{
                        callback('Region value not matched with lookup,Kindly add this at lookup setting', participant, false);
                    }
                });
            }else{
                regionID(null, []);
            }
        },
        //Get state _id
        function getstateID(region, stateID) {
            if(participant['addresses']){
                if(_.isArray(participant['addresses']) &&  !_.isEmpty(participant['addresses'])){
                    _.forEach(participant['addresses'], function(address, index){
                        if(!_.isEmpty(address) && (address.address1 || address.city || address.state || address.zip || address.county)){
                            if(address.county){
                                address.country = address.county;
                            }
                            if(address.zip && address.zip.trim().length != 5){
                                participant['addresses'] = [];
                                callback('zip code is invalid', participant, false);
                            }
                            if(address.state) {
                                StateBackup.findOne({$or: [{"stateCode": address.state.trim()}, {"stateDesc": address.state.trim()}]}, {"stateDesc": 1}, function (err, state) {
                                    if (state) {
                                        State.findOne({"clientID": clientID, "stateDesc": state.stateDesc }, {"_id": 1}, function (err, stateDesc) {
                                            if (stateDesc) {
                                                address.state = stateDesc._id;
                                                if (index == participant['addresses'].length - 1) {
                                                    stateID(null, participant)
                                                }
                                            } else {
                                                callback('state not found', participant, false);
                                            }
                                        });
                                    } else {
                                        callback('state not found', participant, false);
                                    }
                                });
                            }else{
                                address.state = null;
                                if(index == participant['addresses'].length - 1){
                                    stateID(null , participant)
                                }
                            }
                        }else{
                            participant['addresses'] = [];
                            callback('Empty addresses not allowed', participant, false);
                        }
                    })
                }else{
                    callback('Empty addresses or Invalid format not allowed', participant, false);
                }
            }else{
                stateID(null, []);
            }
        },
        //Set photo unique name
        function uniquephotoName(stateID, pname) {
            if(participant['photo']){
                var photo = new Buffer(participant['photo'],'base64');
                try {
                    fs.writeFile('./images/participants/'+participant.participantIDNumber, photo, function(err) {
                        if(err){
                            nnrj.error("Error at uniquephotoName");
                            pname(null, participant);
                        } else {
                            participant.photo = participant.participantIDNumber;
                            pname(null, participant)
                        }
                    });
                } catch(e) {
                    nnrj.error("Error at uniquephotoName");
                    pname(null, participant)
                }
            }else {
                pname(null, participant)
            }
        }
    ], function (err, result) {
        if (err) {
            callback(err, participant, false)
        }else{
            callback(null, participant, true)
        }
    });
}

function checkUniqueParticipantID(clientID, participantIDNumber, callback) {
    Participant.aggregate([
        {
            $match: {
                "clientID": mongoose.Types.ObjectId(clientID)
            }
        },
        {
            $project: {
                participantIDNumber: { $toLower: "$participantIDNumber" }
            }
        },
        {
            $match: {
                "participantIDNumber": participantIDNumber
            }
        }
    ]).exec(function (err, data) {
        if(err){
            callback(err, data);
        }else{
            callback(null, data)
        }
    })
}

function participantStatistics(client_ID,availableReturn){

    var clientID = mongoose.Types.ObjectId(client_ID);
    async.waterfall([
        //get the participant count from clients
        function getClient(clientInfo) {
            Client.findOne({"_id" : clientID}, { numbParticipants: 1}).exec(function (err, planCount) {
                clientInfo(err, planCount);
            })
        },
        //get the count of participants
        function totCount(planCount, participantCount) {
            Participant.count({"clientID" : clientID, isActive: true}).exec(function (err, prcntCount) {
                participantCount(err, planCount, prcntCount);
            })
        },
        //chec available participant count
        function isAllowed(planCount, prcntCount, availableCount) {
            var aCount = 0;
            if(!_.isEmpty(planCount)){
                aCount = planCount.numbParticipants - prcntCount;
                availableCount(null, aCount);
            } else {
                aCount = -1;
                availableCount(null, aCount);
            }
        }
    ], function (err, result) {
        availableReturn(err, result);
    })
}

