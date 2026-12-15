
var _ 							= require('lodash'),
	errorHandler 				= require('../errors.server.controller.js'),
	mongoose 					= require('mongoose'),
	passport 					= require('passport'),
	Settings 					= mongoose.model('Settings'),
	User 						= mongoose.model('User'),
    Client 						= mongoose.model('Client'),
	Role 						= mongoose.model('Role'),
	Mandatoryfield 				= mongoose.model('MandatoryFields'),
	fs 							= require("fs"),
	multiparty 					= require("multiparty"),
	crypto 						= require('crypto'),
    multer              		= require('multer'),
	UserWorkLogHours            = mongoose.model('UserWorkLogHours'),
	upload = multer({
		dest: './images/clientlogo/', fileFilter: function (req, file, cb) {
			if (file.fieldname == 'clientlogo') {
				cb(null, true)
			} else {
				cb(null, false)
			}
		}
	}).any(),
	path						= require('path'),
	Region              		= mongoose.model('Region'),
	logger              		= require('../../logger'),
	passwordHistory             = require('../passwordhistory'),
	async						= require('async'),
	config              		= require('../../config'),
	LookupsClient       		= require('twilio').LookupsClient,
	useragreement 				= require('../useragreement.server.controller.js'),
	twilioLookupSetup   		= new LookupsClient(config.twilio.accountSid,  config.twilio.authToken),
	twilioSetup 				= require('twilio')(config.twilio.accountSid, config.twilio.authToken);

module.exports = {

	/**
	 * Update user details
	 */
	update: function (req, res) {
		// Init Variables
		var user = req.user;
		var message = null;
		var user = new User();
		upload(req, res, function () {});
		var form = new multiparty.Form();

		form.on('error', function () {
			res.json({"status": "error", "message": "Something went wrong while updating data!"});
		});

		form.parse(req, function (err, fields, files) {
			User.findOne({'_id': fields['_id'][0]}, function (err, user) {
				if (err) {
					logger.error("Error on update (user) by find user for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
					res.json({"status": "error", "message": err});
				} else {
					if (!_.isEmpty(user)) {
						if(user.phone !== fields['phone'][0]){
							user.hasTwoFactorAuth = false;
						}
						user.firstName = fields['firstName'][0];
						user.lastName = fields['lastName'][0];
						user.email = fields['email'][0];
						user.username = fields['email'][0];
						user.phone = fields['phone'][0];
						user.pushNotify = fields['pushNotify'][0];
						user.phoneCarrierType = fields['phoneCarrierType'][0];
						try {
							user.address.address1 = fields['address[address1]'][0];
							user.address.city = fields['address[city]'][0];
							user.address.state = fields['address[state]'][0];
							user.address.zip = fields['address[zip]'][0];
							if (fields['address[address2]']) {
								user.address.address2 = fields['address[address2]'][0];
							}
							if (req.files && req.files[0].filename) {
								//delete old clientlog
								fs.unlink(path.resolve('./images/clientlogo/'+ user.clientlogo), function (err) {
									if (err) {
										logger.error('Error during delete clientlogo for clientID ' + req.session.clientID + ' error :  ' + JSON.stringify(err));
									}
								});
								user.clientlogo = req.files[0].filename;
							}
						} catch (e) {

						}
						user.updated = new Date();
						user.updatedBy = req.session.userID;

						user.displayName = user.firstName + ' ' + user.lastName;

						if (typeof files['photo'] !== 'undefined') {
							user.photo = {data: fs.readFileSync(files['photo'][0]['path']), contentType: 'image/png'};
						}

						if (fields['changePassword'] && fields['changePassword'][0] == 'true') {
							if (user.password === crypto.pbkdf2Sync(fields['currentPassword'][0], user.salt, 10000, 64).toString('base64')) {
								//Check password history and apply
								passwordHistory.checkPasswordHistory(mongoose.Types.ObjectId(req.session.clientID), mongoose.Types.ObjectId(req.session.userID), fields['newPassword'][0], function (err, passwordHistory) {
									if (err) {
										logger.error("Error on update (user) with password history checking for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
										res.status(400).json({"status": "error", "message": err});
									} else {
										if(!_.isEmpty(passwordHistory)){
											user.noHash = '1';
											user.password = passwordHistory.password;
											user.salt = passwordHistory.salt;

											user.save(function (err, user) {
												if (err) {
													logger.error("Error on update (user) with password data for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
													res.json({"status": "error", "message": err});
												} else {
													useragreement.userAgreementPdf(req.session.clientID, req.session.userID, function (err, agreement) {

													})
													res.json({
														"status": "success",
														"message": "Profile updated successfully!"
													});
												}
											});
										} else {
											res.status(400).json({"status": "error", "message": "Unable to update"});
										}
									}
								});
							} else {
								res.status(400).json({"status": "error", "message": "Current password not matched"});
							}
						} else {
							user.noHash = '1';
							user.save(function (err, user) {
								if (err) {
									logger.error("Error on update (user) without password data for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
									res.json({"status": "error", "message": err});
								} else {
									useragreement.userAgreementPdf(req.session.clientID, req.session.userID, function (err, agreement) {

									})
									res.json({"status": "success", "message": "Profile updated successfully!"});
								}
							});
						}
					} else {
						res.json({"status": "error", "message": "ID_NOT_FOUND"});
					}
				}
			});
		});
	},

	getUserRole: function (req, res) {

		var roles = JSON.parse(req.params.roleID);

		Role.find({_id: {$in: roles}}, {_id: 0, access: 1}, function (err, rols) {
			if (rols.length > 1) {
				mergeAccess(rols, function (allAccess) {
					var access = [];
					_.each(allAccess, function (acc, index) {
						access = _.union(access, acc);
						if(index == allAccess.length-1){
							res.status(200).json(access);
						}
					});
				});
			} else {
				res.status(200).json(rols[0].access);
			}
		});

		function mergeAccess(roles, callback) {
			var allAccess = [];
			_.each(roles, function (role, index) {
				allAccess.push(role.access);
				if (index == roles.length - 1) {
					callback(allAccess);
				}
			});
		}
	},

	updateLastLoginDate : function(req, res) {
		User.update({"_id": req.params.userID}, { $unset: { pwdStatus: ""} ,$set: {"lastLoginDate":Date.now()}}, function (err, user) {
			if (err) {
				logger.error("Error on updateLastLoginDate for clientID "+req.session.clientID+" userID "+req.session.userID + " stack "+JSON.stringify(err));
				return res.status(400).send({
					message: errorHandler.getErrorMessage(err)
				});
			} else {
				res.send();
			}
		});
	},

	/**
	 * Send User
	 */
	me : function(req, res) {
		var user = req.user.toObject ? req.user.toObject() : req.user;
		user.fireMan = Boolean(req.session.fireMan);
		Client.findOne({"_id" : mongoose.Types.ObjectId(user.client.clientID)}).exec(function (err, client) {
			if(err || !client) {
                logger.error("Error while getting user details when page refresh for user " + user._id+ " client " + user.client.clientID + " stack: " +JSON.stringify(err));
				res.status(400).json({message: "Internal system error. Please contact support"});
			} else {
				var resObj = {"user" : user};
				resObj.plan = client.plan;
				var today = new Date();
				if(today > client.expiryDate && today <= client.suspensionDate){
					resObj.state = 'suspension';
                    resObj.suspensionDate = client.suspensionDate;
				} else if(today > client.suspensionDate) {
                    resObj.state = 'suspended';
				} else {
                    resObj.state = 'active';
				}
				res.status(200).json(resObj);
			}
        });
	},

	/* Get User Profile Image */
	getPhoto : function(req, res) {
		var uid=req.params.userID;
		User.findOne({"_id":uid}, function (err, doc){
			if(err){
                logger.error("Error on getPhoto to find user for clientID "+req.session.clientID+" userID "+req.session.userID + " stack "+JSON.stringify(err));
                return res.status(400).send({
					message: errorHandler.getErrorMessage(err)
				});
			}else{
				if(doc.photo.data!=undefined){
					res.json({'photo':new Buffer(doc.photo.data).toString('base64')});
				}else {
					fs.readFile(path.join(__dirname, '../../../public/img/profile/default.png'), function (err, data) {
						if (err){
                            logger.error("Error on getPhoto to read file for clientID "+req.session.clientID+" userID "+req.session.userID + " stack "+JSON.stringify(err));
							return res.status(400).send({
								message: errorHandler.getErrorMessage(err)
							});
						} else {
							res.json({'photo':data.toString('base64')});
						}

					});
				}
			}
		});
	},

    //Client Logo
    clientlogo: function (req, res) {
        var uid = req.session.clientID;
        User.findOne({"client.clientID": uid, "isAdmin": true}, function (err, doc) {
            if (err) {
                logger.error("Error on get clientlogo to find user for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                var logoclientpath = '../../../public/img/profile/default.png';
                if (doc.clientlogo) {
                    logoclientpath = '../../../images/clientlogo/' + doc.clientlogo;
                }
                fs.readFile(path.join(__dirname, logoclientpath), function (err, data) {
                    if (err) {
                        logger.error("Error on get clientlogo to read file for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                        return res.status(400).send({
                            message: errorHandler.getErrorMessage(err)
                        });
                    } else {
                        res.json({'clientlogo': data.toString('base64')});
                    }
                });
            }
        });
    },

	getExpiryUsers : function (callback) {
		User.aggregate([
			{
				$lookup: {
					"from": "roles",
					"localField": "client.roles",
					"foreignField": "_id",
					"as": "role"
				}
			},
			{ $unwind: "$role" },
			{ $match: { "role.roleName" : "SUPERADMIN" , fireMan: {$ne : true}} },
			{
				$lookup: {
					"from" : "clients",
					"localField" : "client.clientID",
					"foreignField" : "_id",
					"as" : "clientDoc"
				}
			},
			{ $unwind: "$clientDoc" },
			{
				$project: {
					firstName: 1,
					lastName: 1,
					email: 1,
					expiryDate: { $dateToString: { format: "%m/%d/%Y", date: "$clientDoc.expiryDate" } },
					plan : "$clientDoc.plan",
					role: "$role.roleName",
					dateDifference: { $ceil : { $divide :[{$subtract: ["$clientDoc.expiryDate", new Date()]}, 86400000]}}
				}
			},
			{ $match: {"dateDifference" : 3 , "plan" : "freetrial"} },
		]).exec(function (err, users) {
			if (err) {
				callback(err, null);
			} else {
				callback(null, users);
			}
		});
	},

	getCasemanagers : function (req, res) {
		User.aggregate([
			{ $match: {	"client.clientID" : mongoose.Types.ObjectId(req.session.clientID) , fireMan: {$ne : true}} },
			{
				$lookup: {
					"from": "roles",
					"localField": "client.roles",
					"foreignField": "_id",
					"as": "role"
				}
			},
			{ $match: { "role.roleName" : "Case Manager" }	},
			{ $project: { firstName: 1, lastName: 1 } }
		]).exec(function (err, users) {
			if (err) {
                logger.error("Error on getCasemanagers for clientID "+req.session.clientID+" userID "+req.session.userID + " stack "+JSON.stringify(err));
                return res.status(400).send({
					message: errorHandler.getErrorMessage(err)
				});
			} else {
				res.status(200).json(users)
			}
		});
	},
	keepAliveUser: function (req, res) {
		req.session.touch();
		req.session.lastKeepAliveAt = Date.now();
		req.session.save(function (err) {
			if (err) {
				logger.error("Unable to refresh session for clientID " + req.session.clientID +
					" userID " + req.session.userID + " stack " + JSON.stringify(err));
				return res.status(500).json({message: "Unable to refresh session"});
			}
			res.status(200).json({"message": "success"});
		});
	},

    userRegionSetup: function (req, res) {
        if (req.session.isAdmin || req.session.fireMan) {
            Region.find({clientID: mongoose.Types.ObjectId(req.session.clientID)}, { _id: 1, regionDesc: 1}, function (err, regions) {
                if (err) {
                    logger.error("Error on userRegionSetup if part for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                } else {
                    regions.push({_id: "All", regionDesc: "All Regions"});
                    res.status(200).json({availableRegions: regions, choosedRegion: req.session.choosedRegion? req.session.choosedRegion : ["All"]})
                }
            })
        } else {
            User.findOne({
                "client.clientID": mongoose.Types.ObjectId(req.session.clientID),
                _id: mongoose.Types.ObjectId(req.session.userID)
            },{}).populate([{path: 'regions', select: '_id regionDesc '}]).lean().exec(function (err, region) {
                if (err) {
                    logger.error("Error on userRegionSetup else part for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                } else {
                    if(!_.isEmpty(region)){
                    	region.regions.push({_id: "All", regionDesc: "All Regions"});
                        res.status(200).json({availableRegions: region.regions, choosedRegion: req.session.choosedRegion? req.session.choosedRegion : ["All"]})
                    } else {
                        res.status(404).json({message: "Not Found"});
                    }
                }
            })
        }
    },

    userRegions: function (req, res) {
        if (req.session.isAdmin || req.session.fireMan) {
            Region.find({"clientID" : req.session.clientID},{regionDesc: 1}).exec(function (err, regions) {
                if (err) {
                    logger.error("Error occurred during userRegions for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                } else {
                    res.json(regions);
                }
            })
        } else {
            User.findOne({
                "client.clientID": mongoose.Types.ObjectId(req.session.clientID),
                _id: mongoose.Types.ObjectId(req.session.userID)
            },{}).populate({path: 'regions', select: '_id regionDesc '}).exec(function (err, region) {
                if (err) {
                    logger.error("Error on userRegions else part for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                } else {
                    if(!_.isEmpty(region)){
                        res.status(200).json(region.regions);
                    } else {
                        res.status(404).json({message: "Not Found"});
                    }
                }
            })
        }
    },

	updateUsrAgr: function (req, res) {
		User.updateOne({_id: mongoose.Types.ObjectId(req.session.userID)}, {$set: {newTermAccepted: true}}, function (err, user) {
			if (err) {
				logger.error("Error on updateNewTerm for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
			}
			res.status(200).json({message: "New term accepted"});
		})
	},

	addMandatoryFields: function (req, res) {
		var mandatoryfield = new Mandatoryfield();
		mandatoryfield.created = new Date();
		mandatoryfield.clientID = req.session.clientID;
		mandatoryfield.demographics.clientIDNumber=req.body.clientIDNumber;
		mandatoryfield.demographics.stateFedralIDNumber=req.body.stateIDNumber;
		mandatoryfield.createdBy = req.session.userID;
		mandatoryfield.updatedBy = req.session.userID;
		mandatoryfield.updated = new Date();
		mandatoryfield.save(function (err,doc) {
			if (err) {
				logger.error("Error on addMandatoryFields for clientID " + req.session.clientID  + " userID " + req.session.userID + " stack "  + JSON.stringify(err));
				res.status(400).json({
					message: errorHandler.getErrorMessage(err)
				});
			}else{
				res.status(200).json(doc);
			}
		})
	},

	getMandatoryFields: function (req, res) {
		Mandatoryfield.findOne({
			"clientID": mongoose.Types.ObjectId(req.session.clientID)
		}, {demographics: 1}, function (err, demographics) {
			if (err) {
				logger.error("Error on getMandatoryFields for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
				res.status(400).json({
					message: errorHandler.getErrorMessage(err)
				});
			} else {
				res.status(200).json(demographics);
			}
		})
	},

	updateMandatoryFields: function (req, res) {
		Mandatoryfield.updateOne({
			clientID : mongoose.Types.ObjectId(req.session.clientID),
		}, {$set: {"demographics.clientIDNumber": req.body.clientIDNumber,"demographics.stateFedralIDNumber": req.body.stateIDNumber}}, {upsert: true }, function (err, updated) {
			if (err) {
				logger.error("Error on updateMandatoryFields for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
				res.status(400).json({
					message: errorHandler.getErrorMessage(err)
				});
			} else {
				res.status(200).json({message: "MandatoryFields updated"});
			}
		})
	},

	getClientSettings: function (req, res) {
		Client.findOne({
			_id: mongoose.Types.ObjectId(req.session.clientID)
		}, {settings: 1}, function (err, settings) {
			if (err) {
				logger.error("Error on getClientSettings for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
				res.status(400).json({
					message: errorHandler.getErrorMessage(err)
				});
			} else {
				res.status(200).json(settings.settings);
			}
		})
	},

	getDashboardSettings: function (req, res) {
		Settings.findOne({
			clientID : mongoose.Types.ObjectId(req.session.clientID),
			userID: mongoose.Types.ObjectId(req.session.userID)
		}, {counts: 1}, function (err, setting) {
			if (err) {
				logger.error("Error on getDashboardSettings for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
				res.status(400).json({
					message: errorHandler.getErrorMessage(err)
				});
			} else {
				res.status(200).json(setting);
			}
		})
	},

	updateDashboardSettings: function (req, res) {
		Settings.updateOne({
			clientID : mongoose.Types.ObjectId(req.session.clientID),
			userID: mongoose.Types.ObjectId(req.session.userID)
		}, {$set: {counts: req.body.counts}}, {upsert: true }, function (err, updated) {
			if (err) {
				logger.error("Error on updateDashboardSettings for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
				res.status(400).json({
					message: errorHandler.getErrorMessage(err)
				});
			} else {
				res.status(200).json({message: "Dashboard settings updated"});
			}
		})
	},

	updateClientSettings: function (req, res) {
        Client.updateOne({
            _id: mongoose.Types.ObjectId(req.session.clientID)
        }, {$set: {settings: req.body}}, function (err, updated) {
            if (err) {
                logger.error("Error on updateClientSettings for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                res.status(400).json({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json({message: "Settings updated"});
            }
        })
        /*async.waterfall([
            function (callback) {
                if(req.body.hasTwoFactorAuth){
                    User.find({"client.clientID": mongoose.Types.ObjectId(req.session.clientID), phoneCarrierType: { $exists: false}}, {},  function (err, hasUnverifiedPhone) {
                        if(err || !_.isEmpty(hasUnverifiedPhone)){
                            logger.error("Error on updateClientSettings to find users phone status for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                            callback('Users have invalid phone numbers, please check the numbers by update the users phone', null);
                        } else {
                            callback(null, true);
                        }
                    })
                } else {
                    callback(null, true);
                }
            },
            function (allow, callback) {
                Client.updateOne({
                    _id: mongoose.Types.ObjectId(req.session.clientID)
                }, {$set: {settings: req.body}}, function (err, updated) {
                    if(err){
                        logger.error("Error on updateClientSettings for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                        callback('Unable to update', updated)
                    } else {
                        callback(null, updated)
                    }
                })
            }
        ], function (err, result) {
            if (err) {
                res.status(400).json({message: err});
            } else {
                res.status(200).json({message: "Settings updated"});
            }
        })*/
	},

	getPhoneType: function (req, res) {
		User.findOne({_id: mongoose.Types.ObjectId(req.session.userID)}, {}, function (err, user) {
			if(err || _.isEmpty(user)){
				logger.error("Error on getPhoneType under find for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
				res.status(200).json({
					type: "err"
				});
			} else {
				if ((user.phone !== req.body.phone) || (!user.phoneCarrierType)) {
					twilioLookupSetup.phoneNumbers((user.countryCode || '+1')+req.body.phone).get({
						/*countryCode: user.countryCode || 'US',*/
						type: 'carrier'
					}, function (err, number) {
						if(err || _.isEmpty(number)){
							logger.error("Error on getPhoneType under twilio lookup for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
							res.status(200).json({
								type: "err"
							});
						} else {
							res.status(200).json({
								type: "success",
								phoneCarrierType: number.carrier.type
							});
						}
					});
				} else {
					res.status(200).json({
						type: "success",
						phoneCarrierType: user.phoneCarrierType
					});
				}
			}
		})
	},

	getTwoFactorDetails : function(req, res) {
		User.findOne({
			"client.clientID": mongoose.Types.ObjectId(req.session.clientID),
			"_id": mongoose.Types.ObjectId(req.session.userID)
		}, {phone: 1, hasTwoFactorAuth: 1, phoneCarrierType: 1}).lean().exec(function (err, user) {
			if (err) {
				logger.error("Error at getTwoFactorDetails for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
				res.status(400).json({message: 'Unable to get user details'});
			} else {
				if(!_.isEmpty(user)){
					user.userID = user._id;
					delete user._id;
					res.status(200).json(user);
				} else {
					res.status(400).json({message: 'Unable to get user detail'});
				}
			}
		})
	},

	sendOTP : function(req, res) {
		var type = req.body.type;
		var userId = req.session.userID;
		var otp = Math.floor(100000 + Math.random() * 900000);
		async.waterfall([
            function (callback) {
				User.findOneAndUpdate({"_id": userId}, {"phoneVerificationCode": otp}, { new: true, useFindAndModify: false, fields:{countryCode:1,phoneCarrierType:1,phone:1} },  function (err, user) {
					if(err){
						logger.error("Error at sendOTP user update for userID " + userId + " stack " + JSON.stringify(err));
						callback("Error at sendOTP user update for userID " + userId + " stack " + JSON.stringify(err), null);
					} else {
						if(!user) {
							callback('Unable to process your request. Please contact support!', null);
						}else{
							callback(null, user);
						}
					}
				})
            },
            function (user, callback) {
				var phoneType = user.phoneCarrierType;
				var phone =  user.countryCode + " " +user.phone;
				if(phoneType === "" || phoneType === undefined) {
					twilioLookupSetup.phoneNumbers(phone).get({
						type: 'carrier'
					}, function (err, number) {
						if (err || _.isEmpty(number)) {
							logger.error("Error on getPhoneType under twilio lookup for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
							callback("Error on getPhoneType under twilio lookup", null);
						} else {
							phoneType = number.carrier.type;
							User.updateOne({"_id": userId},{$set:{phoneCarrierType:phoneType}}, function(err, user1){
                                if(err){
									logger.error("Error at sendOTP update phone type for userID: " + userId + " stack " + JSON.stringify(err));
									callback("Error at sendOTP update phone type", null);
								}else{
									callback(null, phone, phoneType);
								}
							});
						}
					});
				}else{
					callback(null, phone, phoneType);
				}
            },
			function (phone, phoneType, callback) {
				var notificationType = (type)?type:(phoneType === 'mobile')?'text':'voice';
				if(notificationType === 'text') {
					twilioSetup.messages.create({
						body: 'Code to verify your phone number is ' + otp + ' Thank you.',
						to: phone,
						messagingServiceSid: config.twilio.messagingServiceSid
					}, function (err, smsSetup) {
						if (err) {
							logger.error("Error at sendOTP sendVerificationCode_SMS for userID: " + userId + " stack: " + JSON.stringify(err));
							callback("Unable send verification code via SMS!", null);
						} else {
							callback(null, "You will receive verification code via text SMS");
						}
					})
				} else {
						twilioSetup.calls.create({
							to: phone,
							from: config.twilio.number,
							url: config.twilio.voiceURL + otp
						}, function (err, voiceSetup) {
						if (err) {
							logger.error("Error at sendOTP sendVerificationCode_Voice for userID: " + userId + " "+ JSON.stringify(err));
							callback('Unable send verification code via voice call!', null);
						} else {
							callback(null, "You will receive verification code via voice call.");
						}
					})
				}
			}
        ], function (err, result) {
            if (err) {
                res.status(400).json({message: err});
            } else{
				res.status(200).json({message: result});
			}
        })
	},

	disablePushNotify : function(req, res) {
		User.findOneAndUpdate({"_id": req.session.userID}, {$set: {"pushNotify": true}},  function (err, user) {
			if(err){
				logger.error("Error at disablePushNotify user update for userID " + userId + " stack " + JSON.stringify(err));
				res.status(400).json({message: err});
			} else {
				res.status(200).json({message: "Updated successfully"});
			}
		})
	},

	updateTwoFactorDetails : function(req, res){
		var user = '';
		var code = req.body.code;
		var twoFactorEnable = req.body.status;

		if(twoFactorEnable === undefined || twoFactorEnable === '') {
			return res.status(400).send({
				message: 'Status Enable/Disable is required!'
			});
		}

		if((twoFactorEnable) && (code === undefined || code === '')){
			return res.status(400).send({
				message: 'OTP Code is required!'
			});
		}
		async.waterfall([
			function (callback) {
				if(twoFactorEnable) {
					User.findOne({"client.clientID": mongoose.Types.ObjectId(req.session.clientID),"_id": mongoose.Types.ObjectId(req.session.userID)}, {phoneVerificationCode:1},  function (err, user) {
						if(err){
							logger.error("Error at updateTwoFactorDetails find user query for userID " + userId + " stack " + JSON.stringify(err));
							callback('Error at updateTwoFactorDetails find user query', null);
						} else {
							if(!user){
								callback('Unable to process your request. Please contact support!', null);
							} else if(user.phoneVerificationCode === ''){
								callback('Unable to process your request. Please contact support!', null);
							} else if(code !== user.phoneVerificationCode){
								callback('Invalid OTP Code.', null);
							}else{
								callback(null, user);
							}
						}
					})
				}else{
					callback(null, user);
				}
			},
			function (user, callback) {
				User.update({"client.clientID": mongoose.Types.ObjectId(req.session.clientID),"_id": mongoose.Types.ObjectId(req.session.userID)},
					{$set:{phoneVerificationCode:'', hasTwoFactorAuth: twoFactorEnable}},  function (err, user) {
					if(err){
						logger.error("Error at updateTwoFactorDetails update user query for userID " + userId + " stack " + JSON.stringify(err));
						callback('Error at updateTwoFactorDetails', null);
					} else {
						if(!user){
							callback('Unable to process your request. Please contact support!', null);
						}else{
							callback(null, 'Two Factor Authentication updated successfully!');
						}
					}
				})
			}
		], function (err, result) {
			if (err) {
				res.status(400).json({message: err});
			} else{
				res.status(200).json({message: result});
			}
		})
	}
};
