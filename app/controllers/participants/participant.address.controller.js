var _                       = require('lodash'),
    errorHandler            = require('../errors.server.controller.js'),
    errors                  = require('../../errors'),
    mongoose                = require('mongoose'),
    Participant             = mongoose.model('Participant'),
    ParticipantAddress      = mongoose.model('ParticipantAddress'),
    logger                  = require('../../logger'),
    Activity                = require('../activity.server.controller');



module.exports = {

    addParticipantAddresses : function (req, res) {
        if(req.body.isCurrent==true){
            //If address is marked as current change previously added current flag to false
            Participant.update({_id: mongoose.Types.ObjectId(req.params.participantID),addresses: { $elemMatch: { isCurrent: { $eq: true } } }},{ $set: { "addresses.$.isCurrent" : false }},{runValidators: true, multi:true }, function(err,res){
                if(err){
                    logger.error('Error addParticipantAddresses while updating current address as false for all addresses when adding new address as current address. clientID '+req.session.clientID+' and participantID '+req.params.participantID+' '+JSON.stringify(err));
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                }
            })
        }
        var address = new ParticipantAddress(req.body);
        address._id = mongoose.Types.ObjectId();
        address.created = new Date();
        address.createdBy = req.session.userID;
        address.updated = address.created;
        address.updatedBy = address.createdBy;
        Participant.update({_id:mongoose.Types.ObjectId(req.params.participantID)},{$set:{updated:new Date(),updatedBy:req.session.userID},$push:{"addresses":address}},{runValidators: true},function(err,doc){
            if (err) {
                logger.error('Error occurred at addParticipantAddresses for clientID '+req.session.clientID+' and participantID '+req.params.participantID+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                Activity.log(req.session.clientID, req.session.userID, req.params.participantID, address._id, 'Client', 'Address', 'added');
                res.status(200).json({"message": "succcess"});
            }
        });
    },

    viewParticipantAddresses : function (req, res) {
        req.matchCondObj["_id"] = mongoose.Types.ObjectId(req.params.participantID);
        Participant.findOne(req.matchCondObj,{"firstname":1,"lastname":1,"addresses":1}).populate('addresses.state','stateDesc').populate('addresses.residencetype','residenceTypeDesc').populate('addresses.residenceSupplier','name')
            .populate('addresses.region','regionDesc').exec(function(err, doc){
           if(err){
               logger.error('viewParticipantAddresses error while getting all addresses for clientID '+req.session.clientID+' and participantID'+req.params.participantID+' '+JSON.stringify(err));
               return res.status(400).send({
                   message: errorHandler.getErrorMessage(err)
               });
           }else{
               res.status(200).json(doc);
           }
        });
    },

    editParticipantAddresses : function (req, res) {
        Participant.findOne({"addresses._id": mongoose.Types.ObjectId(req.params.addressID)}, {"_id":0,"firstname":1,"lastname":1,"addresses.$": true}).exec(function (err, participant) {
            if (err) {
                logger.error('editParticipantAddresses error while getting addresses for clientID '+req.session.clientID+' and addressID '+req.params.addressID+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                if (participant) {
                    if (participant.addresses) {
                        res.status(200).json(participant);
                    } else {
                        res.status(404).json({"message": "ID_NOT_FOUND"});
                    }
                } else {
                    res.status(404).json({"message": "ID_NOT_FOUND"});
                }
            }
        });
    },

    updateParticipantAddresses : function (req, res) {
        var address = new ParticipantAddress(req.body);
        address.updated = new Date();
        address.updatedBy = req.session.userID;
        Participant.findOneAndUpdate({"addresses._id": req.body._id}, {$set: {"updated": new Date(), "updatedBy":req.session.userID, "addresses.$": address}},{runValidators: true}, function (err, participant) {
            if (err) {
                logger.error('updateParticipantAddresses error for clientID '+req.session.clientID+' and addressID '+req.body._id+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                var participantid = null;
                participantid  = participant._id;
                Activity.log(req.session.clientID, req.session.userID, participantid, req.body._id, 'Client', 'Address', 'updated');
                if(req.body.isCurrent){
                     if(req.body.isCurrent==true){
                         //If address is marked as current previously change that to false
                         Participant.update(
                             {_id: mongoose.Types.ObjectId(participantid),
                                 addresses: { $elemMatch: { _id: { $ne: mongoose.Types.ObjectId(req.body._id) },isCurrent:true } }
                             },
                             { $set: { "addresses.$.isCurrent" : false } },
                             {multi:true, runValidators: true},
                             function(err,res){
                                 if(err){
                                     logger.error('Error while updating current address as false for all other addresses when updating address for clientID '+req.session.clientID+' and addressID '+req.body._id+' '+JSON.stringify(err));
                                 }
                             })
                     }
                 }
                res.status(200).json(participantid);
            }
        });
    },

    deleteParticipantAddresses : function (req, res) {
        Participant.findOneAndUpdate({"addresses._id":req.params.addressID}, {$set :{ "updated": new Date(), updatedBy : req.session.userID }, $pull: {"addresses": {"_id": req.params.addressID}}}, function (err, participant) {
            if (err) {
                logger.error('Error at deleteParticipantAddresses for clientID '+req.session.clientID+' and addressID'+req.params.addressID+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                var participantid = null;
                participantid  = participant._id;
                Activity.log(req.session.clientID, req.session.userID, participantid, req.params.addressID, 'Client', 'Address', 'deleted');
                res.status(200).json(participantid);
            }
        });
    },

    getAddressesByPID : function (req, res) {
        Participant.aggregate(
            [
                {
                    $match: {
                        "clientID" : mongoose.Types.ObjectId(req.session.clientID), "_id":mongoose.Types.ObjectId(req.params.participantID)
                    }
                },
                {
                    $project: {
                        _id:1,
                        firstname : 1,
                        lastname :1,
                        addresses : 1
                    }
                },
                {
                    $sort: {
                        firstname : 1
                    }
                },
                {
                    $unwind: "$addresses"
                },
                {
                    $lookup: {
                        "from" : "states",
                        "localField" : "addresses.state",
                        "foreignField" : "_id",
                        "as" : "states"
                    }
                },
                {
                    $unwind: "$states"
                },
                {
                    $project: {
                        firstname : 1,
                        lastname :1,
                        participantID:"$_id",
                        _id : "$addresses._id",
                        address1 : "$addresses.address1",
                        city : "$addresses.city",
                        state : "$states.stateDesc",
                        zip : "$addresses.zip",
                        country : "$addresses.country",
                        phone :{
                            $filter:{
                                input: "$addresses.phone",
                                as: "phone",
                                cond: { $ne: [ "$$phone.phoneNum", '']}
                            }
                        },
                        email : "$addresses.email"
                    }
                }
            ]
        ).exec(function (err, participants) {
            if (err) {
                logger.error('Error at getAddressesByPID for clientID '+req.session.clientID+' and addressID'+req.params.participantID+' '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(participants);
            }
        });
    }

}