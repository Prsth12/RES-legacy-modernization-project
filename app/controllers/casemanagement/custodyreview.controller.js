var _                   = require('lodash'),
    errorHandler        = require('../errors.server.controller.js'),
    mongoose            = require('mongoose'),
    Participant         = mongoose.model('Participant'),
    CustodyReview       = mongoose.model('CustodyReview'),
    DocumentMapping     = mongoose.model('DocumentMapping'),
    logger              = require('../../logger'),
    unid                = require('uniqid'),
    async               = require('async'),
    Activity            = require('../activity.server.controller');

module.exports = {

    addCustodyReview: function (req, res) {

        var creview = new CustodyReview(req.body);
        creview._id = mongoose.Types.ObjectId();
        creview.created = new Date();
        creview.createdBy = req.session.userID;
        creview.updated = creview.created;
        creview.updatedBy = creview.createdBy;
        creview.reviewID = unid();
        Participant.update({_id:mongoose.Types.ObjectId(req.params.participantID)},{$set:{updated:new Date(),updatedBy:req.session.userID},$push:{"custodyreviews":creview}},{runValidators: true},function(err,doc){
            if (err) {
                logger.error('Error at addCustodyReview for clientID '+req.session.clientID+' and participantID'+req.params.participantID+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                Activity.log(req.session.clientID, req.session.userID, req.params.participantID, creview._id, 'Client', 'Custody Review', 'added');
                res.status(200).json({"message": "succcess"});
            }
        });
    },

    getCustodyReviewByID: function (req, res) {

        Participant.findOne({"custodyreviews._id": mongoose.Types.ObjectId(req.params.custodyReviewID)}, {"custodyreviews.$": true}).populate("custodyreviews.reviewedBy", "_id firstName lastName email")
            .exec(function (err, participant) {
                if (err) {
                    logger.error("Error occurred in getCustodyReviewByID during find CustodyreviewID- " + req.params.custodyReviewID + " for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                } else {
                    if (participant) {
                        if (participant.custodyreviews) {
                            res.status(200).json(participant.custodyreviews[0]);
                        } else {
                            res.status(404).json({"message": "ID_NOT_FOUND"});
                        }
                    } else {
                        res.status(404).json({"message": "ID_NOT_FOUND"});
                    }
                }
            });

    },

    updateCustodyReview: function (req, res) {

        var creview = new CustodyReview(req.body);
        creview.updated = new Date();
        creview.updatedBy = req.session.userID;
        if(!creview.reviewID || creview.reviewID === null){
            creview.reviewID = unid();
        }
        Participant.findOneAndUpdate({"custodyreviews._id": req.body._id}, {$set: {"updated": new Date(), "updatedBy":req.session.userID, "custodyreviews.$": creview}},{runValidators: true}, function (err, participant) {
            if (err) {
                logger.error("Error occurred during updateCustodyReview CustodyreviewID- " + req.body._id + " for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                Activity.log(req.session.clientID, req.session.userID, participant._id, req.body._id, 'Client', 'Custody Review', 'updated');
                res.status(200).json({"message": "succcess"});
            }
        });
    },

    deleteCustodyReview: function (req, res) {
        Participant.findOneAndUpdate({"custodyreviews._id": req.params.custodyReviewID}, {$set :{ "updated": new Date(), "updatedBy" : req.session.userID }, $pull: {"custodyreviews": {"_id": req.params.custodyReviewID}}}, function (err, participant) {
            if (err) {
                logger.error("Error occurred during deleteCustodyReview CustodyreviewID- " + req.params.custodyReviewID + " for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                Activity.log(req.session.clientID, req.session.userID, participant._id, req.params.custodyReviewID, 'Client', 'Custody Review', 'deleted');
                res.status(200).json({"message": "succcess"});
            }
        });
    },

    getAllParticipantCustodyReview: function (req, res) {
        if(req.params.participantID != 'review'){
            Participant.findById(req.params.participantID, {"custodyreviews": 1, "_id": 1, "firstname":1, "lastname":1, "isActive": 1, "birthdate": 1})
                .populate("custodyreviews.reviewedBy", "firstName lastName")
                .exec(function (err, participant) {
                    if (err) {
                        logger.error("Error occurred during getAllParticipantCustodyReview ParticipantID- " + req.params.participantID + " for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                        return res.status(400).send({
                            message: errorHandler.getErrorMessage(err)
                        });
                    } else {
                        if (participant) {
                            res.status(200).json(participant);
                        } else {
                            res.status(404).json({"message": "PARTICIPANT_NOT_FOUND"});
                        }
                    }
                });
        }else{
            res.status(200).json([]);
        }

    },

    getAllParticipantsReviews: function (req, res) {
        var dataTableParams = JSON.parse(req.params.draw);
        var matchOBJ = {};
        var coulmnFilterData = [];
        var searchFilterData = [];
        //To generate match condition for column filter search
        dataTableParams.columns.forEach(function (column) {
            var tempOBJ = {};
            if (column.name && column.search.value) {
                    tempOBJ[column.name] = {
                        "$regex": column.search.value.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&'),
                        "$options": "i"
                    };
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
                function (getReviews) {
                    getParticipantsReviewsInfo(req, matchOBJ, dataTableParams, false, function (err, data) {
                        if (err) {
                            logger.error("Error on getAllParticipantsReviews IF - excel is false block  for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                            getReviews(err, null);
                        } else {
                            var out = {
                                "draw" : dataTableParams.draw,
                                "data" : data,
                                "recordsTotal" : 0,
                                "recordsFiltered" : 0
                            };
                            if(!_.isEmpty(data)){
                                out.recordsTotal = data[0].records || 0 ;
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
            getParticipantsReviewsInfo(req, matchOBJ, dataTableParams, true, function (err, data) {
                if (err) {
                    logger.error("Error on getAllParticipantsReviews - excel is true block  for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                    res.status(400).json({message: "Something went wrong"});
                } else {
                    res.status(200).json({
                        data: data, header: {
                            clientname: "Client Name",
                            state_federal: "State Federal ID",
                            category: "Category"
                        }
                    });
                }
            });
        }
    },

    getCstyRivwAtchmtSuprtIds: function (req, res) {

        Participant.aggregate([
            {
                $match : {
                    _id : mongoose.Types.ObjectId(req.params.participantID)
                }
            },
            {
                $project : {
                    "custodyreviews.reviewID" :1
                }
            },
            {
                $unwind : "$custodyreviews"
            },
            {
                $group : {
                    "_id":"$_id",
                    "reviewID":{ $push:"$custodyreviews.reviewID" }
                }
            }
        ]).exec(function(err, docs){
            if(err){
                logger.error("Error occurred during getCstyRivwAtchmtSuprtIds ParticipantID- " + req.params.participantID + " for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({"message": "Something went wrong."});
            } else {
                if (docs && docs.length>0){
                    res.status(200).json(docs[0]);
                } else {
                    res.status(200).json([]);
                }
            }
        });
    },

    getContactType:function (req, res) {
        var showContactType = false;
        var cjUser = req.session.email.split('@');
        if(cjUser[1] === 'cjinstitute.org'){
            showContactType = true;
        }
        if(req.session.clientID =='62470394ada9a77eccf0835e' || req.session.clientID =='62470444ada9a77eccf0836e' || req.session.clientID =='6247032dada9a77eccf08356' || req.session.clientID === '68405c4270a6080d79cefd92'){
            showContactType = true;
        }
        res.status(200).json(showContactType);
    },

    getContactDateMandatory:function (req, res) {
        var showContactDate = false;
        var cjUser = req.session.email.split('@');
        if(cjUser[1] === 'cjinstitute.org'){
            showContactDate = true;
        }
        if(req.session.clientID =='62470394ada9a77eccf0835e' || req.session.clientID =='62470444ada9a77eccf0836e' || req.session.clientID =='6247032dada9a77eccf08356' || req.session.clientID === '68405c4270a6080d79cefd92'){
            showContactDate = true;
        }
        res.status(200).json(showContactDate);
    }
};

function getParticipantsReviewsInfo(req, matchOBJ, dataTableParams, isExcel, callback) {
    var cond = {},
        programReviewMatchCond = {};
    if(req.matchCondObj["region"]){
        programReviewMatchCond = { "programreviews.region": req.matchCondObj["region"]};
        cond = {$in: ["$$programreview.region", req.matchCondObj["region"]["$in"]]};
        req.matchCondObj["serviceRegions"] = req.matchCondObj["region"];
        delete req.matchCondObj["region"];
    }
    var query = [
        {
            $match: {
                $or: [
                    req.matchCondObj,
                    {
                        $and: [{ "clientID": req.session.clientID}, programReviewMatchCond]
                    }
                ]
            }
        },
        {
            $lookup: {
                from: "documentmappings",
                localField: "_id",
                foreignField: "participantID",
                as: "documentmappings"
            }
        },
        {
            $unwind: {
                path : "$documentmappings",
                preserveNullAndEmptyArrays : true
            }
        },
        {
            $match: {
                $or: [
                    { 'caseMgntReviews.0': {$exists: true} },
                    { 'custodyreviews.0' : {$exists: true} },
                    { 'programreviews.0' : {$exists: true} },
                    { 'incidentMgnts.0' : {$exists: true} },
                    { 'documentmappings' : {$exists: true} }
                ]
            }
        },
        {
            $project: {
                clientID: 1,
                _id: 1,
                "clientname": {$concat: ["$firstname", " ", "$lastname"]},
                state_federal: 1,
                caseMgntReviews: 1,
                isActive:1,
                custodyreviews: 1,
                incidentMgnts : {$ifNull: ["$incidentMgnts", []]},
                programreviews: {
                    $filter: {
                        input: "$programreviews",
                        as: "programreview",
                        cond: cond
                    }
                },
                documentmappings: 1
            }
        },
        {
            $group: {
                _id: "$_id",
                clientID: {$first : "$clientID"},
                clientname: {$first : "$clientname"},
                state_federal: {$first : "$state_federal"},
                isActive: {$first : "$isActive"},
                caseMgntReviews: {
                    $push: {
                        category: {
                            $cond: {
                                if: {$ne: ["$caseMgntReviews", []]},
                                then: "Client Contact",
                                else: '',
                            }
                        }
                    }
                },
                custodyreviews: {
                    $push: {
                        category: {
                            $cond: {
                                if: {$ne: ["$custodyreviews", []]},
                                then: "Custody Review",
                                else: '',
                            }
                        }
                    }
                },
                programreviews: {
                    $push: {
                        category: {
                            $cond: {
                                if: {$ne: ["$programreviews", []]},
                                then: "Program Update",
                                else: '',
                            }
                        }
                    }
                },
                incidentMgnts: {
                    $push: {
                        category: {
                            $cond: {
                                if: {$ne: ["$incidentMgnts", []]},
                                then: "Incident Management",
                                else: '',
                            }
                        }
                    }
                },
                documentmappings: {
                    $push: {
                        category: {
                            $cond: [{$eq: ["$documentmappings.category", "casemgntreview"]}, "Client Contact", {$cond: [{$eq: ["$documentmappings.category", "custodyreview"]}, "Custody Review", {$cond: [{$eq: ["$documentmappings.category", "programreview"]}, "Program Update", ""]}]}]
                        }
                    }
                }
            }
        },
        {
            $project: {
                _id: 1,
                clientID: 1,
                clientname: 1,
                state_federal: 1,
                isActive:1,
                category: {$concatArrays:["$caseMgntReviews","$custodyreviews","$programreviews","$incidentMgnts","$documentmappings"]}
            }
        },
        {
            $unwind: {
                path : "$category",
                preserveNullAndEmptyArrays : true
            }
        },
        {
            $match: {
                $or: [
                    {"category.category": "Client Contact"},
                    {"category.category": "Custody Review"},
                    {"category.category": "Program Update"},
                    {"category.category": "Incident Management"}
                ]
            }
        },
        {
            $group: {
                _id: "$_id",
                clientID: {$first : "$clientID"},
                clientname: {$first : "$clientname"},
                isActive: {$first : "$isActive"},
                state_federal: {$first : "$state_federal"},
                category: {$addToSet: "$category.category"}
            }
        },
        {
            $unwind: {
                path : "$category",
                preserveNullAndEmptyArrays : true
            }
        },
        {
            $sort: dataTableParams.sort
        },
        {
            $group: {
                _id: "$clientID",
                "records": {$sum: 1},
                "participants": {
                    $push: {
                        "_id": "$_id",
                        "clientname": "$clientname",
                        "state_federal": "$state_federal",
                        "isActive":"$isActive",
                        "category": "$category"
                    }
                }
            }
        },
        {
            $unwind: {
                "path": "$participants",
                "preserveNullAndEmptyArrays": true
            }
        },
        {
            $project: {
                clientID: "$_id",
                records: 1,
                "_id": "$participants._id",
                "clientname": "$participants.clientname",
                "state_federal": "$participants.state_federal",
                "isActive": "$participants.isActive",
                "category": "$participants.category",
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
                "participants": {
                    $push: {
                        "_id": "$_id",
                        "clientname": "$clientname",
                        "state_federal": "$state_federal",
                        "isActive": "$isActive",
                        "category": "$category"
                    }
                }
            }
        },
        {
            $unwind: {
                "path": "$participants",
                "preserveNullAndEmptyArrays": true
            }
        }
    ];
    if(!isExcel){
        query.push({   $limit: dataTableParams.start + dataTableParams.length });
        query.push({   $skip: dataTableParams.start  });
    }
    query.push({
        $project: {
            "_id": "$participants._id",
            "clientname": "$participants.clientname",
            "state_federal": "$participants.state_federal",
            "category": "$participants.category",
            "isActive": "$participants.isActive",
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
