var _ 					= require('lodash'),
	errorHandler 		= require('../errors.server.controller'),
	mailer 				= require('../email.server.controller'),
	mongoose 			= require('mongoose'),
	passport 			= require('passport'),
	User 				= mongoose.model('User'),
	config 				= require('../../config'),
	async 				= require('async'),
	crypto 				= require('crypto'),
	passwordHistory     = require('../passwordhistory'),
    logger              = require('../../logger');


module.exports = {

	/**
	 * Forgot for reset password (forgot POST)
	 */
	forgot : function(req, res, next) {
		async.waterfall([
			// Generate random token
			function(done) {
				crypto.randomBytes(20, function(err, buffer) {
					var token = buffer.toString('hex');
					done(err, token);
				});
			},
			// Lookup user by username
			function(token, done) {
				if (req.body.username) {
                    var uname = new RegExp("^"+req.body.username+"$", "i");
					User.findOne({
						username: { $regex: uname}
					}, '-salt -password', function(err, user) {
						if (!user) {
							return res.status(400).send({
								message: 'No account with that username has been found'
							});
						}
						else if (user.provider !== 'local') {
							return res.status(400).send({
								message: 'It seems like you signed up using your ' + user.provider + ' account'
							});
						}
						/*else if (user.isEmailAddrVerified === false) {
							return res.status(401).send({
								message: 'Email address not verified'
							});
						}*/
						else {
							user.resetPasswordToken = token;
							user.resetPasswordExpires = Date.now() + 3600000; // 1 hour

							user.save(function(err) {
								done(err, token, user);
							});
						}
					});
				} else {
					return res.status(400).send({
						message: 'Username field must not be blank'
					});
				}
			},
			function(token, user, done) {
				var mailObj = {};
				mailObj.toaddress= user.username;
				mailObj.subject= 'Password reset link';
				mailObj.name= user.firstName;
				mailObj.appName= config.app.title;
				mailObj.url= 'https://' + config.host + '/#/validate_fp_token/' + token;
				mailer.sendEmail("FORGOT_PASSWORD",mailObj, user.client.clientID, user._id);
				res.send({
					message: 'An email has been sent to ' + user.email + ' with further instructions.'
				});
			}

		], function(err) {
			if (err) return next(err);
		});
	},

	/**
	 * Reset password GET from email token
	 */
	validateResetToken : function(req, res) {
		User.findOne({
			resetPasswordToken: req.params.token,
			resetPasswordExpires: {
				$gt: Date.now()
			}
		}, function(err, user) {
			if (!user) {
				return res.status(403).json({"message":"invalid or expired password reset link"});
			}
			res.json({"message":"success"});
		});
	},

	/**
	 * Reset password POST from email token
	 */
	reset : function(req, res, next) {
		// Init Variables
		var passwordDetails = req.body;

		async.waterfall([

			function(done) {
				User.findOne({
					resetPasswordToken: req.params.token,
					resetPasswordExpires: {
						$gt: Date.now()
					}
				}, function(err, user) {
					if (!err && user) {
						if (passwordDetails.newPassword === passwordDetails.verifyPassword) {
							//Checking for password histories
							passwordHistory.checkPasswordHistory(mongoose.Types.ObjectId(user.client.clientID), mongoose.Types.ObjectId(user._id), passwordDetails.newPassword, function (err, passwordHistory) {
                                if (err) {
                                    logger.error("Error on reset password for clientID "+req.session.clientID+" userID "+req.session.userID + " stack "+JSON.stringify(err));
                                    res.status(400).json({"status": "error", "message": err});
                                } else {
                                    if(!_.isEmpty(passwordHistory)){
                                        delete user.resetPasswordToken;
                                        delete user.resetPasswordExpires;
                                        user.isEmailAddrVerified = true;
                                        user.noHash = '1';
                                        user.password = passwordHistory.password;
                                        user.salt = passwordHistory.salt;
                                        user.updated = new Date();
                                        user.updatedBy = user._id;

                                        user.save(function(err) {
                                            if (err) {
                                                logger.error("Error on reset password for clientID "+req.session.clientID+" userID "+req.session.userID + " stack "+JSON.stringify(err));
                                                return res.status(400).send({
                                                    message: errorHandler.getErrorMessage(err)
                                                });
                                            } else {
                                                req.login(user, function(err) {
                                                    if (err) {
                                                        logger.error("Error on reset password login error for clientID "+req.session.clientID+" userID "+req.session.userID + " stack "+JSON.stringify(err));
                                                        res.status(400).send(err);
                                                    } else {
                                                        // Return authenticated user
                                                        res.json({"message":"Password successfully reset"});

                                                        done(err, user);
                                                    }
                                                });
                                            }
                                        });
                                    } else {
                                        res.status(400).json({"status": "error", "message": "Unable to update"});
                                    }
                                }
							});
						} else {
							return res.status(400).send({
								message: 'Passwords do not match'
							});
						}
					} else {
						return res.status(400).send({
							message: 'Password reset token is invalid or has expired.'
						});
					}
				});
			},
			function(user, done) {
				var emailObj = {};
				emailObj.name = user.firstName;
                emailObj.appName = config.app.title;
                emailObj.toaddress = user.username;
                emailObj.subject = 'Your password has been changed';
				mailer.sendEmail('RESET_PASSWORD_CONFIRM',emailObj, user.client.clientID, user._id);
			},
		], function(err) {
			if (err) return next(err);
		});
	},

	/**
	 * Change Password
	 */
	changePassword : function(req, res) {
		// Init Variables
		var passwordDetails = req.body;
		if (req.user) {
			if (passwordDetails.newPassword) {
				User.findById(req.user.id, function(err, user) {
					if (!err && user) {
						if (user.authenticate(passwordDetails.currentPassword)) {
							if (passwordDetails.newPassword === passwordDetails.verifyPassword) {
								user.password = passwordDetails.newPassword;
								user.updated = new Date();
								user.updatedBy = user._id;

								user.save(function(err) {
									if (err) {
                                        logger.error("Error on changePassword for clientID "+req.session.clientID+" userID "+req.session.userID + " stack "+JSON.stringify(err));
                                        return res.status(400).send({
											message: errorHandler.getErrorMessage(err)
										});
									} else {
										req.login(user, function(err) {
											if (err) {
                                                logger.error("Error on changePassword login error for clientID "+req.session.clientID+" userID "+req.session.userID + " stack "+JSON.stringify(err));
                                                res.status(400).send(err);
											} else {
												res.send({
													message: 'Password changed successfully'
												});
											}
										});
									}
								});
							} else {
								res.status(400).send({
									message: 'Passwords do not match'
								});
							}
						} else {
							res.status(400).send({
								message: 'Current password is incorrect'
							});
						}
					} else {
						res.status(400).send({
							message: 'User is not found'
						});
					}
				});
			} else {
				res.status(400).send({
					message: 'Please provide a new password'
				});
			}
		} else {
			res.status(400).send({
				message: 'User is not signed in'
			});
		}
	}
};
