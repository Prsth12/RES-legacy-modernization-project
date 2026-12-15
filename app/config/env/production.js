'use strict';

module.exports = {

    db: 'mongodb://localhost:27017/reentry_prod',

    port: process.env.PORT || 3000,

    secret: process.env.APP_SECRET,

    host : 'reentrysoftware.com',

    app: {
        title: 'REENTRY SOFTWARE'
    },

    mailKey : process.env.SENDGRID_API_KEY,

    mailer: {
        from: 'noreply@reentrysoftware.com',
        options: {
            service: 'sendgrid',
            auth: {
                user: process.env.SMTP_USERNAME,
                pass: process.env.SMTP_PASSWORD
            }
        },
        cc:'support@reentrysoftware.com',
        munission_cc:'support@munission.co',
        toAddress1:'greg@munission.co',
        toAddress2:'dan@munission.co'
    },

    paypal:{
        mode: 'live',
        clientID: process.env.PAYPAL_CLIENT_ID,
        clientSecret: process.env.PAYPAL_CLIENT_SECRET
    },
    braintree : {
        merchantId : process.env.BRAINTREE_MERCHANT_ID,
        publicKey : process.env.BRAINTREE_PUBLIC_KEY,
        privateKey : process.env.BRAINTREE_PRIVATE_KEY
    },
    twilio: {
        enable2FA: true,
        expirySize: 1,
        expiryMetrics: 'Day', //Month, Weak, Day, Hours, Minutes
        number: '+19193007078',
        messagingServiceSid: process.env.TWILIO_MESSAGING_SERVICE_SID,
        accountSid: process.env.TWILIO_ACCOUNT_SID,
        authToken : process.env.TWILIO_AUTH_TOKEN,
        voiceURL: process.env.TWILIO_VOICE_URL
    }
};
