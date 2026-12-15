'use strict';

var mongoose = require('mongoose'),
    Schema = mongoose.Schema;

var HistoriesSchema = new Schema({
    password: {
        type: String
    },
    salt: {
        type: String
    },
    algorithm: {
        type: String,
        default: 'sha1'
    },
    created: {
        type: Date
    },
    createdBy: {
        type: Schema.Types.ObjectId,
        ref: 'User'
    },
    updated: {
        type: Date
    },
    updatedBy: {
        type: Schema.Types.ObjectId,
        ref: 'User'
    }
});
mongoose.model('Histories', HistoriesSchema);

var Histories = mongoose.model('Histories').schema;
var PasswordHistorySchema = new Schema({
    clientID: {
        type: Schema.Types.ObjectId,
        ref: 'Client'
    },
    userID: {
        type: Schema.Types.ObjectId,
        ref: 'User'
    },
    created: {
        type: Date
    },
    createdBy: {
        type: Schema.Types.ObjectId,
        ref: 'User'
    },
    updated: {
        type: Date
    },
    updatedBy: {
        type: Schema.Types.ObjectId,
        ref: 'User'
    },
    histories: [Histories]
});
mongoose.model('PasswordHistory', PasswordHistorySchema);