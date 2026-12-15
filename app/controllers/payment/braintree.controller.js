'use strict'

var braintree   = require('braintree');
var config      = require('../../config');
var logger   = require('../../logger');

if(process.env.NODE_ENV === 'production') {
    var env = braintree.Environment.Production;
} else {
    var env = braintree.Environment.Sandbox;
}

var gateway = braintree.connect({
    environment: env,
    merchantId: config.braintree.merchantId,
    publicKey: config.braintree.publicKey,
    privateKey: config.braintree.privateKey
});

module.exports = {
    getClientToken : function(req, res) {
        /* Can post Customer Id to get saved card details */
        gateway.clientToken.generate({}, function (err, response) {
            if(err){
                res.status(400).json(err.message);
            } else {
                if(response.success){
                    res.status(200).json(response.clientToken);
                } else {
                    res.status(400).json(response.message);
                }
            }
        });
    },

    /*
        @ id - Client ID
        @ company - Client Organization
        @ paymentMethodNonce - Nonce from frontend, returned when a card details is sent to BT server.
     */
    newCustomer : function(client, callback) {

        gateway.customer.create({
            id : client.id,
            company: client.company,
            firstName : client.firstName,
            paymentMethodNonce: client.nonce
        }, function (err, result) {
            callback(err, result);
        });

    },

    newTransaction : function(transaction, callback) {

        gateway.transaction.sale({
            amount : transaction.amount,
            paymentMethodToken: transaction.token,
            options : {
                submitForSettlement: true
            }
        }, function (err, result) {
            callback(err, result);
        });

    },

    findSubscription : function(id, callback) {
        gateway.subscription.find(id, function (err, result) {
            callback(err, result);
        });
    },

    newSubscription : function(data, callback) {

        gateway.subscription.create({
            paymentMethodToken: data.token,
            planId: data.planId,
            firstBillingDate : data.firstBillingDate
        }, function (err, result) {
            callback(err,result);
        });

    },
    updateSubscription : function(id, data, callback){
        gateway.subscription.update(id, data, function (err, result) {
            callback(err, result);
        });
    },

    updateDefaultSubscription : function(token, callback){
        gateway.paymentMethod.update(token, {
            options: {
                makeDefault: true
            }
        }, function (err, result) {
            callback(err, result);
        });
    },

    cancelSubscription : function (id, callback) {
        gateway.subscription.cancel(id, function (err, result) {
            callback(err,result);
        });
    },

    findCustomer : function(id, callback) {
        gateway.customer.find(id, function(err, result) {
            callback(err,result);
        });
    },

    newPaymentMethod : function(data, callback){

        gateway.paymentMethod.create({
            customerId: data.id,
            paymentMethodNonce: data.nonce,
            options : {
                makeDefault : data.default
            }
        }, function (err, result) {
            callback(err,result);
        });
    },

    findPaymentMethod : function(token, callback) {
        gateway.paymentMethod.find(token, function (err, result) {
            callback(err,result);
        });
    },

    deletePaymentMethod : function(token, callback) {
        gateway.paymentMethod.delete(token, function (err, result) {
            callback(err,result);
        });
    },

    parseWebhook : function(payload, callback){
        gateway.webhookNotification.parse(
            payload.bt_signature,
            payload.bt_payload,
            function (err, webhookNotification) {
                callback(err, webhookNotification);
            });
    },
    createWebhook : function(callback){
        var sampleNotif = gateway.webhookTesting.sampleNotification(
            braintree.WebhookNotification.Kind.SubscriptionWentPastDue,
            "bqtm62"
        );

        /*var sampleNotif = gateway.webhookTesting.sampleNotification(
            braintree.WebhookNotification.Kind.SubscriptionChargedSuccessfully,
            "bqtm62"
        );*/
        callback(sampleNotif);
    }

};
