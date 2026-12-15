var _                   = require('lodash'),
    errorHandler        = require('../errors.server.controller.js'),
    errors              = require('../../errors'),
    mongoose            = require('mongoose'),
    Task                = mongoose.model('Task'),
    User                = mongoose.model('User'),
    async               = require("async"),
    logger              = require("../../logger"),
    mailer 				= require('../email.server.controller.js');




module.exports = {

    addNewTask : function (req, res) {
         var assignedToAry = [];
        var taskName = req.body.taskName;
        async.series([
            function addTasks(callback) {
                var task = new Task(req.body);
                task.clientID = req.session.clientID;
                task.created = new Date();
                task.createdBy = req.session.userID;
                _.forEach(req.body.assignedTo, function (user) {
                    if (user) {
                        assignedToAry.push(mongoose.Types.ObjectId(user._id));
                    }
                });
                task.save(function (err) {
                    if (err) {
                        logger.error("Error occurred during addNewTask for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                        return res.status(400).send({
                            message: errorHandler.getErrorMessage(err)
                        });
                    } else {
                        res.json({"message": "success"});
                        callback(err, null);
                    }
                });
            },
            function updateTaskNotificationCount(callback3) {
                _.forEach(assignedToAry, function (assgneduser) {
                    User.findOneAndUpdate({"_id": mongoose.Types.ObjectId(assgneduser)}, {$inc: {'taskNotificationCount': 1}}, function (error, userInfo) {
                        if (error) {
                            logger.error("Update updateTaskNotificationCount is failed when super creating new notification " + JSON.stringify(error));
                        } else {
                            callback3(null, userInfo);
                        }
                    });
                });
            },
            function emailNotification(callback2) {
                if (!_.isEmpty(assignedToAry)) {
                    var prcntInfo = {
                        taskName: taskName,
                        assignedToAry: assignedToAry
                    }
                    assignedToUsersEmail(req.session.clientID, prcntInfo, function (err, usersList) {
                        if (err) {
                            logger.error('Error at addParticipant- email for assignedTo for clientID ' + req.session.clientID + ' ' + JSON.stringify(err));
                        } else {
                            callback2(err, null);
                        }
                    });
                }
        },
        ])
    },

    getTask : function (req, res) {
        var matchCond = {};
        if(!req.session.isAdmin){
            matchCond= {
                $or: [{"createdBy": mongoose.Types.ObjectId(req.session.userID)},
                    {"assignedTo": mongoose.Types.ObjectId(req.session.userID)}]
            }
        }
        Task.aggregate([
            {
                $match: {
                    "clientID": mongoose.Types.ObjectId(req.session.clientID),
                }
            },
            {
                $unwind: "$assignedTo"
            },
            {
                $lookup: {
                    "from": "assignmentstatuses",
                    "localField": "status",
                    "foreignField": "_id",
                    "as": "status"
                }
            },
            {
                $unwind: {
                    path: "$status",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $lookup: {
                    "from": "users",
                    "localField": "createdBy",
                    "foreignField": "_id",
                    "as": "user"
                }
            },
            {
                $unwind: {
                    path: "$user",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $project: {
                    _id: 1,
                    taskName: "$taskName",
                    status: "$status.assignmentstatusDesc",
                    assignedBy: {$concat: ["$user.firstName", ' ', "$user.lastName"]},
                    notes: "$notes",
                    assignedTo: 1,
                    priority: "$priority",
                    dueByDate: {$dateToString: {format: "%m-%d-%Y", date: "$dueByDate"}},
                    createdBy: 1,
                    created: 1
                }
            },
            {
                $match: matchCond
            },
            {
                $lookup: {
                    "from": "users",
                    "localField": "assignedTo",
                    "foreignField": "_id",
                    "as": "assnduser"
                }
            },
            {
                $unwind: "$assnduser"
            },
            {
                $group: {
                    "_id":"$_id",
                    "taskName":{"$first":"$taskName"},
                    "status":{"$first":"$status"},
                    "assignedBy":{"$first":"$assignedBy"},
                    "assignedname": {$addToSet: {$concat: ["$assnduser.firstName", ' ', "$assnduser.lastName"]}},
                    "notes":{"$first":"$notes"},
                    "priority":{"$first":"$priority"},
                    "dueByDate":{"$first":"$dueByDate"},
                    "created":{"$first":"$created"},
                }
            },
            {
                $sort: {
                    created: -1
                }
            }
        ]).exec(function (err, tasks) {
            if (err) {
                logger.error("Error occurred during getTask for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.json(tasks);
            }
        });
    },

    getTaskByID: function (req, res) {
    Task.findOne({'_id': req.params.taskID} ,{taskName: 1,dueByDate:1,status:1,priority:1,assignedTo:1,notes:1})
        .populate("assignedTo", "firstName lastName")
        .exec(function (err, user) {
            if (err) {
                logger.error("Error occurred during getTaskByID for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.json(user);
            }
        });
    },

    updateTask: function (req, res) {
        var assignedToAry = [];
        _.forEach(req.body.assignedTo, function (user) {
            if (user) {
                assignedToAry.push(mongoose.Types.ObjectId(user._id));
            }
        });

        async.waterfall([
            // get the participant details
            function getAssignedTo(callback) {
                Task.findById({'_id':mongoose.Types.ObjectId(req.body._id)}, {taskName:1, assignedTo: 1},function (err, assignedUsers) {
                    if (err || _.isEmpty(assignedUsers)) {
                        logger.error('Error at getAssignedTo for Existing user clientID ' + req.session.clientID + ' ' + JSON.stringify(err));
                        res.status(400).json({"status": "error", "message": "assignedTo not found"
                        });
                    } else {
                            callback(null, assignedUsers);
                       }
                });
            },

            // update Task
            function updateTasks(assignedUsers,callback) {
                Task.update({'_id': mongoose.Types.ObjectId(req.body._id)}, {$set : req.body, "updated" : new Date(), "updatedBy" : req.session.userID}, function (err, tasks) {
                    if (err) {
                        logger.error("Error occurred during updateTask for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                        return res.status(400).send({
                            message: errorHandler.getErrorMessage(err)
                        });
                    } else {
                        res.status(200).json({"message": "success", participantID: tasks._id, taskName: tasks.taskName});
                        callback(null, assignedUsers);
                    }
                });
            },

            // send email notification to new users
            function emailNotification(assignedUsers, callback) {
                if(!_.isEmpty(assignedToAry)){
                    newAssignedToUsers(assignedUsers.assignedTo, assignedToAry, function (newusers) {
                        var taskDetail = {
                            taskName: assignedUsers.taskName,
                            assignedToAry: newusers
                        };
                        assignedToUsersEmail(req.session.clientID, taskDetail, function (err, usersList) {
                            if(err){
                                logger.error('Error at updateTask email for assignedTo for clientID '+req.session.clientID+' '+JSON.stringify(err));
                            } else {
                                callback(null, usersList);
                            }
                        });
                        if(!_.isEmpty(newusers)) {
                            _.forEach(newusers, function (assgneduser) {
                                User.findOneAndUpdate({"_id": mongoose.Types.ObjectId(assgneduser)}, {$inc: {'taskNotificationCount': 1}}, function (error, userInfo) {
                                    if (error) {
                                        logger.error("Update updateTaskNotificationCount is failed when super updating new notification " + JSON.stringify(error));
                                    }
                                });
                            });
                        } else {
                            // remove existing user in update change notification to decrement
                            var deleteUser=[];
                            _.forEach(assignedUsers.assignedTo,function (user) {
                                if(assignedToAry.toString().indexOf(user.toString()) === -1){
                                    deleteUser.push(user);
                                }
                            });
                            if (deleteUser.length > 0) {
                                _.forEach(deleteUser, function (user) {
                                    User.updateOne({
                                        '_id': mongoose.Types.ObjectId(user.toString()),
                                        'client.clientID': mongoose.Types.ObjectId(req.session.clientID),
                                        'status': 'Active'
                                    }, {$inc: {'taskNotificationCount': -1}}, function (error, user) {
                                        if (error) {
                                            res.status(500).json({
                                                'status': 'error',
                                                'message': 'User is not available'
                                            });
                                        }
                                    });
                                });
                            }
                        }
                    });
                }

            },

        ],function (err, result) {
            if(err){
                logger.error('Error at updateTask email for assignedTo for clientID '+req.session.clientID+' '+JSON.stringify(err));
            }
        });
    },

    deleteNewTask : function (req, res) {
        async.waterfall([
            // get the participant details
            function getAssignedTo(callback) {
                Task.findById({'_id':mongoose.Types.ObjectId(req.params.taskID)}, {assignedTo: 1},function (err, assignedUsers) {
                    if (err || _.isEmpty(assignedUsers)) {
                        logger.error('Error at deleteNewTask of getAssignedTo for Existing user clientID ' + req.session.clientID + ' ' + JSON.stringify(err));
                        res.status(400).json({"status": "error", "message": "assignedTo not found"
                        });
                    } else {
                        callback(null, assignedUsers);
                    }
                });
            },

            // update Task notification
            function updateTaskNotificationCount(assignedUsers,callback1) {

                _.forEach(assignedUsers.assignedTo, function (assgneduser) {
                    User.updateOne({"_id": mongoose.Types.ObjectId(assgneduser)}, {$set:{'taskNotificationCount' : 0}}, function (error, userInfo) {
                        if (error) {
                            logger.error("Update updateTaskNotificationCount is failed when delete task notification " + JSON.stringify(error));
                        } else {
                            callback1(null, userInfo);
                        }
                    });
                });
            },
            function deleteTasks(callback2) {
                Task.remove({'_id': req.params.taskID}, function (err) {
                    if (err) {
                        logger.error('Error occurred at deleteNewTask for clientID ' + req.session.clientID + ' and userID ' + req.session.userID + 'info ' + JSON.stringify(err));
                        return res.status(400).send({
                            message: errorHandler.getErrorMessage(err)
                        });
                    } else {
                        res.json({"message": "success"});
                        callback(null);
                    }
                });
            }

        ],function (err, result) {
            if(err){
                logger.error('Error occurred at deleteNewTask for clientID  '+req.session.clientID+' '+JSON.stringify(err));
            }
        });



    }

}
function assignedToUsersEmail(clientID, taskDetail, callback) {
    User.find({
        "client.clientID": mongoose.Types.ObjectId(clientID),
        "status":"Active",
        "_id": {$in: taskDetail.assignedToAry}
    }, {firstName: 1, lastName: 1, email: 1,"client.clientID":1}, function (err, users) {

        if (err) {
            callback(err, null)
        } else {
            if (!_.isEmpty(users)) {
                _.forEach(users, function (user) {
                    var mailObj = {};
                    mailObj.firstname = user.firstName;
                    mailObj.lastname = user.lastName;
                    mailObj.toaddress = user.email;
                    mailObj.subject = 'New Task Allocation';
                    mailObj.taskDetail = taskDetail;
                    mailObj.userDetail = user;
                    mailer.sendEmail("TASK_ALLOCATION", mailObj, user.client.clientID, user._id);
                });
                callback(null, 'success');
            } else {
                callback(null, 'success');
            }
        }
    })
}

function newAssignedToUsers(existingUser, proposedUser, callback) {

    var distinctUsersAry = [];
    var tempWatcher = true;

    if(_.isEmpty(existingUser)){
        _.forEach(proposedUser, function (newuser) {
            distinctUsersAry.push(mongoose.Types.ObjectId(newuser.userID));
        })
    } else {
        _.forEach(proposedUser, function (newuser) {
            tempWatcher = true;
            _.forEach(existingUser, function (olduser) {
                if(newuser.toString() === olduser.toString()){
                    tempWatcher = false;
                }
            });
            if(tempWatcher){
                distinctUsersAry.push(mongoose.Types.ObjectId(newuser));
            }
        });
    }
    callback(distinctUsersAry);
}