'use strict';

/**
 * Module dependencies.
 */
var _ = require('lodash'),
    errorHandler    = require('../errors.server.controller.js'),
    mongoose        = require('mongoose'),
    Client          = mongoose.model('Client'),
    moment          = require('moment'),
    logger          = require('../../logger');

module.exports = {

    invoiceClients : function(callback) {

        var monthLastDate = moment().endOf('month').startOf('day').toDate();
        var startDateTime = moment(monthLastDate).utc().startOf('day').toDate();
        var endDateTime = moment(monthLastDate).utc().endOf('day').toDate();
        Client.aggregate([
            {
                $match: {
                    expiryDate : {"$gte": startDateTime,
                        "$lte": endDateTime},
                    plan : "custom"
                }
            },
            {
                $project: {
                    _id : 1,
                    clientName : 1,
                    planID : 1
                }
            },
            {
                $lookup: {
                    "from" : "users",
                    "localField" : "_id",
                    "foreignField" : "client.clientID",
                    "as" : "users"
                }
            },
            {
                $unwind: "$users"
            },
            {
                $match: {
                    "users.isAdmin" : true
                }
            },
            {
                $project: {
                    clientName : 1,
                    email : "$users.email",
                    planID : 1,
                    address : "$users.address",
                    phone : "$users.phone",
                    userID : "$users._id"
                }
            },
            {
                $lookup: {
                    "from" : "plans",
                    "localField" : "planID",
                    "foreignField" : "_id",
                    "as" : "plan"
                }
            },
            {
                $unwind: {
                    path : "$plan"
                }
            },
            {
                $project: {
                    clientName : 1,
                    email : 1,
                    planID : 1,
                    address : 1,
                    phone : 1,
                    price : "$plan.price",
                    userID : 1
                }
            }

        ]).exec(function(err, doc){
            callback(err, doc);
        });

    },

    lateNoticeClients : function(callback) {

        var d = new Date();
        d.setDate(1);
        d.setHours(-1);
        var prevMonthLastDate = new Date(d.getFullYear(), d.getMonth(), d.getDate());
        var startDateTime = moment(prevMonthLastDate).utc().startOf('day').toDate();
        var endDateTime = moment(prevMonthLastDate).utc().endOf('day').toDate();

        Client.aggregate([
            {
                $match: {
                    expiryDate : {"$gte": startDateTime,
                        "$lte": endDateTime},
                    plan : "custom"
                }
            },
            {
                $project: {
                    _id : 1,
                    clientName : 1
                }
            },
            {
                $lookup: {
                    "from" : "users",
                    "localField" : "_id",
                    "foreignField" : "client.clientID",
                    "as" : "users"
                }
            },
            {
                $unwind: "$users"
            },
            {
                $match: {
                    "users.isAdmin" : true
                }
            },
            {
                $project: {
                    clientName : 1,
                    email : "$users.email",
                    userID : "$users._id"
                }
            }

        ]).exec(function(err, doc){
            callback(err, doc);
        });
    },

    suspensionClients : function(callback){

        var startDateTime = moment(new Date()).utc().startOf('day').toDate();
        var endDateTime = moment(new Date()).utc().endOf('day').toDate();

        Client.aggregate([
            {
                $match: {
                    suspensionDate : {"$gte": startDateTime,
                        "$lte": endDateTime},
                    plan : "custom"
                }
            },
            {
                $project: {
                    _id : 1,
                    clientName : 1
                }
            },
            {
                $lookup: {
                    "from" : "users",
                    "localField" : "_id",
                    "foreignField" : "client.clientID",
                    "as" : "users"
                }
            },
            {
                $unwind: "$users"
            },
            {
                $match: {
                    "users.isAdmin" : true
                }
            },
            {
                $project: {
                    clientName : 1,
                    email : "$users.email",
                    userID : "$users._id"
                }
            }

        ]).exec(function(err, doc){
            callback(err, doc);
        });
    }

}