'use strict';

var mongoose = require('mongoose'),
    Schema = mongoose.Schema;

var InvoiceHistorySchema = new Schema({

    clientID: {
        type: Schema.Types.ObjectId,
        ref: 'Client'
    },
    clientName: {
        type: String,
        trim: true
    },
    userID: {
        type: Schema.Types.ObjectId,
        ref: 'User'
    },
    planID: {
        type: Schema.Types.ObjectId,
        ref: 'Plan'
    },
    address: {
        address1: {
            type: String,
            trim: true
        },
        address2: {
            type: String,
            trim: true
        },
        city: {
            type: String,
            trim: true
        },
        state: {
            type: String,
            trim: true
        },
        zip: {
            type: Number,
            trim: true
        }
    },
    email: {
        type: String,
        trim: true
    },
    phone: {
        type: String,
        trim: true
    },
    price: {
        type: Number,
        trim: true
    },
    invoiceDate: {
        type: Date,
        trim: true
    },
    dueDate: {
        type: Schema.Types.Mixed,
        trim: true
    },
    created: {
        type: Date,
        trim: true
    }
});

mongoose.model('InvoiceHistory', InvoiceHistorySchema);
