'use strict';

module.exports = {

	db: 'mongodb://localhost:27017/reentry_dev',

	port: process.env.PORT || 3002,

	secret: process.env.APP_SECRET,

	host : 'qa.reentrysoftware.com',

	app: {
		title: 'Munission Reentry'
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
		cc : 'samk67642@gmail.com',
		munission_cc:'testpraveen247@gmail.com',
		toAddress1:'pkpraveen822@gmail.com',
		toAddress2:'pkpraveenct@gmail.com'
	},

    paypal:{
        mode: 'sandbox',
        clientID: process.env.PAYPAL_CLIENT_ID,
        clientSecret: process.env.PAYPAL_CLIENT_SECRET
    },
	braintree : {
        merchantId : process.env.BRAINTREE_MERCHANT_ID,
        publicKey : process.env.BRAINTREE_PUBLIC_KEY,
        privateKey : process.env.BRAINTREE_PRIVATE_KEY
	},
	twilio: {
		enable2FA: false,
		expirySize: 1,
		expiryMetrics: 'Hour', //Month, Weak, Day, Hours, Minutes
		number: '+1(415)237-0979',
		messagingServiceSid: process.env.TWILIO_MESSAGING_SERVICE_SID,
		accountSid: process.env.TWILIO_ACCOUNT_SID,
		authToken: process.env.TWILIO_AUTH_TOKEN,
		voiceURL: process.env.TWILIO_VOICE_URL
	}
};
