var _                   = require('lodash'),
    path                = require('path'),
    errorHandler        = require('../errors.server.controller.js'),
    mongoose            = require('mongoose'),
    uuid                = require('node-uuid'),
    mailer              = require('../email.server.controller.js'),
    User                = mongoose.model('User'),
    Client              = mongoose.model('Client'),
    Plan                = mongoose.model('Plan'),
    Participant         = mongoose.model('Participant'),
    Initiative          = mongoose.model('Initiative'),
    Caseplan            = mongoose.model('Caseplan'),
    ImportantDates      = mongoose.model('ImportantDates'),
    async               = require("async"),
    randomstring        = require("randomstring"),
    //templatesDir        = path.resolve('./public','email_templates'),
    BTController        = require('../payment/braintree.controller'),
    config              = require('../../config'),
    logger              = require('../../logger'),
    errors              = require('../../errors'),
    moment              = require('moment'),
    EmailTemplate 		= require('email-templates').EmailTemplate,
    templatesDir 		= path.resolve('./public','report_templates'),
    pdf                 = require('html-pdf'),
    passwordHistory     = require('../passwordhistory'),
    LookupsClient       = require('twilio').LookupsClient,
    useragreement       = require('../useragreement.server.controller.js'),
    twilioLookupSetup   = new LookupsClient(config.twilio.accountSid,  config.twilio.authToken),
    Role                = mongoose.model('Role'),
    InvoiceHistory      = mongoose.model('InvoiceHistory'),
    NonAccountUser       = mongoose.model('NonAccountUser'),
    crypto 				= require('crypto'),
    Settings 			= mongoose.model('Settings');
    UserWorkLogHours 			= mongoose.model('UserWorkLogHours');

module.exports = {

    createNewUser : function (req, res) {
        // For security measurement we remove the roles from the req.body object
        delete req.body.roles;

        if (req.body.user == undefined || req.body.user.name == undefined) {
            return res.status(400).send("Invalid User details to register");
        }

        async.waterfall([
            function (userExist) {
                var uname = new RegExp("^"+req.body.user.email+"$", "i");
                User.findOne({"username": { $regex: uname}}).exec(function (err, doc) {
                    if (err) {
                        logger.error("Error occurred during find existsing user inside forgot password" + req.body.user.email + " stack" + JSON.stringify(err));
                        userExist(err, null);
                    } else {
                        if (!_.isEmpty(doc)) {
                            logger.error("User already exists with this email address inside forgot password- " + req.body.user.email);
                            res.json({"message":"Already exists"});
                        } else {
                            userExist(null, doc);
                        }
                    }
                });
            },
            function (user, done) {
                Client.findById(req.session.clientID,function(err, client){
                    if(err){
                        logger.error('Error occurred at createNewUser first waterfall function for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                        return res.status(400).send({
                            message: errorHandler.getErrorMessage(err)
                        });
                    }else{
                        done(err, client);
                    }
                });
            },
            /*function (client, callback) {
                twilioLookupSetup.phoneNumbers((req.body.countryCode || '+1') + req.body.user.phone).get({
                    type: 'carrier'
                }, function (err, number) {
                    if(err || _.isEmpty(number)){
                        logger.error('Error occurred at createNewUser under twilio lookup for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                        res.json({"message":"Invalid Phone"});
                    } else {
                        callback(null, client, number);
                    }
                });
            },*/
            // function (client, number, callback) {
            function (client, callback) {
                var pass = randomstring.generate({
                    length: 12,
                    charset: 'alphabetic'
                });

                var user = new User({
                    client: {
                        clientID: client._id,
                        clientName: client.clientName,
                        roles: req.body.user.roles
                    },
                    firstName: req.body.user.name.first,
                    lastName: req.body.user.name.last,
                    phone: req.body.user.phone,
                    //Phone carrier type:
                    pushNotify: true,
                    phoneCarrierType: null,
                    email: req.body.user.email,
                    address1: req.body.user.address1,
                    address2: req.body.user.address2,
                    city: req.body.user.city,
                    state: req.body.user.state,
                    zip: req.body.user.zip,
                    password: pass,
                    isAdmin: false,
                    status: 'Active',
                    isEmailAddrVerified: false,
                    verificationCode: uuid.v1(),
                    created : new Date(),
                    createdBy : req.session.userID,
                    regions : req.body.user.regions
                    /*regions : req.body.user.regions.map(function (region) {
                        return region._id;
                    })*/
                });
                user.provider = 'local';
                user.displayName = (user.displayName != undefined && user.displayName != "") ? user.displayName : user.firstName + ' ' + user.lastName;
                user.username = user.email;
                // Then save the user
                user.save(function (err) {
                    if (err) {
                        logger.error('Error occurred at createNewUser second waterfall function for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                        if ((err.code == 11000) ||(err.code == 11001)) {
                            var temp = err.message.substring(err.message.lastIndexOf(':') + 1, err.message.lastIndexOf('}')) ;
                            res.json({"message":"Already exists"});
                        } else{
                            return res.status(400).send({
                                message: errorHandler.getErrorMessage(err)
                            });
                        }
                    } else {
                        var mailObj = {};
                        mailObj.firstname = user.firstName;
                        mailObj.lastname = user.lastName;
                        mailObj.accesslink = req.protocol + '://' + config.host + '/users/verify-email-reset-pass/' + user.username + '/' + user.verificationCode;
                        mailObj.toaddress = user.username;
                        mailObj.subject = 'Please verify your email address';
                        mailer.sendEmail("EMAIL_VERIFICATION_1", mailObj, req.session.clientID, req.session.userID);
                        callback(null, user);
                        res.status(200).json({"message" : "user created successfully"});
                    }
                });
            },
            function (user, callback) {
                getroleAccess(req.session.clientID, user.client.roles,function(err,list){
                    if(err){
                        logger.error('Error occured at getroleAccess for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                        callback(null, user, [])
                    }else{
                        callback(null, user, list)
                    }
                });
            },
            function (user, role, callback) {
                var data = [];
                if (role.indexOf('reports') > -1 && role.indexOf('recidivism_report.read') > -1) {
                    data.push("All Crimes Report");
                }
                if (role.indexOf('reports') > -1 && role.indexOf('reprot_chart.read') > -1) {
                    data.push("Analytics and Graphs");
                }
                if (role.indexOf('assignments.read') > -1 || role.indexOf('assignments.write') > -1) {
                    data.push("Assignments");
                }
                if (role.indexOf('assessments.read') > -1 || role.indexOf('assessments.write') > -1) {
                    data.push("Assessments");
                }
                if (role.indexOf('attendances.read') > -1 || role.indexOf('attendances.write') > -1) {
                    data.push("Attendance");
                }
                if (role.indexOf('reports') > -1 && role.indexOf('case_mgnt_report.read') > -1) {
                    data.push("Attendance Report");
                }
                if (role.indexOf('billing.read') > -1 || role.indexOf('billing.write') > -1) {
                    data.push("Billings");
                }
                if (role.indexOf('reports') > -1 && role.indexOf('case_mgnt_report.read') > -1) {
                    data.push("Case Notes Report");
                }
                if (role.indexOf('reports') > -1 && role.indexOf('case_mgnt_report.read') > -1) {
                    data.push("Case Load Report");
                }
                if (role.indexOf('case_plan.read') > -1 || role.indexOf('case_plan.write') > -1) {
                    data.push("Case Plan");
                }
                if (role.indexOf('demographic_info.read') > -1 || role.indexOf('demographic_info.write') > -1) {
                    data.push("Clients");
                }
                if (role.indexOf('reports') > -1 && role.indexOf('administrative_report.read')> -1) {
                    data.push("Client Activity Report");
                }
                if (role.indexOf('reports') > -1 && role.indexOf('custom_report.read') > -1) {
                    data.push("Custom Report");
                }
                if (role.indexOf('reports') > -1 && role.indexOf('general_report.read') > -1) {
                    data.push("Client Contact Listing");
                }
                if (role.indexOf('reports') > -1 && role.indexOf('programming_report.read') > -1) {
                    data.push("Completion Report");
                }
                if (role.indexOf('reviews.read') > -1 || role.indexOf('reviews.write') > -1) {
                    data.push("Contacts and Reviews");
                }
                if (role.indexOf('reports') > -1 && role.indexOf('general_report.read') > -1) {
                    data.push("Demographics Report");
                }
                if (role.indexOf('formstemplates.read') > -1 || role.indexOf('formstemplates.write') > -1) {
                    data.push("Forms and Templates");
                }
                if (role.indexOf('reports') > -1 && role.indexOf('general_report.read') > -1) {
                    data.push("Home Plan Report");
                }
                if (role.indexOf('reports') > -1 && role.indexOf('general_report.read') > -1) {
                    data.push("Justice History Report");
                }
                if (role.indexOf('reports') > -1 && role.indexOf('recidivism_report.read') > -1) {
                    data.push("Like-Crime Report");
                }
                if (role.indexOf('reports') > -1 && role.indexOf('programming_report.read') > -1) {
                    data.push("Need Report");
                }
                if (role.indexOf('suppliers') > -1) {
                    data.push("Partners");
                }
                if (role.indexOf('reports') > -1 && role.indexOf('case_mgnt_report.read') > -1) {
                    data.push("Partner Report");
                }
                if (role.indexOf('inmate_program.read') > -1 || role.indexOf('inmate_program.write') > -1) {
                    data.push("Pre-Admit Programming");
                }
                if (role.indexOf('reports') > -1 && role.indexOf('programming_report.read') > -1) {
                    data.push("Participation Report");
                }
                if (role.indexOf('reports') > -1 && role.indexOf('programming_report.read') > -1) {
                    data.push("Program Budget Report");
                }
                if (role.indexOf('referral.read') > -1 || role.indexOf('referral.write') > -1) {
                    data.push("Referrals");
                }
                if (role.indexOf('rnrtools.read') > -1 || role.indexOf('rnrtools.write') > -1) {
                    data.push("RNR Toolkit");
                }
                if (role.indexOf('initiatives.read') > -1 || role.indexOf('initiatives.write') > -1) {
                    data.push("Services");
                }
                if (role.indexOf('user_auditlog.read') > -1 || role.indexOf('user_auditlog.write') > -1) {
                    data.push("User Audit Log");
                }
                if (role.indexOf('user_mgnt.read') > -1 || role.indexOf('user_mgnt.write') > -1) {
                    data.push("User Management");
                }
                if (role.indexOf('reports') > -1 && role.indexOf('programming_report.read') > -1) {
                    data.push("Utilization Report");
                }
                var settings = new Settings();
                settings.clientID = user.client.clientID;
                settings.updated = new Date();
                settings.created = new Date();
                settings.counts = data;
                settings.userID = user._id;
                settings.save( function (err, savedDoc) {
                    if (err) {
                        logger.error("Error on save settings for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                    }
                });
                callback(null, user);
            },
            function (user, done) {
                passwordHistory.insertPasswordHistory(user, function (err, history) {
                    if(err){
                        logger.error("User password history tracking initialization failed inside subuser " + user._id + " stack" + JSON.stringify(err));
                    } else {
                        logger.error("User password history tracking initialization passed inside subuser " + user._id + " stack" + JSON.stringify(err));
                    }
                });
                done();
            }
        ], function (err) {
            if (err) {
                logger.error('Error occurred at createNewUser last waterfall error function for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            }
        });
    },

    getUsersForUserMgnt : function (req, res) {
        User.aggregate([
            {
                $match:{
                    "client.clientID":mongoose.Types.ObjectId(req.session.clientID),
                    fireMan: {$ne : true}
                }
            },
            {
                $unwind:"$client.roles"
            },
            {
                $lookup: {
                    "from" : "roles",
                    "localField" : "client.roles",
                    "foreignField" : "_id",
                    "as" : "roles"
                }
            },
            {
                $match: {
                    "roles.roleName": {$ne: "SUPERADMIN"}
                }
            },
            {
                $match: {
                    "_id": {$ne: mongoose.Types.ObjectId(req.session.userID)}
                }
            },
            {
                $group:{
                    "_id":"$_id",
                    "firstName"   : {"$first":"$firstName"},
                    "lastName"    : {"$first":"$lastName"},
                    "email"       : {"$first":"$email"},
                    "phone"       : {"$first":"$phone"},
                    "status"      : {"$first":"$status"},
                    "admin"       : {"$first":"$isAdmin"},
                    "roles"       : {"$push":"$roles.roleName"}
                }
            }
        ]).exec(function (err, docs) {
            if (err) {
                logger.error('Error occurred at getUsersForUserMgnt for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(docs);
            }
        });
    },
    checkUsersCount:function(req,res){
        userStatistics(req.session.clientID,function(err,stat) {
            if (err) {
                logger.error('Error occurred at getClientById for clientID ' + req.session.clientID + ' and userID ' + req.session.userID + ' ' + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                if ((stat[0].activeUsers >= stat[0].numOfUsers) || !stat[0].numOfUsers) {
                    res.status(400).json({"status": "error","message": "You’ve exceeded your user quota. Please contact support@munission.co"});
                }else{
                    res.status(200).json({"status": "success","message": ""});
                }
            }
        });
    },

    getAllUsers : function (req, res) {
        User.aggregate([
            {
                $match:{
                    "client.clientID":mongoose.Types.ObjectId(req.session.clientID),
                    status : 'Active',
                    fireMan: {$ne : true}
                }
            },
            {
                $project:{
                    _id         : 1,
                    firstName   : 1,
                    lastName    : 1,
                    email       : 1,
                    status      : 1
                }
            }
        ]).exec(function (err, docs) {
            if (err) {
                logger.error('Error occurred at getAllUsers for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(docs);
            }
        });
    },

    getRolesAndUsers: function (req, res) {
       /* req.matchCondObj["client.clientID"] = req.matchCondObj["clientID"];
        delete req.matchCondObj["clientID"];
        if (req.matchCondObj["region"]) {
            req.matchCondObj["regions"] = req.matchCondObj["region"];
            delete req.matchCondObj["region"];
        }*/
        User.aggregate([
           /* {
                $match: {
                    $or: [req.matchCondObj, {
                        "client.clientID": mongoose.Types.ObjectId(req.session.clientID),
                        "isAdmin": true
                    }]
                }
            },*/
            {
                $match:{
                    "client.clientID":mongoose.Types.ObjectId(req.session.clientID),
                    fireMan: {$ne : true}
                }
            },
            {
                $unwind: "$client.roles"
            },
            {
                $lookup: {
                    "from": "roles",
                    "localField": "client.roles",
                    "foreignField": "_id",
                    "as": "roles"
                }
            },
            {
                $project: {
                    userID: "$_id",
                    firstName: "$firstName",
                    lastName: "$lastName",
                    role: "$roles.roleName",
                    roleID: "$roles._id"
                }
            },
            {
                $unwind: "$role"
            },
            {
                $unwind: "$roleID"
            }
        ]).exec(function (err, docs) {
            if (err) {
                logger.error('Error occurred at getRolesAndUsers for clientID ' + req.session.clientID + ' and userID ' + req.session.userID + 'info ' + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(docs);
            }
        });
    },

    getUsers: function (req, res) {
       /* var matchUsers = {"client.clientID": mongoose.Types.ObjectId(req.session.clientID)};
        if (req.params.regionID) {
            matchUsers = {
                "client.clientID": mongoose.Types.ObjectId(req.session.clientID),
                $or: [{"isAdmin": true}, {"regions": mongoose.Types.ObjectId(req.params.regionID)}]
            }
        }*/
        User.aggregate([
            /*{
                $match: matchUsers
            },*/
            {
                $match:{
                    "client.clientID":mongoose.Types.ObjectId(req.session.clientID),
                    fireMan: {$ne : true}
                }
            },
            {
                $unwind: "$client.roles"
            },
            {
                $lookup: {
                    "from": "roles",
                    "localField": "client.roles",
                    "foreignField": "_id",
                    "as": "roles"
                }
            },
            {
                $project: {
                    userID: "$_id",
                    firstName: "$firstName",
                    lastName: "$lastName",
                    role: "$roles.roleName",
                    roleID: "$roles._id"
                }
            },
            {
                $unwind: "$role"
            },
            {
                $unwind: "$roleID"
            }
        ]).exec(function (err, docs) {
            if (err) {
                logger.error('Error occurred at getUsers for clientID ' + req.session.clientID + ' and userID ' + req.session.userID + 'info ' + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(docs);
            }
        });

    },

    getUserRoles : function (req, res) {
        User.aggregate([
            {
                $match:{
                    "client.clientID":mongoose.Types.ObjectId(req.session.clientID),
                    fireMan: {$ne : true}
                }
            },
            {
                $unwind: "$client.roles"
            },
            {
                $lookup: {
                    "from": "roles",
                    "localField": "client.roles",
                    "foreignField": "_id",
                    "as": "roles"
                }
            },
            {
                $unwind: "$roles"
            },
            {
                $group: {
                    "_id": "$_id",
                    "firstName": { "$first": "$firstName" },
                    "lastName": { "$first": "$lastName" },
                    "roles": { "$push": "$roles.roleName" }
                }
            }
        ]).exec(function (err, docs) {
            if (err) {
                logger.error('Error occurred at getUserRoles for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(docs);
            }
        });
    },

    getAllUserType : function (req, res, callback) {
        async.parallel({
            UserAccountType: function (cb1) {
                User.aggregate([
                    {
                        $match: {
                            "client.clientID": mongoose.Types.ObjectId(req.session.clientID),
                        }
                    },
                    {
                        $lookup: {
                            "from": "roles",
                            "localField": "client.roles",
                            "foreignField": "_id",
                            "as": "roles"
                        }
                    },
                    {
                        $unwind: "$roles"
                    },
                    {
                        $project: {
                            "_id": 1,
                            "firstName": 1,
                            "lastName": 1,
                            "roles": 1,
                            "userType": "user"
                        }
                    },
                    {
                        $group: {
                            "_id": "$_id",
                            "firstName": {"$first": "$firstName"},
                            "lastName": {"$first": "$lastName"},
                            "roles": {"$push": "$roles.roleName"},
                            "userType": {"$first": "$userType"},
                        }
                    },
                ]).exec(function (err, docs) {
                    cb1(err, docs);
                });
            },
            nonUserAccountType: function (cb2) {
                NonAccountUser.aggregate([
                    {
                        $match: {
                            "clientID": mongoose.Types.ObjectId(req.session.clientID),
                        }
                    },

                    {
                        $project: {
                            "_id": 1,
                            "firstName": 1,
                            "lastName": 1,
                            "roles": "$roleType",
                            "userType": "Non-user"
                        }
                    }
                ]).exec(function (err, docs1) {
                    cb2(err, docs1);
                });
            }
        }, function (err, result) {
            if (err) {
                logger.error('Error occurred at getAllUserType for clientID ' + req.session.clientID + ' and userID ' + req.session.userID + 'info ' + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                var results = result.UserAccountType.concat(result.nonUserAccountType);
                callback(err, results);
                res.status(200).json(results);
            }
        })
    },


    getUserByID: function (req, res, next) {
        User.findOne({_id: mongoose.Types.ObjectId(req.params.userID)}, {
            firstName: 1,
            lastName: 1,
            email: 1,
            phone: 1,
            status: 1,
            isAdmin: 1,
            client: 1,
            regions: 1
        }).exec(function (err, user) {
            if (err) {
                logger.error('Error occurred at getUserByID for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(user);
            }
        });
    },

    updateUser : function (req, res) {
        var useredit = req.body;

        async.waterfall([
            function (callback) {
                User.findOne({"_id": useredit._id}, function (err, user) {
                    if (err || !user) {
                        logger.error('Error occurred at updateUser FIND user for clientID ' + req.session.clientID + ' and userID ' + req.session.userID + 'info ' + JSON.stringify(err));
                        callback({message: "Unable to update"}, null)
                    } else {
                        callback(null, user)
                    }
                });
            },
            /*function (user, callback) {
                if ((user.phone != useredit.phone) || (!user.phoneCarrierType)) {
                    twilioLookupSetup.phoneNumbers((useredit.countryCode || '+1') + useredit.phone).get({
                        type: 'carrier'
                    }, function (err, number) {
                        if (err || _.isEmpty(number)) {
                            logger.error('Error occurred at updateUser under twilio lookup for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                            res.json({"message":"Invalid Phone"});
                        } else {
                            //Phone carrier type:
                            user.pushNotify = true;
                            user.phoneCarrierType = number.carrier.type;
                            callback(null, user);
                        }
                    });
                } else {
                    callback(null, user);
                }
            },*/
            function (user, callback) {
                user.firstName = useredit.firstName;
                user.lastName = useredit.lastName;
                user.email = useredit.email;
                user.phone = useredit.phone;
                user.client.roles = useredit.client.rolesObj;
                user.updated = new Date();
                user.updatedBy = req.session.userID;
                user.noHash = '1';
                user.regions = useredit.regions;
                user.save(function (err, user) {
                    callback(err, user);
                });
            },
            function (user, callback) {
                getroleAccess(req.session.clientID, user.client.roles,function(err,list){
                    if(err){
                        logger.error('Error occured at getroleAccess for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                        callback(null, user, [])
                    }else{
                        callback(null, user, list)
                    }
                });
            },
            function (user, role, callback) {
                var data = [];
                if (role.indexOf('reports') > -1 && role.indexOf('recidivism_report.read') > -1) {
                    data.push("All Crimes Report");
                }
                if (role.indexOf('reports') > -1 && role.indexOf('reprot_chart.read') > -1) {
                    data.push("Analytics and Graphs");
                }
                if (role.indexOf('assignments.read') > -1 || role.indexOf('assignments.write') > -1) {
                    data.push("Assignments");
                }
                if (role.indexOf('assessments.read') > -1 || role.indexOf('assessments.write') > -1) {
                    data.push("Assessments");
                }
                if (role.indexOf('attendances.read') > -1 || role.indexOf('attendances.write') > -1) {
                    data.push("Attendance");
                }
                if (role.indexOf('reports') > -1 && role.indexOf('case_mgnt_report.read') > -1) {
                    data.push("Attendance Report");
                }
                if (role.indexOf('billing.read') > -1 || role.indexOf('billing.write') > -1) {
                    data.push("Billings");
                }
                if (role.indexOf('reports') > -1 && role.indexOf('case_mgnt_report.read') > -1) {
                    data.push("Case Notes Report");
                }
                if (role.indexOf('reports') > -1 && role.indexOf('case_mgnt_report.read') > -1) {
                    data.push("Case Load Report");
                }
                if (role.indexOf('case_plan.read') > -1 || role.indexOf('case_plan.write') > -1) {
                    data.push("Case Plan");
                }
                if (role.indexOf('demographic_info.read') > -1 || role.indexOf('demographic_info.write') > -1) {
                    data.push("Clients");
                }
                if (role.indexOf('reports') > -1 && role.indexOf('administrative_report.read')> -1) {
                    data.push("Client Activity Report");
                }
                if (role.indexOf('reports') > -1 && role.indexOf('custom_report.read') > -1) {
                    data.push("Custom Report");
                }
                if (role.indexOf('reports') > -1 && role.indexOf('general_report.read') > -1) {
                    data.push("Client Contact Listing");
                }
                if (role.indexOf('reports') > -1 && role.indexOf('programming_report.read') > -1) {
                    data.push("Completion Report");
                }
                if (role.indexOf('reviews.read') > -1 || role.indexOf('reviews.write') > -1) {
                    data.push("Contacts and Reviews");
                }
                if (role.indexOf('reports') > -1 && role.indexOf('general_report.read') > -1) {
                    data.push("Demographics Report");
                }
                if (role.indexOf('formstemplates.read') > -1 || role.indexOf('formstemplates.write') > -1) {
                    data.push("Forms and Templates");
                }
                if (role.indexOf('reports') > -1 && role.indexOf('general_report.read') > -1) {
                    data.push("Home Plan Report");
                }
                if (role.indexOf('reports') > -1 && role.indexOf('general_report.read') > -1) {
                    data.push("Justice History Report");
                }
                if (role.indexOf('reports') > -1 && role.indexOf('recidivism_report.read') > -1) {
                    data.push("Like-Crime Report");
                }
                if (role.indexOf('reports') > -1 && role.indexOf('programming_report.read') > -1) {
                    data.push("Need Report");
                }
                if (role.indexOf('suppliers') > -1) {
                    data.push("Partners");
                }
                if (role.indexOf('reports') > -1 && role.indexOf('case_mgnt_report.read') > -1) {
                    data.push("Partner Report");
                }
                if (role.indexOf('inmate_program.read') > -1 || role.indexOf('inmate_program.write') > -1) {
                    data.push("Pre-Admit Programming");
                }
                if (role.indexOf('reports') > -1 && role.indexOf('programming_report.read') > -1) {
                    data.push("Participation Report");
                }
                if (role.indexOf('reports') > -1 && role.indexOf('programming_report.read') > -1) {
                    data.push("Program Budget Report");
                }
                if (role.indexOf('referral.read') > -1 || role.indexOf('referral.write') > -1) {
                    data.push("Referrals");
                }
                if (role.indexOf('rnrtools.read') > -1 || role.indexOf('rnrtools.write') > -1) {
                    data.push("RNR Toolkit");
                }
                if (role.indexOf('initiatives.read') > -1 || role.indexOf('initiatives.write') > -1) {
                    data.push("Services");
                }
                if (role.indexOf('user_auditlog.read') > -1 || role.indexOf('user_auditlog.write') > -1) {
                    data.push("User Audit Log");
                }
                if (role.indexOf('user_mgnt.read') > -1 || role.indexOf('user_mgnt.write') > -1) {
                    data.push("User Management");
                }
                if (role.indexOf('reports') > -1 && role.indexOf('programming_report.read') > -1) {
                    data.push("Utilization Report");
                }
                Settings.updateOne({
                    clientID : mongoose.Types.ObjectId(user.client.clientID),
                    userID: mongoose.Types.ObjectId(user._id)
                }, {$set: {counts: data}}, {upsert: true }, function (err, updated) {
                    if (err) {
                        logger.error("Error on updateSettings for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                    }
                })
                callback(null, user);
            }
        ], function (err, result) {
            if (err) {
                logger.error('Error occurred at updateUser else condition user save for clientID ' + req.session.clientID + ' and userID ' + req.session.userID + 'info ' + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json({message: "success"});
            }
        });
    },

    getAllTaskUsers : function (req, res) {
        User.aggregate([
            {
                $match:{
                    "client.clientID":mongoose.Types.ObjectId(req.session.clientID),
                    status : 'Active',
                    fireMan: {$ne : true},
                    _id: {$ne :mongoose.Types.ObjectId(req.session.userID)}
                }
            },
            {
                $project:{
                    _id         : 1,
                    firstName   : 1,
                    lastName    : 1
                }
            }
        ]).exec(function (err, docs) {
            if (err) {
                logger.error('Error occurred at getAllUsers for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(docs);
            }
        });
    },

    //Non Account User

    createNewNonAccountUser : function (req, res) {
        var nonuser = new NonAccountUser(req.body);
        nonuser.clientID = req.session.clientID;
        nonuser.created = new Date();
        nonuser.createdBy = req.session.userID;
        nonuser.updated = nonuser.created;
        nonuser.updatedBy = nonuser.createdBy;
        nonuser.save(function (err) {
            if (err) {
                    logger.error("Error occurred during createNewNonAccountUser for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                }
             else {
                res.json({"message":"success"});
            }
        });
    },

    getAllNonAccountUsers : function (req, res) {
        NonAccountUser.find({"clientID" : req.session.clientID},{firstName: 1,lastName:1,roleType:1}).exec(function (err, users) {
            if (err) {
                logger.error("Error occurred during getAllNonPayingUsers for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.json(users);
            }
        });
    },

    getNonAccountUsersByID: function (req, res) {
        NonAccountUser.findOne({'_id': req.params.nonaccountuserID},{firstName: 1,lastName:1,roleType:1}, function (err, user) {
            if (err) {
                logger.error("Error occurred during getNonPayingUserByID for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.json(user);
            }
        });
    },

    updateNonPayingUser : function (req, res) {
        NonAccountUser.update({'_id': mongoose.Types.ObjectId(req.body._id)}, {$set : req.body, "updated" : new Date(), "updatedBy" : req.session.userID}, function (err, goal) {
            if (err) {
                    logger.error("Error occurred during updateNonPayingUser for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                    return res.status(400).send({
                        message: errorHandler.getErrorMessage(err)
                    });
                }
             else {
                res.json({"message":"suceess"});
            }
        });
            },

    passwordLink : function(req, res, next) {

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
                if (req.body.email) {
                    var uname = new RegExp("^"+req.body.email+"$", "i");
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
                        user.resetPasswordToken = token;
                        user.resetPasswordExpires = Date.now() + 14400000; // 4 hour
                        user.save(function (err, doc) {
                            if (err) {
                                return res.status(400).send({
                                    message: errorHandler.getErrorMessage(err)
                                });
                            } else {
                                var url;
                                url = 'https://' + config.host + '/#/validate_fp_token/' + doc.resetPasswordToken;
                                res.status(200).json({message: url});
                            }
                        });
                    });
                }
                else {
                    return res.status(400).send({
                        message: 'Email address must not be blank'
                    });
                }
            },
        ], function(err) {
            if (err) {
                logger.error('Error at Generate PassworkLink for clientID ' + clientID + ' ' + JSON.stringify(err));
            }
        });
    },

    activateOrInactivateUser : function (req, res) {
        var clientID = req.session.clientID,
            user_details =JSON.parse(req.params.userID);
        async.waterfall([
            // To check count of users
            function checkUsersCount(callback) {
                userStatistics(clientID, function (err, stat) {
                    if (err) {
                        logger.error('Error at addUser UserStatistics for clientID ' + clientID + ' ' + JSON.stringify(err));
                        res.status(400).json({
                            "status": "error",
                            "message": "Not able to get available User count"
                        });
                    } else {
                        if ((stat[0].activeUsers >= stat[0].numOfUsers || !stat[0].numOfUsers) && user_details.status==='Inactive') {
                            res.status(400).json({"status": "error","message": "You’ve exceeded your user quota. Please contact support@munission.co"});
                        }else{
                            callback(null, stat);
                        }
                    }
                });
            },
            function activateOrInactivateUser(stat, callback) {
                User.findOne({"_id": user_details.id}, function (err, user) {
                    if(err || !user){
                        return res.status(400).send({
                            message: errorHandler.getErrorMessage(err)
                        });
                    } else{
                        var resMessage;
                        if(user.status === 'Active'){
                            user.status = 'Inactive';
                            resMessage = 'User Inactivated';
                        }else if (user.status === 'Inactive'){
                            user.status = 'Active';
                            resMessage = 'User Activated';
                        }
                        user.updated = new Date();
                        user.updatedBy = req.session.userID;
                        user.noHash='1';
                        user.save(function(err){
                            if(err){
                                logger.error('Error occurred at activateOrInactivateUser for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                                return res.status(400).send({
                                    message: errorHandler.getErrorMessage(err)
                                });
                            } else {
                                res.status(200).json({message:resMessage});
                            }
                        });
                    }
                });
            }

        ], function (err, result) {
            if (err) {
                logger.error('Error at addUser save for clientID ' + clientID + ' ' + JSON.stringify(err));
            }
        });
    },

    getBillingdetails : function(req, res){

        Client.aggregate([
            {
                $match: {
                    "_id": mongoose.Types.ObjectId(req.session.clientID)
                }
            },
            {
                $lookup: {
                    "from" : "plans",
                    "localField" : "planID",
                    "foreignField" : "_id",
                    "as" : "planinfo"
                }
            },
            {
                $unwind:"$planinfo"
            },
            {
                $project:{
                    plan:1,
                    planID:1,
                    numbParticipants:1,
                    expiryDate:1,
                    payments:1,
                    status:1,
                    planinfo:{price:1}
                }
            }
        ]).exec(function (err, planinfo) {
            if(err){
                logger.error('Error occurred at getBillingdetails for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                res.status(400).json({'status':'error',"message":"Something went wrong while getting details"});
            }else{
                async.series([
                    function(callback){
                        participantsCount(req.session.clientID,callback);
                    },
                    function(callback){
                        programsCount(req.session.clientID,callback);
                    },
                    function(callback){
                        usersCount(req.session.clientID,callback);
                    },
                ],function(err,results){
                    var count={};
                    count.participants=results[0];
                    count.programs=results[1];
                    count.users=results[2];
                    res.status(200).json({'status':'success','details':planinfo[0],'count':count});
                });

            }

        });
    },

    manageSubscription : function(req, res) {
        logger.error("Manage Subscription clientID "+req.session.clientID+" info - New action from userID "+req.session.userID+ " with PlanID "+req.body.planID);
        var planID = req.body.planID;
        var data = {};
        async.waterfall([
            function(callback) {
                if(planID === null || planID === '') {
                    logger.error("Manage Subscription clientID "+req.session.clientID+" info - PlanID not received");
                    callback(new errors.PaymentError("No plan selected. Please select any plan"));
                }
                Client.aggregate([
                    {
                        $match: {
                            _id: mongoose.Types.ObjectId(req.session.clientID)
                        }
                    },
                    {
                        $project: {
                            clientName: 1,
                            expiryDate: {$dateToString: {format: "%m-%d-%Y", date: "$expiryDate"}},
                            suspensionDate: {$dateToString: {format: "%m-%d-%Y", date: "$suspensionDate"}},
                            planID: 1,
                            status: 1,
                            subscriptionID: 1,
                            paymentMethodToken: 1,
                            plan: 1,
                            numbParticipants: 1
                        }
                    }
                ]).exec(function (err, docs) {
                    if (err) {
                        logger.error("Manage Subscription clientID " + req.session.clientID + " error at client aggregate " + JSON.stringify(err));
                        callback(new errors.PaymentError("Can't retrive client information. Please contact support team!"));
                    } else {
                        if (!_.isEmpty(docs)) {
                            var doc = docs[0];
                            data.clientID = doc._id;
                            data.clientName = doc.clientName;
                            data.planID = doc.planID;
                            data.suspensionDate = moment(doc.suspensionDate, 'MM-DD-YYYY').startOf('day').toDate();
                            data.expiryDate = (moment(doc.expiryDate, 'MM-DD-YYYY').isValid()) ? moment(doc.expiryDate, 'MM-DD-YYYY').startOf('day').toDate() : "";
                            data.status = doc.status;
                            data.plan = doc.plan;
                            data.subscriptionID = doc.subscriptionID;
                            data.paymentMethodToken = doc.paymentMethodToken;
                            data.numbParticipants = doc.numbParticipants;
                            callback(null, data);
                        } else {
                            logger.error("Manage Subscription clientID " + req.session.clientID + " client aggregate returns empty client data");
                            callback(new errors.PaymentError("Can't retrive client information. Please contact support team!"));
                        }
                    }
                });
            },
            function (data, callback) {
                Plan.find({_id:{$in:[mongoose.Types.ObjectId(planID),mongoose.Types.ObjectId(data.planID)]}},{btPlanID:1,price:1,numbParticipants:1, grade:1}, function(err,plans){
                    if(err) {
                        logger.error("Manage Subscription clientID "+req.session.clientID+" error at plan find "+ JSON.stringify(err));
                        callback(new errors.PaymentError("Something went wrong. Please contact support team."));
                    } else {
                        plans.forEach(function(plan){
                            if(plan._id.toString() == data.planID.toString()) {
                                data.curPlanID = plan._id;
                                data.curPlanPrice = plan.price;
                                data.curPlanGrade = plan.grade;
                                data.curPlanBT = plan.btPlanID;
                                data.curPlanParticipants = plan.numbParticipants;
                            }
                            if(plan._id.toString() == planID.toString()) {
                                data.newPlanID = plan._id;
                                data.newPlanPrice = plan.price;
                                data.newPlanGrade = plan.grade;
                                data.newPlanBT = plan.btPlanID;
                                data.newPlanParticipants = plan.numbParticipants;
                            }
                        });
                        callback(null, data);
                    }
                })
            },
            function(data, callback) {
                //Check if there is a subscription in Braintree
                if(data.subscriptionID && data.subscriptionID != '') {
                    BTController.findSubscription(data.subscriptionID, function(err, result){
                        if(err) {
                            data.btSubscription = "noSubscription";
                            callback(null, data);
                        } else {
                            data.btSubscription = result.status;
                            callback(null, data);
                        }
                    });
                } else {
                    data.btSubscription = "noSubscription";
                    callback(null,data);
                }
            },
            function(data, callback){
                try {
                    if(data.planID.toString() === planID.toString()) {

                        if(data.btSubscription === 'Active' || data.btSubscription === 'Pending' || data.btSubscription === 'Past Due') {
                            callback(new errors.PaymentError("Already subscribed!"));
                        } else {
                            var today = moment(new Date(),'MM-DD-YYYY').startOf('day').toDate();
                            if(data.status === 'Pending') {
                                var startDate = today;
                                var endMonth = today;
                            } else if(today > data.expiryDate) {
                                var startDate = data.expiryDate;
                                var endMonth = today;
                            } else {
                                var startDate = data.expiryDate;
                                var endMonth = data.expiryDate;
                            }
                            var addDays = (data.status === 'Pending')?1:0;
                            var lastDate = new Date(endMonth.getFullYear(), endMonth.getMonth()+1, 0);
                            var expiryDate = lastDate;
                            var suspensionDate = moment(expiryDate).add(10,'days').toDate();
                            var terminationDate = moment(expiryDate).add(60,'days').toDate();
                            var firstBillingdate = new Date(expiryDate.getFullYear(), expiryDate.getMonth()+1, 1, 05, 35, 0);
                            var startDay = moment(startDate).startOf('day');
                            var lastDay =  moment(lastDate).startOf('day');
                            var monthDays = moment(lastDate).daysInMonth();
                            var diff = lastDay.diff(startDay, 'days')+addDays;
                            var dayPrice = data.newPlanPrice/monthDays;
                            var amount = dayPrice * diff;
                            amount = amount.toFixed(2);

                            data.firstBillingDate = firstBillingdate;
                            data.billingPeriodStart = startDate;
                            data.newExpiry = expiryDate;
                            data.newSuspension = suspensionDate;
                            data.newTermination = terminationDate ;
                            data.action = 'Subscription';
                            data.total = amount;

                            callback(null, data);
                        }

                    } else {
                        //Upgrade/Downgrade
                        var today = moment(new Date(), 'MM-DD-YYYY').startOf('day').toDate();
                        if(data.btSubscription === 'Active' || data.btSubscription === 'Past Due') {
                            //Perform both upgrade and downgrade in brain tree
                            data.action = (data.curPlanGrade < data.newPlanGrade)?'Upgrade' : (data.curPlanGrade > data.newPlanGrade)?'Downgrade':'';
                            data.total = 0;
                            logger.error("Manage Subscription clientID "+req.session.clientID+" info - Subscription active in BT Upgrade/Downgrade");
                            callback(null, data);
                        } else if(data.plan === 'freetrial' || data.status === 'Pending') {
                            //If they are from freetrial or signup failed then perform straight away from today.
                            var action = (data.curPlanGrade < data.newPlanGrade)?'Upgrade' : 'Downgrade';
                            var startDate = today;
                            var lastDate = new Date(startDate.getFullYear(), startDate.getMonth()+1, 0);
                            var expiryDate = lastDate;
                            var suspensionDate = moment(expiryDate).add(10,'days').toDate();
                            var terminationDate = moment(expiryDate).add(60,'days').toDate();
                            var firstBillingdate =  new Date(expiryDate.getFullYear(), expiryDate.getMonth()+1, 1,05, 35, 0);
                            var startDay = moment(startDate).startOf('day');
                            var lastDay =  moment(lastDate).startOf('day');
                            var monthDays = moment(lastDate).daysInMonth();
                            var diff = lastDay.diff(startDay, 'days')+1;
                            var dayPrice = data.newPlanPrice/monthDays;
                            var amount = dayPrice * diff;
                            amount = amount.toFixed(2);

                            data.firstBillingDate = firstBillingdate;
                            data.billingPeriodStart = startDate;
                            data.newExpiry = expiryDate;
                            data.newSuspension = suspensionDate;
                            data.newTermination = terminationDate ;
                            data.action = action;
                            data.total = amount;

                            callback(null, data);

                        } else {
                            //Find before or after and calculate accordingly.
                            var action = (data.curPlanGrade < data.newPlanGrade)?'Upgrade' : 'Downgrade';
                            var usedAmt = 0;
                            var remAmt = 0;
                            if(today > data.expiryDate) {
                                //After expiry so calculate from expiry date.
                                var billingStart = data.expiryDate;
                                var endMonth = today;
                                var usedStartDate = data.expiryDate;
                                var usedMonthEnd = new Date(usedStartDate.getFullYear(), usedStartDate.getMonth()+1, 0);
                                var usedMonthDays = usedMonthEnd.getDate();
                                var usedStartDay = moment(usedStartDate).startOf('day');
                                var usedEndDay = moment(today).startOf('day');
                                var usedDays = usedEndDay.diff(usedStartDay, 'days');
                                var usedDaysPlanPrice = data.curPlanPrice/usedMonthDays;
                                usedAmt = usedDaysPlanPrice * usedDays;
                                usedAmt = usedAmt.toFixed(2);
                            } else {
                                //Customer upgrade/downgrade before expiry
                                //Unused amount should be deducted
                                var billingStart = today;
                                var endMonth = data.expiryDate;
                                var oldExpiry = data.expiryDate;
                                var expMonth = new Date(oldExpiry.getFullYear(), oldExpiry.getMonth()+1, 0);
                                var expMonthDays = expMonth.getDate();
                                var remStart = moment(today).startOf('day');
                                var remEnd  = moment(oldExpiry).startOf('day');
                                var remDays = remEnd.diff(remStart, 'days')+1;
                                var oldDayPrice = data.curPlanPrice/expMonthDays;
                                remAmt = oldDayPrice * remDays;
                                remAmt = remAmt.toFixed(2);
                            }
                            var startDate = today;
                            var lastDate = new Date(endMonth.getFullYear(), endMonth.getMonth()+1, 0);
                            var expiryDate = lastDate;
                            var suspensionDate = moment(expiryDate).add(10,'days').toDate();
                            var terminationDate = moment(expiryDate).add(60,'days').toDate();
                            var firstBillingdate =  new Date(expiryDate.getFullYear(), expiryDate.getMonth()+1, 1, 05, 35, 0);
                            var startDay = moment(startDate).startOf('day');
                            var lastDay =   moment(lastDate).startOf('day');
                            var monthDays = moment(lastDate).daysInMonth();
                            var diff = lastDay.diff(startDay, 'days')+1;
                            var dayPrice = data.newPlanPrice/monthDays;
                            var amount = dayPrice * diff;
                            amount = amount.toFixed(2);
                            var total = ((parseFloat(amount)+parseFloat(usedAmt)) - parseFloat(remAmt));
                            total = total.toFixed(2);

                            data.firstBillingDate = firstBillingdate;
                            data.billingPeriodStart = billingStart;
                            data.newExpiry = expiryDate;
                            data.newSuspension = suspensionDate;
                            data.newTermination = terminationDate ;
                            data.action = action;
                            data.total = total;

                            callback(null, data);

                        }
                    }
                } catch (e) {
                    logger.error("Manage Subscription clientID "+req.session.clientID+" error at calculation try catch block "+JSON.stringify(e));
                    callback(new errors.PaymentError("Something went wrong!. Please contact support team"));
                }

            },
            function (data, callback) {
                logger.error("Manage Subscription clientID "+req.session.clientID+" info - data after price and date calculation "+ JSON.stringify(data));
                User.findOne({_id:mongoose.Types.ObjectId(req.session.userID)},{firstName:1,lastName:1,email:1,"client.roles":1}, function(err,user){
                    data.firstName = user.firstName;
                    data.lastName = user.lastName;
                    data.email = user.email;
                    data.roles = user.client.roles;
                    callback(err, data);
                });
            },
            function (data, callback) {
                Role.findOne({clientID:mongoose.Types.ObjectId(data.clientID),roleName:"SUPERADMIN"},{_id:1}, function(err,role){
                    if(err) {
                        logger.error("Manage Subscription clientID "+req.session.clientID+" error at role findone "+ JSON.stringify(err));
                        callback(new errors.PaymentError("Something went wrong!. Please contact support team"));
                    } else {
                        data.adminRoleID = role._id;
                        callback(null, data);
                    }
                });
            },
            function (data, callback) {
                if(data.plan === 'freetrial') {
                    Role.findOne({roleName:'superadmin_custom'},{roleName:1,access:1},function(err, fullaccess) {
                        if(err){
                            callback(null, data);
                        } else {
                            data.superAccess = fullaccess.access;
                            callback(null, data);
                        }
                    });

                } else {
                    callback(null, data);
                }
            },
            function(data, callback){
                // 1. Add payment object to payments
                // 2. Subscribe user upon successful charge
                // 3. Update subscription id
                // 4. Change role and set status "Active"
                //5. Update role on successful payment

                if( data.total > 0){
                    if(data.paymentMethodToken && data.paymentMethodToken != '') {
                        var trans = {
                            amount : data.total,
                            token : data.paymentMethodToken
                        };

                        BTController.newTransaction(trans, function (err, payment) {
                            if(err){
                                logger.error("Manage Subscription clientID "+req.session.clientID+" error at new transaction "+JSON.stringify(err));
                                callback(new errors.PaymentError("Something went wrong while charging customer. Please contact support team."));
                            } else {
                                logger.error("Manage Subscription clientID "+req.session.clientID+" info new transaction result "+JSON.stringify(payment));
                                var paymentsObj = {};
                                paymentsObj.amount = data.total;
                                paymentsObj.createdDate = new Date();
                                paymentsObj.planID = planID;
                                paymentsObj.numbParticipants = data.newPlanParticipants;
                                paymentsObj.billingPeriodStart = data.billingPeriodStart;
                                paymentsObj.billingPeriodEnd = data.newExpiry;
                                paymentsObj.type = data.action;
                                paymentsObj.transactionSuccess = payment.success;
                                paymentsObj.transactionMessage = payment.message;
                                paymentsObj.method = payment.paymentInstrumentType;

                                var clientName = data.clientName;
                                var clientStatus = data.status;
                                var newExpiryDate = data.expiryDate;
                                var newSuspensionDate = data.suspensionDate;
                                var newTerminationDate = data.terminationDate;
                                var newPlanID = data.planID;
                                var newPlan = data.plan;
                                var newNumbParticipants = data.numbParticipants;
                                var userRole = data.roles;
                                var mailObj = {};
                                mailObj.firstname = data.firstName;
                                mailObj.lastname = data.lastName;
                                mailObj.toaddress = data.email;
                                mailObj.cc = config.mailer.cc;
                                mailObj.accesslink = 'http://' + config.host;

                                if(payment.success) {
                                    clientStatus = 'Active';
                                    newPlanID = planID;
                                    newPlan = 'custom';
                                    newExpiryDate = data.newExpiry;
                                    newSuspensionDate = data.newSuspension;
                                    newTerminationDate = data.newTermination;
                                    newNumbParticipants = data.newPlanParticipants;
                                    userRole = [data.adminRoleID];
                                    paymentsObj.paymentID = payment.transaction.id;
                                    paymentsObj.state = payment.transaction.status;
                                    mailObj.subject = 'Transaction Completed';
                                    mailObj.content = 'Thank you! Your payment for ' + clientName + ' processed successfully.';
                                } else {
                                    paymentsObj.transactionMessage = payment.message;
                                    mailObj.subject = 'Transaction failed';
                                    mailObj.content = 'We notice that your last payment towards Munission Reentry for '+ clientName +' did not go through. Please try again by logging in to your account or contact support if it persists.';
                                }
                                mailer.sendEmail("PAYMENT_STATUS", mailObj);

                                Client.update({_id : mongoose.Types.ObjectId(data.clientID)},{$set:{status:clientStatus, planID:mongoose.Types.ObjectId(newPlanID), plan:newPlan, numbParticipants:newNumbParticipants ,expiryDate:newExpiryDate, suspensionDate:newSuspensionDate, terminationDate:newTerminationDate},$push: {"payments": paymentsObj}}, function(err, doc) {
                                    if(err){
                                        logger.error("Manage Subscription clientID "+req.session.clientID+" error at client update "+JSON.stringify(err));
                                    }
                                });

                                if(payment.success){

                                    User.findOneAndUpdate({"client.clientID":mongoose.Types.ObjectId(data.clientID),isAdmin:true},{$set:{"client.roles":userRole}}, { new: true},function(err, updatedUser){
                                        if(err){
                                            logger.error("Manage Subscription clientID "+req.session.clientID+"error at user update "+JSON.stringify(err));
                                        } else {
                                            //Send invoice to super admin
                                            paymentsObj.planID = newPlanID;
                                            paymentInvoiceMs(req.session.clientID, req.session.userID, updatedUser, paymentsObj, mailObj, function (err, invoice) {
                                                if(err){
                                                    logger.error("Manage Subscription inside paymentInvoiceMs clientID "+req.session.clientID+ "userID - " + req.session.userID + " stack "+JSON.stringify(err));
                                                }
                                            });
                                        }
                                    });

                                    if(data.plan === 'freetrial') {
                                        Role.update({_id:mongoose.Types.ObjectId(data.adminRoleID)},{$set:{access:data.superAccess}}, function(err){
                                            if(err){
                                                logger.error("Manage Subscription clientID "+req.session.clientID+"error at super admin role access update "+JSON.stringify(err));
                                            } else {
                                                req.session.rols = data.superAccess;
                                            }
                                        });
                                        Settings.findOneAndUpdate({"clientID":mongoose.Types.ObjectId(data.clientID),"userID":mongoose.Types.ObjectId(req.session.userID)},{$push:{"counts":{$each : ["Assessments","RNR Toolkit" ]}}}, { new: true}, function (err, savedDoc) {
                                            if (err) {
                                                logger.error("Error on save settings for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                                            }
                                        });
                                    }

                                    callback(null, data, {payment:true, amount:data.total, paymentStatus:'success'});
                                } else {
                                    var errorMsg = (payment.message)?'Receiving "'+payment.message+'" error. Please check your payment methods or contact support team.' : 'Something went wrong while charging customer. Please contact support team.';
                                    callback(new errors.PaymentError(errorMsg), null);
                                }
                            }
                        });
                    } else {
                        logger.error("Manage Subscription clientID "+req.session.clientID+" info - No payment source added");
                        callback(new errors.PaymentError("No payment source added! Please add payment source at manage payment methods!"));
                    }
                } else {
                    if(data.total < 0 ) {
                        logger.error("Manage Subscription clientID "+req.session.clientID+" info negative pro-rated amount, data object is "+JSON.stringify(data));
                        callback(new errors.PaymentError("Sorry! You can't perform "+data.action+" at this time. As pro-rated amount is negative!"));
                    } else {
                        callback(null, data, {payment:false});
                    }
                }

            },

            function(data, response, callback){

                if(data.btSubscription === 'Active' || data.btSubscription === 'Pending' || data.btSubscription === 'Past Due' ) {
                    //Update to new plan
                    var update = {
                        planId : data.newPlanBT,
                        price : data.newPlanPrice,
                        paymentMethodToken : data.paymentMethodToken,
                        options : {
                            prorateCharges : true
                        }
                    };
                    var subscriptionAction = (data.btSubscription === 'Active')?data.action:"";
                    Client.update({_id:mongoose.Types.ObjectId(data.clientID)},{$set:{subscriptionAction : subscriptionAction}},function(err, doc){
                        if(err){
                            logger.error("Manage Subscription clientID "+req.session.clientID+" error at add subscriptionAction for update subscription "+JSON.stringify(err));
                        }
                    });
                    BTController.updateSubscription(data.subscriptionID,update, function(err, result){
                        if(err){
                            logger.error("Manage Subscription clientID "+data.clientID+" error at update subscription "+JSON.stringify(err));
                            callback(new errors.PaymentError("Can't update subscription, please contact support!"));
                        } else {
                            logger.error("Manage Subscription clientID "+req.session.clientID+" info update subscription result "+JSON.stringify(result));
                            if(result.success){
                                //Update client to new plan
                                Client.update({_id:mongoose.Types.ObjectId(data.clientID)},{$set:{planID:data.newPlanID, numbParticipants : data.newPlanParticipants}},function(err1){
                                    if(err1){
                                        logger.error("Manage Subscription clientID "+req.session.clientID+" error at update client after update subscription "+JSON.stringify(err1));
                                    }
                                });
                                response.message = 'Subscription updated successfully';
                                response.messageSuccess = true;
                                callback(null, response);
                            } else {
                                logger.error("Manage Subscription clientID "+req.session.clientID+" info - Update subscription success false"+result.message);
                                response.message = result.message;
                                response.messageFailed = false;
                                Client.update({_id:mongoose.Types.ObjectId(data.clientID)},{$set:{subscriptionAction : ""}},function(err2){
                                    if(err2){
                                        logger.error("Manage Subscription clientID "+req.session.clientID+" error at remove subscriptionAction for update subscription "+JSON.stringify(err2));
                                    }
                                });
                                callback(null,response);
                            }
                        }
                    });

                } else {

                    var sub = {
                        token : data.paymentMethodToken,
                        planId : data.newPlanBT,
                        firstBillingDate : data.firstBillingDate
                    };
                    BTController.newSubscription(sub, function (err, result) {
                        if(err){
                            logger.error("Manage Subscription clientID "+req.session.clientID+" error at new subscription "+JSON.stringify(err));
                        } else {
                            logger.error("Manage Subscription clientID "+req.session.clientID+" info new subscription result "+JSON.stringify(result));
                            if(result.success){
                                Client.update({_id : mongoose.Types.ObjectId(data.clientID)},{$set:{subscriptionID:result.subscription.id, planID:data.newPlanID, numbParticipants:data.newPlanParticipants}},function(err, doc){
                                    if(err) {
                                        logger.error("Manage Subscription clientID "+req.session.clientID+"error at client update after new subscription "+JSON.stringify(err));
                                    }
                                });
                                response.message = 'Subscription created successfully';
                                response.messageSuccess = true;
                                callback(null, response);
                            } else {
                                logger.error("Manage Subscription clientID "+req.session.clientID+" info - New subscription success false"+result.message);
                                response.message = result.message;
                                response.messageFailed = true;
                                callback(null, response);
                            }
                        }
                    });

                }
            }

        ],function(err,response){
            if(err) {
                res.status(400).json({message:err.message});
            } else {
                logger.error("Manage Subscription clientID "+req.session.clientID+" info all success");
                response.title = "Result";
                res.status(200).json(response);
            }
        });

    },

    getSubscription : function(req, res) {

        Client.findOne({"_id":mongoose.Types.ObjectId(req.session.clientID)}, {created:1, subscriptionID:1, status:1, planID:1, plan:1},function(err, doc){
            if(err){
                logger.error("Error at getSubscription clientID "+req.session.clientID+" error "+JSON.stringify(err));
                res.status(400).json({message : 'Not able to retrieve subscription!'});
            } else {
                ImportantDates.findOne({"type": "New Plans"}, {date:1},function(err, planDate){
                    if(err){
                        logger.error("Error at get ImportantDates clientID "+req.session.clientID+" error "+JSON.stringify(err));
                        res.status(400).json({message : 'Not able to retrieve subscription!'});
                    } else {
                        var beforeCreated = doc.created > planDate.date ? true : false;
                        if(doc.subscriptionID && doc.subscriptionID != ''){
                            BTController.findSubscription(doc.subscriptionID, function(err, result){
                                if(err){
                                    res.status(200).json({subscription:false, status:doc.status, planID:doc.planID, plan:doc.plan});
                                } else {
                                    var nextBillAmount = parseFloat(result.nextBillAmount)+parseFloat(result.balance);
                                    var data = {
                                        planId : result.planId,
                                        status : result.status,
                                        price : result.price,
                                        nextBillAmount : nextBillAmount.toFixed(2),
                                        nextBillingDate : result.nextBillingDate
                                    };
                                    res.status(200).json({subscription:true, details:data, status:doc.status, planID:doc.planID, plan:doc.plan, created:beforeCreated});
                                }
                            });
                        } else {
                            res.status(200).json({subscription:false, status:doc.status, planID:doc.planID, plan:doc.plan, created:beforeCreated});
                        }
                    }
                });
            }
        });
    },

    getUsrAdtLogReport : function (req, res) {

        generateUsrAdtLogReport(mongoose.Types.ObjectId(req.session.clientID), function (err, report) {
            if (err) {
                logger.error("Error occurred in getUsrAdtLogReport for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                res.status(400).json({message: "something went wrong"});
            } else {
                res.status(200).json(report);
            }
        })
    },

    createUsrAdtLogReport :function(req,res) {

        generateUsrAdtLogReport(mongoose.Types.ObjectId(req.session.clientID), function (err, report) {
            if (err) {
                logger.error("Error occurred in createUsrAdtLogReport for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                res.status(400).json({message: "something went wrong"});
            } else {
                var temp = {};
                temp.arr = report;
                temp.moment = moment;
                temp.headerHeight="14mm";
                temp.footerHeight="14mm";
                temp.footerContent='<div id="pageFooter" style="text-align: center;font-style: italic">www.reentrysoftware.com</div>'
                generatePDF(temp, 'userauditlog', req.session.clientID, req.session.userID, 'userauditlog-report', function (err, data) {
                    if (err) {
                        res.status(400).json({message: "failed"});
                    } else {
                        res.status(200).json({message: "created"});
                    }
                })
            }
        })
    },

    addPaymentMethod : function(req, res) {

        async.waterfall([
            //Check whether this client is a BT customer
            function findCustomer(callback) {
                BTController.findCustomer(req.session.clientID.toString(), function(err, resp){
                    if(err){
                        callback(null, false);
                    } else {
                        callback(null, true);
                    }
                });
            },
            //Create customer or payment method and send token to update client
            function createPaymentMethod(btCustomer, callback){
                if(btCustomer){
                    var data = {
                        id : req.session.clientID.toString(),
                        nonce : req.body.nonce,
                        default : req.body.default
                    };
                    BTController.newPaymentMethod(data, function(err, result) {
                        if(err) {
                            logger.error("Error at addPaymentMethod newPaymentMethod for clientID "+ req.session.clientID+" error "+JSON.stringify(err));
                            var message = (err.message)? err.message : "Can't create new payment method!";
                            callback(message, null);
                        } else {
                            if(result.success){
                                var token = (result.creditCard) ? result.creditCard.token : (result.paypalAccount)? result.paypalAccount.token : '';
                                if(token != ''){
                                    callback(null,true,token);
                                } else {
                                    callback('Token not found', null);
                                }
                            } else {
                                var message = (result.message && result.message!='')?result.message:"Can't create new payment method!";
                                callback(message, null);
                            }
                        }
                    });
                } else {
                    Client.findById(mongoose.Types.ObjectId(req.session.clientID), function(err, doc){
                        if(err){
                            callback("Can't find client name to create customer!", null);
                        } else {
                            var data = {
                                id : req.session.clientID.toString(),
                                firstName : doc.clientName,
                                company : doc.clientName,
                                nonce : req.body.nonce
                            };
                            BTController.newCustomer(data, function(err, result){
                                if(err) {
                                    logger.error("Error at addPaymentMethod newCustomer for clientID "+ req.session.clientID+" error "+JSON.stringify(err));
                                    var message = (err.message)? err.message : "Can't create new customer";
                                    callback(message, null);
                                } else {
                                    if(result.success){
                                        if(result.customer.paymentMethods && result.customer.paymentMethods.length > 0){
                                            callback(null, false, result.customer.paymentMethods[0].token);
                                        } else {
                                            callback('Token not found', null);
                                        }
                                    } else {
                                        var message = (result.message && result.message!='')?result.message:"Can't create new customer";
                                        callback(message, null);
                                    }
                                }
                            });
                        }
                    });
                }
            },
            //Update token in client collection
            function updateToken(btCustomer, token, callback){
                if(req.body.default){
                    Client.findOneAndUpdate({_id : mongoose.Types.ObjectId(req.session.clientID)},{$set:{paymentMethodToken : token}}, function(err, doc) {
                        if(err){
                            logger.error("Error at addPaymentMethod update payment method token for clientID "+ req.session.clientID+" error "+JSON.stringify(err));
                            callback("Can't update token!", null);
                        } else {
                            callback(null, btCustomer, token, doc.subscriptionID);
                        }
                    });
                }else {
                    callback(null, false, token, false);
                }
            },
            //Update token in subscription
            function updateSubscription(btCustomer, token, subscriptionID, callback) {
                if(btCustomer && subscriptionID) {
                    var data = {
                        paymentMethodToken: token
                    };
                    BTController.updateSubscription(subscriptionID, data, function(err, result){
                        if(err){
                            logger.error('Error at addPaymentMethod updateSubscription with new paymentToken for clientID ' + req.session.clientID + 'error' + JSON.stringify(err));
                            callback("Can't update subscription!", null);
                        } else {
                            callback(null, result.subscription ? result.subscription.status : false);
                        }
                    });
                } else {
                    callback(null, false);
                }
            }

        ],function (err, success) {
            if(err){
                res.status(400).json({message:err, status: false});
            } else {
                res.status(200).json({message:"New payment source added successfully!", status: success});
            }
        });

    },

    getPaymentMethod : function(req,res) {
        Client.findById(mongoose.Types.ObjectId(req.session.clientID),{paymentMethodToken:1},function(err, doc){
            if(err){
                logger.error("Error at getPaymentMethod clientID "+req.session.clientID+" error "+JSON.stringify(err));
                res.status(400).json({message:'Something went wrong!'});
            } else {
                if(doc.paymentMethodToken){
                    BTController.findCustomer(req.session.clientID.toString(), function(err, result){
                        if(err){
                            res.status(200).json({source:false, details: []});
                        } else {
                            var cardDetails = [];

                            result.paymentMethods.forEach(function (cardDetail) {
                                var accDetails = {};
                                if(cardDetail.cardType){
                                    accDetails = {
                                        token : cardDetail.token,
                                        default : cardDetail.default,
                                        cardType : cardDetail.cardType,
                                        maskedNumber : 'XXXX-'+cardDetail.last4,
                                        expirationDate : cardDetail.expirationDate
                                    }
                                }else{
                                    accDetails = {
                                        token : cardDetail.token,
                                        default : cardDetail.default,
                                        cardType : 'PayPal',
                                        maskedNumber : cardDetail.email
                                    }
                                }
                                cardDetails.push(accDetails);
                            });
                            res.status(200).json({source:true, details: cardDetails, token: doc.paymentMethodToken });
                        }
                    });
                    /*BTController.findPaymentMethod(doc.paymentMethodToken, function(err, result){
                        if(err){
                            res.status(200).json({source:false});
                        } else {
                            if(result.billingAgreementId) {
                                var data = {
                                    type : "paypal",
                                    email : result.email
                                };
                            } else {
                                var data = {
                                    type : "card",
                                    cardType : result.cardType,
                                    maskedNumber : 'XXXX-'+result.last4,
                                    expirationDate : result.expirationDate
                                };
                            }
                            res.status(200).json({source:true, details:data});
                        }
                    });*/
                } else {
                    res.status(200).json({source:false, details: []});
                }
            }
        });
    },
    makeDefaultSubscription : function(req,res) {
        async.waterfall([
            //Update default card
            function findCustomer(callback) {
                BTController.updateDefaultSubscription(req.params.token, function(err, result){
                    if(err){
                        logger.error('Error at makeDefaultSubscription updateDefaultSubscription with new cardToken for clientID ' + req.session.clientID + 'error' + JSON.stringify(err));
                        callback(null, false);
                    } else {
                        callback(null, true);
                    }
                });
            },
            //Update token in client collection
            function updateToken(btUpdate, callback){
                if(btUpdate){
                    Client.findOneAndUpdate({_id : mongoose.Types.ObjectId(req.session.clientID)},{$set:{paymentMethodToken : req.params.token}}, function(err, doc) {
                        if(err){
                            logger.error("Error at makeDefaultSubscription update payment method token for clientID "+ req.session.clientID+" error "+JSON.stringify(err));
                            callback("Can't update token!", null);
                        } else {
                            callback(null, btUpdate, doc.subscriptionID);
                        }
                    });
                }else {
                    callback(null, btUpdate, false);
                }
            },
            //Update token in subscription
            function updateSubscription(btUpdate, subscriptionID, callback) {
                if(btUpdate && subscriptionID) {
                    var data = {
                        paymentMethodToken: req.params.token
                    };
                    BTController.updateSubscription(subscriptionID, data, function(err, result){
                        if(err){
                            logger.error('Error at makeDefaultSubscription updateSubscription with new paymentToken for clientID ' + req.session.clientID + 'error' + JSON.stringify(err));
                            callback("Can't update subscription!", null);
                        } else {
                            callback(null, result.subscription ? result.subscription.status : false);
                        }
                    });
                } else {
                    callback(null, false);
                }
            }
        ],function (err, success) {
            if(err){
                res.status(400).json({"message": "Unable to update default card", status: false});
            } else {
                res.status(200).json({"message": "Successfully updated default card", status: success});
            }
        });
    },
    deleteCardDetails : function(req,res) {
        BTController.deletePaymentMethod(req.params.token, function(err, result){
            if(err){
                res.status(400).json({"message": "Unable to delete card details"});
            } else {
                res.status(200).json({"message": "Sucessfully deleted card details"});
            }
        });
    },

    braintreeWebhook : function(req, res) {
        logger.error("Braintree Webhook request received");
        BTController.parseWebhook(req.body, function(err, result){
            logger.error("Braintree Webhook request parsed "+JSON.stringify(result));
            /*if(err) {
                logger.error("Error at braintreeWebhook parseWebhook "+JSON.stringify(err));
                res.status(400).end();
            } else {
                logger.error("Braintree Webhook request parsed "+JSON.stringify(result));
                /!*if(result.kind === 'subscription_went_past_due') {
                    var subscriptionID = result.subscription.id;
                    BTController.cancelSubscription(subscriptionID, function(err, cresult){
                        if(err){
                            logger.error("Error at braintreeWebhook cancelSubscription for subscriptionID "+subscriptionID+" error "+JSON.stringify(err));
                        }
                    });
                } else *!/
                if(result.kind === 'subscription_charged_successfully'){
                    var subscriptionID = result.subscription.id;
                    var subscription = result.subscription;
                    var billingPeriodStart = subscription.billingPeriodStartDate;
                    var billingPeriodEnd = subscription.billingPeriodEndDate;
                    var transaction = subscription.transactions[0];
                    var newExpiryDate = billingPeriodEnd;
                    var newSuspensionDate = moment(newExpiryDate).add(10,'days').toDate();
                    var newTerminationDate = moment(newExpiryDate).add(60,'days').toDate();
                    var paymentObj = {
                        planID : transaction.planId,
                        paymentID : transaction.id,
                        amount : transaction.amount,
                        state : transaction.statusHistory[0].status,
                        type : transaction.statusHistory[0].transactionSource,
                        billingPeriodStart : billingPeriodStart,
                        billingPeriodEnd : billingPeriodEnd,
                        createdDate : new Date(),
                        webhookKind : result.kind
                    };

                    Client.findOne({subscriptionID:subscriptionID},{subscriptionAction : 1, payments : 1}, function(err, doc){
                        if(err) {
                            logger.error("Error at braintreeWebhook find client to get subscriptionAction for subscriptionID "+subscriptionID+" payment Object "+JSON.stringify(paymentObj)+" error "+JSON.stringify(err));
                            Client.update({subscriptionID:subscriptionID},{$set:{expiryDate : billingPeriodEnd, suspensionDate : newSuspensionDate, terminationDate : newTerminationDate}, $push:{payments:paymentObj}},function(err){
                                if(err){
                                    logger.error("Error at braintreeWebhook update client for subscriptionID "+subscriptionID+" payment Object "+JSON.stringify(paymentObj)+" error "+JSON.stringify(err));
                                }
                            });
                        } else {
                            doc.payments.forEach(function(payment){
                                if(payment.paymentID == paymentObj.paymentID){
                                    paymentObj.amount = 0;
                                }
                            });
                            if(doc.subscriptionAction == 'Upgrade' || doc.subscriptionAction == 'Downgrade') {
                                paymentObj.billingPeriodStart = new Date();
                                paymentObj.type = doc.subscriptionAction;
                            }
                            Client.findOneAndUpdate({subscriptionID: subscriptionID}, {
                                $set: {
                                    expiryDate: billingPeriodEnd,
                                    suspensionDate: newSuspensionDate,
                                    terminationDate: newTerminationDate
                                }, $push: {payments: paymentObj}
                            },{ new: true}, function (err, client) {
                                if (err) {
                                    logger.error("Error at braintreeWebhook update client for subscriptionID " + subscriptionID + " payment Object " + JSON.stringify(paymentObj) + " error " + JSON.stringify(err));
                                } else {
                                    //Update the role of super admin if in billing role
                                    var ruClientID = _.isEmpty(client) ? null : client._id;
                                    async.waterfall([
                                        function (roleCallback) {
                                            Role.findOne({
                                                "roleName": "BILLING"
                                            }, {_id: 1}, function (err, billingRole) {
                                                roleCallback(err, billingRole);
                                            })
                                        },
                                        function (billingRole, adminRoleCallback) {
                                            Role.findOne({
                                                clientID: ruClientID,
                                                "roleName": "SUPERADMIN"
                                            }, {_id: 1}, function (err, adminRole) {
                                                adminRoleCallback(err, billingRole, adminRole);
                                            })
                                        },
                                        function (billingRole, adminRole, roleUpdateCallback) {
                                            var bRoleId = _.isEmpty(billingRole) ? null : billingRole._id;
                                            var aRoleId = _.isEmpty(adminRole) ? null : adminRole._id;
                                            User.updateOne({
                                                "client.clientID": ruClientID,
                                                isAdmin: true,
                                                "client.roles": [bRoleId]
                                            }, {$set: {"client.roles": [aRoleId]}}, function (err, roleUpdated) {
                                                logger.error("braintreeWebhook update user role for subscriptionID " + subscriptionID + " clientID " + JSON.stringify(ruClientID) + " status " + JSON.stringify(roleUpdated));
                                                roleUpdateCallback(err, roleUpdated);
                                            });
                                        }
                                    ], function (err) {
                                        if (err) {
                                            logger.error("Error at braintreeWebhook update user role for subscriptionID " + subscriptionID + " payment Object " + JSON.stringify(paymentObj) + " error " + JSON.stringify(err));
                                        }
                                    });
                                }
                            });
                        }
                    });
                } else if(result.kind === 'subscription_charged_unsuccessfully') {
                    //Send email notification to user.
                    var subscriptionID = result.subscription.id;
                    var subscription = result.subscription;
                    var billingPeriodStart = subscription.billingPeriodStartDate;
                    var billingPeriodEnd = subscription.billingPeriodEndDate;
                    var transaction = subscription.transactions[0];
                    var paymentObj = {
                        planID: transaction.planId,
                        paymentID: transaction.id,
                        amount: transaction.amount,
                        state: transaction.statusHistory[0].status,
                        type: transaction.statusHistory[0].transactionSource,
                        billingPeriodStart: billingPeriodStart,
                        billingPeriodEnd: billingPeriodEnd,
                        createdDate: transaction.createdAt,
                        webhookKind : result.kind
                    };

                    Client.update({subscriptionID: subscriptionID}, {$push: {payments: paymentObj}}, function (err) {
                        if (err) {
                            logger.error("Error at braintreeWebhook charge unsuccessful update client for subscriptionID " + subscriptionID + " payment Object " + JSON.stringify(paymentObj) + " error " + JSON.stringify(err));
                        }
                    });

                    var today = new Date();
                    var monthYear = moment(new Date(today.getFullYear(), today.getMonth(), 1)).format('MMM YYYY');
                    var subject = monthYear+" Subscription Payment – Failed";

                    Client.aggregate([
                        {
                            $match: {
                                subscriptionID:subscriptionID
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

                    ]).exec(function(err, docs){
                        if(err){
                            logger.error("Error at braintreeWebhook charge_unsuccessfull find client for subscriptionID "+subscriptionID+" error "+JSON.stringify(err));
                        } else {
                            if(docs.length > 0) {
                                var doc = docs[0];
                                var userID = doc.userID;
                                var clientID = doc._id;
                                var mailObj = {};
                                mailObj.toaddress = doc.email;
                                mailObj.cc = config.mailer.cc;
                                mailObj.subject = subject;
                                mailer.sendEmail("FAILURE_NOTICE", mailObj, clientID, userID);
                            }
                        }
                    });
                }
                res.status(200).end();
            }*/
        });
    },

    updateChoosedRegion: function (req, res) {
        if (!_.isEmpty(req.body.regionID)) {
            var updateQueryOpt = {};
            if (req.body.regionID.indexOf('All') <= -1) {
                updateQueryOpt = {$set: {choosedRegion: req.body.regionID}};
                req.session.choosedRegion = req.body.regionID;
            } else if (req.body.regionID.indexOf('All') > -1) {
                updateQueryOpt = {$unset: {choosedRegion: 1}};
                if (req.session.isAdmin || req.session.fireMan) {
                    delete req.session.choosedRegion;
                } else {
                    req.session.choosedRegion = ['All'];
                }
            } else {
                updateQueryOpt = {$unset: {choosedRegion: 1}};
            }
            User.updateOne({_id: mongoose.Types.ObjectId(req.session.userID)}, updateQueryOpt, function (err, user) {
                if (err) {
                    logger.error("Error on updateChoosedRegion for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                }
                res.status(200).json({message: "Region updated"});
            })
        } else {
            res.status(404).json({message: "Region not available"})
        }
    },

    createUserAgreement :function(req,res) {
        if (req.session.userID) {
            useragreement.userAgreementPdf(req.session.clientID, req.session.userID, function (err, agreement) {
                if (err) {
                    logger.error("Error occurred in createUserAgreement for ClientID- " + req.session.clientID + " and UserID- " +req.session.userID + " Stack" + JSON.stringify(err));
                    res.status(400).json({message: "failed"});
                } else {
                    res.status(200).json({message: "created"});
                }
            })
        } else {
            res.status(400).json({message: "something went wrong"});
        }
    },

    downloadUserAgreementPDF: function(req, res){
        res.sendFile(path.resolve('./reports/user-agreement-'+req.session.clientID+'.pdf'));
    },

    getLoginDetails: function (req, res) {
        var startDate = moment(new Date(req.params.startDate)).utcOffset("+0000").startOf('day').toDate();
        var endDate = moment(new Date(req.params.endDate)).utcOffset("+0000").endOf('day').toDate();
        var fromDate = moment(new Date(req.params.startDate)).startOf('day').toDate();
        var toDate = moment(new Date(req.params.endDate)).endOf('day').toDate();

        UserWorkLogHours.aggregate([
            {
                $match: {
                    "clientID": mongoose.Types.ObjectId(req.params.clientID),
                    "loginTime": {
                        "$gte": fromDate,
                        "$lte": toDate,
                    }
                }
            },
            {
                $lookup: {
                    "from": "users",
                    "localField": "userID",
                    "foreignField": "_id",
                    "as": "user"
                }
            },
            {
                $unwind: "$user"
            },
            {
                $project: {
                    clientID: 1,
                    userName: "$user.displayName",
                    userID: 1,
                    time_Spent: 1,
                    loginTime: {
                        "$dateToString": {
                            "format": "%m-%d-%Y",
                            "date": {"$subtract": ["$loginTime", new Date().getTimezoneOffset() * 60 * 1000]},
                        }
                    },
                    logoutTime: 1,
                }
            },
            {
                $group: {
                    _id: {loginTime: "$loginTime",userID: "$userID"},
                    "userName": {"$first": "$userName"},
                    "clientID": {"$first": "$clientID"},
                    "time_Spent": {$push: "$time_Spent"}
                }
            },
            {
                $project: {
                    _id: 1,
                    userName: 1,
                    clientID: 1,
                    time_Spent: {"$sum": "$time_Spent"},

                }
            },
            {
                $group: {
                    _id: "$_id.userID",
                    "userName": {"$first": "$userName"},
                    "clientID": {"$first": "$clientID"},
                    "timeCalculation": {$push: {loginTime: "$_id.loginTime", "time_Spent": "$time_Spent"}}

                }
            }
        ]).exec(function (err, userWorkLogHours) {
            if (err) {
                logger.error("Error occurred in getLoginDetails for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                res.status(400).json({message: "something went wrong"});
            } else {
                var range = [];
                var arr = [];
                var worklog = [];
                var exportOptions;
                var differentDays = Math.ceil((Math.abs(endDate.getTime() - startDate.getTime())) / (1000 * 3600 * 24))
                for (var i = 0; i < differentDays; i++) {
                    range.push(moment(new Date(req.params.startDate)).add(i, 'days').format("MM-DD-YYYY"));
                }
                _.forEach(userWorkLogHours, function (obj) {
                    var userinfo = {};
                    userinfo["User Name"] = obj.userName;
                    _.forEach(range, function (dateRange) {
                        var total = 0;
                        _.forEach(obj.timeCalculation, function (cal) {
                            if (cal.loginTime == dateRange) {
                                total += cal.time_Spent;
                            }
                        })
                        if (total) {
                            var diffHrs = Math.floor(total / 60); // hours
                            var minutes = total % 60;
                            total = diffHrs + ":" + minutes;

                        }
                        userinfo[dateRange] = total ? total : "0.00";

                    })
                    worklog.push(userinfo);
                })

                exportOptions = {
                    data: worklog, header: {
                        // _id: "_id",
                        userName: "User Name",
                        // clientID: "clientID",
                    }
                }
                for (var i = 0; i < range.length; i++) {
                    exportOptions.header[range[i]] = range[i];
                }
                res.status(200).json(exportOptions)
            }
        })
    }
}

var activeParticipantsCount =function (clientID,retCount){

    Participant.count({"clientID": mongoose.Types.ObjectId(clientID), "isActive": true },function(err,count){
        if(err){
            retCount(err,null);
        }else{
            retCount(null,count);
        }
    });
};

var participantsCount =function (clientID,retCount){

    Participant.count({"clientID": mongoose.Types.ObjectId(clientID)},function(err,count){
        if(err){
            retCount(err,null);
        }else{
            retCount(null,count);
        }
    });
};

var programsCount = function (clientID,retCount){
    Initiative.count({"clientID": mongoose.Types.ObjectId(clientID)},function(err,count){
        if(err){
            retCount(err,null);
        }else{
            retCount(null,count);
        }
    });

};

var usersCount = function (clientID,retCount){
    User.count({"client.clientID": mongoose.Types.ObjectId(clientID)},function(err,count){
        if(err){
            retCount(err,null);
        }else{
            retCount(null,count);
        }
    });
};

var calcPrice = function (clientID, currentSubs, newSubs, months, callback) {
    var currentDate = new Date();
    //currentDate.setDate(currentDate.getDate() + 45);
    var newExpiryDate = new Date();
    var days = months * 30;
    var payInfo = {};

    currentSubs.perDayPrice = currentSubs.price / 30;
    newSubs.perDayPrice = newSubs.price / 30;

    try {
        var curExpiryDate = new Date(currentSubs.expiryDate);
        var curSuspensionDate = new Date(currentSubs.suspensionDate);

        if (new String(currentSubs.planID).valueOf() == new String(newSubs._id).valueOf()) {
            payInfo.planID = currentSubs.planID;
            payInfo.action = "Renew";
            payInfo.numbParticipants = currentSubs.numbParticipants;
            payInfo.price = currentSubs.price * months;

            if (currentDate > curSuspensionDate) {
                newExpiryDate = new Date();
                newExpiryDate.setDate(newExpiryDate.getDate() + (days - 10)); // suspension period "10 days" deducted from actual paid days
            } else {
                newExpiryDate = new Date(currentSubs.expiryDate);
                newExpiryDate.setDate(newExpiryDate.getDate() + days);
            }

            payInfo.expiryDate = newExpiryDate;
            callback(null, payInfo);

        } else {

            payInfo.planID = newSubs._id;
            payInfo.numbParticipants = newSubs.numbParticipants;
            newExpiryDate = new Date(currentDate);

            if (currentSubs.grade < newSubs.grade) { //upgrade

                payInfo.action = "Upgrade";

                if (currentDate <= curExpiryDate) { //upgrade subscription before expiry date

                    var timeDiff = Math.abs(curExpiryDate.getTime() - currentDate.getTime());
                    var diffDays = Math.ceil(timeDiff / (1000 * 3600 * 24));

                    payInfo.price = newSubs.price * months;
                    var totalDays = ((currentSubs.perDayPrice * diffDays) + (newSubs.price * months)) / newSubs.perDayPrice;
                    totalDays = Math.round(totalDays);
                    newExpiryDate.setDate(newExpiryDate.getDate() + totalDays);

                } else if (currentDate > curExpiryDate) {

                    var timeDiff = Math.abs(currentDate.getTime() - curExpiryDate.getTime());
                    var diffDays = Math.ceil(timeDiff / (1000 * 3600 * 24));
                    newExpiryDate.setDate(newExpiryDate.getDate() + days);

                    if (diffDays < 10) {
                        payInfo.price = (newSubs.price * months) + (diffDays * currentSubs.perDayPrice);
                    } else {
                        payInfo.price = (newSubs.price * months) + (10 * currentSubs.perDayPrice);
                    }
                }

                payInfo.expiryDate = newExpiryDate;
                callback(null, payInfo);

            } else { // downgrade

                //get participant count
                participantsCount(clientID, function (err, count) {
                    if (err) {
                        logger.error("Error occurred while getting client count in renew subscription for client "+clientID+ " error "+ JSON.stringify(err));
                        callback(new errors.DatabaseError("Something went wrong. please contact support"), null);
                    } else {
                        //check participant count < new plan's allowed participant count
                        if(count < newSubs.numbParticipants){
                            payInfo.action = "Downgrade";

                            if (currentDate <= curExpiryDate) { //downgrade subscription before expiry date
                                var timeDiff = Math.abs(curExpiryDate.getTime() - currentDate.getTime());
                                var diffDays = Math.ceil(timeDiff / (1000 * 3600 * 24));

                                payInfo.price = newSubs.price * months;
                                var totalDays = ((currentSubs.perDayPrice * diffDays) + (newSubs.price * months)) / newSubs.perDayPrice;
                                totalDays = Math.round(totalDays);
                                newExpiryDate.setDate(newExpiryDate.getDate() + totalDays);

                            } else if (currentDate > curExpiryDate) {
                                var timeDiff = Math.abs(currentDate.getTime() - curExpiryDate.getTime());
                                var diffDays = Math.ceil(timeDiff / (1000 * 3600 * 24));
                                newExpiryDate.setDate(newExpiryDate.getDate() + days);

                                if (diffDays < 10) {
                                    payInfo.price = (newSubs.price * months) + (diffDays * currentSubs.perDayPrice);
                                } else {
                                    payInfo.price = (newSubs.price * months) + (10 * currentSubs.perDayPrice);
                                }
                            }

                            payInfo.expiryDate = newExpiryDate;
                            callback(null, payInfo);

                        } else {
                            logger.error("Error: current client count greater than new plan's allowed client count");
                            callback(new errors.SignupError("Client count exceeds new plan's allowed client count"), null);
                        }
                    }
                });
            }
        }

    } catch (err) {
        callback(err, null);
    }
}

function generateUsrAdtLogReport(clientID, callback) {

    User.find({"client.clientID" : clientID, isAdmin : false, fireMan: {$ne : true}}, { firstName: 1, lastName: 1, status: 1, email: 1, lastLoginDate: 1}).exec(function (err, docs) {
        if (err) {
            callback(err, null);
        } else {
            callback(null, docs);
        }
    });
}

function generatePDF(data, templatePath, clientID, userID, fileName, callback) {
    //var pageSize = 'A2';
    if(data && data.arr && data.arr.length > 0){
        var columns = Object.keys(data.arr[0]).length;
        var pageSize = (columns > 6)?'A2':'A4';
    } else {
        pageSize = 'A4';
    }
    var template = new EmailTemplate(path.join(templatesDir, templatePath));
    template.render(data, function (err, results) {
        if (err) {
            logger.error("Error occurred in generatePDF -"+templatePath+" for ClientID- " + clientID + " and UserID- " + userID + " Stack" + JSON.stringify(err));
            callback(err, null);
        } else {
            var options = {format: pageSize,
                "header": {
                    "height": data.headerHeight
                },
                "footer": {
                    "height": data.footerHeight,
                    "contents":data.footerContent
                }};
            pdf.create(results.html, options).toFile(path.resolve('./reports/' + fileName + '-' + clientID + '.pdf'), function (err, pdfStream) {
                if (err) {
                    logger.error("Error occurred in generatePDF -"+templatePath+" for ClientID- " + clientID + " and UserID- " + userID + " Stack" + JSON.stringify(err));
                    callback(err, null);
                } else {
                    callback(null, {message: "created"});
                }
            });
        }
    });
}

function matchRegion(userRegion, editRegion, userID, callback) {
    var success = userRegion.every(function (region) {
        return editRegion.indexOf(region) !== -1;
    });
    if (success) {
        callback(null, success)
    } else {
        async.parallel({
            participant: function (parUser) {
                Participant.findOne({$or : [{"assignedTo.userID": userID},{"criminaljusticehistory.probationOfficer.userID": userID},{"caseMgntReviews.reviewedBy": userID}]}).exec(function (err, puser) {
                    parUser(err, puser);
                });
            },
            caseplan: function (cUser) {
                Caseplan.findOne({"followupLogs.user": userID}).exec(function (err, cuser) {
                    cUser(err, cuser);
                });
            },
        }, function (err, result) {
            if (err) {
                callback(err, null);
            } else {
                if (result) {
                    if (!_.isEmpty(result.participant) || !_.isEmpty(result.caseplan)) {
                        callback(null, false);
                    } else {
                        callback(null, true);
                    }
                } else {
                    callback(null, true);
                }
            }
        });
    }
}

function paymentInvoiceMs(clientID, userID, updatedUser, paymentsObj, mailObj, callback) {
    var today = new Date();
    var invoiceDate = moment(new Date(), 'MM-DD-YYYY').format('MM-DD-YYYY');
    var dueDate = (moment(new Date(paymentsObj.billingPeriodStart), 'MM-DD-YYYY').format('MM-DD-YYYY')) + ' to ' +
        (moment(new Date(paymentsObj.billingPeriodEnd), 'MM-DD-YYYY').format('MM-DD-YYYY'));
    var monthYear = moment(new Date(today.getFullYear(), today.getMonth(), 1)).format('MMM YYYY');
    var data = {
        logoPath: "file:///" + path.resolve('./public/img/reentry_logo.png'),
        invoiceDate: invoiceDate,
        dueDate: dueDate,
        orgName: updatedUser.client.clientName,
        phone: updatedUser.phone,
        amount: "$" + parseFloat(paymentsObj.amount || 0).toFixed(2),
        monthName: moment(new Date(today.getFullYear(), today.getMonth(), 1)).format('MMMM')
    };
    if (!_.isEmpty(updatedUser.address)) {
        data.address1 = updatedUser.address.address1 || '';
        data.address2 = updatedUser.address.address2 || '';
        data.address3 = (updatedUser.address.city || '') + (updatedUser.address.state || '') + " " + (updatedUser.address.zip || '');
    }
    var templatePath = 'invoice';
    var template = new EmailTemplate(path.join(templatesDir, templatePath));
    var fileName = "invoice-" + clientID + ".pdf";
    async.waterfall([
        //Render Template
        function (templateCallback) {
            template.render(data, function (renderErr, results) {
                if (renderErr) {
                    logger.error("Error at Manage Subscription - paymentInvoice template.render for ClientID- " + clientID + " Stack" + JSON.stringify(renderErr));
                    templateCallback(err, null);
                } else {
                    templateCallback(null, results);
                }
            });
        },
        //Invoice pdf creation && email
        function (results, pdfCallback) {
            var options = {format: 'A4'};
            pdf.create(results.html, options).toFile(path.resolve('./reports/' + fileName), function (createErr, pdfStream) {
                if (createErr) {
                    logger.error("Error at Manage Subscription - paymentInvoice  pdf.create for ClientID- " + clientID + " Stack" + JSON.stringify(createErr));
                    pdfCallback(createErr, null);
                } else {
                    var attachments = [];
                    attachments.push({
                        filename: fileName,
                        file: fileName,
                        path: './reports/' + fileName
                    });
                    mailObj.toaddress = updatedUser.email;
                    mailObj.cc = config.mailer.cc;
                    mailObj.subject = "Manage Subscription Service – " + monthYear + " Invoice";
                    mailObj.attachments = attachments;

                    try {
                        var invoiceHistory = new InvoiceHistory();
                        invoiceHistory.clientID = clientID;
                        invoiceHistory.clientName = updatedUser.client.clientName;
                        invoiceHistory.userID = userID;
                        invoiceHistory.planID = paymentsObj.planID;
                        invoiceHistory.address = updatedUser.address;
                        invoiceHistory.phone = updatedUser.phone;
                        invoiceHistory.email = updatedUser.email;
                        invoiceHistory.price = paymentsObj.amount;
                        invoiceHistory.invoiceDate = invoiceDate;
                        invoiceHistory.dueDate = dueDate;
                        invoiceHistory.created = today;
                        invoiceHistory.save(function (err, invoice) {
                            if (err) {
                                logger.error("Error at Manage Subscription - save invoice inside paymentInvoice for ClientID- " + clientID + " Stack" + JSON.stringify(err));
                            }
                        });
                    } catch (e) {
                        logger.error("Error at Manage Subscription - catch block inside save invoice for ClientID- " + clientID + " Stack" + JSON.stringify(e));
                    }
                    mailer.sendEmail("PAYMENT_STATUS", mailObj, clientID, userID);
                    pdfCallback(null, data);
                }
            });
        }

    ], function (err, invoiceResult) {
        callback(err, invoiceResult);
    })
}

function getroleAccess(clientID, roleID, callback) {
    var role = [];
    roleID.forEach(function (roles) {
        role.push(mongoose.Types.ObjectId(roles));
    });
    Role.aggregate([
        {
            $match:{
                "clientID":mongoose.Types.ObjectId(clientID),
                _id: {$in: role}
            }
        },
        {
            $group: {
                _id:"$clientID",
                access:{ "$push": "$access" }
            }
        },
        {
            $project: {
                "access": {
                    "$reduce": {
                        "input": "$access",
                        "initialValue": [],
                        "in": { "$setUnion": ["$$value", "$$this"] }
                    }
                }
            }
        }
    ]).exec(function (err, docs) {
        if (err) {
            callback(err, null)
        } else {
            if(docs.length > 0){
                callback(null, docs[0].access)
            }else{
                callback(null, [])
            }
        }
    });
}

function userStatistics(clientID,callback){
    Client.aggregate([
        {
            $match: {_id: mongoose.Types.ObjectId(clientID)}
        },
        {
            $project: {
                numOfUsers:1
            }
        },
        {
            $lookup: {
                "from": "users",
                "localField": "_id",
                "foreignField": "client.clientID",
                "as": "users"
            }
        },
        {
            $project: {
                "numOfUsers": 1,
                "totalUsers": {
                    "$size": "$users"
                },
                "activeUsers": {
                    "$filter": {
                        input: "$users",
                        as: "usr",
                        cond:{$and:[{$eq: ["$$usr.status", 'Active']},{$ne: ["$$usr.fireMan", true]}]}
                    }
                }
            }
        },
        {
            $project: {
                numOfUsers: 1,
                totalUsers: 1,
                activeUsers: {
                    "$size": "$activeUsers"
                }
            }
        }

    ]).exec(function (err, doc) {
        callback(err, doc)
    });
};
