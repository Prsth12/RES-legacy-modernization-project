var _               = require('lodash'),
    errorHandler    = require('../errors.server.controller.js'),
    mongoose        = require('mongoose'),
    Participant     = mongoose.model('Participant'),
    CaseMgntReview  = mongoose.model('CaseMgntReview'),
    unid            = require('uniqid'),
    TodoList        = mongoose.model('TodoList'),
    ObjectID        = require('mongodb').ObjectID,
    async           = require('async'),
    logger          = require('../../logger'),
    Activity        = require('../activity.server.controller');

module.exports = {

    addCaseMgntReview: function (req, res) {

        var review = new CaseMgntReview(req.body);
        review.created = new Date();
        review.createdBy = req.session.userID;
        review.updated = review.created;
        review.updatedBy = review.createdBy;
        review.reviewID = unid();

        var clientID = req.session.clientID;
        var userID = req.session.userID;
        var participantID = req.params.participantID;
        async.waterfall([
            function (callback1) {
                // save client contact review
                Participant.findOneAndUpdate({_id: mongoose.Types.ObjectId(participantID)}, {
                    $set: {
                        updated: new Date(),
                        updatedBy: userID
                    }, $push: {"caseMgntReviews": review}
                }, {fields: {firstname: 1, lastname: 1}, runValidators: true},function (err, doc) {
                    if (err) {
                        res.status(400).json({message: "Something went wrong!"});
                    } else {
                        Activity.log(clientID, userID, participantID, review._id, 'Client', 'Client Contact Review', 'added');
                        res.status(200).json({message: "success"});
                    }
                    callback1(err, doc, review);
                });
            },
            function (doc, review, callback2) {
                // create calendar event, if the review has followup date
                if (review.followUp) {
                    createCalendarEvent(clientID, userID, doc, review.reviewedBy, review.followUp, function (err, followUpEventID) {
                        if (err) {
                            callback2(err);
                        } else {
                            var qry = {
                                $set: {"caseMgntReviews.$.followupEventID": followUpEventID}
                            }
                            //insert follow up event id
                            updateFollowUpID(review._id, qry, function (err, updated) {
                                callback2(err);
                            });
                        }
                    });
                } else {
                    callback2();
                }
            }
        ], function (err, reviewID) {
            if (err) {
                logger.error("Error occurred in addCaseMgntReview for ClientID- " + clientID + " and UserID- " + userID + " Stack" + JSON.stringify(err));
            }
        });
    },

    getCaseMgntReviewByID: function (req, res) {
        Participant.findOne({"caseMgntReviews._id": mongoose.Types.ObjectId(req.params.reviewID)}, {"caseMgntReviews.$": true}).populate("caseMgntReviews.reviewedBy", "_id firstName lastName email")
            .populate("caseMgntReviews.nonUserReviewedBy","firstName lastName").exec(function (err, participant) {
            if (err) {
                logger.error("Error occurred in getCaseMgntReviewByID during find reviewID- " + req.params.reviewID + " for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                res.status(400).json({message: "something went wrong"});
            } else {
                if (!_.isEmpty(participant)) {
                    res.status(200).json(participant.caseMgntReviews[0]);
                } else {
                    res.status(404).json({"message": "ID_NOT_FOUND"});
                }
            }
        });
    },

    updateCaseMgntReview: function (req, res) {
        var review = new CaseMgntReview(req.body);
        review.updated = new Date();
        review.updatedBy = req.session.userID;
        if (!review.reviewID || review.reviewID === null) {
            review.reviewID = unid();
        }

        var clientID = req.session.clientID;
        var userID = req.session.userID;

        async.waterfall([
            function (updateCalendarCb) {
                // Update client contact review
                Participant.findOneAndUpdate({"caseMgntReviews._id": review._id}, {
                    $set: {
                        "updated": new Date(),
                        "updatedBy": userID,
                        "caseMgntReviews.$": review
                    }
                }, {
                    fields: {
                        _id: 1,
                        firstname: 1,
                        lastname: 1,
                        "caseMgntReviews.$_id": review._id
                    },runValidators: true
                },function (err, part) {
                    if (err) {
                        logger.error("Error occurred in updateCaseMgntReview during find reviewID- " + review._id + " for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                        res.status(400).json({message: "Something went wrong!"});
                    } else {
                        Activity.log(clientID, userID, part._id, review._id, 'Client', 'Client Contact Review', 'updated');
                        res.status(200).json({message: "success"});
                    }
                    // Update calendar event asynchronously
                    updateCalendarCb(err, part);
                });
            },
            function (part, done) {
                // Update calendar event asynchronously
                if (review.followUp) {
                    var endTime = new Date(review.followUp);
                    TodoList.findOneAndUpdate({
                        "groupDateID": mongoose.Types.ObjectId(part.caseMgntReviews[0].followupEventID),
                        $or: [{isUpdated: {$exists: false}}, {isUpdated: false}]
                    }, {
                        $set: {
                            start: review.followUp,
                            end: review.followUp,
                            startTime: review.followUp,
                            endTime: endTime.setMinutes(endTime.getMinutes() + 30),
                            updated: new Date(),
                            users: review.reviewedBy,
                            userID: userID
                        }
                    }).exec(function (err, todo) {
                        if (err || todo) {
                            done(err, null);
                        } else {
                            createCalendarEvent(clientID, userID, {
                                firstname: part.firstname,
                                lastname: part.lastname
                            }, review.reviewedBy, review.followUp, function (err, followUpEventID) {
                                var qry = {
                                    $set: {"caseMgntReviews.$.followupEventID": followUpEventID}
                                }
                                //insert follow up event id
                                updateFollowUpID(review._id, qry, function (err, updated) {
                                    done(err);
                                });
                            })
                        }
                    })

                } else {
                    if (part.caseMgntReviews[0].followupEventID) {
                        deleteCalendarEvent(part.caseMgntReviews[0].followupEventID, function (err) {
                            if (err) {
                                done(err);
                            } else {
                                var qry = {
                                    $unset: {"caseMgntReviews.$.followupEventID": ""}
                                }
                                //unset follow up event id
                                updateFollowUpID(review._id, qry, function (err, updated) {
                                    done(err);
                                });
                            }
                        });
                    } else {
                        done();
                    }
                }
            }
        ], function (err, result) {
            if (err) {
                logger.error("Error occurred during add client contact review reviewID- " + review._id + " for ClientID- " + clientID + " and UserID- " + userID + " Stack" + JSON.stringify(err));
            }
        });
    },

    deleteCaseMgntReview: function (req, res) {
        var reviewID = req.params.reviewID;
        var clientID = req.session.clientID;
        var userID = req.session.userID;
        async.waterfall([
            function (deleteCalendarCb) {
                // delete client contact review
                Participant.findOneAndUpdate({"caseMgntReviews._id": mongoose.Types.ObjectId(reviewID)}, {
                    $set: {
                        "updated": new Date(),
                        "updatedBy": userID
                    }, $pull: {"caseMgntReviews": {"_id": mongoose.Types.ObjectId(reviewID)}}
                }, {
                    fields: {
                        _id: 1,
                        firstname: 1,
                        lastname: 1,
                        "caseMgntReviews.$_id": mongoose.Types.ObjectId(reviewID)
                    }
                }, function (err, doc) {
                    if (err) {
                        res.status(400).json({message: "Something went wrong!"});
                    } else {
                        Activity.log(req.session.clientID, req.session.userID, doc._id, reviewID, 'Client', 'Client Contact Review', 'deleted');
                        res.status(200).json({message: "success"});
                    }
                    // delete calendar event asynchronously
                    deleteCalendarCb(err, doc);
                });
            },
            function (part, done) {
                if (part.caseMgntReviews[0].followupEventID) {
                    deleteCalendarEvent(part.caseMgntReviews[0].followupEventID, function (err) {
                        done(err);
                    });
                } else {
                    done();
                }
            }
        ], function (err, result) {
            if (err) {
                logger.error("Error occurred during delete client contact review reviewID- " + reviewID + " for ClientID- " + clientID + " and UserID- " + userID + " Stack" + JSON.stringify(err));
            }
        });
    },

    getAllCaseMgntReview: function (req, res) {
        if (req.params.participantID != 'review') {
            Participant.findById(req.params.participantID, {"caseMgntReviews": 1, "_id": 1, "firstname":1, "lastname":1, "isActive": 1, "birthdate": 1})
                .populate("caseMgntReviews.reviewedBy", "firstName lastName").populate("caseMgntReviews.nonUserReviewedBy","firstName lastName")
                .exec(function (err, participant) {
                    if (err) {
                        logger.error("Error occurred during getAllCaseMgntReview ParticipantID- " + req.params.participantID + " for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                        return res.status(400).send({
                            message: errorHandler.getErrorMessage(err)
                        });
                    } else {
                        if (!_.isEmpty(participant)) {
                            res.status(200).json(participant);
                        } else {
                            res.status(404).json({"message": "PARTICIPANT_NOT_FOUND"});
                        }
                    }
                });
        } else {
            res.status(200).json([]);
        }
    },

    getAllCaseMgntReviewID: function (req, res) {

        Participant.aggregate([
            {
                $match: {
                    _id: mongoose.Types.ObjectId(req.params.participantID)
                }
            },
            {
                $project: {
                    "caseMgntReviews.reviewID": 1
                }
            },
            {
                $unwind: "$caseMgntReviews"
            },
            {
                $group: {
                    "_id": "$_id",
                    "reviewID": {$push: "$caseMgntReviews.reviewID"}
                }
            }
        ]).exec(function (err, docs) {
            if (err) {
                logger.error("Error occurred during getAllCaseMgntReviewID ParticipantID- " + req.params.participantID + " for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({"message": "Something went wrong."});
            } else {
                if (docs && docs.length > 0) {
                    res.status(200).json(docs[0]);
                } else {
                    res.status(200).json([]);
                }
            }
        });
    }

}

// Create calendar event for cleint contact review
function createCalendarEvent(clientID, userID, participant, reviewedBy, eventDate, callback) {
    var endTime = new Date(eventDate);

    var todo = new TodoList();
    /*todo._id = followupEventID;*/
    todo.clientID = clientID;
    todo.userID = userID;
    todo.users = reviewedBy;
    todo.start = eventDate;
    todo.end = eventDate;
    todo.startTime = eventDate;
    todo.endTime = endTime.setMinutes(endTime.getMinutes() + 30);
    todo.created = new Date();
    todo.updated = new Date();
    todo.allDay = false;
    todo.privacy = 'Private';
    todo.title = "Follow-up with " + participant.firstname + ' ' + participant.lastname;
    todo.type = "Followup";
    todo.groupDateID = new ObjectID();

    todo.save(function (err) {
        callback(err, todo.groupDateID);
    });
}

// Set or Unset followUpEventID
function updateFollowUpID(reviewID, qry, callback) {
    Participant.update({"caseMgntReviews._id": reviewID}, qry).exec(function (err, doc) {
        callback(err, doc);
    })
}

// Delete calendar event
function deleteCalendarEvent(followupID, callback) {
    TodoList.remove({"groupDateID": mongoose.Types.ObjectId(followupID)}).exec(function (err, event) {
        callback(err);
    })
}

function getClientContact(clientContactID, callback) {
    Participant.findOne({"caseMgntReviews._id": mongoose.Types.ObjectId(clientContactID)}, {"caseMgntReviews.$": true})
        .exec(function (err, participant) {
            if (err) {
                callback(err, null);
            } else {
                if (!_.isEmpty(participant)) {
                    if (!_.isEmpty(participant.caseMgntReviews)) {
                        callback(null, participant.caseMgntReviews[0]);
                    } else {
                        callback(null, {});
                    }
                } else {
                    callback(null, {});
                }
            }
        });
}


