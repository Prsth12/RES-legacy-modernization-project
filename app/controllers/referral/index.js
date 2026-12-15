
var _                   = require('lodash'),
    errorHandler        = require('../errors.server.controller.js'),
    mongoose            = require('mongoose'),
    Participant         = mongoose.model('Participant'),
    Supplier            = mongoose.model('Supplier'),
    Referral            = mongoose.model('Referral'),
    Initiative          = mongoose.model('Initiative'),
    logger              = require('../../logger'),
    mailer              = require('../email.server.controller'),
    async               = require('async'),
    uuid                = require('node-uuid'),
    path			    = require("path"),
    multer              = require('multer'),
    Activity            = require('../activity.server.controller'),
    FunctionSettings    = mongoose.model('FunctionSettings');

module. exports = {
    sendReferral: function (req, res) {
            var upload = multer({dest: './documents/refattachments'}).any();
            upload(req, res, function () {
                var participants = req.body.participants;
                var participantIds = [];
                async.waterfall([
                    function (validationCb) {
                        if ((!req.body.participants) || (req.body.participants && req.body.participants.length <= 0)) {
                            validationCb({errors: [{message: 'Invalid input: Participants array is empty'}]}, null);
                        } else if ((!req.body.initiativesObj) || (req.body.initiativesObj && req.body.initiativesObj.length == 0)) {
                            validationCb({errors: [{message: 'Invalid input: Initiative array is empty'}]}, null);
                        } else if ((!req.body.servicesObj) || (req.body.servicesObj && req.body.servicesObj.length == 0)) {
                            validationCb({errors: [{message: 'Invalid input: Services array is empty'}]}, null);
                        } else {
                            validationCb(null, null);
                        }
                    },
                    function (error, contactEmailCb) {
                        var initiativeIds = [];
                        req.body.initiativesObj.forEach(function (initObj) {
                            initiativeIds.push(mongoose.Types.ObjectId(initObj._id));
                        });
                        Initiative.find({"_id": {$in: initiativeIds}}, {
                            initiativename: 1,
                            email: 1
                        }).populate('initiativename', 'initiative').exec(function (err, docs) {
                            if (err) {
                                contactEmailCb(err, null);
                            } else {
                                var contactEmails = [];
                                var initiativeNames = [];
                                docs.forEach(function (doc) {
                                    initiativeNames.push(doc.initiativename.initiative);
                                    if (doc.email == null || doc.email == '') {
                                        contactEmailCb({errors: [{message: 'No email id available for ' + doc.initiativename.initiative + ' please remove'}]}, null);
                                        return false;
                                    } else {
                                        contactEmails.push(doc.email);
                                    }
                                });
                                contactEmailCb(null, contactEmails, initiativeIds, initiativeNames);
                            }
                        });
                    },
                    function (contactEmails, initiativeIds, initiativeNames, saveCallback) {
                        var serviceIds = [];
                        var serviceNames = [];
                        req.body.servicesObj.forEach(function (servObj) {
                            serviceIds.push(mongoose.Types.ObjectId(servObj._id));
                            serviceNames.push(servObj.programNameDesc);
                        });
                        var attachments = [];
                        _.forEach(req.files, function (file) {
                            attachments.push({
                                filename: file.originalname,
                                file: file.filename,
                                path: './documents/refattachments/' + file.filename
                            });
                        });
                        var newReferral = {
                            clientID: mongoose.Types.ObjectId(req.session.clientID),
                            suppliers: req.body.suppliers,
                            participants: participants,
                            date: req.body.date,
                            notes: req.body.notes,
                            services: serviceIds,
                            initiatives: initiativeIds,
                            attachments: attachments,
                            created: new Date(),
                            createdBy: mongoose.Types.ObjectId(req.session.userID),
                            updated: new Date(),
                            updatedBy: mongoose.Types.ObjectId(req.session.userID)
                        };

                        ref = new Referral(newReferral);
                        ref.save(function (err, result) {
                            _.forEach(result.participants, function (id) {
                                //Log activity for each participant
                                Activity.log(req.session.clientID, req.session.userID, id, result._id, 'Client', 'Referral', 'added');
                            });
                            saveCallback(null, contactEmails, serviceNames, initiativeNames, attachments);
                        });
                    },
                    function getReferralFuncSetting(contactEmails, serviceNames, initiativeNames, attachments, referralcallback) {
                        findReferralFuncSetting(req.session.clientID, function (err, data) {
                            if (err) {
                                logger.error('Error occured during function setting query in add referral for clientID ' + req.session.clientID + ' and userID ' + req.session.userID + 'info ' + JSON.stringify(err));
                                referralcallback(err, null);
                            } else {
                                if(_.isEmpty(data)){
                                    referralcallback(null, contactEmails, serviceNames, initiativeNames, attachments);
                                }else {//if(data.enabled == false)
                                    res.status(200).json({'message': 'Referral Added successfully!'});
                                }
                            }
                        })
                    },
                    function (contactEmails, serviceNames, initiativeNames, attachments, mailCallback) {
                        participants.map(function (id) {
                            participantIds.push(mongoose.Types.ObjectId(id));
                        });
                        //Send Mail
                        Participant.find({"_id": {$in: participantIds}}, {
                            firstname: 1,
                            lastname: 1,
                            addresses: 1,
                            "addresses.email": 1,
                            "addresses.address1": 1,
                            "addresses.city": 1,
                            "addresses.state": 1,
                            "addresses.zip": 1,
                            "addresses.phone": 1
                        }).populate('addresses.state', 'stateDesc')
                            .exec(function (err, docs) {
                                if (err) {
                                    logger.error('Error occurred while getting participant info for clientID ' + req.session.clientID + 'for participants ' + JSON.parse(req.body.participants));
                                    mailCallback(err, null);
                                } else {
                                     _.forEach(contactEmails, function (emailId) {
                                         var mailObj = {};
                                         mailObj.toaddress = emailId;
                                         mailObj.participants = docs;
                                         mailObj.services = serviceNames;
                                         mailObj.initiatives = initiativeNames;
                                         mailObj.notes = req.body.notes;
                                         mailObj.subject = 'Referral Received from Munission Reentry';
                                         mailObj.attachments = attachments;
                                         mailer.sendEmail("REFERRAL", mailObj, req.session.clientID, req.session.userID);
                                     });
                                    mailCallback(null, 'success');
                                }
                            });
                    }
                ], function (err, done) {
                    if (err) {
                        logger.error("Error on sendReferral for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                        return res.status(400).send({
                            message: errorHandler.getErrorMessage(err)
                        });
                    } else {
                        res.status(200).json({'message': 'Referral mail sent successfully!'});
                    }
                });
            });
    },
    getReferrals : function (req, res) {
        if (req.matchCondObj["region"]) {
            req.matchCondObj["participant.region"] = req.matchCondObj["region"];
            delete req.matchCondObj["region"];
        }
        Referral.aggregate([
            {
                $match:
                    {
                        "clientID": mongoose.Types.ObjectId(req.session.clientID),
                    }
            },
            {
                $unwind: "$participants"
            },
            {
                $lookup: {
                    "from" : "participants",
                    "localField" : "participants",
                    "foreignField" : "_id",
                    "as" : "participant"
                }
            },
            {
                $unwind: {
                    path : "$participant",
                    preserveNullAndEmptyArrays : true
                }
            },
            {
                $match: req.matchCondObj
            },
            {
                $group: {
                    "_id":"$_id",
                    "initiatives" : { "$first" : "$initiatives" },
                    "services" : { "$first" : "$services" },
                    "participants" : { "$push" : { "_id":"$participant._id","firstname":"$participant.firstname","lastname":"$participant.lastname"}},
                    "suppliers":{"$first":"$suppliers"},
                    "date" : {"$first":"$date"},
                }
            },
            {
                $unwind: {
                    "path": "$initiatives",
                    "preserveNullAndEmptyArrays": true
                }
            },
            {
                $lookup: {
                    "from" : "initiatives",
                    "localField" : "initiatives",
                    "foreignField" : "_id",
                    "as" : "initiative"
                }
            },
            {
                $unwind: {
                    "path": "$initiative",
                    "preserveNullAndEmptyArrays": true
                }
            },
            {
                $group: {
                    "_id":"$_id",
                    "initiatives" : { "$push" : {"_id":"$initiative._id","initiativename":"$initiative.initiativename","track":"$initiative.track" }},
                    "services" : { "$first" : "$services" },
                    "participants" : { "$first" : "$participants"},
                    "suppliers":{"$first":"$suppliers"},
                    "date" : {"$first":"$date"}
                }
            },
            {
                $unwind: {
                    "path": "$initiatives",
                    "preserveNullAndEmptyArrays": true
                }
            },
            {
                $lookup: {
                    "from" : "initiativelookups",
                    "localField" : "initiatives.initiativename",
                    "foreignField" : "_id",
                    "as" : "initiativelookup"
                }
            },
            {
                $unwind: {
                    "path": "$initiativelookup",
                    "preserveNullAndEmptyArrays": true
                }
            },
            {
                $group: {
                    "_id":"$_id",
                    "initiatives" : { "$push" : {"_id":"$initiatives._id","initiative":{"$concat":["$initiativelookup.initiative","(","$initiatives.track",")"]} }},
                    "services" : { "$first" : "$services" },
                    "participants" : { "$first" : "$participants"},
                    "suppliers":{"$first":"$suppliers"},
                    "date" : {"$first":"$date"}
                }
            },
            {
                $unwind: "$suppliers"
            },
            {
                $lookup: {
                    "from" : "suppliers",
                    "localField" : "suppliers",
                    "foreignField" : "_id",
                    "as" : "supplier"
                }
            },
            {
                $unwind: "$supplier"
            },
            {
                $group: {
                    "_id":"$_id",
                    "initiatives" : { "$first" : "$initiatives"},
                    "services" : { "$first" : "$services" },
                    "participants" : { "$first" : "$participants"},
                    "suppliers":{"$push":{"_id":"$supplier._id","name":"$supplier.name"}},
                    "date" : {"$first":"$date"},
                }
            },
            {
                $unwind:  {
                    "path": "$services",
                    "preserveNullAndEmptyArrays": true
                }
            },
            {
                $lookup: {
                    "from" : "programnames",
                    "localField" : "services",
                    "foreignField" : "_id",
                    "as" : "service"
                }
            },
            {
                $unwind: {
                    "path": "$service",
                    "preserveNullAndEmptyArrays": true
                }
            },
            {
                $group: {
                    "_id":"$_id",
                    "initiatives" : { "$first" : "$initiatives"},
                    "services" : { "$push" : {"_id":"$service._id","programNameDesc":"$service.programNameDesc" }},
                    "participants" : { "$first" : "$participants"},
                    "suppliers":{"$first":"$suppliers"},
                    "date" : {"$first":"$date"}
                }
            },
            {
                $project :{
                    "_id":1,
                    "participants" : 1,
                    "initiatives":1,
                    "services":1,
                    "suppliers":1,
                    "date" : 1,
                }
            }
        ]).exec(function(err,referrals){
            if (err) {
                logger.error("Error on getReferrals for clientID "+req.session.clientID+" userID "+req.session.userID + " stack "+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(referrals);
            }
        });
    },
    viewReferral:function(req,res){

        Referral.aggregate([
            {
                $match: {
                    "clientID": mongoose.Types.ObjectId(req.session.clientID),
                    "_id":mongoose.Types.ObjectId(req.params.referralID)
                }
            },
            {
                $unwind: "$participants"
            },
            {
                $lookup: {
                    "from" : "participants",
                    "localField" : "participants",
                    "foreignField" : "_id",
                    "as" : "participant"
                }
            },
            {
                $unwind: "$participant"
            },
            {
                $group: {
                    "_id":"$_id",
                    "initiatives" : { "$first" : "$initiatives" },
                    "services" : { "$first" : "$services" },
                    "notes" : { "$first" : "$notes" },
                    "participants" : { "$push" : { "_id":"$participant._id","firstname":"$participant.firstname","lastname":"$participant.lastname"}},
                    "suppliers":{"$first":"$suppliers"},
                    "date" : {"$first":"$date"},
                    "attachments" : {"$first":"$attachments"},
                    "created" : {"$first":"$created"},
                    "createdBy" : {"$first":"$createdBy"},
                    "updated" : {"$first":"$updated"},
                    "updatedBy" : {"$first":"$updatedBy"}
                }
            },
            {
                $unwind: {
                    "path": "$initiatives",
                    "preserveNullAndEmptyArrays": true
                }
            },
            {
                $lookup: {
                    "from" : "initiatives",
                    "localField" : "initiatives",
                    "foreignField" : "_id",
                    "as" : "initiative"
                }
            },
            {
                $unwind: {
                    "path": "$initiative",
                    "preserveNullAndEmptyArrays": true
                }
            },
            {
                $group: {
                    "_id":"$_id",
                    "initiatives" : { "$push" : {"_id":"$initiative._id","initiativename":"$initiative.initiativename","track":"$initiative.track" }},
                    "services" : { "$first" : "$services" },
                    "notes" : { "$first" : "$notes" },
                    "participants" : { "$first" : "$participants"},
                    "suppliers":{"$first":"$suppliers"},
                    "date" : {"$first":"$date"},
                    "attachments" : {"$first":"$attachments"},
                    "created" : {"$first":"$created"},
                    "createdBy" : {"$first":"$createdBy"},
                    "updated" : {"$first":"$updated"},
                    "updatedBy" : {"$first":"$updatedBy"}
                }
            },
            {
                $unwind: {
                    "path": "$initiatives",
                    "preserveNullAndEmptyArrays": true
                }
            },
            {
                $lookup: {
                    "from" : "initiativelookups",
                    "localField" : "initiatives.initiativename",
                    "foreignField" : "_id",
                    "as" : "initiativelookup"
                }
            },
            {
                $unwind: {
                    "path": "$initiativelookup",
                    "preserveNullAndEmptyArrays": true
                }
            },
            {
                $group: {
                    "_id":"$_id",
                    "initiatives" : { "$push" : {"_id":"$initiatives._id","initiative":{"$concat":["$initiativelookup.initiative","(","$initiatives.track",")"]} }},
                    "services" : { "$first" : "$services" },
                    "notes" : { "$first" : "$notes" },
                    "participants" : { "$first" : "$participants"},
                    "suppliers":{"$first":"$suppliers"},
                    "date" : {"$first":"$date"},
                    "attachments" : {"$first":"$attachments"},
                    "created" : {"$first":"$created"},
                    "createdBy" : {"$first":"$createdBy"},
                    "updated" : {"$first":"$updated"},
                    "updatedBy" : {"$first":"$updatedBy"}
                }
            },
            {
                $unwind: "$suppliers"
            },
            {
                $lookup: {
                    "from" : "suppliers",
                    "localField" : "suppliers",
                    "foreignField" : "_id",
                    "as" : "supplier"
                }
            },
            {
                $unwind: "$supplier"
            },
            {
                $group: {
                    "_id":"$_id",
                    "initiatives" : { "$first" : "$initiatives"},
                    "services" : { "$first" : "$services" },
                    "notes" : { "$first" : "$notes" },
                    "participants" : { "$first" : "$participants"},
                    "suppliers":{"$push":{"_id":"$supplier._id","name":"$supplier.name"}},
                    "date" : {"$first":"$date"},
                    "attachments" : {"$first":"$attachments"},
                    "created" : {"$first":"$created"},
                    "createdBy" : {"$first":"$createdBy"},
                    "updated" : {"$first":"$updated"},
                    "updatedBy" : {"$first":"$updatedBy"}
                }
            },
            {
                $unwind:  {
                    "path": "$services",
                    "preserveNullAndEmptyArrays": true
                }
            },
            {
                $lookup: {
                    "from" : "programnames",
                    "localField" : "services",
                    "foreignField" : "_id",
                    "as" : "service"
                }
            },
            {
                $unwind: {
                    "path": "$service",
                    "preserveNullAndEmptyArrays": true
                }
            },
            {
                $group: {
                    "_id":"$_id",
                    "initiatives" : { "$first" : "$initiatives"},
                    "services" : { "$push" : {"_id":"$service._id","programNameDesc":"$service.programNameDesc" }},
                    "notes" : { "$first" : "$notes" },
                    "participants" : { "$first" : "$participants"},
                    "suppliers":{"$first":"$suppliers"},
                    "date" : {"$first":"$date"},
                    "attachments" : {"$first":"$attachments"},
                    "created" : {"$first":"$created"},
                    "createdBy" : {"$first":"$createdBy"},
                    "updated" : {"$first":"$updated"},
                    "updatedBy" : {"$first":"$updatedBy"}
                }
            },
            {
                $lookup: {
                    "from" : "users",
                    "localField" : "createdBy",
                    "foreignField" : "_id",
                    "as" : "createdUser"
                }
            },
            {
                $unwind: {
                    "path": "$createdUser",
                    "preserveNullAndEmptyArrays": true
                }
            },
            {
                $lookup: {
                    "from" : "users",
                    "localField" : "updatedBy",
                    "foreignField" : "_id",
                    "as" : "updatedUser"
                }
            },
            {
                $unwind: {
                    "path": "$updatedUser",
                    "preserveNullAndEmptyArrays": true
                }
            },
            {
                $project :{
                    "_id":1,
                    "initiatives" : 1,
                    "services" : 1,
                    "notes" : 1,
                    "participants" : 1,
                    "suppliers":1,
                    "date" : 1,
                    "attachments" : 1,
                    "created" : 1,
                    "createdBy" : {"firstName":"$createdUser.firstName","lastName":"$createdUser.lastName"},
                    "updated" : 1,
                    "updatedBy" : {"firstName":"$updatedUser.firstName","lastName":"$updatedUser.lastName"}
                }
            }

        ]).exec(function(err,referral){
            if (err) {
                logger.error("Error at viewReferral for clientID "+req.session.clientID+" userID "+req.session.userID + " ReferralID "+req.params.referralID +" stack "+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(referral[0]);
            }
        });
    },
    editReferral:function(req,res){

        Referral.aggregate([
                {
                    $match: {
                        "clientID": mongoose.Types.ObjectId(req.session.clientID),
                        "_id":mongoose.Types.ObjectId(req.params.referralID)
                    }
                },
                {
                    $unwind: "$participants"
                },
                {
                    $lookup: {
                        "from" : "participants",
                        "localField" : "participants",
                        "foreignField" : "_id",
                        "as" : "participant"
                    }
                },
                {
                    $unwind: "$participant"
                },
                {
                    $group: {
                        "_id":"$_id",
                        "initiatives" : { "$first" : "$initiatives" },
                        "services" : { "$first" : "$services" },
                        "notes" : { "$first" : "$notes" },
                        "participants" : { "$push" : { "_id":"$participant._id","firstname":"$participant.firstname","lastname":"$participant.lastname","birthdate":"$participant.birthdate"}},
                        "suppliers":{"$first":"$suppliers"},
                        "date" : {"$first":"$date"}
                    }
                },
                {
                    $unwind: {
                        "path": "$initiatives",
                        "preserveNullAndEmptyArrays": true
                    }
                },
                {
                    $lookup: {
                        "from" : "initiatives",
                        "localField" : "initiatives",
                        "foreignField" : "_id",
                        "as" : "initiative"
                    }
                },
                {
                    $unwind: {
                        "path": "$initiative",
                        "preserveNullAndEmptyArrays": true
                    }
                },
                {
                    $group: {
                        "_id":"$_id",
                        "initiatives" : { "$push" : {"_id":"$initiative._id","initiativename":"$initiative.initiativename","track":"$initiative.track" }},
                        "services" : { "$first" : "$services" },
                        "notes" : { "$first" : "$notes" },
                        "participants" : { "$first" : "$participants"},
                        "suppliers":{"$first":"$suppliers"},
                        "date" : {"$first":"$date"}
                    }
                },
                {
                    $unwind: {
                        "path": "$initiatives",
                        "preserveNullAndEmptyArrays": true
                    }
                },
                {
                    $lookup: {
                        "from" : "initiativelookups",
                        "localField" : "initiatives.initiativename",
                        "foreignField" : "_id",
                        "as" : "initiativelookup"
                    }
                },
                {
                    $unwind: {
                        "path": "$initiativelookup",
                        "preserveNullAndEmptyArrays": true
                    }
                },
                {
                    $group: {
                        "_id":"$_id",
                        "initiatives" : { "$push" : {"_id":"$initiatives._id","initiative":{"$concat":["$initiativelookup.initiative","(","$initiatives.track",")"]} }},
                        "services" : { "$first" : "$services" },
                        "notes" : { "$first" : "$notes" },
                        "participants" : { "$first" : "$participants"},
                        "suppliers":{"$first":"$suppliers"},
                        "date" : {"$first":"$date"}
                    }
                },
                {
                    $unwind: "$suppliers"
                },
                {
                    $lookup: {
                        "from" : "suppliers",
                        "localField" : "suppliers",
                        "foreignField" : "_id",
                        "as" : "supplier"
                    }
                },
                {
                    $unwind: "$supplier"
                },
                {
                    $group: {
                        "_id":"$_id",
                        "initiatives" : { "$first" : "$initiatives"},
                        "services" : { "$first" : "$services" },
                        "notes" : { "$first" : "$notes" },
                        "participants" : { "$first" : "$participants"},
                        "suppliers":{"$push":{"_id":"$supplier._id","name":"$supplier.name"}},
                        "date" : {"$first":"$date"}
                    }
                },
                {
                    $unwind:  {
                        "path": "$services",
                        "preserveNullAndEmptyArrays": true
                    }
                },
                {
                    $lookup: {
                        "from" : "programnames",
                        "localField" : "services",
                        "foreignField" : "_id",
                        "as" : "service"
                    }
                },
                {
                    $unwind: {
                        "path": "$service",
                        "preserveNullAndEmptyArrays": true
                    }
                },
                {
                    $group: {
                        "_id":"$_id",
                        "initiatives" : { "$first" : "$initiatives"},
                        "services" : { "$push" : {"_id":"$service._id","programNameDesc":"$service.programNameDesc" }},
                        "notes" : { "$first" : "$notes" },
                        "participants" : { "$first" : "$participants"},
                        "suppliers":{"$first":"$suppliers"},
                        "date" : {"$first":"$date"}
                    }
                }

        ]).exec(function(err,referral){
            if (err) {
                logger.error("Error at editReferral for clientID "+req.session.clientID+" userID "+req.session.userID + " referralID "+req.params.referralID +" stack "+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(referral[0]);
            }
        });
    },
    updateReferral:function(req,res){

        var upload = multer({dest: './documents/refattachments'}).any();
        upload(req, res, function () {
            var participants = req.body.participants;
            var participantIds = [];
            async.waterfall([
                function (validationCb) {
                    if ((!req.body.participants) || (req.body.participants && req.body.participants.length <= 0)) {
                        validationCb({errors: [{message: 'Invalid input: Participants array is empty'}]}, null);
                    } else if ((!req.body.initiativesObj) || (req.body.initiativesObj && req.body.initiativesObj.length == 0)) {
                        validationCb({errors: [{message: 'Invalid input: Initiative array is empty'}]}, null);
                    } else if ((!req.body.servicesObj) || (req.body.servicesObj && req.body.servicesObj.length == 0)) {
                        validationCb({errors: [{message: 'Invalid input: Services array is empty'}]}, null);
                    } else {
                        validationCb(null, null);
                    }
                },
                function (error, contactEmailCb) {
                    var initiativeIds = [];
                    req.body.initiativesObj.forEach(function (initObj) {
                        initiativeIds.push(mongoose.Types.ObjectId(initObj._id));
                    });
                    Initiative.find({"_id": {$in: initiativeIds}}, {
                        initiativename: 1,
                        email: 1
                    }).populate('initiativename', 'initiative').exec(function (err, docs) {
                        if (err) {
                            contactEmailCb(err, null);
                        } else {
                            var contactEmails = [];
                            var initiativeNames = [];
                            docs.forEach(function (doc) {
                                initiativeNames.push(doc.initiativename.initiative);
                                if (doc.email == null || doc.email == '') {
                                    contactEmailCb({errors: [{message: 'No email id available for ' + doc.initiativename.initiative + ' please remove him'}]}, null);
                                    return false;
                                } else {
                                    contactEmails.push(doc.email);
                                }
                            });
                            contactEmailCb(null, contactEmails, initiativeIds, initiativeNames);
                        }
                    });
                },
                function (contactEmails, initiativeIds, initiativeNames, saveCallback) {
                    var serviceIds = [];
                    var serviceNames = [];
                    req.body.servicesObj.forEach(function (servObj) {
                        serviceIds.push(mongoose.Types.ObjectId(servObj._id));
                        serviceNames.push(servObj.programNameDesc);
                    });
                    var attachments = [];
                    _.forEach(req.files,function(file){
                        attachments.push({filename : file.originalname, file : file.filename,path : './documents/refattachments/'+file.filename});
                    });
                    var updateReferral = { $set:{
                        suppliers: req.body.suppliers,
                        participants:participants,
                        date:req.body.date,
                        notes:req.body.notes,
                        services:serviceIds,
                        initiatives:initiativeIds,
                        updated:new Date(),
                        updatedBy:mongoose.Types.ObjectId(req.session.userID)}, $push: {"attachments": { $each: attachments}}
                    };
                    Referral.findOneAndUpdate({"_id":mongoose.Types.ObjectId(req.body._id)},updateReferral,{new: true},function(err,result){
                        _.forEach(result.participants,function(id){
                            //Log activity for each participant
                            Activity.log(req.session.clientID, req.session.userID, id, result._id, 'Client', 'Referral', 'updated');
                        });
                        saveCallback(null,contactEmails,serviceNames,initiativeNames,result.attachments);
                    });
                },
                function getReferralFuncSetting(contactEmails, serviceNames, initiativeNames, attachments, referralcallback) {
                    findReferralFuncSetting(req.session.clientID, function (err, data) {
                        if (err) {
                            logger.error('Error occurred during function setting query in update referral for clientID ' + req.session.clientID + ' and userID ' + req.session.userID + 'info ' + JSON.stringify(err));
                            referralcallback(err, null);
                        } else {
                            if(_.isEmpty(data)){
                                referralcallback(null, contactEmails, serviceNames, initiativeNames, attachments);
                            } else { //if(data.enabled == false)
                                res.status(200).json({'message': 'Referral updated successfully!'});
                            }
                        }
                    })
                },
                function (contactEmails, serviceNames, initiativeNames, attachments, mailCallback) {
                    participants.map(function (id) {
                        participantIds.push(mongoose.Types.ObjectId(id));
                    });
                    //Send Mail
                    Participant.find({"_id": {$in: participantIds}}, {
                        firstname: 1,
                        lastname: 1,
                        addresses: 1,
                        "addresses.email": 1,
                        "addresses.address1": 1,
                        "addresses.city": 1,
                        "addresses.state": 1,
                        "addresses.zip": 1,
                        "addresses.homephone": 1,
                        "addresses.cellphone": 1
                    }).populate('addresses.state', 'stateDesc')
                        .exec(function (err, docs) {
                            if (err) {
                                logger.error('Error occurred while getting participant info inside updateReferral for clientID ' + req.session.clientID + 'for participants ' + JSON.parse(req.body.participants));
                                mailCallback(err, null);
                            } else {
                                _.forEach(contactEmails, function (emailId) {
                                    var mailObj = {};
                                    mailObj.toaddress = emailId;
                                    mailObj.participants = docs;
                                    mailObj.services = serviceNames;
                                    mailObj.initiatives = initiativeNames;
                                    mailObj.notes = req.body.notes;
                                    mailObj.subject = 'Referral Received from Munission Reentry';
                                    mailObj.attachments = attachments;
                                    mailer.sendEmail("REFERRAL", mailObj, req.session.clientID, req.session.userID);
                                });
                                mailCallback(null, 'success');
                            }
                        });
                }

            ], function (err, done) {
                if (err) {
                    logger.error("Error on updateReferral for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                } else {
                    res.status(200).json({'message': 'Referral mail sent successfully!'});
                }

            });

        });
    },
    deleteReferral:function(req,res){
        Referral.findOneAndRemove({ "clientID": mongoose.Types.ObjectId(req.session.clientID),"_id":mongoose.Types.ObjectId(req.params.referralID)},function(err,result){
            if(err){
                logger.error("Error at deleteReferral for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " ReferralID "+ req.params.referralID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            }else{
                _.forEach(result.participants,function(id){
                    //Log activity for each participant
                    Activity.log(req.session.clientID, req.session.userID, id, result._id, 'Client', 'Referral', 'deleted');
                });
                res.status(200).json({'message':'Referral deleted successfully!'});
            }
        });
    }
};

function findReferralFuncSetting(clientID, callback) {
    FunctionSettings.findOne({clientID: clientID}, function (err, data) {
        callback(err, data);
    });
}
