'use strict';

/**
 * Module dependencies.
 */
var mongoose = require('mongoose'),
	Schema = mongoose.Schema,
	crypto = require('crypto');
var validation = require('../validation');

/**
 * A Validation function for local strategy properties
 */
var validateLocalStrategyProperty = function(property) {
	return ((this.provider !== 'local' && !this.updated) || property.length);
};

/**
 * A Validation function for local strategy password
 */
var validateLocalStrategyPassword = function(password) {
	return (this.provider !== 'local' || (password && password.length > 6));
};

/**
 * User Schema
 */
var UserSchema = new Schema({
	client : {
		clientID : {type: Schema.Types.ObjectId, ref: 'Client'},
		clientName : {type: String, trim: true},
		roles : [{type: Schema.Types.ObjectId, ref: 'Role'}]
	},
	firstName: {
		type: String,
		trim: true,
		default: '',
		validate: [validateLocalStrategyProperty, 'Please fill in your first name']
	},
	lastName: {
		type: String,
		trim: true,
		default: '',
		validate: [validateLocalStrategyProperty, 'Please fill in your last name']
	},
	displayName: {
		type: String,
		trim: true
	},
	phone: {
		type: String,
		trim: true
	},
	countryCode: {
		type: String,
		trim: true,
		default: '+1'
	},
	email: {
		type: String,
		trim: true,
		default: '',
		validate: [validateLocalStrategyProperty, 'Please fill in your email'],
		match: [/.+\@.+\..+/, 'Please fill a valid email address']
	},
	isAdmin: {
		type : Boolean
	},
	status: {
		type : String,
		default: 'Inactive',
	},
	isEmailAddrVerified:{
		type : Boolean,
		default: true
	},
	verificationCode : {
		type : String
	},
	username: {
		type: String,
		unique: 'testing error message',
		required: 'Please fill in a username',
		trim: true
	},
	password: {
		type: String,
		default: '',
		//validate: [validateLocalStrategyPassword, 'Password should be longer'],
		/*maxlength : validation.passwordlength*/
	},
	salt: {
		type: String
	},
	provider: {
		type: String,
		required: 'Provider is required'
	},
	providerData: {},
	additionalProvidersData: {},
	roles: {
		type: [{
			type: String,
		}],
	},
	updated: {
		type: Date
	},
	created: {
		type: Date,
		default: Date.now
	},
	createdBy : {
		type:  Schema.Types.ObjectId,
		ref: 'User'
	},
	updatedBy : {
		type:  Schema.Types.ObjectId,
		ref: 'User'
	},
	lastLoginDate: {
		type: Date
	},
	/* For reset password */
	resetPasswordToken: {
		type: String
	},
	resetPasswordExpires: {
		type: Date
	},
	photo: {
		data: Buffer,
		contentType: String,
		default: ''
	},
	clientlogo: {
		type: String,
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
			type:  String,
			trim: true
		},
		zip: {
			type: Number,
			trim: true
		}
	},
	newTermAccepted:{
		type:Boolean
	},
	notificationFlag:{
		type:Boolean,
		default: false
	},
	regions: [{
		type: Schema.Types.ObjectId,
		ref: 'Region',
		/*required: 'Please fill region(s)'*/
	}],
	choosedRegion: [{
		type: Schema.Types.ObjectId,
		ref: 'Region'
	}],
	hasTwoFactorAuth:{
		type: Boolean,
		default: false
	},
	twoFactorAlertShown: {
		type: Date
	},
	phoneVerificationCode:{
		type: String
	},
	twoFactorAuth: {
		sid: {
			type:  String,
			trim: true
		},
		verificationCode: {
			type:  String,
			trim: true
		},
		verificationToken: {
			type:  String,
			trim: true
		},
		verificationExpiry: {
			type: Date
		}
	},
	pwdStatus: {
		attempts:{
			type: Number
		},
		attemptTime: {
			type: Date
		},
		status: {
			type:  String,
			trim: true
		}
	},
	pushNotify:{
		type:Boolean,
		default: false
	},
	phoneCarrierType: {
		type:  String,
		trim: true
	},
	recoverToken: {
		token: {
			type:  String,
            trim: true
		},
		tokenExpiry: {
			type: Date
		},
		enableState: {
			type: Boolean
		}
	},
	releaseCounter : {
		type: Number,
		trim: true,
		default: 0
	},
taskNotificationCount : {
		type: Number,
		trim: true,
		default: 0
	},
	fireMan:{
		type: Boolean,
		default: false
	}
});

/**
 * Hook a pre save method to hash the password
 */
UserSchema.pre('save', function(next) {
	if (this.password && this.password.length > 6 && this.noHash === undefined) {
		this.salt = new Buffer(crypto.randomBytes(16).toString('base64'), 'base64');
		this.password = this.hashPassword(this.password);
	}
	next();
});


/**
 * Create instance method for hashing a password
 */
UserSchema.methods.hashPassword = function(password) {
	if (this.salt && password) {
		return crypto.pbkdf2Sync(password, this.salt, 10000, 64).toString('base64');
	} else {
		return password;
	}
};

/**
 * Create instance method for authenticating user
 */
UserSchema.methods.authenticate = function(password) {
	return this.password === this.hashPassword(password);
};

/**
 * Find possible not used username
 */
UserSchema.statics.findUniqueUsername = function(username, suffix, callback) {
	var _this = this;
	var possibleUsername = username + (suffix || '');

	_this.findOne({
		username: possibleUsername
	}, function(err, user) {
		if (!err) {
			if (!user) {
				callback(possibleUsername);
			} else {
				return _this.findUniqueUsername(username, (suffix || 0) + 1, callback);
			}
		} else {
			callback(null);
		}
	});
};

mongoose.model('User', UserSchema);