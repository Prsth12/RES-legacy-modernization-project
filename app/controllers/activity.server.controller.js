var mongoose        = require('mongoose'),
    Activity		= mongoose.model('Activity'),
    logger			= require('../logger'),
    IUActivity      = mongoose.model('IUActivity');

module.exports = {
    log : function(clientID, userID, participantID, docID, module, subModule, action, type){
        ActivitySave(clientID, userID, participantID, docID, "", module, subModule, action, type);
    },

    logStatus : function(clientID, userID, participantID, docID, status, module, subModule, action, type){
        ActivitySave(clientID, userID, participantID, docID, status, module, subModule, action, type);
    },
    //populate participant activity notification details
    papulatePartActivityDetails: function (callback) {
        var start = new Date();
        start.setDate(start.getDate()-1);
        var end = new Date();

        async.parallel({
            adminUser: function(cb1){
                Activity.aggregate(
                    [
                        {
                            $match: {
                                "$and" : [{"dateTime": {"$gt": start}}, {"dateTime": {"$lt": end}}]
                            }
                        },
                        {
                            $group: {
                                _id : "$clientID",
                                participants: {
                                    $addToSet : {participantID : "$participantID"}
                                }

                            }
                        },
                        {
                            $unwind: "$participants"
                        },
                        {
                            $lookup: {
                                "from" : "participants",
                                "localField" : "participants.participantID",
                                "foreignField" : "_id",
                                "as" : "participant"
                            }
                        },
                        {
                            $unwind: "$participant"
                        },
                        {
                            $project: {
                                firstname : "$participant.firstname",
                                lastname : "$participant.lastname"
                            }
                        },
                        {
                            $group: {
                                _id : "$_id",
                                participants: {
                                    $push : {firstname : "$firstname",lastname : "$lastname"}
                                }
                            }
                        },
                        {
                            $lookup: {
                                "from" : "users",
                                "localField" : "_id",
                                "foreignField" : "client.clientID",
                                "as" : "user"
                            }
                        },
                        {
                            $project: {
                                _id: 1,
                                participants: 1,
                                user : {
                                    $filter: {
                                        input: "$user",
                                        as: "user",
                                        cond: {$eq: [ "$$user.isAdmin", true ]}
                                    }
                                }

                            }
                        },
                        {
                            $unwind: "$user"
                        },
                        {
                            $project: {
                                firstName: "$user.firstName",
                                lastName: "$user.lastName",
                                email: "$user.username",
                                userID: "$user._id",
                                clientID: "$user.client.clientID",
                                participants: 1
                            }
                        }
                    ]).exec(function (err, docs) {
                        cb1(err, docs);
                });
            },
            nonAdminUser: function(cb2){
                Activity.aggregate(
                    [
                        {
                            $match: {
                                "$and" : [{"dateTime": {"$gt": start}}, {"dateTime": {"$lt": end}}]
                            }
                        },
                        {
                            $group: {
                                _id: "$participantID"
                            }
                        },
                        {
                            $lookup: {
                                "from" : "participants",
                                "localField" : "_id",
                                "foreignField" : "_id",
                                "as" : "participants"
                            }
                        },
                        {
                            $unwind: "$participants"
                        },
                        {
                            $project: {
                                _id: 0,
                                participantID : "$_id",
                                firstname : "$participants.firstname",
                                lastname : "$participants.lastname",
                                assignedTo : "$participants.assignedTo"
                            }
                        },
                        {
                            $unwind: "$assignedTo"
                        },
                        {
                            $group: {
                                _id: "$assignedTo.userID",
                                participants: {
                                    "$push": {
                                        firstname: "$firstname",
                                        lastname: "$lastname"
                                    }
                                },
                            }
                        },
                        {
                            $lookup: {
                                "from" : "users",
                                "localField" : "_id",
                                "foreignField" : "_id",
                                "as" : "user"
                            }
                        },
                        {
                            $unwind: "$user"
                        },
                        {
                            $match: {
                                "user.isAdmin" : false,
                                "user.status":"Active"
                            }
                        },
                        {
                            $project: {
                                firstName: "$user.firstName",
                                lastName: "$user.lastName",
                                email: "$user.username",
                                userID: "$user._id",
                                clientID: "$user.client.clientID",
                                participants: 1
                            }
                        }

                    ]
                ).exec(function (err, docs1) {
                    cb2(err, docs1);
                });
            }
        },function(err,result){
            if(err){
                callback(err, result);
            }else{
                var results = result.adminUser.concat(result.nonAdminUser);
                callback(err, results);
            }
        });
    },

    deteleOldParticipantActivities: function (callback) {
        var dt = new Date();
        dt.setDate(dt.getDate() - 30);
        Activity.remove({dateTime: {$lt: dt}}).exec(function (err) {
            callback(err);
        });
    },

    logIUActivity: function(iClientID, iUserID, clientID, data) {
        var dateTime = new Date();
        var iuActivity = new IUActivity({iClientID:mongoose.Types.ObjectId(iClientID), iUserID:mongoose.Types.ObjectId(iUserID), clientID:clientID, data:data, dateTime: dateTime});
        iuActivity.save(function(err, doc){
            if(err){
                logger.error("Error at logIUActivity for clientID "+clientID+" error "+JSON.stringify(err));
            }
        });
    },

    getIUActivities : function(callback) {
        IUActivity.aggregate([
            {
                $lookup : {
                    "from" : "clients",
                    "localField" : "clientID",
                    "foreignField" : "_id",
                    "as" : "client"
                }
            },
            {
                $unwind : "$client"
            },
            {
                $project : {
                    data : 1,
                    clientName : "$client.clientName",
                    dateTime : 1
                }
            },
            {
                $sort : {
                    dateTime : -1
                }
            }
        ]).exec(function(err, docs){
            callback(err, docs);
        });
    }
};
function ActivitySave(clientID, userID, participantID, docID,status, module, subModule, action, type) {
    var now = new Date();
    var docId = (docID != '')?mongoose.Types.ObjectId(docID):'';
    var participantId = (participantID != '')?mongoose.Types.ObjectId(participantID):'';
    var type1 = (type)?type:'doc';
    if(type1.module == "DemographyDeletedDocsHistory"){
        var activity = new Activity({participantID:participantId, clientID:mongoose.Types.ObjectId(clientID), userID:mongoose.Types.ObjectId(userID), docID:docId, status, module:module, subModule:subModule, type:type.types, fileName: type.fileName, action:action, dateTime:now});
        activity.save(function (err, doc) {
            if (err) {
                logger.error("Error at logActivity for clientID " + clientID + " and participantID " + participantID + " error " + JSON.stringify(err));
            }
        });
    } else{
        var activity = new Activity({participantID:participantId, clientID:mongoose.Types.ObjectId(clientID), userID:mongoose.Types.ObjectId(userID), docID:docId, status, module:module, subModule:subModule, type:type1, action:action, dateTime:now});
        activity.save(function (err, doc) {
            if (err) {
                logger.error("Error at logActivity for clientID " + clientID + " and participantID " + participantID + " error " + JSON.stringify(err));
            }
        });
    }
}


//module.exports.getIUActivities();

