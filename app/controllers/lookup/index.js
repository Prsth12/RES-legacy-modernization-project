
var _                           = require('lodash'),
    errorHandler                = require('../errors.server.controller.js'),
    mongoose                    = require('mongoose'),
    logger                      = require('../../logger'),
    Race                        = mongoose.model('Race'),
    MaritalStatus               = mongoose.model('MaritalStatus'),
    ResidenceType               = mongoose.model('ResidenceType'),
    Gender                      = mongoose.model('Gender'),
    IDService                      = mongoose.model('IDService'),
    NativeLanguage              = mongoose.model('NativeLanguage'),
    State                       = mongoose.model('State'),
    CrimeOfConv                 = mongoose.model('CrimeOfConv'),
    AssignmentStatus            = mongoose.model('AssignmentStatus'),
    AssessmentFrequency         = mongoose.model('AssessmentFrequency'),
    EmploymentType              = mongoose.model('EmploymentType'),
    RaceBackup                  = mongoose.model('RaceBackup'),
    GenderBackup                = mongoose.model('GenderBackup'),
    StateBackup                 = mongoose.model('StateBackup'),
    MaritalStatusBackup         = mongoose.model('MaritalStatusBackup'),
    ResidenceTypeBackup         = mongoose.model('ResidenceTypeBackup'),
    NativeLanguageBackup        = mongoose.model('NativeLanguageBackup'),
    CrimeOfConvBackup           = mongoose.model('CrimeOfConvBackup'),
    AssignmentStatusBackup      = mongoose.model('AssignmentStatusBackup'),
    AssessmentFrequencyBackup   = mongoose.model('AssessmentFrequencyBackup'),
    EmploymentTypeBackup        = mongoose.model('EmploymentTypeBackup'),
    JobCode                     = mongoose.model('JobCode'),
    JobCodeBackup               = mongoose.model('JobCodeBackup'),
    ProgramName                 = mongoose.model('ProgramName'),
    InternalProgramName         = mongoose.model('InternalProgramName'),
    InitiativeLookup            = mongoose.model('InitiativeLookup'),
    Employer                    = mongoose.model('Employer'),
    InsuranceCarrierBackup      = mongoose.model('InsuranceCarrierBackup'),
    InsuranceCarrier            = mongoose.model('InsuranceCarrier'),
    ProgramNameBackup           = mongoose.model('ProgramNameBackup'),
    Role                        = mongoose.model('Role'),
    Initiative                  = mongoose.model('Initiative'),
    AssessmentQuestionsBackup   = mongoose.model('AssessmentQuestionsBackup'),
    Answer                      = mongoose.model('Answer'),
    AssessmentQuestions         = mongoose.model('AssessmentQuestions'),
    Finalmeasures               = mongoose.model('Finalmeasures'),
    GDSourcesBackup             = mongoose.model('GDSourcesBackup'),
    GDSources                   = mongoose.model('GDSources'),
    GoalsBackup                 = mongoose.model('GoalsBackup'),
    Goal                        = mongoose.model('Goal'),
    RFPlacementBackup           = mongoose.model('RFPlacementBackup'),
    RFPlacement                 = mongoose.model('RFPlacement'),
    Region                      = mongoose.model('Region'),
    ReferralSource              = mongoose.model('ReferralSource'),
    SkillsSet                   = mongoose.model('SkillsSet'),
    SkillsSetBackup             = mongoose.model('SkillsSetBackup'),
    Caseplan                    = mongoose.model('Caseplan'),
    Supervisor                  = mongoose.model('Supervisor'),
    Religion                   = mongoose.model('Religion'),
    //To find references
    async               = require("async"),
    Participant         = mongoose.model('Participant'),
    Supplier            = mongoose.model('Supplier'),
    Referral            = mongoose.model('Referral'),
    User                = mongoose.model('User'),
    AdhocServiceType    = mongoose.model('AdhocServiceType'),
    AdhocServices    = mongoose.model('AdhocServices');


module.exports = {

    /* Race Changes - Start */
    addNewRace : function (req, res) {
        var output = [];
        var race = new Race(req.body);
        race.created = new Date();
        race.clientID = req.session.clientID;
        race.createdBy = req.session.userID;
        race.save(function (err) {
            if (err) {
                logger.error('Error occurred at addNewRace for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                if ((err.code == 11000) ||(err.code == 11001) ) {
                    var temp = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}')) ;
                    temp=temp.trim(temp.replace("\""," "));
                    output.push(temp);
                    res.json({"message":"Already exists"});
                }
                else{
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                }

            } else {
                res.json({"message":"success"});
            }
        });
    },

    getAllRaces : function (req, res) {
        Race.find({"clientID" : req.session.clientID},{raceDesc:1}).exec(function (err, races) {
            if (err) {
                logger.error('Error occurred at getAllRaces for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.json(races);
            }
        });
    },

    deleteRace : function (req, res) {

        findReferences(req.session.clientID, 'Race', req.params.raceID, function (err, hasReference) {
            if(err){
                logger.error('Error occurred at findReferences in deleteRace for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                if(!hasReference){
                    Race.remove({'_id': req.params.raceID}, function (err, race) {
                        if (err) {
                            logger.error('Error occurred at deleteRace for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                            return res.status(400).send({
                                message: errorHandler.getErrorMessage(err)
                            });
                        } else {
                            res.json({"message":"success"});
                        }
                    });
                } else {
                    res.status(400).json({"message":"You are unable to delete this value because it is used in one or more client records. Please update this where applicable in order to delete this value."});
                }
            }
        })
    },

    getRaceByID : function (req, res) {
        Race.findOne({'_id': req.params.raceID},{raceDesc:1}, function (err, race) {
            if (err) {
                logger.error('Error occurred at getRaceByID for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.json(race);
            }
        });
    },

    updateRace : function (req, res) {
        var output = [];
        Race.update({'_id': req.params.raceID}, {$set : req.body, "updated" : new Date(),"updatedBy" : req.session.userID}, function (err, race) {
            if (err) {
                logger.error('Error occurred at updateRace for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                if ((err.code == 11000) ||(err.code == 11001)) {
                    var temp = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}')) ;
                    temp=temp.trim(temp.replace("\""," "));
                    output.push(temp);
                    res.json({"message":"Already exists"});
                }
                else {
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                }
            } else {
                res.json({"message":"suceess"});
            }
        });
    },
    /* Race Changes - End */

    /* Marital Status Changes - Start */
    addNewMaritalStatus : function (req, res) {
        var output = [];
        var mstatus = new MaritalStatus(req.body);
        mstatus.created = new Date();
        mstatus.clientID = req.session.clientID;
        mstatus.createdBy = req.session.userID;
        mstatus.save(function (err) {
            logger.error('Error occurred at addNewMaritalStatus for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
            if (err) {
                if ((err.code == 11000) || (err.code == 11001)) {
                    var temp = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}')) ;
                    temp=temp.trim(temp.replace("\""," "));
                    output.push(temp);
                    res.json({"message":"Already exists"});
                }
                else {
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                }
            } else {
                res.json({"message":"success"});
            }
        });
    },

    getAllMaritalStatus : function (req, res) {
        MaritalStatus.find({"clientID" : req.session.clientID},{mstatusDesc:1}).exec(function (err, mstatus) {
            if (err) {
                logger.error('Error occurred at getAllMaritalStatus for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.json(mstatus);
            }
        });
    },

    deleteMaritalStatus : function (req, res) {
        findReferences(req.session.clientID, 'MaritalStatus', req.params.mstatusID, function (err, hasReference) {
            if(err){
                logger.error('Error occurred at findReferences in deleteMaritalStatus for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                if(!hasReference){
                    MaritalStatus.remove({'_id': req.params.mstatusID}, function (err, mstatus) {
                        if (err) {
                            logger.error('Error occurred at deleteMaritalStatus for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                            return res.status(400).send({
                                message: errorHandler.getErrorMessage(err)
                            });
                        } else {
                            res.json({"message":"success"});
                        }
                    });
                } else {
                    res.status(400).json({"message":"You are unable to delete this value because it is used in one or more client records. Please update this where applicable in order to delete this value."});
                }
            }
        })

    },

    getMaritalStatusByID : function (req, res) {
        MaritalStatus.findOne({'_id': req.params.mstatusID},{mstatusDesc:1}, function (err, mstatus) {
            if (err) {
                logger.error('Error occurred at getMaritalStatusByID for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.json(mstatus);
            }
        });
    },

    updateMaritalStatus : function (req, res) {
        var output = [];
        MaritalStatus.update({'_id': req.params.mstatusID}, {$set : req.body, "updated" : new Date()}, function (err, mstatus) {
            if (err) {
                logger.error('Error occurred at updateMaritalStatus for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                if ((err.code == 11000) ||(err.code == 11001)) {
                    var temp = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}')) ;
                    temp=temp.trim(temp.replace("\""," "));
                    output.push(temp);
                    res.json({"message":"Already exists"});
                }
                else {
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                }
            } else {
                res.json({"message":"suceess"});
            }
        });
    },
    /* Marital Status Changes - End */

    /* Gender Changes - Start */
    addNewImmdiateDirectService : function (req, res) {
        var output = [];
        var iDService = new IDService(req.body);
        iDService.created = new Date();
        iDService.clientID = req.session.clientID;
        iDService.createdBy = req.session.userID;
        iDService.save(function (err,doc) {
            if (err) {
                logger.error('Error occurred at addNewImmdiateDirectService for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                if ((err.code == 11000) ||(err.code == 11001)) {
                    var temp = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}')) ;
                    temp=temp.trim(temp.replace("\""," "));
                    output.push(temp);
                    res.json({"message":"Already exists"});
                }
                else {
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                }
            } else {
                res.json({"message":"success"});
            }
        });
    },

    getAllImmdiateDirectServices : function (req, res) {
        IDService.find({"clientID" : req.session.clientID},{iDServiceDesc:1}).exec(function (err, iDService) {
            if (err) {
                logger.error('Error occurred at getAllImmdiateDirectServices for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.json(iDService);
            }
        });
    },

    getImmdiateDirectServiceByID : function (req, res) {
        IDService.findOne({'_id': req.params.iDServiceID},{ iDServiceDesc:1}, function (err,  iDService) {
            if (err) {
                logger.error('Error occurred at getImmdiateDirectServiceByID for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.json(iDService);
            }
        });
    },
    updateImmdiateDirectService : function (req, res) {
        var output = [];
        IDService.update({'_id': req.params.iDServiceID}, {$set : req.body, "updated" : new Date(), "updatedBy" : req.session.userID}, function (err) {
            if (err) {
                logger.error('Error occurred at updateImmdiateDirectService for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                if ((err.code == 11000) ||(err.code == 11001)) {
                    var temp = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}')) ;
                    temp=temp.trim(temp.replace("\""," "));
                    output.push(temp);
                    res.json({"message":"Already exists"});
                }
                else {
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                }
            } else {
                res.json({"message":"suceess"});
            }
        });
    },

    deleteImmdiateDirectService : function (req, res) {
        findReferencesCP(req.session.clientID,'otherDirectServices',  req.params.iDServiceID, function (err, hasReference) {
            if(err){
                logger.error('Error occurred at findReferences in deleteImmdiateDirectService for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                if(!hasReference){
                    IDService.remove({'_id': req.params.iDServiceID}, function (err, iDService) {
                        if (err) {
                            logger.error('Error occurred at deleteImmdiateDirectService for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                            return res.status(400).send({
                                message: errorHandler.getErrorMessage(err)
                            });
                        } else {
                            res.json({"message":"success"});
                        }
                    });
                } else {
                    res.status(400).json({"message":"You are unable to delete this value because it is used in one or more case plan records. Please update this where applicable in order to delete this value."});
                }
            }
        })

    },


    /* Gender Changes - Start */
    addNewGender : function (req, res) {
        var output = [];
        var gender = new Gender(req.body);
        gender.created = new Date();
        gender.clientID = req.session.clientID;
        gender.createdBy = req.session.userID;
        gender.save(function (err) {
            if (err) {
                logger.error('Error occurred at addNewGender for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                if ((err.code == 11000) ||(err.code == 11001)) {
                    var temp = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}')) ;
                    temp=temp.trim(temp.replace("\""," "));
                    output.push(temp);
                    res.json({"message":"Already exists"});
                }
                else {
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                }
            } else {
                res.json({"message":"success"});
            }
        });
    },

    getAllGenders : function (req, res) {
        Gender.find({"clientID" : req.session.clientID},{genderDesc:1}).exec(function (err, gender) {
            if (err) {
                logger.error('Error occurred at getAllGenders for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.json(gender);
            }
        });
    },

    deleteGender : function (req, res) {
        findReferences(req.session.clientID, 'Gender', req.params.genderID, function (err, hasReference) {
            if(err){
                logger.error('Error occurred at findReferences in deleteGender for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                if(!hasReference){
                    Gender.remove({'_id': req.params.genderID}, function (err, gender) {
                        if (err) {
                            logger.error('Error occurred at deleteGender for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                            return res.status(400).send({
                                message: errorHandler.getErrorMessage(err)
                            });
                        } else {
                            res.json({"message":"success"});
                        }
                    });
                } else {
                    res.status(400).json({"message":"You are unable to delete this value because it is used in one or more client records. Please update this where applicable in order to delete this value."});
                }
            }
        })

    },

    getGenderByID : function (req, res) {
        Gender.findOne({'_id': req.params.genderID},{genderDesc:1}, function (err, gender) {
            if (err) {
                logger.error('Error occurred at getGenderByID for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.json(gender);
            }
        });
    },

    updateGender : function (req, res) {
        var output = [];
        Gender.update({'_id': req.params.genderID}, {$set : req.body, "updated" : new Date(), "updatedBy" : req.session.userID}, function (err, gender) {
            if (err) {
                logger.error('Error occurred at updateGender for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                if ((err.code == 11000) ||(err.code == 11001)) {
                    var temp = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}')) ;
                    temp=temp.trim(temp.replace("\""," "));
                    output.push(temp);
                    res.json({"message":"Already exists"});
                }
                else {
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                }
            } else {
                res.json({"message":"suceess"});
            }
        });
    },
    /* Gender Changes - End */

    /* residence type  Changes - Start */
    addNewResidenceType : function (req, res) {
        var output = [];
        var residencetype = new ResidenceType(req.body);
        residencetype.created = new Date();
        residencetype.clientID = req.session.clientID;
        residencetype.createdBy = req.session.userID;
        residencetype.save(function (err) {
            if (err) {
                logger.error('Error occurred at addNewResidenceType for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                if ((err.code == 11000) ||(err.code == 11001)) {
                    var temp = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}')) ;
                    temp=temp.trim(temp.replace("\""," "));
                    output.push(temp);
                    res.json({"message":"Already exists"});
                }
                else {
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                }
            } else {
                res.json({"message":"success"});
            }
        });
    },

    getAllResidenceTypes : function (req, res) {
        ResidenceType.find({"clientID" : req.session.clientID},{residenceTypeDesc:1}).exec(function (err, rtype) {
            if (err) {
                logger.error('Error occurred at getAllResidenceTypes for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.json(rtype);
            }
        });
    },

    deleteResidenceType : function (req, res) {
        findReferencesRT(req.session.clientID, req.params.residenceTypeID, function (err, hasReference) {
            if(err){
                logger.error('Error occurred at findReferencesRT in deleteResidenceType for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                if(!hasReference){
                    ResidenceType.remove({'_id': req.params.residenceTypeID}, function (err, rtype) {
                        if (err) {
                            logger.error('Error occurred at deleteResidenceType for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                            return res.status(400).send({
                                message: errorHandler.getErrorMessage(err)
                            });
                        } else {
                            res.json({"message":"success"});
                        }
                    });
                } else {
                    res.status(400).json({"message":"You are unable to delete this value because it is used in one or more client records. Please update this where applicable in order to delete this value."});
                }
            }
        });
    },

    getResidenceTypeByID : function (req, res) {
        ResidenceType.findOne({'_id': req.params.residenceTypeID},{residenceTypeDesc:1}, function (err, rtype) {
            if (err) {
                logger.error('Error occurred at getResidenceTypeByID for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.json(rtype);
            }
        });
    },

    updateResidenceType : function (req, res) {
        var output = [];
        ResidenceType.update({'_id': req.params.residenceTypeID}, {$set : req.body, "updated" : new Date(), "updatedBy" : req.session.userID}, function (err, rtype) {
            if (err) {
                logger.error('Error occurred at updateResidenceType for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                if ((err.code == 11000) ||(err.code == 11001)) {
                    var temp = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}')) ;
                    temp=temp.trim(temp.replace("\""," "));
                    output.push(temp);
                    res.json({"message":"Already exists"});
                }
                else {
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                }
            } else {
                res.json({"message":"suceess"});
            }
        });
    },
    /* Residence Type Changes - End */

    /* Religion Changes - Start */
    addReligion : function (req, res) {
        var output = [];
        var religion = new Religion(req.body);
        religion.created = new Date();
        religion.clientID = req.session.clientID;
        religion.createdBy = req.session.userID;
        religion.save(function (err) {
            if (err) {
                logger.error('Error occurred at addReligion for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                if ((err.code == 11000) ||(err.code == 11001)) {
                    var temp = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}')) ;
                    temp=temp.trim(temp.replace("\""," "));
                    output.push(temp);
                    res.json({"message":"Already exists"});
                }
                else {
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                }
            } else {
                res.json({"message":"success"});
            }
        });
    },

    getAllReligion : function (req, res) {
        Religion.find({"clientID" : req.session.clientID},{religionDesc:1}).exec(function (err, religion) {
            if (err) {
                logger.error('Error occurred at getAllReligion for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.json(religion);
            }
        });
    },

    deleteReligion : function (req, res) {
        findReferences(req.session.clientID, 'Religion', req.params.religionID, function (err, hasReference) {
            if(err){
                logger.error('Error occurred at findReferences in deleteReligion for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                if(!hasReference){
                    Religion.remove({'_id': req.params.religionID}, function (err, religion) {
                        if (err) {
                            logger.error('Error occurred at deleteReligion for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                            return res.status(400).send({
                                message: errorHandler.getErrorMessage(err)
                            });
                        } else {
                            res.json({"message":"success"});
                        }
                    });
                } else {
                    res.status(400).json({"message":"You are unable to delete this value because it is used in one or more client records. Please update this where applicable in order to delete this value."});
                }
            }
        })

    },

    getReligionByID : function (req, res) {
        Religion.findOne({'_id': req.params.religionID},{religionDesc:1}, function (err, religion) {
            if (err) {
                logger.error('Error occurred at getReligionByID for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.json(religion);
            }
        });
    },

    updateReligion : function (req, res) {
        var output = [];
        Religion.update({'_id': req.params.religionID}, {$set : req.body, "updated" : new Date(), "updatedBy" : req.session.userID}, function (err, religion) {
            if (err) {
                logger.error('Error occurred at updateReligion for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                if ((err.code == 11000) ||(err.code == 11001)) {
                    var temp = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}')) ;
                    temp=temp.trim(temp.replace("\""," "));
                    output.push(temp);
                    res.json({"message":"Already exists"});
                }
                else {
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                }
            } else {
                res.json({"message":"suceess"});
            }
        });
    },
    /* Religion Changes - End */

    /* State  Changes - Start */
    addNewState : function (req, res) {
        var output = [];
        var state = new State(req.body);
        state.created = new Date();
        state.clientID = req.session.clientID;
        state.createdBy = req.session.userID;
        state.save(function (err) {
            if (err) {
                logger.error('Error occurred at addNewState for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                if ((err.code == 11000) ||(err.code == 11001)) {
                    var temp = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}')) ;
                    temp=temp.trim(temp.replace("\""," "));
                    output.push(temp);
                    res.json({"message":"Already exists"});
                }
                else {
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                }
            } else {
                res.json({"message":"success"});
            }
        });
    },

    getAllStates : function (req, res) {
        State.find({"clientID" : req.session.clientID},{stateDesc:1}).exec(function (err, state) {
            if (err) {
                logger.error('Error occurred at getAllStates for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.json(state);
            }
        });
    },

    deleteState : function (req, res) {

        findReferencesState(req.session.clientID, req.params.stateID, function (err, hasReference) {
            if(err){
                logger.error('Error occurred at findReferencesState in deleteState for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                if(!hasReference){
                    State.remove({'_id': req.params.stateID}, function (err, state) {
                        if (err) {
                            logger.error('Error occurred at deleteState for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                            return res.status(400).send({
                                message: errorHandler.getErrorMessage(err)
                            });
                        } else {
                            res.json({"message":"success"});
                        }
                    });
                } else {
                    res.status(400).json({"message":"You are unable to delete this value because it is used in one or more client records. Please update this where applicable in order to delete this value."});
                }
            }
        });
    },

    getStateByID : function (req, res) {
        State.findOne({'_id': req.params.stateID},{stateDesc:1}, function (err, state) {
            if (err) {
                logger.error('Error occurred at getStateByID for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.json(state);
            }
        });
    },

    updateState : function (req, res) {
        var output = [];
        State.update({'_id': req.params.stateID}, {$set : req.body, "updated" : new Date(), "updatedBy" : req.session.userID}, function (err, state) {
            if (err) {
                logger.error('Error occurred at updateState for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                if ((err.code == 11000) ||(err.code == 11001)) {
                    var temp = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}')) ;
                    temp=temp.trim(temp.replace("\""," "));
                    output.push(temp);
                    res.json({"message":"Already exists"});
                }
                else {
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                }
            } else {
                res.json({"message":"suceess"});
            }
        });
    },
    /* State Changes - End */

    /* Supervisor  Changes - Start */
    addNewSupervisor : function (req, res) {
        var output = [];
        var supervisor = new Supervisor(req.body);
        supervisor.created = new Date();
        supervisor.clientID = req.session.clientID;
        supervisor.createdBy = req.session.userID;
        supervisor.save(function (err) {
            if (err) {
                logger.error('Error occurred at addNewSupervisor for clientID ' + req.session.clientID + ' and userID ' + req.session.userID + 'info ' + JSON.stringify(err));
                if ((err.code == 11000) || (err.code == 11001)) {
                    var temp = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}'));
                    temp = temp.trim(temp.replace("\"", " "));
                    output.push(temp);
                    res.json({"message": "Already exists"});
                } else {
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                }
            } else {
                res.json({"message": "success"});
            }
        });
    },

    getAllSupervisor : function (req, res) {
        Supervisor.find({"clientID" : req.session.clientID},{supervisorDesc:1}).exec(function (err, supervisor) {
            if (err) {
                logger.error('Error occurred at getAllSupervisor for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {

                res.json(supervisor);
            }
        });
    },

    deleteSupervisor : function (req, res) {
        findReferencesSuspervisor(req.session.clientID, req.params.supervisorID, function (err, hasReference) {
            if(err){
                logger.error('Error occurred at findReferencesSuspervisor in deleteSupervisor for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                if(!hasReference){
                    Supervisor.remove({'_id': req.params.supervisorID}, function (err, state) {
                        if (err) {
                            logger.error('Error occurred at deleteSupervisor for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                            return res.status(400).send({
                                message: errorHandler.getErrorMessage(err)
                            });
                        } else {
                            res.json({"message":"success"});
                        }
                    });
                } else {
                    res.status(400).json({"message":"You are unable to delete this value because it is used in one or more client records. Please update this where applicable in order to delete this value."});
                }
            }
        });
    },

    getSupervisorByID : function (req, res) {
          Supervisor.findOne({'_id': req.params.supervisorID},{supervisorDesc:1}, function (err, supervisor) {
            if (err) {
                logger.error('Error occurred at getSupervisorByID for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.json(supervisor);
            }
        });
    },

    updateSupervisor : function (req, res) {
        var output = [];
        Supervisor.update({'_id': req.params.supervisorID}, {
            $set: req.body,
            "updated": new Date(),
            "updatedBy": req.session.userID
        }, function (err, supervisor) {
            if (err) {
                logger.error('Error occurred at updatesupervisor for clientID ' + req.session.clientID + ' and userID ' + req.session.userID + 'info ' + JSON.stringify(err));
                if ((err.code == 11000) || (err.code == 11001)) {
                    var temp = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}'));
                    temp = temp.trim(temp.replace("\"", " "));
                    output.push(temp);
                    res.json({"message": "Already exists"});
                } else {
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                }
            } else {
                res.json({"message": "success"});
            }
        });
    },
    /* Supervisor Changes - End */

    /* crime of conviction  Changes - Start */
    addNewCrimeofConviction : function (req, res) {
        var output = [];
        var crimeofconviction = new CrimeOfConv(req.body);
        crimeofconviction.created = new Date();
        crimeofconviction.clientID = req.session.clientID;
        crimeofconviction.createdBy = req.session.userID;
        crimeofconviction.save(function (err) {
            if (err) {
                logger.error('Error occurred at addNewCrimeofConviction for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                if ((err.code == 11000) ||(err.code == 11001)) {
                    var temp = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}')) ;
                    temp=temp.trim(temp.replace("\""," "));
                    output.push(temp);
                    res.json({"message":"Already exists"});
                }
                else {
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                }
            } else {
                res.json({"message":"success"});
            }
        });
    },

    getAllCrimeofConvictions : function (req, res) {
        CrimeOfConv.find({"clientID" : req.session.clientID},{cocDesc:1}).exec(function (err, crimeofconviction) {
            if (err) {
                logger.error('Error occurred at getAllCrimeofConvictions for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.json(crimeofconviction);
            }
        });
    },

    deleteCrimeofConviction : function (req, res) {
        CrimeOfConv.remove({'_id': req.params.cocID}, function (err, crimeofconviction) {
            if (err) {
                logger.error('Error occurred at deleteCrimeofConviction for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.json({"message":"success"});
            }
        });
    },

    getCrimeofConvictionByID : function (req, res) {
        CrimeOfConv.findOne({'_id': req.params.cocID},{cocDesc: 1}, function (err, crimeofconviction) {
            if (err) {
                logger.error('Error occurred at getCrimeofConvictionByID for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.json(crimeofconviction);
            }
        });
    },

    updateCrimeofConviction : function (req, res) {
        var output = [];
        CrimeOfConv.update({'_id': req.params.cocID}, {$set :req.body,"updated" : new Date(), "updatedBy" : req.session.userID}, function (err, crimeofconviction) {
            if (err) {
                logger.error('Error occurred at updateCrimeofConviction for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                if ((err.code == 11000) ||(err.code == 11001)) {
                    var temp = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}')) ;
                    temp=temp.trim(temp.replace("\""," "));
                    output.push(temp);
                    res.json({"message":"Already exists"});
                }
                else {
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                }
            } else {
                res.json({"message":"suceess"});
            }
        });
    },
    /* Crime Of Conviction Changes - End */


    /* native language  Changes - Start */
    addNewNativeLanguage : function (req, res) {
        var output = [];
        var nativelanguage = new NativeLanguage(req.body);
        nativelanguage.created = new Date();
        nativelanguage.clientID = req.session.clientID;
        nativelanguage.createdBy = req.session.userID;
        nativelanguage.save(function (err) {
            if (err) {
                logger.error('Error occurred at addNewNativeLanguage for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                if ((err.code == 11000) ||(err.code == 11001)) {
                    var temp = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}')) ;
                    temp=temp.trim(temp.replace("\""," "));
                    output.push(temp);
                    res.json({"message":"Already exists"});
                }
                else {
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                }
            } else {
                res.json({"message":"success"});
            }
        });
    },

    getAllNativeLanguages : function (req, res) {
        NativeLanguage.find({"clientID" : req.session.clientID},{nativeLangDesc:1}).exec(function (err, nativelanguage) {
            if (err) {
                logger.error('Error occurred at getAllNativeLanguages for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.json(nativelanguage);
            }
        });
    },

    deleteNativeLanguage : function (req, res) {
        findReferences(req.session.clientID, 'NativeLanguage', req.params.nativeLangID, function (err, hasReference) {
            if(err){
                logger.error('Error occurred at findReferences in deleteNativeLanguage for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                if(!hasReference){
                    NativeLanguage.remove({'_id': req.params.nativeLangID}, function (err, nativelanguage) {
                        if (err) {
                            logger.error('Error occurred at deleteNativeLanguage for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                            return res.status(400).send({
                                message: errorHandler.getErrorMessage(err)
                            });
                        } else {
                            res.json({"message":"success"});
                        }
                    });
                } else {
                    res.status(400).json({"message":"You are unable to delete this value because it is used in one or more client records. Please update this where applicable in order to delete this value."});
                }
            }
        });
    },

    getNativeLanguageByID : function (req, res) {
        NativeLanguage.findOne({'_id': req.params.nativeLangID},{nativeLangDesc:1}, function (err, nativelanguage) {
            if (err) {
                logger.error('Error occurred at getNativeLanguageByID for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.json(nativelanguage);
            }
        });
    },

    updateNativeLanguage : function (req, res) {
        var output = [];
        NativeLanguage.update({'_id': req.params.nativeLangID}, {$set : req.body,"updated" : new Date(), "updatedBy" : req.session.userID}, function (err, nativelanguage) {
            if (err) {
                if ((err.code == 11000) ||(err.code == 11001)) {
                    var temp = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}')) ;
                    temp=temp.trim(temp.replace("\""," "));
                    output.push(temp);
                    res.json({"message":"Already exists"});
                }
                else {
                    logger.error('Error occurred at updateNativeLanguage for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                }
            } else {
                res.json({"message":"suceess"});
            }
        });
    },
    /* Native Language Changes - End */

    /* Assignment Status Changes - Start */
    addAssignmentStatus : function (req, res) {
        var output = [];
        var assignmentstatus = new AssignmentStatus(req.body);
        assignmentstatus.created = new Date();
        assignmentstatus.clientID = req.session.clientID;
        assignmentstatus.createdBy = req.session.userID;
        assignmentstatus.save(function (err) {
            if (err) {
                if ((err.code == 11000) ||(err.code == 11001)) {
                    var temp = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}')) ;
                    temp=temp.trim(temp.replace("\""," "));
                    output.push(temp);
                    res.json({"message":"Already exists"});
                }
                else {
                    logger.error('Error occurred at addAssignmentStatus for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                }
            } else {
                res.json({"message":"success"});
            }
        });
    },

    getAllAssignmentStatus : function (req, res) {
        AssignmentStatus.find({"clientID" : req.session.clientID},{assignmentstatusDesc:1}).exec(function (err, assignmentstatus) {
            if (err) {
                logger.error('Error occurred at getAllAssignmentStatus for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.json(assignmentstatus);
            }
        });
    },

    deleteAssignmentStatus : function (req, res) {

        findReferencesInAsgmt(req.session.clientID, 'AssignmentStatus', req.params.assignmentstatusID, function (err, hasReference) {
            if(err){
                logger.error('Error occurred at findReferencesInAsgmt in deleteAssignmentStatus for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                if(!hasReference){
                    AssignmentStatus.remove({'_id': req.params.assignmentstatusID}, function (err, assignmentstatus) {
                        if (err) {
                            logger.error('Error occurred at deleteAssignmentStatus for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                            return res.status(400).send({
                                message: errorHandler.getErrorMessage(err)
                            });
                        } else {
                            res.json({"message":"success"});
                        }
                    });
                } else {
                    res.status(400).json({"message":"You are unable to delete this value because it is used in one or more client records. Please update this where applicable in order to delete this value."});
                }
            }
        })
    },

    getAssignmentStatusByID : function (req, res) {
        AssignmentStatus.findOne({'_id': req.params.assignmentstatusID},{assignmentstatusDesc: 1}, function (err, assignmentstatus) {
            if (err) {
                logger.error('Error occurred at getAssignmentStatusByID for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.json(assignmentstatus);
            }
        });
    },

    updateAssignmentStatus : function (req, res) {
        var output = [];
        AssignmentStatus.update({'_id': req.params.assignmentstatusID}, {$set : req.body, "updated" : new Date(), "updatedBy" : req.session.userID}, function (err, assignmentstatus) {
            if (err) {
                if ((err.code == 11000) ||(err.code == 11001)) {
                    var temp = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}')) ;
                    temp=temp.trim(temp.replace("\""," "));
                    output.push(temp);
                    res.json({"message":"Already exists"});
                }
                else {
                    logger.error('Error occurred at updateAssignmentStatus for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                }
            } else {
                res.json({"message":"suceess"});
            }
        });
    },
    /* Assignment Status Changes - End */

    /* Assessment Frequency Changes - Start */
    addAssessmentFrequency : function (req, res) {
        var output = [];
        var assessmentfrequency = new AssessmentFrequency(req.body);
        assessmentfrequency.created = new Date();
        assessmentfrequency.clientID = req.session.clientID;
        assessmentfrequency.createdBy = req.session.userID;
        assessmentfrequency.save(function (err) {
            if (err) {
                if ((err.code == 11000) ||(err.code == 11001)) {
                    var temp = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}')) ;
                    temp=temp.trim(temp.replace("\""," "));
                    output.push(temp);
                    res.json({"message":"Already exists"});
                }
                else {
                    logger.error('Error occurred at addAssessmentFrequency for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                }
            } else {
                res.json({"message":"success"});
            }
        });
    },

    getAllAssessmentFrequency : function (req, res) {
        AssessmentFrequency.find({"clientID" : req.session.clientID},{assessmentfrequencyDesc:1}).exec(function (err, assessmentfrequency) {
            if (err) {
                logger.error('Error occurred at getAllAssessmentFrequency for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.json(assessmentfrequency);
            }
        });
    },

    deleteAssessmentFrequency : function (req, res) {

        findReferencesInAsgmt(req.session.clientID, 'AssessmentFrequency', req.params.assessmentfrequencyID, function (err, hasReference) {
            if(err){
                logger.error('Error occurred at findReferencesInAsgmt in deleteAssessmentFrequency for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                if(!hasReference){
                    AssessmentFrequency.remove({'_id': req.params.assessmentfrequencyID}, function (err, assessmentfrequency) {
                        if (err) {
                            logger.error('Error occurred at deleteAssessmentFrequency for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                            return res.status(400).send({
                                message: errorHandler.getErrorMessage(err)
                            });
                        } else {
                            res.json({"message":"success"});
                        }
                    });
                } else {
                    res.status(400).json({"message":"You are unable to delete this value because it is used in one or more client records. Please update this where applicable in order to delete this value."});
                }
            }
        });
    },

    getAssessmentFrequencyByID : function (req, res) {
        AssessmentFrequency.findOne({'_id': req.params.assessmentfrequencyID},{assessmentfrequencyDesc:1}, function (err, assessmentfrequency) {
            if (err) {
                logger.error('Error occurred at getAssessmentFrequencyByID for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.json(assessmentfrequency);
            }
        });
    },

    updateAssessmentFrequency : function (req, res) {
        var output = [];
        AssessmentFrequency.update({'_id': req.params.assessmentfrequencyID}, {$set : req.body,"updated" : new Date(), "updatedBy" : req.session.userID}, function (err, assessmentfrequency) {
            if (err) {
                if ((err.code == 11000) ||(err.code == 11001)) {
                    var temp = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}')) ;
                    temp=temp.trim(temp.replace("\""," "));
                    output.push(temp);
                    res.json({"message":"Already exists"});
                }
                else {
                    logger.error('Error occurred at updateAssessmentFrequency for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                }
            } else {
                res.json({"message":"suceess"});
            }
        });
    },
    /* Assessment Frequency Changes - End */

    /* Employment Type Changes - Start */
    addEmploymentType : function (req, res) {
        var output = [];
        var emptype = new EmploymentType(req.body);
        emptype.created = new Date();
        emptype.clientID = req.session.clientID;
        emptype.createdBy = req.session.userID;
        emptype.save(function (err) {
            if (err) {
                if ((err.code == 11000) ||(err.code == 11001)) {
                    var temp = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}')) ;
                    temp=temp.trim(temp.replace("\""," "));
                    output.push(temp);
                    res.json({"message":"Already exists"});
                }
                else {
                    logger.error('Error occurred at addEmploymentType for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                }
            } else {
                res.json({"message":"success"});
            }
        });
    },

    getAllEmploymentTypes : function (req, res) {
        EmploymentType.find({"clientID" : req.session.clientID},{employmenttypeDesc:1}).exec(function (err, emptype) {
            if (err) {
                logger.error('Error occurred at getAllEmploymentTypes for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.json(emptype);
            }
        });
    },

    deleteEmploymentType : function (req, res) {

        findReferencesInEmp(req.session.clientID, 'EmploymentType', req.params.employmenttypeID, function (err, hasReference) {
            if(err){
                logger.error('Error occurred at findReferencesInEmp in deleteEmploymentType for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                if(!hasReference){
                    EmploymentType.remove({'_id': req.params.employmenttypeID}, function (err, emptype) {
                        if (err) {
                            logger.error('Error occurred at deleteEmploymentType for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                            return res.status(400).send({
                                message: errorHandler.getErrorMessage(err)
                            });
                        } else {
                            res.json({"message":"success"});
                        }
                    });
                } else {
                    res.status(400).json({"message":"You are unable to delete this value because it is used in one or more client records. Please update this where applicable in order to delete this value."});
                }
            }
        });
    },

    getEmploymentTypeByID : function (req, res) {
        EmploymentType.findOne({'_id': req.params.employmenttypeID},{employmenttypeDesc:1}, function (err, emptype) {
            if (err) {
                logger.error('Error occurred at getEmploymentTypeByID for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.json(emptype);
            }
        });
    },

    updateEmploymentType : function (req, res) {
        var output = [];
        EmploymentType.update({'_id': req.params.employmenttypeID}, {$set : req.body, "updated" : new Date(), "updatedBy" : req.session.userID}, function (err, emptype) {
            if (err) {
                if ((err.code == 11000) ||(err.code == 11001)) {
                    var temp = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}')) ;
                    temp=temp.trim(temp.replace("\""," "));
                    output.push(temp);
                    res.json({"message":"Already exists"});
                }
                else {
                    logger.error('Error occurred at updateEmploymentType for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                }
            } else {
                res.json({"message":"suceess"});
            }
        });
    },
    /* Employment Type Changes - End */

    /* Job Code Changes - Start */
    addJobCode : function (req, res) {
        var output = [];
        var jobcode = new JobCode(req.body);
        jobcode.created = new Date();
        jobcode.clientID = req.session.clientID;
        jobcode.createdBy = req.session.userID;
        jobcode.save(function (err) {
            if (err) {
                if ((err.code == 11000) ||(err.code == 11001)) {
                    var temp = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}')) ;
                    temp=temp.trim(temp.replace("\""," "));
                    output.push(temp);
                    res.json({"message":"Already exists"});
                }
                else {
                    logger.error('Error occurred at addJobCode for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                }
            } else {
                res.json({"message":"success"});
            }
        });
    },

    getAllJobCodes : function (req, res) {
        JobCode.find({"clientID" : req.session.clientID},{jobDesc:1}).exec(function (err, jobcode) {
            if (err) {
                logger.error('Error occurred at getAllJobCodes for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.json(jobcode);
            }
        });
    },

    deleteJobCode : function (req, res) {

        findReferencesInEmp(req.session.clientID, 'JobCode', req.params.jobcodeID, function (err, hasReference) {
            if(err){
                logger.error('Error occurred at findReferencesInEmp in deleteJobCode for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                if(!hasReference){
                    JobCode.remove({'_id': req.params.jobcodeID}, function (err, jobcode) {
                        if (err) {
                            logger.error('Error occurred at deleteJobCode for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                            return res.status(400).send({
                                message: errorHandler.getErrorMessage(err)
                            });
                        } else {
                            res.json({"message":"success"});
                        }
                    });
                } else {
                    res.status(400).json({"message":"You are unable to delete this value because it is used in one or more client records. Please update this where applicable in order to delete this value."});
                }
            }
        });
    },

    getJobCodeByID : function (req, res) {
        JobCode.findOne({'_id': req.params.jobcodeID},{jobDesc:1}, function (err, jobcode) {
            if (err) {
                logger.error('Error occurred at getJobCodeByID for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.json(jobcode);
            }
        });
    },

    updateJobCode : function (req, res) {
        var output = [];
        JobCode.update({'_id': req.params.jobcodeID}, {$set : req.body, "updated" : new Date(), "updatedBy" : req.session.userID}, function (err, jobcode) {
            if (err) {
                if ((err.code == 11000) ||(err.code == 11001)) {
                    var temp = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}')) ;
                    temp=temp.trim(temp.replace("\""," "));
                    output.push(temp);
                    res.json({"message":"Already exists"});
                }
                else {
                    logger.error('Error occurred at updateJobCode for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                }
            } else {
                res.json({"message":"suceess"});
            }
        });
    },
    /* Job Code Changes - End */

    /* Program Name Changes - Start */
    addProgramName : function (req, res) {
        var output = [];
        var programname = new ProgramName(req.body);
        programname.created = new Date();
        programname.clientID = req.session.clientID;
        programname.createdBy = req.session.userID;
        programname.save(function (err) {
            if (err) {
                if ((err.code == 11000) ||(err.code == 11001)) {
                    var temp = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}')) ;
                    temp=temp.trim(temp.replace("\""," "));
                    output.push(temp);
                    res.json({"message":"Already exists"});
                }
                else {
                    logger.error('Error occurred at addProgramName for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                }
            } else {
                res.json({"message":"success"});
            }
        });
    },

    getAllProgramNames : function (req, res) {
        ProgramName.find({"clientID" : req.session.clientID},{programNameDesc: 1}).exec(function (err, programname) {
            if (err) {
                logger.error('Error occurred at getAllProgramNames for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.json(programname);
            }
        });
    },

    deleteProgramName : function (req, res) {

        findReferencesPgmName(req.session.clientID, req.params.programnameID, function (err, hasReference) {
            if(err){
                logger.error('Error occurred at findReferencesPgmName in deleteProgramName for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                if(!hasReference){
                    ProgramName.remove({'_id': req.params.programnameID}, function (err, programname) {
                        if (err) {
                            logger.error('Error occurred at deleteProgramName for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                            return res.status(400).send({
                                message: errorHandler.getErrorMessage(err)
                            });
                        } else {
                            res.json({"message":"success"});
                        }
                    });
                } else {
                    res.status(400).json({"message":"You are unable to delete this value because it is used in one or more client records. Please update this where applicable in order to delete this value."});
                }
            }
        });
    },

    getProgramNameByID : function (req, res) {
        ProgramName.findOne({'_id': req.params.programnameID},{programNameDesc: 1}, function (err, programname) {
            if (err) {
                logger.error('Error occurred at getProgramNameByID for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.json(programname);
            }
        });
    },

    updateProgramName : function (req, res) {
        var output = [];
        ProgramName.update({'_id': req.params.programnameID}, {$set : req.body, "updated" : new Date(), "updatedBy" : req.session.userID}, function (err, programname) {
            if (err) {
                if ((err.code == 11000) ||(err.code == 11001)) {
                    var temp = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}')) ;
                    temp=temp.trim(temp.replace("\""," "));
                    output.push(temp);
                    res.json({"message":"Already exists"});
                }
                else {
                    logger.error('Error occurred at updateProgramName for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                }
            } else {
                res.json({"message":"suceess"});
            }
        });
    },
    /* Program Name Changes - End */

    /* Internal Program Name Changes - Start */

    addInternalProramName : function(req, res){
        var output = [];
        var internalprogramname = new InternalProgramName(req.body);
        internalprogramname.created = new Date();
        internalprogramname.clientID = req.session.clientID;
        internalprogramname.createdBy = req.session.userID;
        internalprogramname.save(function (err) {
            if (err) {
                if ((err.code == 11000) ||(err.code == 11001)) {
                    var temp = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}')) ;
                    temp=temp.trim(temp.replace("\""," "));
                    output.push(temp);
                    res.json({"message":"Already exists"});
                }
                else {
                    logger.error("Error occurred during addInternalProramName for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                }
            } else {
                res.json({"message":"success"});
            }
        })
    },

    getAllInternalProgramNames : function (req, res) {
        InternalProgramName.find({"clientID" : req.session.clientID},{internalProgramNameDesc: 1}).exec(function (err, internalprogramnames) {
            if (err) {
                logger.error("Error occurred during getAllInternalProgramNames for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.json(internalprogramnames);
            }
        })
    },

    getInternalProgramNameByID : function (req, res) {
        InternalProgramName.findOne({"_id" : req.params.internalproramnameID},{internalProgramNameDesc: 1}, function (err, internalprogramname) {
            if (err) {
                logger.error("Error occurred during getInternalProgramNameByID for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.json(internalprogramname);
            }
        });
    },

    updateInternalProgramName : function (req, res) {
        var output = [];
        InternalProgramName.update({'_id': req.params.internalproramnameID}, {$set : req.body, "updated" : new Date(), "updatedBy" : req.session.userID}, function (err, internalprogramname) {
            if (err) {
                if ((err.code == 11000) ||(err.code == 11001)) {
                    var temp = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}')) ;
                    temp=temp.trim(temp.replace("\""," "));
                    output.push(temp);
                    res.json({"message":"Already exists"});
                }
                else {
                    logger.error("Error occurred during updateInternalProgramName for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                }
            } else {
                res.json({"message":"suceess"});
            }
        });
    },

    deleteInternalProgramName : function (req, res) {
        findReferences(req.session.clientID, 'InternalProgramName', req.params.internalproramnameID, function (err, hasReference) {
            if(err){
                logger.error('Error occurred at findReferences in deleteInternalProgramName for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                if(!hasReference){
                    InternalProgramName.remove({'_id': req.params.internalproramnameID}, function (err, internalprogramname) {
                        if (err) {
                            logger.error("Error occurred during deleteInternalProgramName for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                            return res.status(400).send({
                                message: errorHandler.getErrorMessage(err)
                            });
                        } else {
                            res.json({"message":"success"});
                        }
                    });
                } else {
                    res.status(400).json({"message":"You are unable to delete this value because it is used in one or more client records. Please update this where applicable in order to delete this value."});
                }
            }
        });
    },
    /* Internal Program Name Changes - End */

    /* Initiative Program Name Changes - Start */

    addInitiativeLookup : function(req, res){
        var output = [];
        var initiative = new InitiativeLookup(req.body);
        initiative.created = new Date();
        initiative.clientID = req.session.clientID;
        initiative.createdBy = req.session.userID;
        initiative.save(function (err) {
            if (err) {
                if ((err.code == 11000) ||(err.code == 11001)) {
                    var temp = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}')) ;
                    temp=temp.trim(temp.replace("\""," "));
                    output.push(temp);
                    res.status(200).json({"message":"Already exists"});
                }
                else {
                    logger.error("Error occurred during addInitiativeLookup for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                }
            } else {
                res.json({"message":"success"});
            }
        })
    },

    getAllInitiativeLookups : function (req, res) {
        InitiativeLookup.aggregate([
            { $match: { "clientID": mongoose.Types.ObjectId(req.session.clientID) } },
            {
                $lookup :
                {
                    "from" : "programnames",
                    "localField" : "program",
                    "foreignField" : "_id",
                    "as" : "programname"
                }

            },
            {
                $unwind : "$programname"
            },
            {
                $project: {
                    "initiative" : 1,
                    "program" : "$programname.programNameDesc",
                }
            }
        ]).exec(function (err, initiative) {
            if (err) {
                logger.error("Error occurred during getAllInitiativeLookups for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(initiative);
            }
        });
    },

    getInitiativeLookupByID : function (req, res) {
        InitiativeLookup.findById({"_id" : req.params.initiativeID},{initiative: 1, program: 1}, function (err, initiative) {
            if (err) {
                logger.error("Error occurred during getInitiativeLookupByID for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                Initiative.findOne({initiativename: initiative._id, programname: initiative.program},function (err, init) {
                    if (err) {
                        logger.error("Error occurred during getInitiativeLookupByID initiative find for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                        return res.status(400).send({
                            message: errorHandler.getErrorMessage(err)
                        });
                    } else {
                        if(_.isEmpty(init)){
                            res.status(200).json(initiative);
                        }else {
                            var initObj = {};
                            initObj._id = initiative._id;
                            initObj.initiative = initiative.initiative;
                            initObj.program = initiative.program;
                            initObj.reference = true;
                            res.status(200).json(initObj);
                        }
                    }
                })
            }
        });
    },

    updateInitiativeLookup : function (req, res) {
        var output = [];
        InitiativeLookup.update({'_id': req.params.initiativeID}, {$set : req.body, "updated" : new Date(), "updatedBy" : req.session.userID}, function (err, initiative) {
            if (err) {
                if ((err.code == 11000) ||(err.code == 11001)) {
                    var temp = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}')) ;
                    temp=temp.trim(temp.replace("\""," "));
                    output.push(temp);
                    res.status(200).json({"message":"Already exists"});
                }
                else {
                    logger.error("Error occurred during updateInitiativeLookup for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                }
            } else {
                res.json({"message":"suceess"});
            }
        });
    },

    getInitiativeLookupByProgram : function (req, res) {
        InitiativeLookup.find({"program" : mongoose.Types.ObjectId(req.params.programID)}, {initiative : 1}, function (err, initiative) {
            if (err) {
                logger.error("Error occurred during getInitiativeLookupByProgram for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.json(initiative);
            }
        })
    },

    deleteInitiativeLookup : function (req, res) {
        findReferencesInitLookup(req.session.clientID, req.params.initiativeID, function (err, hasReference) {
            if(err){
                logger.error('Error occurred at findReferencesInitLookup in deleteInitiativeLookup for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                if(!hasReference){
                    InitiativeLookup.remove({'_id': req.params.initiativeID}, function (err, initiative) {
                        if (err) {
                            logger.error("Error occurred during deleteInitiativeLookup for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                            return res.status(400).send({
                                message: errorHandler.getErrorMessage(err)
                            });
                        } else {
                            res.json({"message":"success"});
                        }
                    });
                } else {
                    res.status(400).json({"message":"You are unable to delete this value because it is used in one or more client records. Please update this where applicable in order to delete this value."});
                }
            }
        });

    },

    /* Initiative Changes - End */

    /* Employer Changes - Start */
    addEmployer : function (req, res) {
        var output = [];
        var employer = new Employer(req.body);
        employer.created = new Date();
        employer.clientID = req.session.clientID;
        employer.createdBy = req.session.userID;
        employer.save(function (err) {
            if (err) {
                if ((err.code == 11000) ||(err.code == 11001)) {
                    var temp = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}')) ;
                    temp=temp.trim(temp.replace("\""," "));
                    output.push(temp);
                    res.json({"message":"Already exists"});
                }
                else {
                    logger.error('Error occurred at addEmployer for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                }
            } else {
                res.json({"message":"success"});
            }
        });
    },

    getAllEmployers : function (req, res) {
        Employer.find({"clientID" : req.session.clientID}).exec(function (err, employers) {
            if (err) {
                logger.error('Error occurred at getAllEmployers for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.json(employers);
            }
        });
    },

    deleteEmployer : function (req, res) {
        Employer.remove({'_id': req.params.employerID}, function (err, employer) {
            if (err) {
                logger.error('Error occurred at deleteEmployer for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.json({"message":"success"});
            }
        });
    },

    getEmployerByID : function (req, res) {
        Employer.findOne({'_id': req.params.employerID}, function (err, employer) {
            if (err) {
                logger.error('Error occurred at getEmployerByID for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.json(employer);
            }
        });
    },

    updateEmployer : function (req, res) {
        var output = [];
        Employer.update({'_id': req.params.employerID}, {$set : req.body, "updated" : new Date(), "updatedBy" : req.session.userID}, function (err, employer) {
            if (err) {
                if ((err.code == 11000) ||(err.code == 11001)) {
                    var temp = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}')) ;
                    temp=temp.trim(temp.replace("\""," "));
                    output.push(temp);
                    res.json({"message":"Already exists"});
                }
                else {
                    logger.error('Error occurred at updateEmployer for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                }
            } else {
                res.json({"message":"suceess"});
            }
        });
    },

    /* Insurance Carrier Changes - Start */
    addInsuranceCarrier : function (req, res) {
        var output = [];
        var insurancecarrier = new InsuranceCarrier(req.body);
        insurancecarrier.created = new Date();
        insurancecarrier.clientID = req.session.clientID;
        insurancecarrier.createdBy = req.session.userID;
        insurancecarrier.save(function (err) {
            if (err) {
                if ((err.code == 11000) ||(err.code == 11001)) {
                    var temp = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}')) ;
                    temp=temp.trim(temp.replace("\""," "));
                    output.push(temp);
                    res.json({"message":"Already exists"});
                }
                else {
                    logger.error("Error occurred during addInsuranceCarrier for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                }
            } else {
                res.json({"message":"success"});
            }
        });
    },

    getAllInsuranceCarriers : function (req, res) {
        InsuranceCarrier.find({"clientID" : req.session.clientID},{insuranceCarrier: 1}).exec(function (err, insurancecarriers) {
            if (err) {
                logger.error("Error occurred during getAllInsuranceCarriers for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.json(insurancecarriers);
            }
        });
    },

    deleteInsuranceCarrier : function (req, res) {
        findReferences(req.session.clientID, 'InsuranceCarrier', req.params.insurancecarrierID, function (err, hasReference) {
            if(err){
                logger.error('Error occurred at findReferences in deleteInsuranceCarrier for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                if(!hasReference){
                    InsuranceCarrier.remove({'_id': req.params.insurancecarrierID}, function (err, insurancecarrier) {
                        if (err) {
                            logger.error("Error occurred during deleteInsuranceCarrier for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                            return res.status(400).send({
                                message: errorHandler.getErrorMessage(err)
                            });
                        } else {
                            res.json({"message":"success"});
                        }
                    });
                } else {
                    res.status(400).json({"message":"You are unable to delete this value because it is used in one or more client records. Please update this where applicable in order to delete this value."});
                }
            }
        });
    },

    getInsuranceCarrierByID : function (req, res) {
        InsuranceCarrier.findOne({'_id': req.params.insurancecarrierID},{insuranceCarrier: 1}, function (err, insurancecarrier) {
            if (err) {
                logger.error("Error occurred during getInsuranceCarrierByID for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.json(insurancecarrier);
            }
        });
    },

    updateInsuranceCarrier : function (req, res) {
        var output = [];
        InsuranceCarrier.update({'_id': req.params.insurancecarrierID}, {$set : req.body, "updated" : new Date(), "updatedBy" : req.session.userID}, function (err, insurancecarrier) {
            if (err) {
                if ((err.code == 11000) ||(err.code == 11001)) {
                    var temp = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}')) ;
                    temp=temp.trim(temp.replace("\""," "));
                    output.push(temp);
                    res.json({"message":"Already exists"});
                }
                else {
                    logger.error("Error occurred during updateInsuranceCarrier for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                }
            } else {
                res.json({"message":"suceess"});
            }
        });
    },

    /* Goals Changes - Start */
    addGoal : function (req, res) {
        var output = [];
        var goal = new Goal(req.body);
        goal.clientID = req.session.clientID;
        goal.created = new Date();
        goal.createdBy = req.session.userID;
        goal.updated = goal.created;
        goal.updatedBy = goal.createdBy;
        goal.save(function (err) {
            if (err) {
                if ((err.code == 11000) ||(err.code == 11001)) {
                    var temp = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}')) ;
                    temp=temp.trim(temp.replace("\""," "));
                    output.push(temp);
                    res.json({"message":"Already exists"});
                }
                else {
                    logger.error("Error occurred during addGoal for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                }
            } else {
                res.json({"message":"success"});
            }
        });
    },

    getGoals : function (req, res) {
        Goal.find({"clientID" : req.session.clientID},{goalDesc: 1}).exec(function (err, goals) {
            if (err) {
                logger.error("Error occurred during getGDSources for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.json(goals);
            }
        });
    },

    getGoalByID : function (req, res) {
        Goal.findOne({'_id': req.params.goalID},{goalDesc: 1}, function (err, goal) {
            if (err) {
                logger.error("Error occurred during getGoalByID for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.json(goal);
            }
        });
    },

    updateGoal : function (req, res) {
        var output = [];
        Goal.update({'_id': req.params.goalID}, {$set : req.body, "updated" : new Date(), "updatedBy" : req.session.userID}, function (err, goal) {
            if (err) {
                if ((err.code == 11000) ||(err.code == 11001)) {
                    var temp = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}')) ;
                    temp=temp.trim(temp.replace("\""," "));
                    output.push(temp);
                    res.json({"message":"Already exists"});
                }
                else {
                    logger.error("Error occurred during updateGoal for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                }
            } else {
                res.json({"message":"suceess"});
            }
        });
    },

    deleteGoal : function (req, res) {
        findReferencesCP(req.session.clientID,'goals',  req.params.goalID, function (err, hasReference) {
            if(err){
                logger.error('Error occurred at findReferences in delete Goal for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                if(!hasReference){
                    Goal.remove({'_id': req.params.goalID}, function (err, goal) {
                        if (err) {
                            logger.error("Error occurred during delete Goal for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                            return res.status(400).send({
                                message: errorHandler.getErrorMessage(err)
                            });
                        } else {
                            res.json({"message":"success"});
                        }
                    });
                } else {
                    res.status(400).json({"message":"You are unable to delete this value because it is used in one or more client records. Please update this where applicable in order to delete this value."});
                }
            }
        });

    },

    /* Grant and Donations Sources Changes - Start */
    addGDSource : function (req, res) {
        var output = [];
        var gdsource = new GDSources(req.body);
        gdsource.clientID = req.session.clientID;
        gdsource.created = new Date();
        gdsource.createdBy = req.session.userID;
        gdsource.updated = gdsource.created;
        gdsource.updatedBy = gdsource.createdBy;
        gdsource.save(function (err) {
            if (err) {
                if ((err.code == 11000) ||(err.code == 11001)) {
                    var temp = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}')) ;
                    temp=temp.trim(temp.replace("\""," "));
                    output.push(temp);
                    res.json({"message":"Already exists"});
                }
                else {
                    logger.error("Error occurred during addGDSource for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                }
            } else {
                res.json({"message":"success"});
            }
        });
    },

    getGDSources : function (req, res) {
        GDSources.find({"clientID" : req.session.clientID},{gdSourceDesc: 1}).exec(function (err, insurancecarriers) {
            if (err) {
                logger.error("Error occurred during getGDSources for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.json(insurancecarriers);
            }
        });
    },

    getGDSourceByID : function (req, res) {
        GDSources.findOne({'_id': req.params.gdsourceID},{gdSourceDesc: 1}, function (err, insurancecarrier) {
            if (err) {
                logger.error("Error occurred during getGDSourceByID for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.json(insurancecarrier);
            }
        });
    },

    updateGDSource : function (req, res) {
        var output = [];
        GDSources.update({'_id': req.params.gdsourceID}, {$set : req.body, "updated" : new Date(), "updatedBy" : req.session.userID}, function (err, insurancecarrier) {
            if (err) {
                if ((err.code == 11000) ||(err.code == 11001)) {
                    var temp = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}')) ;
                    temp=temp.trim(temp.replace("\""," "));
                    output.push(temp);
                    res.json({"message":"Already exists"});
                }
                else {
                    logger.error("Error occurred during updateGDSource for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                }
            } else {
                res.json({"message":"suceess"});
            }
        });
    },
    deleteGDSource : function (req, res) {
        findReferencesGDS(req.session.clientID, req.params.gdsourceID, function (err, hasReference) {
            if(err){
                logger.error('Error occurred at findReferencesGDS in deleteGDSource for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                if(!hasReference){
                    GDSources.remove({'_id': req.params.gdsourceID}, function (err, gdSource) {
                        if (err) {
                            logger.error("Error occurred during deleteGDSource for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                            return res.status(400).send({
                                message: errorHandler.getErrorMessage(err)
                            });
                        } else {
                            res.json({"message":"success"});
                        }
                    });
                } else {
                    res.status(400).json({"message":"You are unable to delete this value because it is used in one or more client records. Please update this where applicable in order to delete this value."});
                }
            }
        });

    },

    /*  Reason for Placement with your Organization Changes - Start */
    addRFPlacement : function (req, res) {
        var output = [];
        var rf = new RFPlacement(req.body);
        rf.clientID = req.session.clientID;
        rf.created = new Date();
        rf.createdBy = req.session.userID;
        rf.updated = rf.created;
        rf.updatedBy = rf.createdBy;
        rf.save(function (err) {
            if (err) {
                if ((err.code == 11000) ||(err.code == 11001)) {
                    var temp = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}')) ;
                    temp=temp.trim(temp.replace("\""," "));
                    output.push(temp);
                    res.json({"message":"Already exists"});
                }
                else {
                    logger.error("Error occurred during addRFPlacement for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                }
            } else {
                res.json({"message":"success"});
            }
        });
    },

    getRFPlacements : function (req, res) {
        RFPlacement.find({"clientID" : req.session.clientID},{rfPlacementDesc: 1}).exec(function (err, rfPlacements) {
            if (err) {
                logger.error("Error occurred during getRFPlacements for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.json(rfPlacements);
            }
        });
    },

    getRFPlacementByID : function (req, res) {
        RFPlacement.findOne({'_id': req.params.rfpID},{rfPlacementDesc: 1}, function (err, rfPlacement) {
            if (err) {
                logger.error("Error occurred during getRFPlacementByID for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.json(rfPlacement);
            }
        });
    },

    updateRFPlacement : function (req, res) {
        var output = [];
        RFPlacement.update({'_id': req.params.rfpID}, {$set : req.body, "updated" : new Date(), "updatedBy" : req.session.userID}, function (err, rfPlacement) {
            if (err) {
                if ((err.code == 11000) ||(err.code == 11001)) {
                    var temp = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}')) ;
                    temp=temp.trim(temp.replace("\""," "));
                    output.push(temp);
                    res.json({"message":"Already exists"});
                }
                else {
                    logger.error("Error occurred during updateRFPlacement for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                }
            } else {
                res.json({"message":"suceess"});
            }
        });
    },
    deleteRFPlacement : function (req, res) {
        findReferences(req.session.clientID, 'RFPlacement', req.params.rfpID, function (err, hasReference) {
            if(err){
                logger.error('Error occurred at findReferences in deleteRFPlacement for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                if(!hasReference){
                    RFPlacement.remove({'_id': req.params.rfpID}, function (err, rfPlacement) {
                        if (err) {
                            logger.error("Error occurred during deleteRFPlacement for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                            return res.status(400).send({
                                message: errorHandler.getErrorMessage(err)
                            });
                        } else {
                            res.json({"message":"success"});
                        }
                    });
                } else {
                    res.status(400).json({"message":"You are unable to delete this value because it is used in one or more client records. Please update this where applicable in order to delete this value."});
                }
            }
        });

    },

    /*  Region Changes - Start */
    addRegion : function (req, res) {
        var region = new Region(req.body);
        region.clientID = req.session.clientID;
        region.created = new Date();
        region.createdBy = req.session.userID;
        region.updated = region.created;
        region.updatedBy = region.createdBy;
        region.save(function (err) {
            if (err) {
                if ((err.code == 11000) ||(err.code == 11001)) {
                    res.json({"message":"Already exists"});
                }
                else {
                    logger.error("Error occurred during addRegion for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                }
            } else {
                res.json({"message":"success"});
            }
        });
    },

    getRegions : function (req, res) {
        Region.find({"clientID" : req.session.clientID},{regionDesc: 1}).exec(function (err, regions) {
            if (err) {
                logger.error("Error occurred during getRegions for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.json(regions);
            }
        });
    },

    getRegionByID : function (req, res) {
        Region.findOne({'_id': req.params.rID},{regionDesc: 1}, function (err, region) {
            if (err) {
                logger.error("Error occurred during getRFPlacementByID for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.json(region);
            }
        });
    },

    updateRegion : function (req, res) {
        Region.update({'_id': req.params.rID}, {$set : req.body, "updated" : new Date(), "updatedBy" : req.session.userID}, function (err, region) {
            if (err) {
                if ((err.code == 11000) ||(err.code == 11001)) {
                    res.json({"message":"Already exists"});
                }
                else {
                    logger.error("Error occurred during updateRegion for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                }
            } else {
                res.json({"message":"suceess"});
            }
        });
    },
    deleteRegion : function (req, res) {
        findReferencesRegion(req.session.clientID, req.params.rID, function (err, hasReference) {
            if(err){
                logger.error('Error occurred at findReferences in deleteRegion for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                if(!hasReference){
                    Region.remove({'_id': req.params.rID}, function (err, region) {
                        if (err) {
                            logger.error("Error occurred during deleteRegion for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                            return res.status(400).send({
                                message: errorHandler.getErrorMessage(err)
                            });
                        } else {
                            res.json({"message":"success"});
                        }
                    });
                } else {
                    res.status(400).json({"message": "You are unable to delete this value because it is used in one or more Referrel sources or Clients or Initiatives or Suppliers or Users records or Neighborhoods. Please update this where applicable in order to delete this value."});
                }
            }
        });
    },

    /*  Referral Source Changes - Start */
    addReferralSource : function (req, res) {
        var rs = new ReferralSource(req.body);
        rs.clientID = req.session.clientID;
        rs.created = new Date();
        rs.createdBy = req.session.userID;
        rs.updated = rs.created;
        rs.updatedBy = rs.createdBy;
        rs.save(function (err) {
            if (err) {
                if ((err.code == 11000) ||(err.code == 11001)) {
                    res.json({"message":"Already exists"});
                }
                else {
                    logger.error("Error occurred during addReferralSource for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                }
            } else {
                res.json({"message":"success"});
            }
        });
    },

    getReferralSources : function (req, res) {
        ReferralSource.aggregate([
            {
                $match: {
                    "clientID" : mongoose.Types.ObjectId(req.session.clientID)
                }
            },
            {
                $lookup: {
                    "from" : "regions",
                    "localField" : "region",
                    "foreignField" : "_id",
                    "as" : "region"
                }
            },
            {
                $unwind: "$region"
            },
            {
                $group: {
                    _id: "$_id",
                    referralSourceName: {$first: "$referralSourceName"},
                    region: {$push:"$region.regionDesc"},
                    organization: {$first: "$organization"},
                    phone: {$first: "$phone"},
                }
            }
        ]).exec(function (err, referralSources) {
            if (err) {
                logger.error("Error occurred during getReferralSources for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.json(referralSources);
            }
        })
    },

    getReferralSourcesRegion : function (req, res) {
        ReferralSource.aggregate([
            {
                $match: req.matchCondObj
            },
            {
                $lookup: {
                    "from" : "regions",
                    "localField" : "region",
                    "foreignField" : "_id",
                    "as" : "region"
                }
            },
            {
                $unwind: "$region"
            },
            {
                $group: {
                    _id: "$_id",
                    referralSourceName: {$first: "$referralSourceName"},
                    region: {$push:"$region.regionDesc"},
                    organization: {$first: "$organization"},
                    phone: {$first: "$phone"},
                }
            }
        ]).exec(function (err, referralSources) {
            if (err) {
                logger.error("Error occurred during getReferralSourcesRegion for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.json(referralSources);
            }
        })
    },

    getReferralSourceByID : function (req, res) {
        ReferralSource.findOne({'_id': req.params.rsID},{organization: 1,phone: 1,referralSourceName: 1,region: 1}).exec( function (err, referralSource) {
            if (err) {
                logger.error("Error occurred during getReferralSourceByID for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.json(referralSource);
            }
        });
    },

    updateReferralSource : function (req, res) {
        ReferralSource.update({'_id': req.params.rsID}, {$set : req.body, "updated" : new Date(), "updatedBy" : req.session.userID}, function (err, referralSource) {
            if (err) {
                if ((err.code == 11000) ||(err.code == 11001)) {
                    res.json({"message":"Already exists"});
                }
                else {
                    logger.error("Error occurred during updateReferralSource for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                }
            } else {
                res.json({"message":"suceess"});
            }
        });
    },
    deleteReferralSource : function (req, res) {
        findReferences(req.session.clientID, 'ReferralSource', req.params.rsID, function (err, hasReference) {
            if(err){
                logger.error('Error occurred at findReferences in deleteReferralSource for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                if(!hasReference){
                    ReferralSource.remove({'_id': req.params.rsID}, function (err, referralSource) {
                        if (err) {
                            logger.error("Error occurred during deleteReferralSource for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                            return res.status(400).send({
                                message: errorHandler.getErrorMessage(err)
                            });
                        } else {
                            res.json({"message":"success"});
                        }
                    });
                } else {
                    res.status(400).json({"message":"You are unable to delete this value because it is used in one or more client records. Please update this where applicable in order to delete this value."});
                }
            }
        });
    },

    /* Skills Set Changes - Start */
    addNewSkillsSet : function (req, res) {
        var output = [];
        var sset = new SkillsSet(req.body);
        sset.created = new Date();
        sset.clientID = req.session.clientID;
        sset.createdBy = req.session.userID;
        sset.save(function (err) {
            if (err) {
                if ((err.code == 11000) ||(err.code == 11001)) {
                    var temp = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}')) ;
                    temp=temp.trim(temp.replace("\""," "));
                    output.push(temp);
                    res.json({"message":"Already exists"});
                }
                else {
                    logger.error('Error occurred at addNewSkillsSet for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                }
            } else {
                res.json({"message":"success"});
            }
        });
    },

    getAllSkillsSet : function (req, res) {
        SkillsSet.find({"clientID" : req.session.clientID}, {ssetDesc: 1}).exec(function (err, sset) {
            if (err) {
                logger.error('Error occurred at getAllSkillsSet for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.json(sset);
            }
        });
    },

    deleteSkillsSet : function (req, res) {
        findReferences(req.session.clientID, 'SkillsSet', req.params.ssetID, function (err, hasReference) {
            if(err){
                logger.error('Error occurred at findReferences in deleteSkillsSet for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                if(!hasReference){
                    SkillsSet.remove({'_id': req.params.ssetID}, function (err, sset) {
                        if (err) {
                            logger.error('Error occurred at deleteSkillsSet for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                            return res.status(400).send({
                                message: errorHandler.getErrorMessage(err)
                            });
                        } else {
                            res.json({"message":"success"});
                        }
                    });
                } else {
                    res.status(400).json({"message":"You are unable to delete this value because it is used in one or more client records. Please update this where applicable in order to delete this value."});
                }
            }
        })
    },

    getSkillsSetByID : function (req, res) {
        SkillsSet.findOne({'_id': req.params.ssetID}, {ssetDesc: 1}, function (err, sset) {
            if (err) {
                logger.error('Error occurred at getSkillsSetByID for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.json(sset);
            }
        });
    },

    updateSkillsSet : function (req, res) {
        var output = [];
        SkillsSet.update({'_id': req.params.ssetID}, {$set : req.body, "updated" : new Date()}, function (err, sset) {
            if (err) {
                logger.error('Error occurred at updateSkillsSet for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                if ((err.code == 11000) ||(err.code == 11001)) {
                    var temp = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}')) ;
                    temp=temp.trim(temp.replace("\""," "));
                    output.push(temp);
                    res.json({"message":"Already exists"});
                }
                else {
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                }
            } else {
                res.json({"message":"suceess"});
            }
        });
    },
    /* Skills Set Changes - End */

    /* Adhoc Services - Start */
    addNewAdhocServices : function (req, res) {
        var output = [];
        var adhocServiceType = new AdhocServiceType(req.body);
        adhocServiceType.created = new Date();
        adhocServiceType.clientID = req.session.clientID;
        adhocServiceType.createdBy = req.session.userID;
        adhocServiceType.save(function (err) {
            if (err) {
                if ((err.code == 11000) ||(err.code == 11001)) {
                    var temp = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}')) ;
                    temp=temp.trim(temp.replace("\""," "));
                    output.push(temp);
                    res.json({"message":"Already exists"});
                }
                else {
                    logger.error('Error occurred at addNewAdhocServices for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                }
            } else {
                res.json({"message":"success"});
            }
        });
    },
    getAllAdhocServicesType : function (req, res) {
        AdhocServiceType.find({"clientID" : req.session.clientID}, {serviceType: 1}).exec(function (err, adhocservice) {
            if (err) {
                logger.error('Error occurred at getAllAdhocServices for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.json(adhocservice);
            }
        });
    },
    deleteAdhocService : function (req, res) {
        findReferencesAS(req.session.clientID, req.params.adhocServiceTypeID, function (err, hasReference) {
            if(err){
                logger.error('Error occurred at findReferences in deleteAdhocService for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                if(!hasReference){
                    AdhocServiceType.remove({'_id': req.params.adhocServiceTypeID}, function (err, adhocservice) {
                        if (err) {
                            logger.error('Error occurred at deleteAdhocService for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                            return res.status(400).send({
                                message: errorHandler.getErrorMessage(err)
                            });
                        } else {
                            res.json({"message":"success"});
                        }
                    });
                } else {
                    res.status(400).json({"message":"You are unable to delete this value because it is used in one or more client records. Please update this where applicable in order to delete this value."});
                }
            }
        })
    },
    getAdhocServiceByID : function (req, res) {
        AdhocServiceType.findOne({'_id': req.params.adhocServiceTypeID}, {serviceType: 1}, function (err, adhocservice) {
            if (err) {
                logger.error('Error occurred at getAdhocServiceByID for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.json(adhocservice);
            }
        });
    },

    updateAdhocServiceType : function (req, res) {
        var output = [];
        AdhocServiceType.update({'_id': mongoose.Types.ObjectId(req.params.adhocServiceTypeID)}, {$set : req.body, "updated" : new Date()}, function (err, adhocservice) {
            if (err) {
                logger.error('Error occurred at updateAdhocService for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                if ((err.code == 11000) ||(err.code == 11001)) {
                    var temp = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}')) ;
                    temp=temp.trim(temp.replace("\""," "));
                    output.push(temp);
                    res.json({"message":"Already exists"});
                }
                else {
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                }
            } else {
                res.json({"message":"suceess"});
            }
        });
    },
    /* Adhoc Service Set Changes - End */

    importLookupData : function (req, res) {
        var output = [];
        var clientid = req.session.clientID;
        var createdDate = new Date();
        var createdBy = req.session.userID;

        RaceBackup.find({},{"_id":0},function (err, docs) {
            if(err){
                logger.error("Error occurred during importLookupData to find RaceBackup for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            }else{

                for (var i = 0; i < docs.length; i++) {
                    var race = new Race();
                    /*race.raceCode = docs[i].raceCode;*/
                    race.raceDesc = docs[i].raceDesc;
                    race.created = createdDate;
                    race.clientID = clientid;
                    race.createdBy = createdBy;
                    race.save(function (err) {
                        if(err){
                            if ((err.code == 11000) ||(err.code == 11001)) {
                                var n = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}')) ;
                                output.push(n);
                            }
                            else{
                                logger.error('Error occurred at importLookupData Race save for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                                return res.status(400).send({
                                    message: errorHandler.getErrorMessage(err)
                                });
                            }
                        }
                    });
                }
            }

        })
        GenderBackup.find({},function (err, docs) {
            if(err){
                logger.error("Error occurred during importLookupData to find GenderBackup for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            }else{
                for (var i = 0; i < docs.length; i++) {
                    var gender = new Gender();
                    /*gender.genderCode = docs[i].genderCode;*/
                    gender.genderDesc = docs[i].genderDesc;
                    gender.created = createdDate;
                    gender.clientID = clientid;
                    gender.createdBy = createdBy;
                    gender.save(function (err) {
                        if(err){
                            if ((err.code == 11000) ||(err.code == 11001)) {
                                var n = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}')) ;
                                output.push(n);
                            }
                            else {
                                logger.error('Error occurred at importLookupData Gender save for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                                return res.status(400).send({
                                    message: errorHandler.getErrorMessage(err)
                                });
                            }
                        }
                    });
                }
            }

        })
        StateBackup.find({},function (err, docs) {
            if(err){
                logger.error("Error occurred during importLookupData to find StateBackup for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            }else{
                for (var i = 0; i < docs.length; i++) {
                    var st = new State();
                    st.created = createdDate;
                    st.clientID = clientid;
                    st.createdBy = createdBy;
                    /*st.stateCode = docs[i].stateCode;*/
                    st.stateDesc = docs[i].stateDesc;
                    st.save(function (err) {
                        if(err){
                            if ((err.code == 11000) ||(err.code == 11001)) {
                                var n = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}')) ;
                                output.push(n);
                            }
                            else {
                                logger.error('Error occurred at importLookupData State save for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                                return res.status(400).send({
                                    message: errorHandler.getErrorMessage(err)
                                });
                            }
                        }
                    });
                }
            }

        })
        MaritalStatusBackup.find({},function (err, docs) {
            if(err){
                logger.error("Error occurred during importLookupData to find MaritalStatusBackup for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            }else{
                for (var i = 0; i < docs.length; i++) {
                    var ms = new MaritalStatus();
                    ms.created = createdDate;
                    ms.clientID = clientid;
                    ms.createdBy = createdBy;
                    /*ms.mstatusCode = docs[i].mstatusCode;*/
                    ms.mstatusDesc = docs[i].mstatusDesc;
                    ms.save(function (err) {
                        if(err){
                            if ((err.code == 11000) ||(err.code == 11001)) {
                                var n = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}')) ;
                                output.push(n);
                            }
                            else {
                                logger.error('Error occurred at importLookupData MaritalStatus save for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                                return res.status(400).send({
                                    message: errorHandler.getErrorMessage(err)
                                });
                            }
                        }
                    });
                }
            }

        })
        ResidenceTypeBackup.find({},function (err, docs) {
            if(err){
                logger.error("Error occurred during importLookupData to find ResidenceTypeBackup for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            }else{
                for (var i = 0; i < docs.length; i++) {
                    var rtype = new ResidenceType();
                    rtype.created = createdDate;
                    rtype.clientID = clientid;
                    rtype.createdBy = createdBy;
                    /*rtype.residenceTypeCode = docs[i].residenceTypeCode;*/
                    rtype.residenceTypeDesc = docs[i].residenceTypeDesc;
                    rtype.save(function (err) {
                        if(err){
                            if ((err.code == 11000) ||(err.code == 11001)) {
                                var n = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}')) ;
                                output.push(n);
                            }
                            else {
                                logger.error('Error occurred at importLookupData ResidenceType save for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                                return res.status(400).send({
                                    message: errorHandler.getErrorMessage(err)
                                });
                            }
                        }
                    });
                }
            }

        })
        NativeLanguageBackup.find({},function (err, docs) {
            if(err){
                logger.error("Error occurred during importLookupData to find NativeLanguageBackup for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            }else{
                for (var i = 0; i < docs.length; i++) {
                    var language = new NativeLanguage();
                    language.created = createdDate;
                    /*language.nativeLangCode = docs[i].nativeLangCode;*/
                    language.nativeLangDesc = docs[i].nativeLangDesc;
                    language.clientID = clientid;
                    language.createdBy = createdBy;
                    language.save(function (err) {
                        if(err){
                            if ((err.code == 11000) ||(err.code == 11001)) {
                                var n = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}')) ;
                                output.push(n);
                            }
                            else {
                                logger.error('Error occurred at importLookupData NativeLanguage save for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                                return res.status(400).send({
                                    message: errorHandler.getErrorMessage(err)
                                });
                            }
                        }
                    });
                }
            }

        })
        CrimeOfConvBackup.find({},function (err, docs) {
            if(err){
                logger.error("Error occurred during importLookupData to find CrimeOfConvBackup for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            }else{
                for (var i = 0; i < docs.length; i++) {
                    var coc = new CrimeOfConv();
                    coc.created = createdDate;
                    /*coc.cocCode = docs[i].cocCode;*/
                    coc.cocDesc = docs[i].cocDesc;
                    coc.clientID = clientid;
                    coc.createdBy = createdBy;
                    coc.save(function (err) {
                        if(err){
                            if ((err.code == 11000) ||(err.code == 11001)) {
                                var n = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}')) ;
                                output.push(n);
                            }
                            else {
                                logger.error('Error occurred at importLookupData CrimeOfConv save for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                                return res.status(400).send({
                                    message: errorHandler.getErrorMessage(err)
                                });
                            }
                        }
                    });
                }
            }
        })
        AssignmentStatusBackup.find({},function (err, docs) {
            if(err){
                logger.error("Error occurred during importLookupData to find AssignmentStatusBackup for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            }else{
                for (var i = 0; i < docs.length; i++) {
                    var status = new AssignmentStatus();
                    status.created = createdDate;
                    /*status.assignmentstatusCode = docs[i].assignmentstatusCode;*/
                    status.assignmentstatusDesc = docs[i].assignmentstatusDesc;
                    status.clientID = clientid;
                    status.createdBy = createdBy;
                    status.save(function (err) {
                        if(err){
                            if ((err.code == 11000) ||(err.code == 11001)) {
                                var n = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}')) ;
                                output.push(n);
                            }
                            else {
                                logger.error('Error occurred at importLookupData AssignmentStatus save for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                                return res.status(400).send({
                                    message: errorHandler.getErrorMessage(err)
                                });
                            }
                        }
                    });
                }
            }

        })
        AssessmentFrequencyBackup.find({},function (err, docs) {
            if(err){
                logger.error("Error occurred during importLookupData to find AssessmentFrequencyBackup for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            }else{
                for (var i = 0; i < docs.length; i++) {
                    var assessmentFreq = new AssessmentFrequency();
                    assessmentFreq.created = createdDate;
                    assessmentFreq.clientID = clientid;
                    assessmentFreq.createdBy = createdBy;
                    /*assessmentFreq.assessmentfrequencyCode = docs[i].assessmentfrequencyCode;*/
                    assessmentFreq.assessmentfrequencyDesc = docs[i].assessmentfrequencyDesc;
                    assessmentFreq.save(function (err) {
                        if(err){
                            if ((err.code == 11000) ||(err.code == 11001)) {
                                var n = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}')) ;
                                output.push(n);
                            }
                            else {
                                logger.error('Error occurred at importLookupData AssessmentFrequency save for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                                return res.status(400).send({
                                    message: errorHandler.getErrorMessage(err)
                                });
                            }
                        }
                    });
                }
            }

        })
        EmploymentTypeBackup.find({},function (err, docs) {
            if(err){
                logger.error("Error occurred during importLookupData to find EmploymentTypeBackup for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            }else{
                for (var i = 0; i < docs.length; i++) {
                    var type = new EmploymentType();
                    type.created = createdDate;
                    type.clientID = clientid;
                    type.createdBy = createdBy;
                    /*type.employmenttypeCode = docs[i].employmenttypeCode;*/
                    type.employmenttypeDesc = docs[i].employmenttypeDesc;
                    type.save(function (err) {
                        if(err){
                            if ((err.code == 11000) ||(err.code == 11001)) {
                                var n = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}')) ;
                                output.push(n);
                            }
                            else {
                                logger.error('Error occurred at importLookupData EmploymentType for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                                return res.status(400).send({
                                    message: errorHandler.getErrorMessage(err)
                                });
                            }
                        }
                    });
                }
            }
        })
        JobCodeBackup.find({},function (err, docs) {
            if(err){
                logger.error("Error occurred during importLookupData to find JobCodeBackup for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            }else{
                for (var i = 0; i < docs.length; i++) {
                    var jobcode = new JobCode();
                    jobcode.created = createdDate;
                    jobcode.clientID = clientid;
                    jobcode.createdBy = createdBy;
                    /*jobcode.jobCode = docs[i].jobCode;*/
                    jobcode.jobDesc = docs[i].jobDesc;
                    jobcode.save(function (err) {
                        if(err){
                            if ((err.code == 11000) ||(err.code == 11001)) {
                                var n = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}')) ;
                                output.push(n);
                            }
                            else {
                                logger.error('Error occurred at importLookupData JobCode save for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                                return res.status(400).send({
                                    message: errorHandler.getErrorMessage(err)
                                });
                            }
                        }
                    });
                }
            }
        })
        ProgramNameBackup.find({},function (err, docs) {
            if(err){
                logger.error("Error occurred during importLookupData to find ProgramNameBackup for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            }else{
                for (var i = 0; i < docs.length; i++) {
                    var programname = new ProgramName();
                    programname.created = createdDate;
                    programname.clientID = clientid;
                    programname.createdBy = createdBy;
                    /*programname.programNameCode = docs[i].programNameCode;*/
                    programname.programNameDesc = docs[i].programNameDesc;
                    programname.save(function (err) {
                        if(err){
                            if ((err.code == 11000) ||(err.code == 11001)) {
                                var n = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}')) ;
                                output.push(n);
                            }
                            else {
                                logger.error('Error occurred at importLookupData ProgramName save for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                                return res.status(400).send({
                                    message: errorHandler.getErrorMessage(err)
                                });
                            }
                        }
                    });
                }
            }
        })
        InsuranceCarrierBackup.find({},{"_id":0},function (err, docs) {
            if(err){
                logger.error("Error occurred during importLookupData to find InsuranceCarrierBackup for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            }else{
                for (var i = 0; i < docs.length; i++) {
                    var insurancecarrier = new InsuranceCarrier();
                    insurancecarrier.insuranceCarrier = docs[i].insuranceCarrier;
                    insurancecarrier.created = createdDate;
                    insurancecarrier.clientID = clientid;
                    insurancecarrier.createdBy = createdBy;
                    insurancecarrier.save(function (err) {
                        if(err){
                            if ((err.code == 11000) ||(err.code == 11001)) {
                                var n = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}')) ;
                                output.push(n);
                            }
                            else{
                                logger.error('Error occurred at importLookupData InsuranceCarrier save for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                                return res.status(400).send({
                                    message: errorHandler.getErrorMessage(err)
                                });
                            }
                        }
                    });
                }
            }

        })
        GDSourcesBackup.find({},{"_id":0},function (err, docs) {
            if(err){
                logger.error("Error occurred during importLookupData to find GDSourcesBackup for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            }else{
                for (var i = 0; i < docs.length; i++) {
                    var gdSource = new GDSources();
                    gdSource.gdSourceDesc = docs[i].gdSourceDesc;
                    gdSource.clientID = clientid;
                    gdSource.created = createdDate;
                    gdSource.createdBy = createdBy;
                    gdSource.updated = gdSource.created;
                    gdSource.updatedBy = gdSource.createdBy;
                    gdSource.save(function (err) {
                        if(err){
                            if ((err.code == 11000) ||(err.code == 11001)) {
                                var n = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}')) ;
                                output.push(n);
                            }
                            else{
                                logger.error('Error occurred at importLookupData GDSources save for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                                return res.status(400).send({
                                    message: errorHandler.getErrorMessage(err)
                                });
                            }
                        }
                    });
                }
            }
        });
        RFPlacementBackup.find({},{"_id":0},function (err, docs) {
            if(err){
                logger.error("Error occurred during importLookupData to find RFPlacementBackup for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            }else{
                for (var i = 0; i < docs.length; i++) {
                    var rf = new RFPlacement();
                    rf.rfPlacementDesc = docs[i].rfPlacementDesc;
                    rf.clientID = clientid;
                    rf.created = createdDate;
                    rf.createdBy = createdBy;
                    rf.updated = rf.created;
                    rf.updatedBy = rf.createdBy;
                    rf.save(function (err) {
                        if(err){
                            if ((err.code == 11000) ||(err.code == 11001)) {
                                var n = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}')) ;
                                output.push(n);
                            }
                            else{
                                logger.error('Error occurred at importLookupData RFPlacement save for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                                return res.status(400).send({
                                    message: errorHandler.getErrorMessage(err)
                                });
                            }
                        }
                    });
                }
            }
        });

        SkillsSetBackup.find({}, {"_id": 0}, function (err, docs) {
            if (err) {
                logger.error("Error occurred during importLookupData to find SkillsSetBackup for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                for (var i = 0; i < docs.length; i++) {
                    var ss = new SkillsSet();
                    ss.ssetDesc = docs[i].ssetDesc;
                    ss.clientID = clientid;
                    ss.created = createdDate;
                    ss.createdBy = createdBy;
                    ss.updated = ss.created;
                    ss.updatedBy = ss.createdBy;
                    ss.save(function (err) {
                        if (err) {
                            if ((err.code == 11000) || (err.code == 11001)) {
                                var n = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}'));
                                output.push(n);
                            }
                            else {
                                logger.error('Error occurred at importLookupData SkillsSetBackup save for clientID ' + req.session.clientID + ' and userID ' + req.session.userID + 'info ' + JSON.stringify(err));
                                return res.status(400).send({
                                    message: errorHandler.getErrorMessage(err)
                                });
                            }
                        }
                    });
                }
            }
        });

        AssessmentQuestionsBackup.find({},function (err, docs) {
            if(err){
                logger.error("Error on import assessment questions backup find for clientID "+req.session.clientID+" userID "+req.session.userID + " stack "+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            }else{
               if(!_.isEmpty(docs)){
                   _.each(docs, function (ques) {
                       var assessment = new AssessmentQuestions();
                       assessment.question = ques.question;
                       assessment.questionType = ques.questionType;
                       assessment.order = ques.order;
                       assessment.category = ques.category;
                       assessment.needCategory = ques.needCategory;
                       assessment.type = ques.type;
                       assessment.needAnalysis = ques.needAnalysis;
                       assessment.needAnalysisReq = ques.needAnalysisReq;
                       assessment.specialCategory = ques.specialCategory; //Apply for urica
                       assessment.categoryInfo = ques.categoryInfo;
                       assessment.created = createdDate;
                       assessment.clientID = clientid;
                       assessment.createdBy = createdBy;

                       _.each(ques.answer, function (answer) {
                           var ans = new Answer();
                           ans.name = answer.name;
                           ans.answered = answer.answered;
                           ans.specify = answer.specify;
                           ans.specifyAns = answer.specifyAns;
                           ans.value = answer.value;
                           assessment.answer.push(ans);
                       })
                       assessment.save(function (err) {
                           if (err) {
                               logger.error("Error on import assessment questions insertion for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                               return res.status(400).send({
                                   message: errorHandler.getErrorMessage(err)
                               });
                           }
                       });
                   });
               }else {
                   logger.error("Import assessment questions, empty so questions not avialable for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
               }
            }
        });

        GoalsBackup.find({},function (err, docs) {
            if(err){
                logger.error("Error occurred during importLookupData to find GoalsBackup for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            }else{
                for (var i = 0; i < docs.length; i++) {
                    var goals = new Goal();
                    goals.goalDesc = docs[i].goalDesc;
                    goals.created = createdDate;
                    goals.clientID = clientid;
                    goals.createdBy = createdBy;
                    goals.save(function (err) {
                        if(err){
                            if ((err.code == 11000) ||(err.code == 11001)) {
                                var n = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}')) ;
                                output.push(n);
                            }
                            else {
                                logger.error('Error occurred at importLookupData Goals save for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                                return res.status(400).send({
                                    message: errorHandler.getErrorMessage(err)
                                });
                            }
                        }
                    });
                }
            }
        });

        res.status(200).json({"message": "successfully imported"});
    }
};

function findReferences(clientID, type, docID, callback) {
    if(clientID && type && docID){
        var findCond = {
            clientID: mongoose.Types.ObjectId(clientID)
        };
        switch (type){
            case 'Race':
                findCond.race = mongoose.Types.ObjectId(docID);
                break;
            case 'MaritalStatus':
                findCond.maritalstatus = mongoose.Types.ObjectId(docID);
                break;
            case 'Gender':
                findCond.gender = mongoose.Types.ObjectId(docID);
                break;
            case 'NativeLanguage':
                findCond.nativeLang = mongoose.Types.ObjectId(docID);
                break;
            case 'InternalProgramName':
                findCond = {
                    clientID: mongoose.Types.ObjectId(clientID), "inmateprograms.program": mongoose.Types.ObjectId(docID)
                };
                break;
            case 'InsuranceCarrier':
                findCond.insuranceCarrier = mongoose.Types.ObjectId(docID);
                break;
            case 'RFPlacement':
                findCond.placementReason = mongoose.Types.ObjectId(docID);
                break;
            case 'ReferralSource':
                findCond.referralSource = mongoose.Types.ObjectId(docID);
                break;
            case 'SkillsSet':
                findCond.skillsset = mongoose.Types.ObjectId(docID);
                break;
            case 'Religion':
                findCond.religion = mongoose.Types.ObjectId(docID);
                break;
            default:
                callback(null, true);
        };
        Participant.findOne(findCond).exec(function (err, reference) {
            if(err){
                callback(err, null);
            } else {
                if(_.isEmpty(reference)){
                    callback(null, false);
                } else {
                    callback(null, true);
                }
            }
        });
    } else {
        callback(null, true);
    }
}

function findReferencesCP(clientID,type, docID, callback) {
    if(clientID && docID){
        var findCond = {};
        switch (type){
            case 'otherDirectServices':
                findCond = { clientID: mongoose.Types.ObjectId(clientID), "otherDirectServices": mongoose.Types.ObjectId(docID)};
                break;
            case 'goals':
                findCond = { clientID: mongoose.Types.ObjectId(clientID), "cplanGoals.goalID": mongoose.Types.ObjectId(docID)};
                break;
            default:
                callback(null, true);
        };
        Caseplan.findOne(findCond).exec(function (err, reference) {
                if(err){
                    callback(err, null);
                } else {
                    if(_.isEmpty(reference)){
                        callback(null, false);
                    } else {
                        callback(null, true);
                    }
                }
            });
    } else {
        callback(null, true);
    }
}

function findReferencesRT(clientID, docID, callback) {
    if(clientID && docID){
        Participant.findOne({ clientID: mongoose.Types.ObjectId(clientID),  "addresses.residencetype": mongoose.Types.ObjectId(docID)})
            .exec(function (err, reference) {
            if(err){
                callback(err, null);
            } else {
                if(_.isEmpty(reference)){
                    callback(null, false);
                } else {
                    callback(null, true);
                }
            }
        });
    } else {
        callback(null, true);
    }
}

function findReferencesState(client_ID, state_ID, callback) {
    if(client_ID && state_ID){
        var clientID = mongoose.Types.ObjectId(client_ID),
            stateID = mongoose.Types.ObjectId(state_ID);

        async.parallel({
            participant: function(participantResult){
                Participant.findOne({ clientID: clientID, $or: [
                    { "addresses.state": stateID}, { "educations.state": stateID},
                    { "employments.state": stateID}, { "prereleasecontacts.state": stateID}]
                }).exec(function (err, prcntState) {
                    participantResult(err,prcntState);
                });
            },
            supplier:function(supplierResult){
                Supplier.findOne({clientID: clientID, state: stateID}).exec(function (err, supplierState) {
                    supplierResult(err,supplierState);
                });
            }
        },function(err,result){
            if(err){
                callback(err,null);
            }else{
                if(result){
                    if(!_.isEmpty(result.participant) || !_.isEmpty(result.supplier)){
                        callback(null, true);
                    } else {
                        callback(null, false);
                    }
                } else {
                    callback(null, true);
                }
            }
        });
    } else {
        callback(null, true);
    }
}

function findReferencesInAsgmt(clientID, type, docID, callback) {
    if(clientID && type && docID){
        var findCond = {};
        switch (type){
            case 'AssignmentStatus':
                findCond = { clientID: mongoose.Types.ObjectId(clientID), "assignments.status": mongoose.Types.ObjectId(docID)};
                break;
            case 'AssessmentFrequency':
                findCond = { clientID: mongoose.Types.ObjectId(clientID), "assignments.frequency": mongoose.Types.ObjectId(docID)};
                break;
            default:
                callback(null, true);
        };
        Participant.findOne(findCond).exec(function (err, reference) {
            if(err){
                callback(err, null);
            } else {
                if(_.isEmpty(reference)){
                    callback(null, false);
                } else {
                    callback(null, true);
                }
            }
        });
    } else {
        callback(null, true);
    }
}

function findReferencesInEmp(clientID, type, docID, callback) {
    if(clientID && type && docID){
        var findCond = {};
        switch (type){
            case 'EmploymentType':
                findCond = { clientID: mongoose.Types.ObjectId(clientID), "employments.emptype": mongoose.Types.ObjectId(docID)};
                break;
            case 'JobCode':
                findCond = { clientID: mongoose.Types.ObjectId(clientID), "employments.jobcode": mongoose.Types.ObjectId(docID)};
                break;
            default:
                callback(null, true);
        };
        Participant.findOne(findCond).exec(function (err, reference) {
            if(err){
                callback(err, null);
            } else {
                if(_.isEmpty(reference)){
                    callback(null, false);
                } else {
                    callback(null, true);
                }
            }
        });
    } else {
        callback(null, true);
    }
}

function findReferencesPgmName(client_ID, pgm_ID, callback) {
    if(client_ID && pgm_ID){
        var clientID = mongoose.Types.ObjectId(client_ID),
            pgmID = mongoose.Types.ObjectId(pgm_ID);

        async.parallel({
            initLookup:function(initLookupPgm){
                InitiativeLookup.findOne({clientID: clientID, program: pgmID}).exec(function (err, ilpgm) {
                    initLookupPgm(err,ilpgm);
                });
            },
            initiative:function(initiativePgm){
                Initiative.findOne({clientID: clientID, programname: pgmID}).exec(function (err, ipgm) {
                    initiativePgm(err,ipgm);
                });
            },
            supplier:function(supplierPgm){
                Supplier.findOne({clientID: clientID, services: pgmID}).exec(function (err, spgm) {
                    supplierPgm(err,spgm);
                });
            },
            referral:function(referralPgm){
                Referral.findOne({clientID: clientID, services: pgmID}).exec(function (err, rpgm) {
                    referralPgm(err,rpgm);
                });
            }
        },function(err,result){
            if(err){
                callback(err,null);
            }else{
                if(result){
                    if(!_.isEmpty(result.initLookup) || !_.isEmpty(result.initiative) || !_.isEmpty(result.supplier) || !_.isEmpty(result.referral)){
                        callback(null, true);
                    } else {
                        callback(null, false);
                    }
                } else {
                    callback(null, true);
                }
            }
        });
    } else {
        callback(null, true);
    }
}

function findReferencesInitLookup(client_ID, init_ID, callback) {
    if(client_ID && init_ID){
        var clientID = mongoose.Types.ObjectId(client_ID),
            initID = mongoose.Types.ObjectId(init_ID);

        async.parallel({
            participant: function(participantResult){
                Participant.findOne({ clientID: clientID, $or: [
                    { "assignments.initiative": initID}, { "programreviews.initiative": initID}]
                }).exec(function (err, prcntInit) {
                    participantResult(err,prcntInit);
                });
            },
            initiative:function(initResult){
                Initiative.findOne({clientID: clientID, initiativename: initID}).exec(function (err, initiative) {
                    initResult(err,initiative);
                });
            }
        },function(err,result){
            if(err){
                callback(err,null);
            }else{
                if(result){
                    if(!_.isEmpty(result.participant) || !_.isEmpty(result.initiative)){
                        callback(null, true);
                    } else {
                        callback(null, false);
                    }
                } else {
                    callback(null, true);
                }
            }
        });
    } else {
        callback(null, true);
    }
}

function findReferencesGDS(client_ID, gds_ID, callback) {
    if(client_ID && gds_ID){
        var clientID = mongoose.Types.ObjectId(client_ID),
            gdsID = mongoose.Types.ObjectId(gds_ID);

        async.parallel({
            participant: function(prcntGds){
                Participant.findOne({ clientID: clientID, "caseMgntReviews.gdSource": gdsID}).exec(function (err, pgds) {
                    prcntGds(err,pgds);
                });
            },
            initiative:function(initiativeGds){
                Initiative.findOne({clientID: clientID, gdSource: gdsID}).exec(function (err, igds) {
                    initiativeGds(err,igds);
                });
            }
        },function(err,result){
            if(err){
                callback(err,null);
            }else{
                if(result){
                    if(!_.isEmpty(result.participant) || !_.isEmpty(result.initiative)){
                        callback(null, true);
                    } else {
                        callback(null, false);
                    }
                } else {
                    callback(null, true);
                }
            }
        });
    } else {
        callback(null, true);
    }
}

function findReferencesRegion(client_ID, region_ID, callback) {
    if(client_ID && region_ID){
        var clientID = mongoose.Types.ObjectId(client_ID),
            regionID = mongoose.Types.ObjectId(region_ID),
            matchCondObj = {
                clientID: clientID, region: regionID
            };

        async.parallel({
            referralSource: function(pRegions){
                ReferralSource.findOne(matchCondObj).exec(function (err, lookuprs) {
                    pRegions(err,lookuprs);
                });
            },
            participant: function (pRegions) {
                Participant.findOne({ clientID: clientID, $or: [{"region": regionID}, { "addresses.region": regionID}]}).exec(function (err, prs) {
                    pRegions(err, prs);
                });
            },
            initiative:function(iRegions){
                Initiative.findOne(matchCondObj).exec(function (err, irs) {
                    iRegions(err,irs);
                });
            },
            supplier:function(sRegions){
                Supplier.findOne({clientID: clientID, "regions": regionID}).exec(function (err, srs) {
                    sRegions(err,srs);
                });
            },
            user:function(uRegions){
                User.findOne({clientID: clientID, "regions": regionID, fireMan: {$ne : true}}).exec(function (err, urs) {
                    uRegions(err,urs);
                });
            }
        },function(err,result){
            if(err){
                callback(err,null);
            }else{
                if (result) {
                    if (!_.isEmpty(result.participant) || !_.isEmpty(result.initiative) || !_.isEmpty(result.supplier) || !_.isEmpty(result.referralSource) || !_.isEmpty(result.user)) {
                        callback(null, true);
                    } else {
                        callback(null, false);
                    }
                } else {
                    callback(null, true);
                }
            }
        });
    } else {
        callback(null, true);
    }
}

function findReferencesSuspervisor(clientID, docID, callback) {
    if(clientID && docID){
        Participant.findOne({ clientID: mongoose.Types.ObjectId(clientID),  "supervisors.supervisorID": mongoose.Types.ObjectId(docID)})
            .exec(function (err, reference) {
                if(err){
                    callback(err, null);
                } else {
                    if(_.isEmpty(reference)){
                        callback(null, false);
                    } else {
                        callback(null, true);
                    }
                }
            });
    } else {
        callback(null, true);
    }
}

function findReferencesAS(clientID, docID, callback) {
    if(clientID && docID){
        AdhocServices.findOne({ clientID: mongoose.Types.ObjectId(clientID),  "services": mongoose.Types.ObjectId(docID)})
            .exec(function (err, reference) {
                if(err){
                    callback(err, null);
                } else {
                    if(_.isEmpty(reference)){
                        callback(null, false);
                    } else {
                        callback(null, true);
                    }
                }
            });
    } else {
        callback(null, true);
    }
}