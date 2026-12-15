var _                   = require('lodash'),
    errorHandler        = require('../errors.server.controller.js'),
    mongoose            = require('mongoose'),
    Participant         = mongoose.model('Participant');

module. exports = {

    activeMedicalInsurance: function (req, res) {
        Participant.aggregate([
            {
                $match: req.matchCondObj
            },
            {
                $match : {"hasActiveMedicalInsurance" : true }
            },
            {
                $unwind: {
                    path: "$medicalInsurance",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $lookup : {
                    "from" : "insurancecarriers",
                    "localField" : "medicalInsurance.insuranceCarrier",
                    "foreignField" : "_id",
                    "as" : "carrier"
                }
            },
            {
                $unwind : {
                    "path": "$carrier",
                    "preserveNullAndEmptyArrays": true
                }
            },
            {
                $group: {
                    _id: "$carrier.insuranceCarrier",
                    count: {$sum: 1}
                }
            },
            {
                $project : {
                    _id: 0, name: { $ifNull: [ "$_id", "Unspecified" ] }, y: "$count"
                }
            }

        ]).exec(function(err,docs){
            if(err){
                logger.error("Error occurred at activeMedicalInsurance update query for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                res.status(400).json({message: "Something went wrong"});
            } else {
                res.status(200).json(docs);
            }
        })

    },

    medicalEquipNeeds : function(req,res){
        Participant.aggregate([
            {
                $match: req.matchCondObj
            },
            {
                $project: {
                    _id :1,
                    "chronicillnesses" : 1,
                    "chronic_size" : { $size : "$chronicillnesses" }
                }
            },
            {
                $match: {
                    "chronic_size": { $gt:0 }
                }
            },
            {
                $unwind: "$chronicillnesses"
            },
            {
                $project: {
                    "equipments":"$chronicillnesses.medicalEquipments",
                    "equip_size" : {$size : "$chronicillnesses.medicalEquipments"}
                }
            },
            {
                $match: {
                    "equip_size" : {$gt:0}
                }
            },
            {
                $unwind: "$equipments"
            },
            {
                $group: {
                    "_id":{"equipment":"$equipments","participant":"$_id"}
                }
            },
            {
                $project: {
                    _id :0,
                    "equipments" : "$_id.equipment"
                }
            },
            {
                $group: {
                    _id : "$equipments",
                    count: {$sum: 1}
                }
            },
            {
                $project : {
                    _id: 0, name: "$_id", y: "$count"
                }
            }

        ]).exec(function(err,docs){
            if(err){
                logger.error("Error occurred at medicalEquipNeeds update query for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                res.status(400).json({message: "Something went wrong"});
            } else {
                res.status(200).json(docs);
            }
        });
    }
};
