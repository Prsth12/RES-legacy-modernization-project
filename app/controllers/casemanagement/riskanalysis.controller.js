var _                       = require('lodash'),
    errorHandler            = require('../errors.server.controller.js'),
    mongoose                = require('mongoose'),
    Participant             = mongoose.model('Participant'),
    RiskAnalysis            = mongoose.model('RiskAnalysis'),
    NeedAnalysis            = mongoose.model('NeedAnalysis'),
    RnrAnalysis             = mongoose.model('RnrAnalysis'),
    StateStatistics         = mongoose.model("StateStatistics"),
    FederalStatistics       = mongoose.model("FederalStatistics"),
    Client                  = mongoose.model('Client'),
    Role				    = mongoose.model('Role'),
    async                   = require("async"),
    logger                  = require('../../logger');

module.exports = {

    addRiskAnalysis : function (req, res) {

        var data = req.body;
        var riskAnalysis = new RiskAnalysis();
        riskAnalysis.clientID = req.session.clientID;
        riskAnalysis.created = new Date();
        riskAnalysis.updated =  riskAnalysis.created;
        riskAnalysis.createdBy = req.session.userID;
        riskAnalysis.updatedBy = riskAnalysis.createdBy;
        riskAnalysis.participant = data.participantID;
        riskAnalysis.recStatistics = data.setting;
        riskAnalysis.recPeriod = data.type;

        var type = (data.type)?data.type.split("_")[0] : "";
        var year =  (data.type)?data.type.split("_")[1] : 0;

        if(data.setting === 'stateFacility' || data.setting === 'neither') {
            riskAnalysisByState(type, year, data, function (err, riskAnalysisInfo) {
                if(err){
                    logger.error("Error at addRiskAnalysis State Facility for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                    res.status(400).json(err);
                } else {
                    if(!_.isEmpty(riskAnalysisInfo)){
                        riskAnalysis.recRate = riskAnalysisInfo.recRate;
                        riskAnalysis.recResult.gender = { value : data.gender, percentage : riskAnalysisInfo.genderPercent };
                        riskAnalysis.recResult.race = { value : data.race, percentage: riskAnalysisInfo.racePercent};
                        riskAnalysis.recResult.ethnicity = { value : data.ethnicity, percentage: riskAnalysisInfo.ethnicityPercent};
                        riskAnalysis.recResult.dob = { value : data.dob, percentage : riskAnalysisInfo.agePercent };
                        riskAnalysis.recResult.specialPopulation = { value : data.specialPopulation };
                        riskAnalysis.recResult.offense = { value : riskAnalysisInfo.subOffense, percentage : riskAnalysisInfo.subOffensePercent};
                        riskAnalysis.recResult.priorArrests = { value : data.priorArrests , percentage : riskAnalysisInfo.priorArrestPercent};
                        riskAnalysis.save( function (err, savedDoc) {
                            if (err) {
                                logger.error("Error on save addRiskAnalysis State Facility for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                                res.status(400).json({"message": "Something went wrong"});
                            } else {
                                res.status(200).json({"message": "Risk Analysed Successfully","id":savedDoc._id});
                            }
                        });
                    } else {
                        res.status(400).json({"message": "No data retrieved from state statistics!"});
                    }
                }
            })
        } else if(data.setting === 'federalFacility') {
            riskAnalysisFederal(type, year, data, function (err, riskAnalysisInfo) {
                if(err){
                    logger.error("Error at addRiskAnalysis federalFacility for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                    res.status(400).json(err);
                } else {
                    if(!_.isEmpty(riskAnalysisInfo)){
                        riskAnalysis.recRate = riskAnalysisInfo.recRate;
                        riskAnalysis.recResult.gender = { value : data.gender, percentage : riskAnalysisInfo.genderPercent };
                        riskAnalysis.recResult.race = { value : data.race, percentage: riskAnalysisInfo.racePercent};
                        riskAnalysis.recResult.dob = { value : data.dob, percentage : riskAnalysisInfo.ageReleasePercent };
                        riskAnalysis.recResult.specialPopulation = { value : data.specialPopulation };
                        riskAnalysis.recResult.offense = { value : data.offense, percentage : riskAnalysisInfo.offense};
                        riskAnalysis.recResult.CHPoints = { value : data.CHPoints, percentage : riskAnalysisInfo.CHPoints};
                        riskAnalysis.recResult.CHCategory = { value : data.CHCategory, percentage : riskAnalysisInfo.CHCategory};
                        riskAnalysis.recResult.sentence =  { value : data.sentenceType, percentage : riskAnalysisInfo.sentence};
                        riskAnalysis.recResult.sentenceLength = { value : riskAnalysisInfo.sentenceLen, percentage : riskAnalysisInfo.sentenceLengthPer};
                        riskAnalysis.save( function (err, savedDoc) {
                            if (err) {
                                logger.error("Error on save addRiskAnalysis federalFacility for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                                res.status(400).json({"message": "Something went wrong"});
                            } else {
                                res.status(200).json({"message": "Risk Analysed Successfully","id":savedDoc._id});
                            }
                        });
                    } else {
                        res.status(400).json({"message": "No data retrieved from state statistics!"});
                    }
                }
            })
        } else {
            res.status(400).json({"message": "Please select statistics to generate"});
        }
    },

    getRiskAnalyses: function (req, res) {
        if (req.matchCondObj["region"]) {
            req.matchCondObj["participantInfo.region"] = req.matchCondObj["region"];
            delete req.matchCondObj["region"];
        }
        var analysisDataCond = [
            {
                $match: {
                    clientID: mongoose.Types.ObjectId(req.session.clientID)
                }
            },
            {
                $lookup: {
                    "from" : "participants",
                    "localField" : "participant",
                    "foreignField" : "_id",
                    "as" : "participantInfo"
                }
            },
            {
                $match: req.matchCondObj
            },
            {
                $unwind: "$participantInfo"
            }
        ];

        async.parallel({
            riskAnalysis: function(riskAnalysisResult){
                var riskAnalysisCond = analysisDataCond.slice(0);
                riskAnalysisCond.push({
                    $match : {
                        saved : true
                    }
                },{
                    $project: {
                        firstname: "$participantInfo.firstname",
                        lastname: "$participantInfo.lastname",
                        stateFederal: "$participantInfo.state_federal",
                        recRate : 1,
                        recPeriod:1,
                        created: 1,
                        type: { $literal: "Risk Analysis"}
                    }
                });
                RiskAnalysis.aggregate(riskAnalysisCond).exec(function (err, riskAnalysis) {
                    riskAnalysisResult(err,riskAnalysis);
                });
            },
            needAnalysis: function(needAnalysisResult){
                var needAnalysisCond = analysisDataCond.slice(0);
                needAnalysisCond.push({
                    $project: {
                        firstname: "$participantInfo.firstname",
                        lastname: "$participantInfo.lastname",
                        stateFederal: "$participantInfo.state_federal",
                        created: 1,
                        type: { $literal: "Need Analysis"}
                    }
                });
                NeedAnalysis.aggregate(needAnalysisCond).exec(function (err, needAnalysis) {
                    needAnalysisResult(err,needAnalysis);
                });
            },
            rnrAnalysis: function(rnrAnalysisResult){
                var rnrAnalysisCond = analysisDataCond.slice(0);
                rnrAnalysisCond.push({
                    $project: {
                        firstname: "$participantInfo.firstname",
                        lastname: "$participantInfo.lastname",
                        stateFederal: "$participantInfo.state_federal",
                        created: 1,
                        recRate : "$riskAnalysis.recRate",
                        recPeriod: "$riskAnalysis.period",
                        type: { $literal: "Rnr Analysis"}
                    }
                });
                RnrAnalysis.aggregate(rnrAnalysisCond).exec(function (err, rnrAnalysis) {
                    rnrAnalysisResult(err,rnrAnalysis);
                });
            }
        },function(err,result){
            if(err){
                logger.error("Error at getRiskAnalyses for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                res.status(400).json(err);
            }else{
                var result = result.riskAnalysis.concat(result.needAnalysis, result.rnrAnalysis);
                res.status(200).json(result);
            }
        });
    },

    getRiskAnalysis: function (req, res) {

        if(req.params.docID && req.params.type){
            var analysisDocCond = [
                {
                    $match:{
                        "clientID": mongoose.Types.ObjectId(req.session.clientID),
                        "_id": mongoose.Types.ObjectId(req.params.docID)
                    }
                },
                {
                    $lookup: {
                        "from" : "participants",
                        "localField" : "participant",
                        "foreignField" : "_id",
                        "as" : "participantInfo"
                    }
                },
                {
                    $unwind: "$participantInfo"
                }
            ];
            switch (req.params.type){
                case 'Risk Analysis':
                    var riskAnalysisCond = analysisDocCond.slice(0);
                    riskAnalysisCond.push({
                        $project: {
                            firstname: "$participantInfo.firstname",
                            lastname: "$participantInfo.lastname",
                            stateFederal: "$participantInfo.state_federal",
                            isActive : "$participantInfo.isActive",
                            birthdate : "$participantInfo.birthdate",
                            recPeriod : 1,
                            recRate: 1,
                            saved : 1,
                            created: 1
                        }
                    });
                    RiskAnalysis.aggregate(riskAnalysisCond).exec(function (err, riskAnalysis) {
                        if(err){
                            logger.error("Error at risk analysis in getRiskAnalysis for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                            res.status(400).json(err);
                        } else {
                            if(!_.isEmpty(riskAnalysis)){
                                res.status(200).json(riskAnalysis[0]);
                            } else {
                                res.status(200).json({});
                            }
                        }
                    });
                    break;
                case 'Need Analysis':
                    var needAnalysisCond = analysisDocCond.slice(0);
                    needAnalysisCond.push({
                        $project: {
                            participant: {
                                firstname: "$participantInfo.firstname",
                                lastname: "$participantInfo.lastname",
                                stateFederal: "$participantInfo.state_federal",
                                isActive : "$participantInfo.isActive",
                                birthdate : "$participantInfo.birthdate",
                                saved: "$saved"
                            },
                            need: 1,
                            answers: 1,
                            specialPie: 1
                        }
                    });
                    NeedAnalysis.aggregate(needAnalysisCond).exec(function (err, needAnalysis) {
                        if(err){
                            logger.error("Error at need analysis in getRiskAnalysis for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                            res.status(400).json(err);
                        } else {
                            if(!_.isEmpty(needAnalysis)){
                                res.status(200).json(needAnalysis[0]);
                            } else {
                                res.status(200).json({});
                            }
                        }
                    });
                    break;
                case 'Rnr Analysis':
                    var rnrAnalysisCond = analysisDocCond.slice(0);
                    rnrAnalysisCond.push({
                        $project: {
                            participant: {
                                firstname: "$participantInfo.firstname",
                                lastname: "$participantInfo.lastname",
                                stateFederal: "$participantInfo.state_federal",
                                isActive : "$participantInfo.isActive",
                                birthdate : "$participantInfo.birthdate",
                                saved: "$saved"
                            },
                            riskAnalysis: 1,
                            needAnalysis: 1
                        }
                    });
                    RnrAnalysis.aggregate(rnrAnalysisCond).exec(function (err, rnrAnalysis) {
                        if(err){
                            logger.error("Error at rnr analysis in getRiskAnalysis for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                            res.status(400).json(err);
                        } else {
                            if(!_.isEmpty(rnrAnalysis)){
                                res.status(200).json(rnrAnalysis[0]);
                            } else {
                                res.status(200).json({});
                            }
                        }
                    });
                    break;
                default:
                    res.status(400).json({'message':'Invalid Data!'});
            }
        } else {
            res.status(400).json({'message':'Invalid Data!'});
        }
    },

    updateRiskAnalysis : function(req,res){
        RiskAnalysis.update({"_id":mongoose.Types.ObjectId(req.body.aid),"clientID": mongoose.Types.ObjectId(req.session.clientID)},{$set:{"saved":true}},function(err, doc){
           if(err){
               logger.error("Error on updateRiskAnalysis for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
               res.status(400).json({'message':'Something went wrong!'});
           } else {
               res.status(200).json({'message':'Report Saved successfully!'});
           }
        });
    },

    deleteRiskAnalysis : function(req,res){

        if(req.params.docID && req.params.type){
            var analysisDocCond = {
                "_id":mongoose.Types.ObjectId(req.params.docID),
                "clientID": mongoose.Types.ObjectId(req.session.clientID)
            };
            switch (req.params.type){
                case 'Risk Analysis':
                    RiskAnalysis.remove(analysisDocCond).exec(function (err, riskAnalysis) {
                        if(err){
                            logger.error("Error at risk analysis in deleteRiskAnalysis for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                            res.status(400).json(err);
                        } else {
                            res.status(200).json({message: "Risk Analysis deleted successfully"});
                        }
                    });
                    break;
                case 'Need Analysis':
                    NeedAnalysis.remove(analysisDocCond).exec(function (err, needAnalysis) {
                        if(err){
                            logger.error("Error at need analysis in deleteRiskAnalysis for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                            res.status(400).json(err);
                        } else {
                            res.status(200).json({message: "Risk Analysis deleted successfully"});
                        }
                    });
                    break;
                case 'Rnr Analysis':
                    RnrAnalysis.remove(analysisDocCond).exec(function (err, rnrAnalysis) {
                        if(err){
                            logger.error("Error at rnr analysis in deleteRiskAnalysis for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                            res.status(400).json(err);
                        } else {
                            res.status(200).json({message: "Risk Analysis deleted successfully"});
                        }
                    });
                    break;
                default:
                    res.status(400).json({'message':'Invalid Data!'});
            }
        } else {
            res.status(400).json({'message':'Invalid Data!'});
        }
    },

    generateNeedAnalysis: function (req, res) {
        var bodyData = JSON.parse(req.params.dates);
        var access = req.session.rols;
        var hasSpecialPie = false;
        if (access.indexOf('fmhprepostAssessment.write') > 0) {
            hasSpecialPie = true;
        }
        needAnalysisByDates(req.session.clientID, bodyData, hasSpecialPie, function (err, needAnalysisInfo) {
            if(err){
                logger.error("Error on generateNeedAnalysis for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                res.status(400).json(err);
            } else {
                if(!_.isEmpty(needAnalysisInfo)){
                    res.status(200).json(needAnalysisInfo);
                } else {
                    res.status(400).json({"message": "Data Not Avalibale"});
                }
            }
        });
    },

    generateRnrAnalysis: function (req, res) {
        var bodyData = JSON.parse(req.params.rnrdata),
            riskAnalysis = {},
            needAnalysis = [];

        var type = (bodyData.type)?bodyData.type.split("_")[0] : "";
        var year =  (bodyData.type)?bodyData.type.split("_")[1] : 0;

        var access = req.session.rols;
        var hasSpecialPie = false;
        if (access.indexOf('fmhprepostAssessment.write') > 0) {
            hasSpecialPie = true;
        }

        if(bodyData.setting === 'stateFacility' || bodyData.setting === 'neither') {
            riskAnalysisByState(type, year, bodyData, function (err, riskAnalysisInfo) {
                if(err){
                    logger.error("Error at generateRnrAnalysis risk State Facility for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                    res.status(400).json(err);
                } else {
                    if(!_.isEmpty(riskAnalysisInfo)){
                        riskAnalysis.recRate = riskAnalysisInfo.recRate;
                        riskAnalysis.period = bodyData.type;
                        if(bodyData.need){
                            needAnalysisByDates(req.session.clientID, bodyData, hasSpecialPie, function (err, needAnalysisInfo) {
                                if(err){
                                    logger.error("Error at generateRnrAnalysis need State Facility for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                                    res.status(400).json(err);
                                } else {
                                    if(!_.isEmpty(needAnalysisInfo)){
                                        needAnalysis = needAnalysisInfo;
                                        var rnrAnalysisInfo = {
                                            riskAnalysis: riskAnalysis,
                                            needAnalysis: needAnalysis
                                        };
                                        res.status(200).json(rnrAnalysisInfo);
                                    } else {
                                        res.status(400).json({"message": "Data Not Available"});
                                    }
                                }
                            });
                        } else {
                            res.status(400).json({"message": "Data Not Available"});
                        }
                    } else {
                        res.status(400).json({"message": "Data Not Available"});
                    }
                }
            })
        } else if(bodyData.setting === 'federalFacility') {
            riskAnalysisFederal(type, year, bodyData, function (err, riskAnalysisInfo) {
                if(err){
                    logger.error("Error at generateRnrAnalysis risk federalFacility for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                    res.status(400).json(err);
                } else {
                    if(!_.isEmpty(riskAnalysisInfo)){
                        riskAnalysis.recRate = riskAnalysisInfo.recRate;
                        riskAnalysis.period = bodyData.type;
                        if(bodyData.need){
                            needAnalysisByDates(req.session.clientID, bodyData, hasSpecialPie, function (err, needAnalysisInfo) {
                                if(err){
                                    logger.error("Error at generateRnrAnalysis need federalFacility for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                                    res.status(400).json(err);
                                } else {
                                    if(!_.isEmpty(needAnalysisInfo)){
                                        needAnalysis = needAnalysisInfo;
                                        var rnrAnalysisInfo = {
                                            riskAnalysis: riskAnalysis,
                                            needAnalysis: needAnalysis
                                        };
                                        res.status(200).json(rnrAnalysisInfo);
                                    } else {
                                        res.status(400).json({"message": "Data Not Available"});
                                    }
                                }
                            });
                        } else {
                            res.status(400).json({"message": "Data Not Available"});
                        }
                    } else {
                        res.status(400).json({"message": "Data Not Available"});
                    }
                }
            })
        } else {
            res.status(400).json({"message": "Data Not Available"});
        }
    },

    addNeedAnalysis: function (req, res) {
        var needAnalysis = new NeedAnalysis(req.body);
        needAnalysis.created = new Date();
        needAnalysis.createdBy = req.session.userID;
        needAnalysis.updated = needAnalysis.created;
        needAnalysis.updatedBy = needAnalysis.createdBy;
        needAnalysis.clientID = req.session.clientID;
        needAnalysis.save(function (err, needAnalysis) {
            if(err){
                res.status(400).json(err);
            } else {
                res.status(200).json({message: "Need Analysis saved successfully"});
            }
        })
    },

    addRnrAnalysis: function (req, res) {
        var data = req.body;
        var input=data.inputData;
        var participant=data.participant;
        var clientID = req.session.clientID;


        queryCollection(clientID,input,participant,function (err, result){
            if(err){
                logger.error("Error at addRnrAnalysis for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                res.status(400).json(err);
            } else {
               if(result){
                   var rnrAnalysis = new RnrAnalysis(req.body);
                   rnrAnalysis.created = new Date();
                   rnrAnalysis.createdBy = req.session.userID;
                   rnrAnalysis.updated = rnrAnalysis.created;
                   rnrAnalysis.updatedBy = rnrAnalysis.createdBy;
                   rnrAnalysis.clientID = req.session.clientID;
                   rnrAnalysis.riskFactors = _.filter(req.body.riskFactors, function (rf) {
                       return rf.riskFactor;
                   });

                   rnrAnalysis.save(function (err, rnrAnalysis) {
                       if(err){
                           res.status(400).json(err);
                       } else {
                           res.status(200).json({message: "RNR Added successfully, saved in Review Prior Analyses"});
                       }
                   })
               } else{
                   res.status(200).json(rnrAnalysis);
               }
            }
    })
    }
};

function riskAnalysisByState(type, year, data, callback) {

    var riskAnalysisState = {};
    StateStatistics.findOne({"type": type}, {}, function (err, doc) {
        if (err) {
            callback(err, null);
        } else if (doc) {
            var genderPercent = 0.0;
            var racePercent = 0.0;
            var ethnicityPercent = 0.0;
            var agePercent = 0.0;
            var subOffensePercent = 0.0;
            var priorArrestPercent = 0.0;
            var subOffense = null;
            if(data.gender) {
                switch (data.gender.toLowerCase()) {
                    case 'male' :
                        genderPercent = (doc.gender.male > 0) ? doc.gender.male : 0;
                        break;
                    case 'female' :
                        genderPercent = (doc.gender.female > 0) ? doc.gender.female : 0;
                        break;
                }
            }
            if(data.race) {
                switch (data.race.toLowerCase()) {
                    case 'black' :
                        racePercent = (doc.race.black > 0) ? doc.race.black : 0;
                        break;
                    case 'white' :
                        racePercent = (doc.race.white > 0) ? doc.race.white : 0;
                        break;
                    default :
                        racePercent = (doc.race.other > 0) ? doc.race.other : 0;
                }
            }
            if(data.ethnicity) {
                switch (data.ethnicity.toLowerCase()) {
                    case 'hispanic' :
                        ethnicityPercent = (doc.ethnicity.hispanic > 0) ? doc.ethnicity.hispanic : 0;
                        break;
                    case 'nonhispanic' :
                        ethnicityPercent = (doc.ethnicity.nonHispanic > 0) ? doc.ethnicity.nonHispanic : 0;
                        break;
                    default :
                        ethnicityPercent = 0;
                }
            }
            if (data.dob) {
                var today = new Date();
                var birthDate = new Date(data.dob);
                var age = today.getFullYear() - birthDate.getFullYear();
                var m = today.getMonth() - birthDate.getMonth();
                if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
                    age--;
                }

                if (age <= 17) {
                    agePercent = (doc.ageRelease.seventeen > 0) ? doc.ageRelease.seventeen : 0;
                } else if (age <= 24) {
                    agePercent = (doc.ageRelease.twentyfour > 0) ? doc.ageRelease.twentyfour : 0;
                } else if (age <= 29) {
                    agePercent = (doc.ageRelease.twentynine > 0) ? doc.ageRelease.twentynine : 0;
                } else if (age <= 34) {
                    agePercent = (doc.ageRelease.thirtyfour > 0) ? doc.ageRelease.thirtyfour : 0;
                } else if (age <= 39) {
                    agePercent = (doc.ageRelease.thirtynine > 0) ? doc.ageRelease.thirtynine : 0;
                } else if (age <= 44) {
                    agePercent = (doc.ageRelease.fourtyfour > 0) ? doc.ageRelease.fourtyfour : 0;
                } else if (age >= 45) {
                    agePercent = (doc.ageRelease.fourtyfive > 0) ? doc.ageRelease.fourtyfive : 0;
                }
            }
            if ((data.offense) && (data.violentOffense || data.propertyOffense || data.drugOffense || data.publicOffense)) {
                switch (data.offense) {
                    case 'violent' :
                        subOffensePercent = (doc['violentOffenses'][data.violentOffense.offenseDetail]) ? doc['violentOffenses'][data.violentOffense.offenseDetail] : 0;
                        subOffense = 'violent-' + data.violentOffense.offenseDetail;
                        break;
                    case 'property' :
                        subOffensePercent = (doc['propertyOffenses'][data.propertyOffense.offenseDetail]) ? doc['propertyOffenses'][data.propertyOffense.offenseDetail] : 0;
                        subOffense = 'property-' + data.propertyOffense.offenseDetail;
                        break;
                    case 'drug' :
                        subOffensePercent = (doc['drugOffenses'][data.drugOffense.offenseDetail]) ? doc['drugOffenses'][data.drugOffense.offenseDetail] : 0;
                        subOffense = 'drug-' + data.drugOffense.offenseDetail;
                        break;
                    case 'publicOrder' :
                        subOffensePercent = (doc['publicOffenses'][data.publicOffense.offenseDetail]) ? doc['publicOffenses'][data.publicOffense.offenseDetail] : 0;
                        subOffense = 'public-' + data.publicOffense.offenseDetail;
                        break;
                }
            }
            if (data.priorArrests) {
                if (year == 1) {
                    priorArrestPercent = (doc['priorArrests']['oneYear'][data.priorArrests] > 0) ? doc['priorArrests']['oneYear'][data.priorArrests] : 0;
                }
                if (year == 3) {
                    priorArrestPercent = (doc['priorArrests']['threeYear'][data.priorArrests] > 0) ? doc['priorArrests']['threeYear'][data.priorArrests] : 0;
                }

            }
            var count = 0;
            if (genderPercent > 0) {
                count++;
            }
            if (racePercent > 0) {
                count++;
            }
            if (ethnicityPercent > 0) {
                count++;
            }
            if (agePercent > 0) {
                count++;
            }
            if (subOffensePercent > 0) {
                count++;
            }
            if (priorArrestPercent > 0) {
                count++;
            }
            var total = genderPercent + racePercent + ethnicityPercent + agePercent + subOffensePercent + priorArrestPercent;

            var totPercentage = total / count;
            var riskPercentage = totPercentage.toFixed(2);
            var diff = 1;
            if (riskPercentage > 0 && year == 1) {
                switch (type) {
                    case 'Rearrest' :
                        diff = 1.53;
                        break;
                    case 'Reconviction' :
                        diff = 2.18;
                        break;
                    case 'Reincarceration' :
                        diff = 2.44;
                        break;
                }
                riskPercentage = (riskPercentage / diff).toFixed(2);
            }
            riskAnalysisState.recRate = riskPercentage;
            riskAnalysisState.genderPercent = genderPercent;
            riskAnalysisState.racePercent = racePercent;
            riskAnalysisState.ethnicityPercent = ethnicityPercent;
            riskAnalysisState.agePercent = agePercent;
            riskAnalysisState.subOffense = subOffense;
            riskAnalysisState.subOffensePercent = subOffensePercent;
            riskAnalysisState.priorArrestPercent = priorArrestPercent;
            callback(null, riskAnalysisState);
        } else {
            callback(null, {});
        }
    });
}
function queryCollection(clientID,input,participant,callback) {
       RnrAnalysis.find({'clientID':clientID,'inputData':input,'participant':participant},function(err, result) {
           if (err) {
               callback(err, null);
           } else {
               if (!_.isEmpty(result)) {
                   callback(null, false);
               }
               else {
                   callback(null, true);
               }
           }
       });
   }
function riskAnalysisFederal(type, year, data, callback) {
    var riskAnalysisFederal = {};
    FederalStatistics.findOne({"type": type}, {}, function (err, doc) {
        if (err) {
            callback(err, null);
        } else if (doc) {
            var genderPercent = 0.0;
            var racePercent = 0.0;
            var ageReleasePercent = 0.0;
            var offensePercent = 0.0;
            var CHPointPercent = 0.0;
            var CHCategotyPercent = 0.0;
            var sentencePercent = 0.0;
            var fedSentencePercent = 0.0;
            var supSentencePercent = 0.0;
            var sentenceLength = null;
            var sentenceLengthPercent = null;
            if(data.gender) {
                switch (data.gender.toLowerCase()) {
                    case 'male' :
                        genderPercent = (doc.gender.male > 0) ? doc.gender.male : 0;
                        break;
                    case 'female' :
                        genderPercent = (doc.gender.female > 0) ? doc.gender.female : 0;
                        break;
                }
            }
            if(data.race) {
                switch (data.race.toLowerCase()) {
                    case 'black' :
                        racePercent = (doc.race.black > 0) ? doc.race.black : 0;
                        break;
                    case 'white' :
                        racePercent = (doc.race.white > 0) ? doc.race.white : 0;
                        break;
                    case 'hispanic' :
                        racePercent = (doc.race.hispanic > 0) ? doc.race.hispanic : 0;
                        break;
                    default :
                        racePercent = (doc.race.other > 0) ? doc.race.other : 0;

                }
            }

            if (data.CHPoints) {
                CHPointPercent = (doc["CHPoints"][data.CHPoints] > 0) ? doc["CHPoints"][data.CHPoints] : 0;
            }
            if (data.CHCategory) {
                CHCategotyPercent = (doc["CHCategory"][data.CHCategory] > 0) ? doc["CHCategory"][data.CHCategory] : 0;
            }
            if (data.dob) {
                var today = new Date();
                var birthDate = new Date(data.dob);
                var age = today.getFullYear() - birthDate.getFullYear();
                var m = today.getMonth() - birthDate.getMonth();
                if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
                    age--;
                }
                if (age <= 21) {
                    ageReleasePercent = (doc.ageRelease.twentyOne > 0) ? doc.ageRelease.twentyOne : 0;
                } else if (age <= 25) {
                    ageReleasePercent = (doc.ageRelease.twentyfive > 0) ? doc.ageRelease.twentyfive : 0;
                } else if (age <= 30) {
                    ageReleasePercent = (doc.ageRelease.thirty > 0) ? doc.ageRelease.thirty : 0;
                } else if (age <= 35) {
                    ageReleasePercent = (doc.ageRelease.thirtyfive > 0) ? doc.ageRelease.thirtyfive : 0;
                } else if (age <= 40) {
                    ageReleasePercent = (doc.ageRelease.fourty > 0) ? doc.ageRelease.fourty : 0;
                } else if (age <= 50) {
                    ageReleasePercent = (doc.ageRelease.fifty > 0) ? doc.ageRelease.fifty : 0;
                } else if (age <= 60) {
                    ageReleasePercent = (doc.ageRelease.sixty > 0) ? doc.ageRelease.sixty : 0;
                } else if (age > 60) {
                    ageReleasePercent = (doc.ageRelease.aboveSixty > 0) ? doc.ageRelease.aboveSixty : 0;
                }
            }
            if (data.offense) {
                offensePercent = (doc[data.offense] > 0) ? doc[data.offense] : 0;
            }
            if (data.sentenceType) {
                sentencePercent = (doc[data.sentenceType] > 0) ? doc[data.sentenceType] : 0;
                switch (data.sentenceType) {
                    case 'imprisonment' :
                        fedSentencePercent = (doc['lengthSentence'][data.sentenceLength] > 0) ? doc['lengthSentence'][data.sentenceLength] : 0;
                        sentenceLength = data.sentenceLength;
                        sentenceLengthPercent = fedSentencePercent;
                        break;
                    case 'probation' :
                        supSentencePercent = (doc["supervisedRelease"][data.supervisedRelease] > 0) ? doc["supervisedRelease"][data.supervisedRelease] : 0;
                        sentenceLength = data.supervisedRelease;
                        sentenceLengthPercent = supSentencePercent;
                        break;
                }
            }
            var total = genderPercent + racePercent + ageReleasePercent + offensePercent + CHPointPercent + CHCategotyPercent + sentencePercent + fedSentencePercent + supSentencePercent;
            var count = 0;
            if (genderPercent > 0) {
                count++;
            }
            if (racePercent > 0) {
                count++
            }
            if (ageReleasePercent > 0) {
                count++;
            }
            if (offensePercent > 0) {
                count++;
            }
            if (CHPointPercent > 0) {
                count++;
            }
            if (CHCategotyPercent > 0) {
                count++;
            }
            if (sentencePercent > 0) {
                count++;
            }
            if (fedSentencePercent > 0) {
                count++;
            }
            if (supSentencePercent > 0) {
                count++;
            }
            var totPercentage = total / count;
            var riskPercentage = totPercentage.toFixed(2);
            var diff = 1;
            if (riskPercentage > 0) {
                if (year == 1) {
                    switch (type) {
                        case 'Rearrest' :
                            diff = 2.97;
                            break;
                        case 'Reconviction' :
                            diff = 1;
                            break;
                        case 'Reincarceration' :
                            diff = 1;
                            break;
                    }
                } else if (year == 3) {
                    switch (type) {
                        case 'Rearrest' :
                            diff = 1.462;
                            break;
                        case 'Reconviction' :
                            diff = 1.817;
                            break;
                        case 'Reincarceration' :
                            diff = 1.32;
                            break;
                    }
                } else if (year == 5) {
                    switch (type) {
                        case 'Rearrest' :
                            diff = 1.17;
                            break;
                        case 'Reconviction' :
                            diff = 1.816;
                            break;
                        case 'Reincarceration' :
                            diff = 1.34;
                            break;
                    }
                }
                riskPercentage = (riskPercentage / diff).toFixed(2);
            }

            riskAnalysisFederal.recRate = riskPercentage;
            riskAnalysisFederal.gender = genderPercent;
            riskAnalysisFederal.race = racePercent;
            riskAnalysisFederal.ageReleasePercent = ageReleasePercent;
            riskAnalysisFederal.specialPopulation = data.specialPopulation;
            riskAnalysisFederal.offense = offensePercent;
            riskAnalysisFederal.CHPoints = CHPointPercent;
            riskAnalysisFederal.CHCategory = CHCategotyPercent;
            riskAnalysisFederal.sentence = sentencePercent;
            riskAnalysisFederal.sentenceLen = sentenceLength;
            riskAnalysisFederal.sentenceLengthPer = sentenceLengthPercent;
            callback(null, riskAnalysisFederal);

        } else {
            callback(null, {});
        }
    });
}

function needAnalysisByDates(clientID, bodyData, hasSpecialPie, callback){
    var assmtDocumets = [];
    var sfID = bodyData.need.socialAndFamilialInf._id;

    //set match condition if the client is( VFFI and they) choose VFFI assessment
    var rnrSkipMatchObj = {
            $match: {
                "assessments.results.needAnalysisReq": { $exists: true}
            }
        };

    if(bodyData.need.vffiAssessmentType && bodyData.need.vffiAssessmentDate){
        if (bodyData.need.vffiAssessmentDate._id) {
            rnrSkipMatchObj = {
                $match: {
                    "assessments.results.needAnalysisReq": {$exists: true}, "assessments.results.rnrSkip": {$exists: false}
                }
            }
        }
    }

    _.forEach(bodyData.need, function (docID) {
        if(docID._id){
            assmtDocumets.push(mongoose.Types.ObjectId(docID._id));
        }
    });
    if(assmtDocumets !== []){
        async.waterfall([
            //To get percentage details of assessments by category
            function generalResult(generalResultPer) {
                Participant.aggregate([
                    {
                        $match: {
                            "clientID": mongoose.Types.ObjectId(clientID), "_id": mongoose.Types.ObjectId(bodyData.participantID._id)
                        }
                    },
                    {
                        $project: {
                            firstname: 1,
                            lastname: 1,
                            assessments: {
                                _id: 1,
                                type: 1,
                                status: 1,
                                results: 1
                            }
                        }
                    },
                    {
                        $unwind: "$assessments"
                    },
                    {
                        $match: {
                            "assessments._id" : { $in: assmtDocumets}
                        }
                    },
                    {
                        $unwind: "$assessments.results"
                    },
                    rnrSkipMatchObj,
                    {
                        $project: {
                            firstname: 1,
                            lastname: 1,
                            assessments: {
                                _id: 1,
                                status: 1,
                                type: 1,
                                results: {
                                    category: 1,
                                    possiblePoints: 1,
                                    answerPoints: 1,
                                    needAnalysisReq: 1,
                                    answers:
                                        {
                                            $filter: {
                                                input: "$assessments.results.answers",
                                                as: "assmnt",
                                                cond: { $eq: [ "$$assmnt.answered", true]}
                                            }
                                        }
                                }
                            }
                        }
                    },
                    {
                        $group: {
                            _id: { needAnalysisType: "$assessments.results.needAnalysisReq.type", needCategory: "$assessments.results.needAnalysisReq.category"},
                            totPossiblePoints: { $sum: "$assessments.results.possiblePoints"},
                            totAnswerPoints: { $sum: "$assessments.results.answerPoints"}
                        }
                    },
                    {
                        $group: {
                            _id: { needAnalysisType: "$_id.needAnalysisType"},
                            totPossiblePoints: { $sum: "$totPossiblePoints"},
                            needAnalysis: {
                                $push: {
                                    category: "$_id.needCategory",
                                    totAnswerPoints: "$totAnswerPoints",
                                    totPossiblePointsA: "$totPossiblePoints"
                                }
                            }
                        }
                    },
                    {
                        $project: {
                            _id: 0,
                            mainType: "$_id.needAnalysisType",
                            totPossiblePoints: "$totPossiblePoints",
                            needAnalysis: {
                                "$map": {
                                    "input": "$needAnalysis",
                                    "as": "need",
                                    "in": {
                                        category: "$$need.category",
                                        totAnswerPoints: "$$need.totAnswerPoints",
                                        totPossiblePointsA: "$$need.totPossiblePointsA",
                                        categoryPercentage: { $multiply: [ { $divide: [ "$$need.totAnswerPoints", "$$need.totPossiblePointsA"]}, 100]}
                                    }
                                }
                            }
                        }
                    }
                ]).exec(function (err, needChart) {
                    generalResultPer(err, needChart);
                })
            },
            //To get answer details of social and familial influences
            function socialFamilialResult(needChart, socialFamilialInfo) {
                Participant.aggregate([
                    {
                        $match: {
                            "clientID": mongoose.Types.ObjectId(clientID),
                            "_id": mongoose.Types.ObjectId(bodyData.participantID._id)
                        }
                    },
                    {
                        $project: {
                            firstname: 1,
                            lastname: 1,
                            assessments: {
                                _id: 1,
                                type: 1,
                                status: 1,
                                results: {
                                    answers : 1
                                }
                            }
                        }
                    },
                    {
                        $unwind: "$assessments"
                    },
                    {
                        $match : {
                            "assessments._id" : mongoose.Types.ObjectId(sfID)
                        }
                    },
                    {
                        $unwind: "$assessments.results"
                    },
                    {
                        $project: {
                            firstname: 1,
                            lastname: 1,
                            assessment: {
                                $filter: {
                                    input: "$assessments.results.answers",
                                    as: "assess",
                                    cond: { $or : [{ $and: [ { $eq: [ "$$assess.name", 'Partner with anti-social history' ]}, { $eq: [ "$$assess.answered", true ]}]},
                                        { $and: [ { $eq: [ "$$assess.name", 'Partner has pro-social influence' ]}, { $eq: [ "$$assess.answered", true ]}]}] }
                                }
                            }
                        }
                    },
                    {
                        $match: {
                            assessment: { $ne: []}
                        }
                    }
                ]).exec(function (err, socialFamilial) {
                    if(err){
                        socialFamilialInfo(err, null);
                    } else {
                        var result = {};
                        result.need = needChart;
                        if(socialFamilial.length > 0) {
                            result.answers = socialFamilial[0].assessment;
                        }
                        socialFamilialInfo(null, result);
                    }
                });
            },
            //To get the pie chart details only for Specific clients - VFFI
            function vffiAssessment(result, vffiAssessmentPie) {
                if(hasSpecialPie){
                    Participant.aggregate([
                        {
                            $match: {
                                "clientID": mongoose.Types.ObjectId(clientID), "_id": mongoose.Types.ObjectId(bodyData.participantID._id)
                            }
                        },
                        {
                            $project: {
                                firstname: 1,
                                lastname: 1,
                                assessments: {
                                    _id: 1,
                                    type: 1,
                                    status: 1,
                                    results: 1
                                }
                            }
                        },
                        {
                            $unwind: "$assessments"
                        },
                        {
                            $match: {
                                "assessments._id" : { $in: assmtDocumets}, $or: [ { "assessments.type": 'fatherhoodPreAssessment'},
                                    { "assessments.type": 'fatherhoodPostAssessment'},{ "assessments.type": 'motherhoodPreAssessment'},
                                    { "assessments.type": 'motherhoodPostAssessment'}]
                            }
                        },
                        {
                            $unwind: "$assessments.results"
                        },
                        {
                            $match: {
                                "assessments.results.specialCategory": { $exists: true}
                            }
                        },
                        {
                            $project: {
                                firstname: 1,
                                lastname: 1,
                                assessments: {
                                    _id: 1,
                                    status: 1,
                                    type: 1,
                                    results: {
                                        category: 1,
                                        specialCategory: 1,
                                        possiblePoints: 1,
                                        answerPoints: 1,
                                        answers:
                                            {
                                                $filter: {
                                                    input: "$assessments.results.answers",
                                                    as: "assmnt",
                                                    cond: { $eq: [ "$$assmnt.answered", true]}
                                                }
                                            }
                                    }
                                }
                            }
                        },
                        {
                            $group: {
                                _id: { needAnalysisType: "$assessments.results.specialCategory", needCategory: "$assessments.results.category"},
                                totPossiblePoints: { $sum: "$assessments.results.possiblePoints"},
                                totAnswerPoints: { $sum: "$assessments.results.answerPoints"}
                            }
                        },
                        {
                            $group: {
                                _id: { needAnalysisType: "$_id.needAnalysisType"},
                                totPossiblePoints: { $sum: "$totPossiblePoints"},
                                totAnswerPoints: { $sum: "$totAnswerPoints"},
                                needAnalysis: {
                                    $push: {
                                        category: "$_id.needCategory",
                                        totAnswerPoints: "$totAnswerPoints",
                                        totPossiblePointsA: "$totPossiblePoints"
                                    }
                                }
                            }
                        },
                        {
                            $project: {
                                _id: 0,
                                mainType: "$_id.needAnalysisType",
                                totPossiblePoints: "$totPossiblePoints",
                                totAnswerPoints: "$totAnswerPoints",
                                needAnalysis: {
                                    "$map": {
                                        "input": "$needAnalysis",
                                        "as": "need",
                                        "in": {
                                            category: "$$need.category",
                                            totAnswerPoints: "$$need.totAnswerPoints",
                                            totPossiblePointsA: "$$need.totPossiblePointsA",
                                            categoryPercentage: { $multiply: [ { $divide: [ "$$need.totAnswerPoints", "$$need.totPossiblePointsA"]}, 100]}
                                        }
                                    }
                                }
                            }
                        }
                    ]).exec(function (err, vffipie) {
                        if(err){
                            vffiAssessmentPie(err, null);
                        } else {
                            var vffi = {};
                            vffi = result;
                            vffi.specialPie = vffipie;
                            vffiAssessmentPie(null, vffi);
                        }
                    })
                } else {
                    vffiAssessmentPie(null, result);
                }
            }
        ],function (err, result) {
            if(err){
                callback(err, null);
            } else {
                callback(null, result);
            }
        })
    } else {
        callback(null, []);
    }
}