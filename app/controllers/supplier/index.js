var _                   = require('lodash'),
    errorHandler        = require('../errors.server.controller.js'),
    mongoose            = require('mongoose'),
    Supplier            = mongoose.model('Supplier'),
    Programs            = mongoose.model('ProgramName'),
    InternalPrograms    = mongoose.model('InternalProgramName'),
    Referral            = mongoose.model('Referral'),
    InitiativeLookup    = mongoose.model('InitiativeLookup'),
    Initiative          = mongoose.model('Initiative'),
    Participant         = mongoose.model('Participant'),
    async               = require('async'),
    logger              = require('../../logger');

module. exports = {
    getSuppliers:function(req,res){
        if (req.matchCondObj["region"]) {
            req.matchCondObj["regions"] = req.matchCondObj["region"];
            delete req.matchCondObj["region"];
        }
        Supplier.aggregate([
            {
                $match: req.matchCondObj
            },
            {
                $lookup: {
                    "from" : "states",
                    "localField" : "state",
                    "foreignField" : "_id",
                    "as" : "state"
                }
            },
            {
                $unwind:
                    {
                        path : "$state",
                        preserveNullAndEmptyArrays : true // optional
                    }
            },
            {
                $project: {
                    name : 1,
                    // email :1,
                    _id :1,
                    // city :1,
                    // state : "$state.stateDesc",
                    // zip : 1,
                    // phone :1,
                    // services:1
                }
            }
        ]).exec(function(err,doc){
            res.status(200).json(doc);
        });
    },
    getSupplierRegion:function(req,res) {
        /*var projectObj = {};
        var regionIds = [];
        _.forEach(req.session.availableRegion, function (obj) {
            regionIds.push(mongoose.Types.ObjectId(obj))
        })
        if(req.session.isAdmin){
            projectObj = "$regions";
        } else {
            projectObj = {$setIntersection: [regionIds, "$regions"]};
        }*/
        Supplier.aggregate([
            {
                $match:{
                    "clientID":mongoose.Types.ObjectId(req.session.clientID),
                    "_id":mongoose.Types.ObjectId(req.params.supplierID)
                }
            },
            {
                $project: {
                    _id: 1,
                    clientID: 1,
                    regions: 1
                }
            },
            {
                $lookup: {
                    "from" : "regions",
                    "localField" : "regions",
                    "foreignField" : "_id",
                    "as" : "common"
                }
            },
            {
                $project: {
                    common: 1
                }
            }
        ]).exec(function (err, docs) {
            if (err) {
                logger.error("Error occurred during getSupplierRegion for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(docs[0]);
            }
        })
    },

    filterSuppliers: function (req, res) {
        if (req.matchCondObj["region"]) {
            req.matchCondObj["regions"] = req.matchCondObj["region"];
            delete req.matchCondObj["region"];
        }
        if (req.body.pid && req.body.pid.length > 0) {
            var programIds = [];
            req.body.pid.map(function (id) {
                programIds.push(mongoose.Types.ObjectId(id));
            });
            req.matchCondObj ["services"] = {$in: programIds};
                Supplier.aggregate([
                    {
                        $match: req.matchCondObj
                    },
                    {
                        $unwind: "$services"
                    },
                    {
                        $lookup: {
                            "from": "programnames",
                            "localField": "services",
                            "foreignField": "_id",
                            "as": "service"
                        }
                    },
                    {
                        $unwind: "$service"
                    },
                    {
                        $group: {
                            "_id": "$_id",
                            "name": {"$first": "$name"},
                            "email": {"$first": "$email"},
                            "phone": {"$first": "$phone"},
                            "city": {"$first": "$city"},
                            "state": {"$first": "$state"},
                            "zip": {"$first": "$zip"},
                            "services": {"$push": "$service.programNameDesc"}
                        }
                    },
                    {
                        $lookup: {
                            "from": "states",
                            "localField": "state",
                            "foreignField": "_id",
                            "as": "state"
                        }
                    },
                    {
                        $unwind: "$state"
                    },
                    {
                        $project: {
                            name: 1,
                            email: 1,
                            _id: 1,
                            city: 1,
                            state: "$state.stateDesc",
                            zip: 1,
                            phone: {
                                $filter: {
                                    input: "$phone",
                                    as: "phone",
                                    cond: {$ne: ["$$phone.phoneNum", '']}
                                }
                            },
                            services: 1
                        }
                    }
                ]).exec(function (err, doc) {
                    if (err) {
                        logger.error("Error on filterSuppliers inside if block for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                        return res.status(400).send({
                            message: errorHandler.getErrorMessage(err)
                        });
                    } else {
                        res.status(200).json(doc);
                    }
                });
        } else {
            Supplier.aggregate([
                {
                    $match: req.matchCondObj
                },
                {
                    $unwind: "$services"
                },
                {
                    $lookup: {
                        "from": "programnames",
                        "localField": "services",
                        "foreignField": "_id",
                        "as": "service"
                    }
                },
                {
                    $unwind: "$service"
                },
                {
                    $group: {
                        "_id": "$_id",
                        "name": {"$first": "$name"},
                        "email": {"$first": "$email"},
                        "phone": {"$first": "$phone"},
                        "city": {"$first": "$city"},
                        "state": {"$first": "$state"},
                        "zip": {"$first": "$zip"},
                        "services": {"$push": "$service.programNameDesc"}
                    }
                },
                {
                    $lookup: {
                        "from": "states",
                        "localField": "state",
                        "foreignField": "_id",
                        "as": "state"
                    }
                },
                {
                    $unwind: {
                        "path": "$state",
                        "preserveNullAndEmptyArrays": true
                    }
                },
                {
                    $project: {
                        name: 1,
                        email: 1,
                        _id: 1,
                        city: 1,
                        state: "$state.stateDesc",
                        zip: 1,
                        phone: {
                            $filter: {
                                input: "$phone",
                                as: "phone",
                                cond: {$ne: ["$$phone.phoneNum", '']}
                            }
                        },
                        services: 1
                    }
                }
            ]).exec(function (err, doc) {
                if (err) {
                    logger.error("Error on filterSuppliers inside else block for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                } else {
                    res.status(200).json(doc);
                }
            });
        }
    },
    addSupplier:function(req,res){
        if(req.body.services.length == 0){
            res.status(400).json({'message':'Services is required'});
        }else {
            var supplier = new Supplier(req.body);
            supplier.clientID=req.session.clientID;
            supplier.created=new Date();
            supplier.createdBy=req.session.userID;
            supplier.save(function(err,doc){
                if(err){
                    logger.error("Error on addSupplier for clientID "+req.session.clientID+" userID "+req.session.userID + " stack "+JSON.stringify(err));
                    if ((err.code === 11000) || (err.code === 11001)) {
                        res.json({"message": "Already exists"});
                    } else {
                        res.status(400).json({'message':'Something went wrong while saving partner!'});
                    }
                }else{
                    res.status(200).json({'message':'Partner saved successfully!'});
                }
            });
        }
    },
    getSupplier:function(req,res){

        Supplier.findOne({"_id": mongoose.Types.ObjectId(req.params.supplierID)},{}).populate([{path: 'services', select: '_id programNameDesc '}]).exec(function (err, supplier) {
            if (err) {
                logger.error("Error on getSupplier for clientID "+req.session.clientID+" userID "+req.session.userID + " stack "+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                if (supplier) {
                    res.status(200).json(supplier);
                } else {
                    res.status(404).json({"message": "ID_NOT_FOUND"});
                }
            }
        });
    },
    viewSupplier:function(req,res){

        Supplier.aggregate([
            {
                $match:{
                    clientID:mongoose.Types.ObjectId(req.session.clientID),
                    _id:mongoose.Types.ObjectId(req.params.supplierID)
                }
            },
            {
                $unwind: "$services"
            },
            {
                $unwind: "$regions"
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
                $unwind: "$service"
            },
            {
                $lookup: {
                    "from" : "regions",
                    "localField" : "regions",
                    "foreignField" : "_id",
                    "as" : "region"
                }
            },
            {
                $unwind: "$region"
            },
            {
              $group:{
                    "_id":"$_id",
                    "name":{"$first":"$name"},
                    "email":{"$first":"$email"},
                    "phone":{"$first":"$phone"},
                    "url":{"$first":"$url"},
                    "taxid":{"$first":"$taxid"},
                    "address1":{"$first":"$address1"},
                    "address2":{"$first":"$address2"},
                    "city":{"$first":"$city"},
                    "state":{"$first":"$state"},
                    "zip":{"$first":"$zip"},
                    "county":{"$first":"$county"},
                    "regions":{"$addToSet": "$region.regionDesc"},
                    "structure":{"$first":"$structure"},
                    "services":{"$addToSet": "$service.programNameDesc"},
                    "classification":{"$first":"$classification"},
                    "description":{"$first":"$description"}
              }
            },
            {
                $lookup: {
                    "from" : "states",
                    "localField" : "state",
                    "foreignField" : "_id",
                    "as" : "state"
                }
            },
            {
                $unwind: {
                    path : "$state",
                    preserveNullAndEmptyArrays : true
                }
            },
            {
                $project: {
                    name : 1,
                    email :1,
                    phone:1,
                    url:1,
                    taxid:1,
                    address1:1,
                    address2:1,
                    city :1,
                    state : "$state.stateDesc",
                    zip : 1,
                    county : 1,
                    regions : 1,
                    structure:1,
                    services:1,
                    classification:1,
                    description:1
                }
            }
        ]).exec(function(err,doc){
            if(err){
                logger.error("Error on viewSupplier for clientID "+req.session.clientID+" userID "+req.session.userID + " stack "+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            }else {
               if(doc){
                   res.status(200).json(doc[0]);
               } else{
                   res.status(400).json({'message': 'ID NOT FOUND'});
               }
            }
        });
    },

    updateSupplier: function (req, res) {
        if (req.body.services.length == 0) {
            res.status(400).json({'message': 'Services is required'});
        } else {
            var query = {_id: req.body._id};
            var data = {
                $set: req.body, "updated": new Date(), "updatedBy": req.session.userID
            };

            async.waterfall([
                function getSupplier(callback) {
                    Supplier.findOne(query, function (err, supplier) {
                        callback(err, supplier)
                    })
                },
                function serviceReferences(supplier, callback) {
                    if (!_.isEmpty(supplier)) {
                        var supServices = supplier.services;
                        supplier.services = req.body.services.map(function (service) {
                            return service._id;
                        });
                        var editServices = supplier.services;
                        var success = false;
                        var services = [];
                        _.forEach(supServices, function (service) {
                            if (editServices.indexOf(service) === -1) {
                                success = true;
                                services.push(service);
                            }
                        });
                        if (success) {
                            getserviceReferences(req.session.clientID, req.body._id, services, function (err, references) {
                                if(references){
                                    res.status(400).json({"message": "This partner is used in an initiative in the current service. Please choose a different partner for the initiative before moving this partner to a different service."});
                                }else{
                                    callback(err, supplier)
                                }
                            })
                        }else{
                            callback(null, supplier)
                        }
                    } else {
                        callback(true, 'ID_NOT_FOUND');
                    }
                },
                function hasReferences(supplier, callback) {
                    if (!_.isEmpty(supplier)) {
                        var supRegions = supplier.regions;
                        supplier.regions = req.body.regions;
                       /*supplier.regions = req.body.regions.map(function (region) {
                            return region._id;
                        });*/
                        var editRegions = supplier.regions;
                        var success = false;
                        var regions = [];
                        _.forEach(supRegions,function (region) {
                            if(editRegions.indexOf(region) === -1){
                                success = true;
                                regions.push(region);
                            }
                        } );
                        if (success) {
                            getregionReferences(req.session.clientID, req.body._id, regions, function (err, references) {
                                callback(err, references)
                            })
                        } else {
                            callback(null, false);
                        }
                    } else {
                        callback(true, 'ID_NOT_FOUND');
                    }
                },
                function updateSupplier(references, callback) {
                        if(references){
                            res.status(400).json({"message": "This partner is used in an initiative in the current region. Please choose a different partner for the initiative before moving this partner to a different region."});
                        } else {
                            Supplier.findOneAndUpdate(query, data,{runValidators: true}, function (err, supplier) {
                                if (err) {
                                    logger.error("Error on updateSupplier for clientID "+req.session.clientID+" userID "+req.session.userID + " stack "+JSON.stringify(err));
                                    if ((err.code === 11000) || (err.code === 11001)) {
                                        return res.json({"message": "Already exists"});
                                    } else {
                                        return res.status(400).json({'message':'Something went wrong while updating partner!'});
                                    }
                                } else {
                                    res.status(200).json({"message": "Partner information updated Successfully!"});
                                }
                            });
                        }
                }
            ], function (err, result) {
                logger.error("Error on updateSupplier in for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                res.status(400).json({'message': err});
            });
        }
    },

    deleteSupplier:function(req,res){
        getReferences(req.session.clientID, req.params.supplierID, function (err, references) {
            if(err){
                logger.error("Error occurred during getReferences under deleteSupplier by supplierID- " + req.params.supplierID + " for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).json({"message":"Error occured during partner deletion"});
            } else {
                if(!_.isEmpty(references)){
                    if(references.initiative || references.assignment || references.referral){
                        res.status(400).json({"message" : "The Partner cannot be deleted as they are linked to existing records in Reentry Initiatives, Reentry Assignments, or Referrals."});
                    } else {
                        Supplier.remove({"_id": mongoose.Types.ObjectId(req.params.supplierID)}, function (err, supplier) {
                            if (err) {
                                logger.error("Error occurred during deleteSupplier by supplierID- " + req.params.supplierID + " for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                                return res.status(400).json({"message":"Error occured during partner deletion"});
                            } else {
                                res.status(200).json({"message": "success"});
                            }
                        });
                    }
                } else {
                    res.status(400).json({"message": "NOT_FOUND"});
                }
            }
        })
    },

    getServices:function (req,res) {
        Programs.find({clientID:mongoose.Types.ObjectId(req.session.clientID)},{"_id":1,"programNameDesc":1},function(err,programs){
            if(err){
                logger.error("Error occurred during getServices for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                res.status(400).json({'message':'Something went wrong while getting all services'});
            }else{
                res.status(200).json(programs);
            }
        });
    },

    getSupplierByService: function (req, res) {
        req.matchCondObj ["services"] = mongoose.Types.ObjectId(req.params.programID);
        var regionIds = [];
        var cond = {};
        if (!_.isEmpty(req.session.choosedRegion)) {
            if(req.session.choosedRegion.indexOf('All') > -1){
                _.forEach(req.session.availableRegion, function (obj) {
                    regionIds.push(mongoose.Types.ObjectId(obj))
                })
            }else{
                _.forEach(req.session.choosedRegion, function (obj) {
                    regionIds.push(mongoose.Types.ObjectId(obj))
                })
            }
        }
        if (req.matchCondObj["region"]) {
            cond = {
                $and: [{"common": {$ne: []}}, {"clientID": mongoose.Types.ObjectId(req.matchCondObj["clientID"])}]
            };
            req.matchCondObj["regions"] = req.matchCondObj["region"];
            delete req.matchCondObj["region"];
        } else {
            cond = {"clientID": mongoose.Types.ObjectId(req.matchCondObj["clientID"])}
        }
        Supplier.aggregate([
            {
                $project: {
                    _id: 1,
                    clientID: 1,
                    name: 1,
                    services: 1,
                    regions: 1,
                    common: {$setIntersection: ["$regions", regionIds]},
                }
            },
            {
                $match: cond
            },
            {
                $unwind: "$services"
            },
            {
                $match: {
                    "services": mongoose.Types.ObjectId(req.params.programID)
                }
            },
            {
                $lookup: {
                    "from" : "regions",
                    "localField" : "regions",
                    "foreignField" : "_id",
                    "as" : "region"
                }
            },
            {
                $lookup: {
                    "from" : "regions",
                    "localField" : "common",
                    "foreignField" : "_id",
                    "as" : "common"
                }
            },
            {
                $group: {
                    "_id" : "$_id",
                    "name" : {"$first":"$name"},
                    "regions": {"$first":"$region"},
                    "common": {"$first":"$common"}
                }
            },
            {
                $project: {
                    name: 1,
                    regions: 1,
                    common: 1
                }
            }
        ]).exec(function (err, supplier) {
            if (err) {
                logger.error("Error occurred during getSupplierByService by ProgarmID" + req.params.programID + " for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(supplier);
            }
        });
    },
    filterServices:function(req,res){

        var suplierIds=[];
        req.body.sid.map(function(id){
            suplierIds.push(mongoose.Types.ObjectId(id));
        });
        Supplier.aggregate([

                    {
                        $match: {
                            "_id":{$in:suplierIds}
                        }
                    },

                    {
                        $unwind: {
                            "path": "$services",
                            "preserveNullAndEmptyArrays": true
                        }
                    },

                    {
                        $lookup: {
                            "from" : "programnames",
                            "localField" : "services",
                            "foreignField" : "_id",
                            "as" : "programInfo"
                        }
                    },
                    {
                        $unwind: {
                            "path": "$programInfo",
                            "preserveNullAndEmptyArrays": true
                        }
                    },

                    {
                        $group: {
                            "_id":"$_id",
                            "program": { "$push": "$programInfo" },
                            "supplier":{"$first":"$name"}
                        }
                    },
                    {
                        $project:{
                            "program._id":1,
                            "program.programNameDesc":1,
                            "supplier":1
                        }
                    }

        ]).exec(function (err,docs) {
            if(err){
                logger.error("Error occurred during filterServices for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            }else{
                var services=[];
                if(docs){
                    docs.forEach(function(doc){
                        doc.program.forEach(function(serv){
                            services.push({"_id":serv._id,"programNameDesc":serv.programNameDesc,"supplier":doc.supplier});
                        });
                    })
                }
                res.status(200).json(services);
            }

        })
    },
    filterInitiatives:function(req,res){

        var serviceIds=[];
        req.body.sid.map(function(id){
            serviceIds.push(mongoose.Types.ObjectId(id));
        });
        var supplierIds=[];
        req.body.sup.map(function(id){
            supplierIds.push(mongoose.Types.ObjectId(id));
        });

        Initiative.aggregate([
            {
                $match: {
                    "programname":{$in:serviceIds},
                    "supplier":{$in:supplierIds}
                }

            },
            {
               $lookup : {
                   "from" : "initiativelookups",
                   "localField" : "initiativename",
                   "foreignField" : "_id",
                   "as" : "initiative"
               }
            },
            {
                $unwind : "$initiative"
            },
            {
                $project : {
                    _id : 1,
                    initiative : {$concat:["$initiative.initiative","(","$track",")"]}
                }
            }
        ]).exec(function(err,docs){
            if(err){
                logger.error("Error occurred during filterInitiatives for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            }else{
                res.status(200).json(docs);
            }
        });

    },
    housingAssistanceSuppliers:function(req,res){
        async.waterfall([
            function (housingServiceCB) {
                Programs.findOne({clientID:mongoose.Types.ObjectId(req.session.clientID),programNameDesc:"Housing Assistance"},{_id:1},function(err,serviceInfo){
                    if(_.isEmpty(serviceInfo)){
                        return res.status(400).send({
                            message:'There is no partner associated with Housing Assistance service'
                        });
                    }else {
                        housingServiceCB(err,serviceInfo);
                    }
                })
            },
            function (serviceInfo, suppliersCB) {
                if (req.matchCondObj["region"]) {
                    req.matchCondObj["regions"] = req.matchCondObj["region"];
                    delete req.matchCondObj["region"];
                }
                req.matchCondObj["services"]= serviceInfo._id;
                Supplier.find(req.matchCondObj,{"name":1},function(err,docs){
                    suppliersCB(err,docs);
                });
            }
        ], function (err, result) {
            if(err){
                logger.error("Error occurred during housingAssistanceSuppliers for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            }else {
                res.status(200).json(result);
            }
        });
    }
}

function allServices(clientID,returnBack){
    async.parallel({
        prog: function(callback) {
            Programs.find({clientID:mongoose.Types.ObjectId(clientID)},{"_id":1,"programNameDesc":1},function(err,programs){
                if(err){
                    callback(null,null);
                }else{
                    callback(null,programs);
                }
            });
        },
        inprog: function(callback) {
            InternalPrograms.find({clientID:mongoose.Types.ObjectId(clientID)},{"_id":1,"internalProgramNameDesc":1},function(err,iprograms){
                if(err){
                    callback(null,null);
                }else{
                    callback(null,iprograms);
                }
            });
        }
    }, function(err, results) {
        var services=[];
        if(results.prog){
            if(results.prog.length>0){
                results.prog.map(function(obj){
                    var prg= {};
                    prg.programID=obj._id;
                    prg.programNameDesc=obj.programNameDesc;
                    prg.type='program';
                    services.push(prg);
                });
            }
        }
        if(results.inprog){
            if(results.inprog.length>0){
                results.inprog.map(function(obj){
                    var prg= {};
                    prg.programID=obj._id;
                    prg.programNameDesc=obj.internalProgramNameDesc;
                    prg.type='inprogram';
                    services.push(prg);
                });
            }
        }
        returnBack(err,services);
    });
}

function getReferences(clientID, supplierID, callback) {
    async.parallel({
        initiative: function (callback) {
            Initiative.findOne({
                "clientID": mongoose.Types.ObjectId(clientID),
                "supplier": mongoose.Types.ObjectId(supplierID)
            }, function (err, initiatives) {
                callback(err, !_.isEmpty(initiatives) ? true : false)
            });
        },
        assignment: function(callback) {
            Participant.aggregate([
                {
                    $match: {
                        "clientID": mongoose.Types.ObjectId(clientID)
                    }
                },
                {
                    $unwind: "$assignments"
                },
                {
                    $lookup: {
                        "from" :"initiatives",
                        "localField" : "assignments.initiativeID",
                        "foreignField" : "_id",
                        "as" : "initiatives"
                    }
                },
                {
                    $unwind: {
                        path : "$initiatives",
                        preserveNullAndEmptyArrays : false
                    }
                },
                {
                    $match: {
                        "initiatives.supplier": mongoose.Types.ObjectId(supplierID)
                    }
                }
            ]).exec(function (err, assignments) {
                callback(null,!_.isEmpty(assignments)? true: false);
            })
        },
        referral: function(callback) {
            Referral.findOne({
                "clientID": mongoose.Types.ObjectId(clientID),
                "suppliers": mongoose.Types.ObjectId(supplierID)
            }, function (err, referrals) {
                callback(err, !_.isEmpty(referrals) ? true : false)
            });
        }
    }, function(err, reference) {
        callback(err, reference);
    });
}

function getregionReferences(clientID, supplierID, regions, callback) {
    Initiative.findOne({
        "clientID": mongoose.Types.ObjectId(clientID),
        "supplier": mongoose.Types.ObjectId(supplierID),
        "regions": {$in: regions}
    }, function (err, initiatives) {
        callback(err, !_.isEmpty(initiatives) ? true : false)
    });
}

function getserviceReferences(clientID, supplierID, services, callback) {
    Initiative.findOne({
        "clientID": mongoose.Types.ObjectId(clientID),
        "supplier": mongoose.Types.ObjectId(supplierID),
        "programname": {$in: services}
    }, function (err, initiatives) {
        callback(err, !_.isEmpty(initiatives) ? true : false)
    });
}