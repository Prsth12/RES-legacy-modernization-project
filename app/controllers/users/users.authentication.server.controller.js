var _ = require('lodash'),
    path = require('path'),
    errorHandler = require('../errors.server.controller'),
    config = require('../../config'),
    mailer = require('../email.server.controller.js'),
    useragreement = require('../useragreement.server.controller.js'),
    mongoose = require('mongoose'),
    passport = require('passport'),
    User = mongoose.model('User'),
    Client = mongoose.model('Client'),
    Plans = mongoose.model('Plan'),
    UserWorkLogHours = mongoose.model('UserWorkLogHours'),
    Role = mongoose.model('Role'),
    uuid = require('node-uuid'),
    async = require("async"),
    emailTemplate = require('email-templates').EmailTemplate,
    templatesDir = path.resolve('./public', 'email_templates'),
    crypto = require('crypto'),
    BTController = require('../payment/braintree.controller'),
    errors = require('../../errors'),
    logger = require('../../logger'),
    auth = require('../../middleware/auth'),
    moment = require('moment'),
    passwordHistory     = require('../passwordhistory'),
    LookupsClient       = require('twilio').LookupsClient,
    twilioLookupSetup   = new LookupsClient(config.twilio.accountSid,  config.twilio.authToken),
    twilioSetup         = require('twilio')(config.twilio.accountSid, config.twilio.authToken);
    ObjectID                = require('mongodb').ObjectID;

module.exports = {

    signup: function (req, res, next) {

        async.waterfall([
            //validate user details
            function (callback) {
                var user = req.body;
                if (user == undefined || user.name == undefined) {
                    logger.error("Invalid user details error for client " + user);
                    callback(new errors.BadRequestError("Invalid user details to signup"));
                }
                var uname = new RegExp("^" + user.email + "$", "i");
                User.findOne({"username": {$regex: uname}}).exec(function (err, doc) {

                    if (err) {
                        logger.error("Error occurred during validate user details for signup" + user.email + " stack" + JSON.stringify(err));
                        callback(new errors.SignupError("Something went wrong!"));
                    } else {
                        if (!_.isEmpty(doc)) {
                            logger.error("User already exists with this email address inside signup- " + user.email);
                            callback(new errors.BadRequestError("User already exists with this email address"));
                        } else {
                            callback(null, user);
                        }
                    }
                });
            },
            /*function (user, callback) {
                twilioLookupSetup.phoneNumbers((user.countryCode || '+1') + user.phone).get({
                    type: 'carrier'
                }, function (err, number) {
                    if(err || _.isEmpty(number)){
                        logger.error('Error occurred at signup under twilio lookup for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                        res.json({"message":"Invalid Phone"});
                    } else {
                        user.pushNotify = true;
                        user.phoneCarrierType = number.carrier.type;
                        callback(null, user);
                    }
                });
            },*/
            //populate plan details for new user
            function (user, callback) {
                var planinfo = {};
                Plans.findById(mongoose.Types.ObjectId(user.planID)).exec(function (err, doc) {
                    if (err || !doc) {
                        logger.error("Error! Not able to recognize chosen plan - " + user.email + "stack " + JSON.stringify(err));
                        callback(new errors.SignupError("Not able to recognize chosen plan!"));
                    } else {

                        planinfo.planID = doc._id;
                        planinfo.originPlanID = doc._id;
                        planinfo.price = doc.price;
                        planinfo.plan = (doc.isFree == true) ? 'freetrial' : 'custom';
                        planinfo.originPlan = doc.isFree == true ? 'freetrial' : 'custom';
                        planinfo.numbParticipants = doc.numbParticipants;
                        planinfo.numOfUsers = 3;
                        planinfo.btPlanID = doc.btPlanID;

                        if (doc.isFree) {
                            var expiryDate = moment().add(14, 'days').toDate();
                            var suspensionDate = expiryDate;
                        } else {
                            var currentDate = new Date();
                            var expiryDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
                            var suspensionDate = moment(expiryDate).add(10, 'days').toDate();
                            var firstBillingDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1, 05, 35, 0);
                        }

                        var terminationDate = moment(expiryDate).add(60, 'days').toDate();

                        planinfo.expiryDate = expiryDate;
                        planinfo.suspensionDate = suspensionDate;
                        planinfo.terminationDate = terminationDate;
                        planinfo.firstBillingDate = firstBillingDate;
                        callback(null, user, planinfo);
                    }
                });
            },

            //save client details
            function (user, plan, callback) {
                var client = new Client(plan);
                client.status = (plan.plan == 'freetrial') ? 'Active' : 'Pending';
                client.clientName = user.companyName;
                client.created = new Date();

                client.save(function (err, savedClient) {
                    if (err || !savedClient) {
                        logger.error("Error occurred during client save for new client " + user.email + " stack : " + JSON.stringify(err));
                        callback(new errors.SignupError("Something went wrong!"));
                    } else {
                        callback(err, user, plan, savedClient);
                    }
                });
            },

            //create role for new user
            function (user, plan, client, callback) {
                // var roleName = (plan.plan === 'freetrial') ? 'superadmin_freetrial' : 'superadmin_custom';
                var roleName = 'superadmin_custom';
                Role.findOne({roleName: roleName}, {roleName: 1, access: 1}, function (err, backupRole) {
                    if (err) {
                        Client.find({_id: mongoose.Types.ObjectId(client._id)}).remove().exec();
                        callback(new errors.SignupError("Can't get role access list from backup collection!"), user);
                    } else {
                        if (backupRole) {
                            var role = new Role({
                                clientID: client._id,
                                roleName: 'SUPERADMIN',
                                roleDesc: 'Organization Super Admin',
                                access: backupRole.access,
                                created: new Date(),
                                createdBy: client._id
                            });

                            role.save(function (err, role) {
                                if (err || !role) {
                                    logger.error("Error occurred during role save for client " + user.email + " stack :" + JSON.stringify(err));
                                    Client.find({_id: mongoose.Types.ObjectId(client._id)}).remove().exec();
                                    callback(new errors.SignupError("Something went wrong!"));
                                } else {
                                    callback(null, user, plan, client, role._id);
                                }
                            });
                        } else {
                            Client.find({_id: mongoose.Types.ObjectId(client._id)}).remove().exec();
                            callback(new errors.SignupError("Can't get role access list from backup collection!"));
                        }
                    }
                });
            },

            //get billing role details for later use.
            function (user, plan, client, roleID, callback) {
                Role.findOne({roleName: 'BILLING'}).exec(function (err, doc) {
                    if (err || !doc) {
                        logger.error("Error occurred during get billing role for client " + user.email + " stack : " + JSON.stringify(err));
                        callback(new errors.SignupError("Something went wrong!"));
                    } else {
                        callback(err, user, plan, client, roleID, doc._id);
                    }
                })
            },

            //Create new admin user for the client
            function (user, plan, client, roleID, billingID, callback) {
                var nonce = user.nonce;
                var temp= moment(new Date()).format('MM/DD/YYYY');
                var user = new User({
                    client: {
                        clientID: client._id,
                        clientName: client.clientName
                    },
                    firstName: user.name.first,
                    lastName: user.name.last,
                    phone: user.phone,
                    email: user.email,
                    username: user.email,
                    password: user.name.first+temp,
                    isAdmin: true,
                    status: 'Inactive',
                    isEmailAddrVerified: true,
                    verificationCode: uuid.v1(),
                    address: user.address
                });

                var rol = (plan.plan == 'custom') ? billingID : roleID;
                user.client.roles.push(rol);
                user.provider = 'local';
                user.displayName = (user.displayName != undefined && user.displayName != "") ? user.displayName : user.firstName + ' ' + user.lastName;
                user.username = user.email;
                // Then save the user
                user.save(function (err, savedUser) {
                    if (err || !savedUser) {
                        logger.error("Error occurred during user save for new client " + user.email + " stack " + JSON.stringify(err));
                        Client.find({_id: mongoose.Types.ObjectId(client._id)}).remove().exec();
                        Role.find({clientID: mongoose.Types.ObjectId(client._id)}).remove().exec();
                        callback(new errors.SignupError("Something went wrong new c!"));
                    } else {
                        /*var mailObj = {};
                        mailObj.firstname = savedUser.firstName;
                        mailObj.lastname = savedUser.lastName;
                        mailObj.accesslink = req.protocol + '://' + config.host + '/users/verify-email/' + savedUser.username + '/' + savedUser.verificationCode;
                        mailObj.toaddress = savedUser.username;
                        mailObj.subject = 'Please verify your email address';
                        mailer.sendEmail("EMAIL_VERIFICATION", mailObj, client._id, savedUser._id);*/
                        //callback(null, nonce, user, plan, client, roleID, billingID, callback);
                        var mailObj = {};
                        mailObj.fromaddress = savedUser.firstName +savedUser.lastName + '<'+savedUser.email+'>';
                        mailObj.name=savedUser.firstName+' '+savedUser.lastName;
                        mailObj.subject = "ReEntry-SignUp";
                        mailObj.organization = savedUser.client.clientName;
                        mailObj.phone = savedUser.phone;
                        mailObj.toaddress = config.mailer.munission_cc;
                        mailObj.email=savedUser.email;
                        mailObj.address1=savedUser.address.address1;
                        mailObj.address2=savedUser.address.address2;
                        mailObj.city=savedUser.address.city;
                        mailObj.zip=savedUser.address.zip;
                        mailer.sendEmail("SIGN_UP",mailObj);
                        res.json({"status":"success","message":"Thank you for contacting us. A team member will be in touch with you shortly"});
                        useragreement.userAgreementPdf(savedUser.client.clientID, savedUser._id, function (err, agreement) {

                        })
                        callback(null, nonce, user, plan, client, roleID, billingID, callback);
                    }
                });
            },

            function (nonce, user, plan, client, roleID, billingID, done) {
                passwordHistory.insertPasswordHistory(user, function (err, history) {
                    if(err){
                        logger.error("User password history tracking initialization failed inside signup " + user._id + " stack" + JSON.stringify(err));
                    } else {
                        logger.error("User password history tracking initialization passed inside signup " + user._id + " stack" + JSON.stringify(err));
                    }
                    done();
                })
                /*if (plan.plan == 'custom') {
                    var user1 = user;
                    user1.nonce = nonce;
                    callback(null, client, user1, plan, roleID);
                } else {
                    var response = {
                        payment: false,
                        emailVerify: true
                    };
                    res.status(200).json(response);
                }*/
            },

            /*    function (client, user, plan, roleID, callback) {
                    //Create New Customer in BT
                    var cust = {
                        id: client._id.toString(),
                        firstName: client.clientName,
                        company: client.clientName,
                        nonce: user.nonce
                    };

                    var response = {
                        payment: true,
                        paymentStatus: "failed",
                        amount: "",
                        emailVerify: true,
                        paymentMessage: ""
                    };

                    BTController.newCustomer(cust, function (err, result) {
                        if (err) {
                            logger.error("BT New Customer error for clientID " + client._id + " stack" + JSON.stringify(err));
                            response.paymentMessage = "Something went wrong in payment gateway!";
                            callback({type: 'custom'}, response);
                        } else {
                            if (result.success) {
                                logger.error("Customer creation result " + JSON.stringify(result));
                                callback(null, client, user, plan, roleID, result.customer, response);
                            } else {
                                response.paymentMessage = "Something went wrong in payment gateway!";
                                callback({type: 'custom'}, response);
                            }
                        }
                    });
                },

                function (client, user, plan, roleID, customer, response, callback) {
                    //Store customer payment method token in client collection
                    var token = '';
                    if (customer.paymentMethods && customer.paymentMethods.length > 0) {
                        token = customer.paymentMethods[0].token;
                    }
                    Client.update({_id: mongoose.Types.ObjectId(client._id)}, {$set: {paymentMethodToken: token}}, function (err, doc) {
                        if (err) {
                            logger.error("Error while storing payment method token for clientID " + client._id + " error " + JSON.stringify(err));
                        }
                    });
                    //Charge customer for remaining days in current month
                    var todayDate = new Date();
                    var today = todayDate.getDate();
                    var lastDate = plan.expiryDate.getDate();
                    var diff = lastDate - today;
                    diff = diff + 1;
                    var dayPrice = plan.price / lastDate;
                    var amount = dayPrice * diff;
                    amount = amount.toFixed(2);
                    response.amount = amount;
                    var trans = {
                        amount: amount,
                        token: token
                    };
                    BTController.newTransaction(trans, function (err, payment) {
                        if (err) {
                            logger.error("New transaction error for clientID " + client._id + " stack" + JSON.stringify(err));
                            callback({type: 'custom'}, response);
                        } else {
                            logger.error("New transaction " + JSON.stringify(payment));
                            var paymentsObj = {};
                            paymentsObj.amount = amount;
                            paymentsObj.createdDate = new Date();
                            paymentsObj.planID = plan.planID;
                            paymentsObj.numbParticipants = plan.numbParticipants;
                            paymentsObj.endDate = client.expiryDate;
                            paymentsObj.type = 'SignUp';
                            paymentsObj.transactionSuccess = payment.success;
                            paymentsObj.transactionMessage = payment.message;
                            paymentsObj.method = payment.paymentInstrumentType;
                            paymentsObj.billingPeriodStart = todayDate;
                            paymentsObj.billingPeriodEnd = plan.expiryDate;


                            var clientName = user.client.clientName;
                            var mailObj = {};
                            mailObj.firstname = user.firstName;
                            mailObj.lastname = user.lastName;
                            mailObj.toaddress = user.email;
                            mailObj.accesslink = 'http://' + config.host;
                            var clientStatus = 'Pending';

                            if (payment.success) {
                                clientStatus = 'Active';
                                paymentsObj.paymentID = payment.transaction.id;
                                paymentsObj.state = payment.transaction.status;
                                mailObj.subject = 'Transaction Completed';
                                mailObj.content = 'Thank you! Your payment for ' + clientName + ' processed successfully.';
                                response.paymentStatus = 'success';
                            } else {
                                paymentsObj.transactionMessage = payment.message;
                                mailObj.subject = 'Transaction failed';
                                mailObj.content = 'We notice that your last payment towards reentry software for ' + clientName + ' was failed. We request you to try again by logging in to your account or contact support if it persists.';
                                response.paymentStatus = 'failed';
                                response.paymentMessage = payment.message;
                            }
                            mailer.sendEmail("PAYMENT_STATUS", mailObj);

                            Client.update({_id: mongoose.Types.ObjectId(client._id)}, {
                                $set: {status: clientStatus},
                                $push: {"payments": paymentsObj}
                            }, function (err, doc) {
                                if (err) {
                                    logger.error("Error while storing payment object for clientID " + client._id + " error " + JSON.stringify(err));
                                }
                            });
                            if (payment.success) {
                                callback(null, client, plan, roleID, customer, response);
                            } else {
                                callback({type: 'custom'}, response);
                            }
                        }
                    });

                },
                function (client, plan, roleID, customer, response, callback) {
                    //Create Subscription
                    var token = '';
                    if (customer.paymentMethods && customer.paymentMethods.length > 0) {
                        token = customer.paymentMethods[0].token;
                    }
                    var data = {
                        token: token,
                        planId: plan.btPlanID,
                        firstBillingDate: plan.firstBillingDate
                    };

                    BTController.newSubscription(data, function (err, result) {
                        if (err) {
                            logger.error("Subscription error for clientID " + client._id + " stack" + JSON.stringify(err));
                        } else {
                            if (result.success) {
                                Client.update({_id: mongoose.Types.ObjectId(client._id)}, {$set: {subscriptionID: result.subscription.id}}, function (err, doc) {
                                    if (err) {
                                        logger.error("Error while storing subscription ID for clientID " + client._id + " error " + JSON.stringify(err));
                                    }
                                });
                            } else {
                                logger.error("Subscription failed for clientID " + client._id + " stack " + JSON.stringify(result));
                            }
                        }
                    });

                    //Update user role to super admin
                    User.findOneAndUpdate({
                        "client.clientID": mongoose.Types.ObjectId(client._id),
                        "isAdmin": true
                    }, {$set: {"client.roles": [roleID]}}, {new: true}, function (err, user) {
                        if (err) {
                            logger.error("Error while updating user role for clientID " + client._id + " error " + JSON.stringify(err));
                        }
                    });
                   /!* callback({type: 'custom'}, response);*!/
                }*/
        ], function (err, response) {
            if (err) {
                if (err.type === 'custom') {
                    res.status(200).json(response);
                } else {
                    res.status(400).json({type: err.errorType, message: err.message});
                }
            } else {
                res.status(200).json(response);
            }

        });
    },

    signin: function (req, res, next) {
        var today = new Date();
        async.waterfall([
            function (callback) {
                if(req.body.clientID && req.body.password == ''){
                    if (!req.fireManLoginAuthorized) {
                        return res.status(401).json({message: 'Fireman login requires an authenticated application administrator.'});
                    }
                    if (!req.body.userID || !mongoose.Types.ObjectId.isValid(req.body.userID)) {
                        return res.status(400).json({message: 'Invalid fireman target account.'});
                    }
                    req.fireManActorID = req.session.userID;
                    User.findOne({
                        _id: mongoose.Types.ObjectId(req.body.userID),
                        "client.clientID": req.body.clientID,
                        isAdmin: true
                    }, function (err, user) {
                        if(user){
                            user.hasTwoFactorAuth = false;
                            user.fireMan = true;
                            callback(null, user);
                        } else {
                            logger.error("Login fireman error for target user " + req.body.userID + " error " + JSON.stringify(err));
                            res.status(err ? 500 : 404).json({message: 'Unable to find the selected fireman account.'});
                        }
                    });
                } else {
                    passport.authenticate('local', function (err, user, info) {
                        if (err || !user) {
                            logger.error("Login error for user " + req.body.username + " info " + JSON.stringify(info) + " error " + JSON.stringify(err));
                            res.status(400).json(info);
                        } else {
                            user.fireMan = false;
                            if (user.hasTwoFactorAuth && req.session) {
                                if (req.user && typeof req.logout === 'function') {
                                    req.logout();
                                }
                                req.session.regenerate(function (sessionErr) {
                                    if (sessionErr) {
                                        logger.error('Unable to reset existing session before two-factor authentication for user ' +
                                            req.body.username + ' stack ' + JSON.stringify(sessionErr));
                                        callback({message: 'Unable to start a secure login session. Please try again.'}, null);
                                    } else {
                                        callback(null, user);
                                    }
                                });
                            } else {
                                callback(null, user);
                            }
                        }
                    })(req, res, next);
                }
            },
            function (user, callback) {
                if (!user.hasTwoFactorAuth) {
                    //if 2FA is disabled, then apply simple login mechanism
                    signinCallback(req, res, user, function (err, data) {
                        if (err) {
                            callback(err, null);
                        }
                    });
                } else if (user.recoverToken && (user.recoverToken.tokenExpiry > new Date())) {
                    //No need to generate the verification code
                    crypto.randomBytes(20, function (err, buffer) {
                        var two_factor_info = {
                            verificationToken: buffer.toString('hex'),
                            verificationExpiry: new Date().setMinutes(today.getMinutes() + 5)
                        };
                        if (err) {
                            logger.error("signin user error under code reuse for user " + req.body.username + " info " + JSON.stringify(info) + " error " + JSON.stringify(err));
                            callback(err, null);
                        } else {
                            updateUser({_id: user._id}, {$set: {
                                "twoFactorAuth.verificationToken": two_factor_info.verificationToken,
                                "twoFactorAuth.verificationExpiry": two_factor_info.verificationExpiry}
                            }, function (err, updatedUser) {
                                if (err) {
                                    callback(err, null);
                                } else {
                                    res.status(200).json({
                                        "Type_Of_Auth": "2FA",
                                        "verificationToken": two_factor_info.verificationToken,
                                        "phone_SMS": (user.countryCode || '+1') + (user.phone.replace(/^.{7}/, '-XXX-XXX')),
                                        "message": "Please enter the verification code."
                                    })
                                }
                            })
                        }
                    });
                } else {
                    //Send a verification code to user
                    sendVerificationCode(user, false, false, function (err, verificationInfo) {
                        if (err) {
                            callback(err, null);
                        } else {
                            res.status(200).json({
                                "Type_Of_Auth": "2FA",
                                "verificationToken": verificationInfo.verificationToken,
                                "phone_SMS": (user.countryCode || '+1') + (user.phone.replace(/^.{7}/, '-XXX-XXX')),
                                "message": verificationInfo.message
                            })
                        }
                    })
                }
            }
        ], function (err) {
            if (err) {
                logger.error("Error at user login " + JSON.stringify(err));
                res.status(400).json({"message": (err.message)?err.message:"Internal system error. Please contact support!"});
            }
        });
    },

    signInVerification: function (req, res) {
        var today = new Date();
        async.waterfall([
            function (callback) {
                User.find({
                    "username": req.body.username,
                    "twoFactorAuth.verificationCode": req.body.verificationCode,
                    "twoFactorAuth.verificationToken": req.body.token,
                    "twoFactorAuth.verificationExpiry": {$gt: today}
                }, function (err, user) {
                    if (err) {
                        logger.error("Error occurred at signInVerification find query, token: " + req.body.token + " stack: " + JSON.stringify(err));
                        callback({message:"Something went wrong please try again!"});
                    } else {
                        if(_.isEmpty(user) || (user.length > 1)) {
                            callback({message:"Invalid credentials. Please try again!"});
                        } else {
                            callback(null, user[0]);
                        }
                    }
                });
            },
            function (user, callback) {
                signinCallback(req, res, user, function (err, signin) {
                    callback(err, signin);
                });
            }
        ], function (err, loginUser) {
            if (err) {
                res.status(400).json(err);
            } else {
                res.status(200).json(loginUser);
            }
        });
    },

    resendVerificationCode: function (req, res) {
        var todayDate = new Date();
        async.waterfall([
            function (callback) {
                User.find({
                    "username": req.body.username,
                    "twoFactorAuth.verificationToken": req.body.token,
                    "twoFactorAuth.verificationExpiry": {$gt: todayDate}
                }, function (err, user) {
                    if (err || _.isEmpty(user) || (user.length > 1)) {
                        logger.error("Error occurred at resendVerificationCode under user find query, token: " + req.body.token + " stack: " + JSON.stringify(err));
                        return res.status(403).json({"message": "Invalid credentials, Please try again"});
                    } else {
                        callback(null, user[0]);
                    }
                });
            },
            function (user, callback) {
                //To resend the sets the "hasResend" flag otherwise set it as false.
                sendVerificationCode(user, true, req.body.contactType, function (err, verificationInfo) {
                    if (err) {
                        callback(err, null);
                    } else {
                        res.status(200).json({
                            "Type_Of_Auth": "2FA",
                            "verificationToken": verificationInfo.verificationToken,
                            "phone_SMS": (user.countryCode || '+1') + (user.phone.replace(/^.{7}/, '-XXX-XXX')),
                            "message": verificationInfo.message
                        })
                    }
                })
            }
        ], function (err, result) {
            if (err) {
                logger.error("Error occurred at resendVerificationCode final err token: " + req.body.token + " stack: " + JSON.stringify(err));
                res.status(400).json({"message": "Internal system error. Please contact support!"});
            }
        });
    },

    resetVerificationCode: function (req, res) {
        var todayDate = new Date();
        async.waterfall([
            function (callback) {
                User.find({
                    _id: req.session.userID, "client.clientID": req.session.clientID
                }, function (err, user) {
                    if (err || _.isEmpty(user) || (user.length > 1)) {
                        logger.error("Error occurred at resetVerificationCode under user find query, token: " + req.body.token + " stack: " + JSON.stringify(err));
                        return res.status(403).json({"message": "Invalid credentials, Please try again"});
                    } else {
                        callback(null, user[0]);
                    }
                });
            },
            function (user, callback) {
                //To resend the sets the "hasResend" flag otherwise set it as false.
                sendVerificationCode(user, false, req.body.contactType, function (err, verificationInfo) {
                    if (err) {
                        callback(err, null);
                    } else {
                        res.status(200).json({
                            "message": "Verification code reset successfully"
                        })
                    }
                })
            }
        ], function (err, result) {
            if (err) {
                logger.error("Error occurred at resetVerificationCode final err token: " + req.body.token + " stack: " + JSON.stringify(err));
                res.status(400).json({"message": "Internal system error. Please contact support!"});
            }
        });
    },

    verifyEmailAddress: function (req, res, next) {
        var username = req.params.username;
        var key = req.params.key;

        async.waterfall([
            function (done) {
                User.findOne({"username": username}, function (err, user) {

                    if (err) {
                        logger.error("verifyEmailAddress method find user for user " + username + " stack " + JSON.stringify(err));
                        done(err, user);
                    }

                    if (!user) {
                        done(new errors.NotFoundError('user not found'), user);
                    }

                    done(null, user.verificationCode);

                });
            },
            function (code, done) {
                if (code) {
                    if (code === key) {
                        User.update({"username": username}, {"isEmailAddrVerified": true}, function (err, usr) {
                            done(err, 'EMIL_VERIFIED');
                        });
                    } else {
                        done(null, 'EMIL_NOT_VERIFIED');
                    }
                } else {
                    done(null, 'USER_NOT_FOUND');
                }
            },
            function (message) {
                var url = 'http://' + config.host + '/#/emil_verify_response/' + message;
                res.writeHead(301,
                    {Location: url}
                );
                res.end();
            }
        ], function (err) {
            if (err) {
                logger.error("verifyEmailAddress method error for user " + req.params.username + " stack " + JSON.stringify(err));
                var url = 'http://' + config.host + '/#/emil_verify_response/VERIFY_ERR';
                res.writeHead(301,
                    {Location: url}
                );
                res.end();
            }
        });

    },

    verifyEmailAddressAndResetPass: function (req, res) {

        var username = req.params.username;
        var key = req.params.key;

        async.waterfall([
            function (done) {
                User.findOne({"username": username, "verificationCode": key}, function (err, user) {

                    if (err || !user) {
                        var url = 'http://' + config.host + '/#/validate_fp_token/invalid';
                        res.writeHead(301,{Location: url});
                        res.end();
                    }
                    done(null, user.verificationCode);
                });
            },
            function (verificationCode, done) {
                crypto.randomBytes(20, function (err, buffer) {
                    var token = buffer.toString('hex');
                    done(err, verificationCode, token);
                });
            },
            function (verificationCode, token, done) {
                if (verificationCode === key) {
                    User.findOneAndUpdate({"username": username}, {$set: { "isEmailAddrVerified": true, "resetPasswordToken": token, "resetPasswordExpires": Date.now() + 3600000}}, function (err, user) {
                        done(err, token, user);
                    });
                } else {
                    done(null, token, user);
                }
            },
            /*function (message, token, done) {
                User.findOne({
                    username: username
                }, '-salt -password', function (err, user) {
                    if (err) {
                        done(err, token, user);
                    } else {
                        user.resetPasswordToken = token;
                        user.resetPasswordExpires = Date.now() + 3600000; // 1 hour
                        user.save(function (err) {
                            done(err, token, user);
                        });
                    }
                });
            },*/
            function (token, user, done) {
                var url = 'http://' + config.host + '/#/validate_fp_token/' + token;
                res.writeHead(301,
                    {Location: url}
                );
                res.end();
            }
        ], function (err) {
            var url = 'http://' + config.host + '/#/validate_fp_token/ERR';
            res.writeHead(301,
                {Location: url}
            );
            res.end();
        });
    },

    signout: function (req, res) {
        var sessionUserID = req.session && req.session.userID,
            isFireMan = req.session && req.session.fireMan;

        if (sessionUserID && !isFireMan) {
            recordLogoutWork(sessionUserID);
        }

        if (req.user && typeof req.logout === 'function') {
            req.logout();
        }

        var completeLogout = function (err) {
            if (err) {
                logger.error('Unable to destroy session during signout for user ' + sessionUserID +
                    ' stack ' + JSON.stringify(err));
            }
            res.status(200).json({"message": "logout success"});
        };

        if (req.session && typeof req.session.destroy === 'function') {
            req.session.destroy(completeLogout);
        } else {
            completeLogout();
        }
    },

    resendVerificationEmail: function (req, res) {
        var userObj = new User(req.body);
        userObj.verificationCode = uuid.v1();

        User.findOne({"username": userObj.username}, function (err, user) {
            if (err) {
                logger.error("Error occurred on resendVerificationEmail user find for user " + userObj.username + " stack " + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {

                userObj.firstname = user.firstName;
                userObj.lastname = user.lastName;
                User.findOneAndUpdate({"username": userObj.username}, {"verificationCode": userObj.verificationCode}, function (err, user) {
                    if (err) {
                        logger.error("Error occurred on resendVerificationEmail user update for user " + userObj.username + " stack " + JSON.stringify(err));
                        return res.status(400).send({
                            message: errorHandler.getErrorMessage(err)
                        });
                    } else {
                        userObj.accesslink = req.protocol + '://' + config.host + '/users/verify-email/' + userObj.username + '/' + userObj.verificationCode;
                        userObj.toaddress = userObj.username;
                        userObj.subject = 'Please verify your email address, Resent email';
                        mailer.sendEmail("EMAIL_VERIFICATION", userObj, user.client.clientID, user._id);
                        res.status(200).json({"message": "Resend email success"});
                    }
                });

            }
        });
    },

    /**
     * Get release counter for logged in user
     * @param request
     * @param response
     */
    updateReleaseCounter: function (request, response) {
        User.updateOne({'_id':mongoose.Types.ObjectId(request.session.userID),'client.clientID': mongoose.Types.ObjectId(request.session.clientID), 'status': 'Active'},{$set:{'releaseCounter' : 0}}, function (error, user){
            if(error) {
                response.status(500).json({'status':'error','message':'User is not available'});
            } else {
                response.status(200).json({"success": 'Reset release counter for logged in user'});
            }
        });
    },
    updateTaskNotificationCount: function (request, response) {
        User.updateOne({'_id':mongoose.Types.ObjectId(request.session.userID),'client.clientID': mongoose.Types.ObjectId(request.session.clientID), 'status': 'Active'},{$set:{'taskNotificationCount' : 0}}, function (error, user){
            if(error) {
                response.status(500).json({'status':'error','message':'User is not available'});
            } else {
                response.status(200).json({"success": 'Reset Notification count for logged in user'});
            }
        });
    }
}


function recordLogoutWork(userID) {
    User.findOne({_id: userID}).exec(function (err, user) {
        if (err || !user) {
            logger.error('signout work log error for user ' + userID + ' stack ' + JSON.stringify(err));
            return;
        }

        if (!user.lastLoginDate) {
            return;
        }

        var userWorkLogHours = new UserWorkLogHours(),
            start = user.lastLoginDate,
            end = new Date(),
            firstDayLogout = new Date(start),
            secondDayLogout = new Date(end),
            ids = [new ObjectID(), new ObjectID()],
            loginTime,
            logoutTime;

        firstDayLogout.setHours(23, 59, 0, 0);
        secondDayLogout.setHours(0, 0, 0, 0);
        loginTime = [start, secondDayLogout];
        logoutTime = [firstDayLogout, end];

        if (start.getDate() < end.getDate()) {
            var items = ids.map(function (id, index) {
                var diffMs = Math.abs(loginTime[index] - logoutTime[index]);
                return {
                    id: id,
                    userID: user._id,
                    clientID: user.client.clientID,
                    loginTime: loginTime[index],
                    logoutTime: logoutTime[index],
                    created: logoutTime[index],
                    time_Spent: Math.ceil((diffMs / 1000) / 60)
                };
            });

            UserWorkLogHours.insertMany(items, function (insertErr) {
                if (insertErr) {
                    logger.error('Error during UserWorkLogHours insertmany function in signout ClientID- ' +
                        user.client.clientID + ' and UserID- ' + user._id + ' Stack' + JSON.stringify(insertErr));
                }
            });
        } else {
            userWorkLogHours._id = new ObjectID();
            userWorkLogHours.userID = user._id;
            userWorkLogHours.clientID = user.client.clientID;
            userWorkLogHours.loginTime = start;
            userWorkLogHours.logoutTime = end;
            userWorkLogHours.created = end;
            userWorkLogHours.time_Spent = Math.ceil((Math.abs(start - end) / 1000) / 60);
            userWorkLogHours.save();
        }
    });
}


var loginUser = function (req, user, callback) {

    user.password = undefined;
    user.salt = undefined;
    user.photo = undefined;
    var fireManActorID = req.fireManActorID;

    req.session.regenerate(function (regenerateErr) {
        if (regenerateErr) {
            logger.error('Unable to regenerate login session for user ' + req.body.username +
                ' stack ' + JSON.stringify(regenerateErr));
            return callback({message: 'Unable to start a secure login session. Please try again.'}, null);
        }

        req.login(user, function (loginErr) {
            if (loginErr) {
                logger.error("Error occurred during loginUser function for user " + req.body.username +
                    " stack " + JSON.stringify(loginErr));
                return callback({message:"Something went wrong. Please contact support!"}, null);
            }

            var abortLoginSession = function (message) {
                if (typeof req.logout === 'function') {
                    req.logout();
                }
                if (req.session && typeof req.session.destroy === 'function') {
                    return req.session.destroy(function () {
                        callback({message: message}, null);
                    });
                }
                callback({message: message}, null);
            };

            // Passport 0.4 does not regenerate sessions automatically. Keep the
            // serialized user on the newly-created session before it is saved.
            req.session.passport = req.session.passport || {};
            req.session.passport.user = user._id;
            req.session.userID = user._id;
            req.session.email = user.email;
            req.session.clientID = user.client.clientID;
            req.session.roleID = user.client.roles;
            req.session.isAdmin = user.isAdmin;
            req.session.fireMan = user.fireMan || false;
            req.session.fireManActorID = fireManActorID;
            req.session.authNonce = uuid.v4();

            if (user.isAdmin == false && user.fireMan != true) {
                req.session.availableRegion = user.regions;
                req.session.choosedRegion = ['All'];
            }

            req.session.federalValidation = req.session.clientID == "6037eaf89a349d3909bbe1e6" ||
                req.session.clientID == "587496a8ee620ce44df30673";
            req.session.ClientNumbRefID = req.session.clientID == "63113b33ffa38d02707b83de" ||
                req.session.clientID == "5f92b39cf3671313fac4b906";

            Role.find({_id: {$in: user.client.roles}}, {_id: 0, access: 1}, function (roleErr, rols) {
                if (roleErr || !rols || !rols.length) {
                    logger.error("Error occurred during loginUser function for user " + req.body.username +
                        " stack " + JSON.stringify(roleErr));
                    return abortLoginSession("Unable to get roles. Please contact administrator!");
                }

                var roleArr = [];
                _.each(rols, function (role) {
                    roleArr = _.union(roleArr, role.access);
                });
                req.session.rols = _.uniq(roleArr);

                req.session.save(function (saveErr) {
                    if (saveErr) {
                        logger.error('Unable to save login session for user ' + req.body.username +
                            ' stack ' + JSON.stringify(saveErr));
                        return abortLoginSession('Unable to save login session. Please try again.');
                    }

                    var token;
                    try {
                        token = auth.createToken(user, req.session.authNonce);
                    } catch (tokenErr) {
                        logger.error('Unable to create login token for user ' + req.body.username +
                            ' stack ' + JSON.stringify(tokenErr));
                        return abortLoginSession('Unable to create login token. Please try again.');
                    }
                    callback(null, {"token": token, "user": user});
                });
            });
        });
    });
};

var setBillingRole = function (user, client, callback) {

    Role.findOne({roleName: 'BILLING'}).exec(function (err, doc) {
        if (err || !doc) {
            logger.error("Error occurred in setBillingRole " + user.email + " stack : " + JSON.stringify(err));
            callback(err, false);
        } else {
            if (user.client.roles.indexOf(doc._id) < 0) {
                user.client.roles = [doc._id];
                user.noHash = 1;
                user.save(function (err) {
                    if (err) {
                        logger.error("Error occurred during signin user role update from superadmin to billing for user " + user.username + " stack " + JSON.stringify(err));
                        callback(err, false);
                    } else {
                        callback(null, true);
                    }
                });
            } else {
                callback(null, true);
            }
        }
    })
}


var deactivateUserAccount = function (client, callback) {
    Client.update({'_id': mongoose.Types.ObjectId(client._id)}, {$set: {"status": "Inactive"}}, function (err, cli) {
        if (err) {
            logger.error("Error occurred during signin - update client status to inactive " + client._id + " stack " + JSON.stringify(err));
            callback(err, false);
        } else {
            callback(null, true);
        }
    });

};

function signinCallback(req, res, user, callback) {
    var today = moment().startOf('day').toDate();
    async.waterfall([
        function (callback) {
            Client.findById(mongoose.Types.ObjectId(user.client.clientID), {
                expiryDate: 1,
                suspensionDate: 1,
                terminationDate: 1,
                status: 1,
                plan: 1
                /* created:1*/
            }, function (err, client) {
                if (err) {
                    logger.error("Error occurred during signin client find for user " + req.body.username + " stack " + JSON.stringify(err));
                    res.status(400).json({message: "Something went wrong. please try again!"});
                } else {
                    if (client.status === 'Active' || client.status === 'Pending' || user.fireMan) {
                        client.expiryDate = moment((client.expiryDate.toISOString().slice(0, 10))).startOf('day').toDate();
                        callback(null, user, client);
                    } else {
                        // res.status(400).json({"message": "Your account has been deactivated. If you need help, please contact Munission Reentry Support at  support@munission.co or call 787-417-9096"});
                        if (user.isAdmin == true) {
                            res.status(400).json({"message": "Your account is suspended for non-payment. Please contact support@munission.co or call 787-417-9096 to reactivate your account."});
                        } else {
                            res.status(400).json({"message": "You are unable to access your account at this time. Please contact your administrator."});
                        }
                    }
                }
            });
        },

        function (user, client, callback) {
            if (today <= client.expiryDate || user.fireMan) {
                loginUser(req, user, function (err, loginUser) {
                    if (err || !loginUser) {
                        res.status(400).json({message: "Unable to login. please try again later!"});
                    } else {
                        loginUser.plan = client.plan;
                        /*if (today < client.expiryDate) {
                            loginUser.state = 'active';
                            loginUser.suspensionDate = '';
                        } else if ((client.expiryDate < today) && (today <= client.suspensionDate)) {
                            loginUser.state = 'suspension';
                            loginUser.suspensionDate = client.suspensionDate;
                        }*/
                        res.status(200).json(loginUser);
                    }
                });
            } else {
                callback(null, user, client);
            }
        },

        /*function (user, client, callback) {
            if ((client.suspensionDate < today) && (today <= client.terminationDate)) {
                if (user.isAdmin == true) {
                    setBillingRole(user, client, function (err, success) {
                        if (err || !success) {
                            res.status(400).json({"message": "Internal system error. Please contact support!"});
                        } else {
                            loginUser(req, user, function (err, loginUser) {
                                if (err || !loginUser) {
                                    res.status(400).json({message: "Unable to login. please try again later!"});
                                } else {
                                    loginUser.plan = client.plan;
                                    loginUser.state = 'suspended';
                                    loginUser.suspensionDate = '';
                                    res.status(200).json(loginUser);
                                }
                            });
                        }
                    });
                } else {
                    res.status(400).json({"message": "You are unable to access your account at this time. Please contact your administrator."});
                }
            } else {
                callback(null, user, client);
            }
        },*/

        function (user, client, callback) {
            if (client.expiryDate < today) {
                deactivateUserAccount(client, function (err, success) {
                    // res.status(400).json({"message": "Your account has been deactivated. If you need help, please contact Reentry Support at  support@munission.co or call 787-417-9096"});
                    if (user.isAdmin == true) {
                        res.status(400).json({"message": "Your account is suspended for non-payment. Please contact support@munission.co or call 787-417-9096 to reactivate your account."});
                    } else {
                        res.status(400).json({"message": "You are unable to access your account at this time. Please contact your administrator."});
                    }
                });
            } else {
                logger.error("Unknown error occurred during user login");
                res.status(400).json({"message": "Internal system error. Please contact support!"});
            }
        }
    ], function (err, data) {
        callback(err, data);
    })
};

function sendVerificationCode(user, hasResend, contactType, callback) {
    var todayDate = new Date();
    async.waterfall([
        function (callback) {
            if (!_.isEmpty(user)) {
                var recoverToken = {};
                if(config.twilio.expiryMetrics == 'Weak'){
                    recoverToken.tokenExpiry = new Date().setDate(todayDate.getDate() + (config.twilio.expirySize * 7));
                } else if(config.twilio.expiryMetrics == 'Day'){
                    recoverToken.tokenExpiry =  new Date().setDate(todayDate.getDate() + config.twilio.expirySize );
                } else if(config.twilio.expiryMetrics == 'Hour'){
                    recoverToken.tokenExpiry = new Date().setHours(todayDate.getHours() + config.twilio.expirySize);
                } else {
                    recoverToken.tokenExpiry = new Date().setMinutes(todayDate.getMinutes() + config.twilio.expirySize);
                }
                if(hasResend){
                    var two_factor_info = {
                        verificationCode: Math.floor(100000 + Math.random() * 900000),
                        verificationToken: user.twoFactorAuth.verificationToken,
                        verificationExpiry: new Date().setMinutes(todayDate.getMinutes() + 6)
                    };
                    callback(null, user, two_factor_info, recoverToken);
                } else {
                    crypto.randomBytes(20, function (err, buffer) {
                        var two_factor_info = {
                            verificationCode: Math.floor(100000 + Math.random() * 900000),
                            verificationToken: buffer.toString('hex'),
                            verificationExpiry: new Date().setMinutes(todayDate.getMinutes() + 6)
                        };
                        callback(err, user, two_factor_info, recoverToken);
                    });
                }
            } else {
               callback('ID_NOT_FOUND', null)
            }
        },
        function (user, two_factor_info, recoverToken, callback) {
            if(contactType === 'SMS' || (user.phoneCarrierType === 'mobile' && !contactType)){
                sendVerificationCode_SMS(two_factor_info.verificationCode, ((user.countryCode || '+1') + user.phone), function (err, smsSetup) {
                    if (err) {
                        logger.error("Error occurred at signin under sendVerificationCode_SMS: user: " + user._id + " stack: " + JSON.stringify(err));
                        callback(err, null);
                    } else {
                        two_factor_info.sid = smsSetup.sid;
                        two_factor_info.message = "Your SMS Verification code sent successfully, Please enter it to login. Note: It is valid for 5mins only.";
                        callback(null, user, two_factor_info, recoverToken);
                    }
                })
            } else {
                sendVerificationCode_Voice(two_factor_info.verificationCode, ((user.countryCode || '+1') + user.phone), function (err, voiceSetup) {
                    if (err) {
                        logger.error("Error occurred at signin under sendVerificationCode_Voice: user: " + user._id + " stack: " + JSON.stringify(err));
                        callback(err, null);
                    } else {
                        two_factor_info.sid = voiceSetup.sid;
                        two_factor_info.message = "Your Verification code call initiated, Please enter it to login. Note: It is valid for 5mins only.";
                        callback(null, user, two_factor_info, recoverToken);
                    }
                })
            }
        },
        function (user, two_factor_info, recoverToken, callback) {
            updateUser({ _id: user._id}, { $set: { twoFactorAuth: two_factor_info, recoverToken: recoverToken}}, function (err, updatedUser) {
                callback(err, two_factor_info);
            })
        }
    ], function (err, result) {
        callback(err, result);
    })
}

function sendVerificationCode_SMS(code, phone, callback) {
    twilioSetup.messages.create({
        body: code + '\nUse this code for ReEntry login',
        to: phone,  // receiver number for each user
        //to: '+919445516126',  // receiver number
        //from: config.twilio.number // From a valid Twilio number - sender
        messagingServiceSid: config.twilio.messagingServiceSid // From a valid Twilio message service - it fetch the (sender)from number automatically with some features
    }, function (err, smsSetup) {
        callback(err, smsSetup)
    })
}

function sendVerificationCode_Voice(code, phone, callback) {
    var params = {
        to: phone,
        from: config.twilio.number, // Your twilio phone number
        url: config.twilio.voiceURL + code // full URL of /twiml route on your server
        //url: config.twilio.voiceURL + urlVcode // full URL of /twiml route on your server
    };
    twilioSetup.makeCall(params, function (err, voiceSetup) {
        callback(err, voiceSetup);
    });
}

function updateUser(cond, updateInfo, callback) {
    User.findOneAndUpdate(cond, updateInfo, function (err, updatedUser) {
        callback(err, updatedUser)
    })
}
