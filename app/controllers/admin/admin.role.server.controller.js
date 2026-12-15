var _                   = require('lodash'),
    errorHandler        = require('../errors.server.controller.js'),
    mongoose            = require('mongoose'),
    Role                = mongoose.model('Role'),
    FunctionSettings    = mongoose.model('FunctionSettings'),
    async               = require('async'),
    logger              = require('../../logger');


module.exports = {

    createNewRole: function (req, res) {
        var clientID = req.session.clientID;
        var userID = req.session.userID;

        var role = new Role(req.body);
        role.created = new Date();
        role.clientID = clientID;
        role.createdBy = userID;

        if(!_.isEmpty(role.access)){
            async.waterfall([
                function getFuncSetting(callback) {
                    findFuncSetting(clientID, function (err, doc) {
                        if (err || _.isEmpty(doc)) {
                            logger.error('Error occured during function setting query in createNewRole for clientID ' + clientID + ' and userID ' + userID + 'info ' + JSON.stringify(err));
                            callback(null, []);
                        } else {
                            callback(null, doc);
                        }
                    })
                },
                function roleInsetion(hasSplFn) {
                    if((!_.isEmpty(hasSplFn)) && (!_.isEmpty(hasSplFn[0].action))){
                        if((hasSplFn[0].action.indexOf('VFFIAssessments')>-1)){
                            if((role.access.indexOf('assessments.write')>-1)||(role.access.indexOf('rnrtools.write')>-1)){
                                role.access.push('fmhprepostAssessment.write');
                            } else if((role.access.indexOf('assessments.read')>-1) ||(role.access.indexOf('rnrtools.read')>-1)){
                                role.access.push('fmhprepostAssessment.read');
                            }
                        }
                        if((hasSplFn[0].action.indexOf('CJMAssessments')>-1)){
                            if((role.access.indexOf('assessments.write')>-1)){
                                role.access.push('finalmeasuresAssessment.write');
                            } else if((role.access.indexOf('assessments.read')>-1)){
                                role.access.push('finalmeasuresAssessment.read');
                            }
                        }
                        if ((hasSplFn[0].action.indexOf('RCCCForms') > -1)) {
                            if ((role.access.indexOf('casemanagement') <= -1)) {
                                role.access.push('casemanagement');
                            }
                            if ((role.access.indexOf('formstemplates') <= -1)) {
                                role.access.push('formstemplates');
                            }
                            role.access.push('disclosureform');
                            role.access.push('disclosureform.read');
                            role.access.push('indserviceplan');
                            role.access.push('indserviceplan.write');
                        }
                    }

                    var cjUser = req.session.email.split('@');
                    if(req.session.clientID === '6247032dada9a77eccf08356' || req.session.clientID === '62470394ada9a77eccf0835e'|| req.session.clientID === '62470444ada9a77eccf0836e'|| req.session.clientID === '68405c4270a6080d79cefd92'|| req.session.clientID === '624703e9ada9a77eccf08366'|| req.session.clientID === '61bb89cd5a735d13c076ee8b'){
                        role.access.push('cj_form');
                    }

                    role.save(function (err) {
                        if (err) {
                            logger.error('Error occured during createNewRole for clientID ' + req.session.clientID + ' and userID ' + req.session.userID + 'info ' + JSON.stringify(err));
                            if ((err.code == 11000) || (err.code == 11001)) {
                                return res.status(400).send({"message": "Already exists"});
                            } else {
                                return res.status(400).send({
                                    message: "unable to save role"
                                });
                            }
                        } else {
                            return res.status(200).send({"message": "success"});
                        }
                    });
                }
            ], function (err, result) {

            })
        } else {
            res.status(400).json({message: "Invalid data"});
        }
    },

    getAllRoles : function (req, res) {
        Role.find({"clientID": req.session.clientID, "roleName" : {$ne: "SUPERADMIN"}},{roleName:1,roleDesc:1}).exec(function (err, roles) {
            if (err) {
                logger.error('Error occured during getAllRoles for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(roles);
            }
        });
    },

    getRoleByID : function (req, res) {
        Role.findById(mongoose.Types.ObjectId(req.params.roleID),function (err, role) {
            if (err) {
                logger.error('Error occured during getRoleByID for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(role);
            }
        });
    },

    updateRole : function (req, res) {
        if(!_.isEmpty(req.body.access)){
            async.waterfall([
                function getFuncSetting(callback) {
                    findFuncSetting(req.session.clientID, function (err, doc) {
                        if (err || _.isEmpty(doc)) {
                            logger.error('Error occured during function setting query in updateRole for clientID ' + req.session.clientID + ' and userID ' + req.session.userID + 'info ' + JSON.stringify(err));
                            callback(null, []);
                        } else {
                            callback(null, doc);
                        }
                    })
                },
                function roleUpdation(hasSplFn) {
                    if((!_.isEmpty(hasSplFn)) && (!_.isEmpty(hasSplFn[0].action))){
                        _.remove(req.body.access, function(role) {
                            switch (role){
                                case 'fmhprepostAssessment.read':
                                case 'fmhprepostAssessment.write':
                                case 'finalmeasuresAssessment.read':
                                case 'finalmeasuresAssessment.write':
                                case 'disclosureform':
                                case 'disclosureform.read':
                                case 'indserviceplan':
                                case 'indserviceplan.write':
                                    return true
                            }
                        });
                        if((hasSplFn[0].action.indexOf('VFFIAssessments')>-1)){
                            if((req.body.access.indexOf('assessments.write')>-1) || (req.body.access.indexOf('rnrtools.write')>-1)){
                                req.body.access.push('fmhprepostAssessment.write');
                            } else if((req.body.access.indexOf('assessments.read')>-1) || (req.body.access.indexOf('rnrtools.read')>-1)){
                                req.body.access.push('fmhprepostAssessment.read');
                            }
                        }
                        if((hasSplFn[0].action.indexOf('CJMAssessments')>-1)){
                            if((req.body.access.indexOf('assessments.write')>-1)){
                                req.body.access.push('finalmeasuresAssessment.write');
                            } else if((req.body.access.indexOf('assessments.read')>-1)){
                                req.body.access.push('finalmeasuresAssessment.read');
                            }
                        }
                        if ((hasSplFn[0].action.indexOf('RCCCForms') > -1)) {
                            if ((req.body.access.indexOf('casemanagement') <= -1)) {
                                req.body.access.push('casemanagement');
                            }
                            if ((req.body.access.indexOf('formstemplates') <= -1)) {
                                req.body.access.push('formstemplates');
                            }
                            req.body.access.push('disclosureform');
                            req.body.access.push('disclosureform.read');
                            req.body.access.push('indserviceplan');
                            req.body.access.push('indserviceplan.write');
                        }
                    }
                    Role.update({_id: req.body._id}, {$set :req.body, "updated" : new Date(), "updatedBy" : req.session.userID}, function (err, role) {
                        if (err) {
                            logger.error('Error occured during updateRole for clientID ' + req.session.clientID + ' and userID ' + req.session.userID + 'info ' + JSON.stringify(err));
                            if ((err.code == 11000) || (err.code == 11001)) {
                                return res.status(400).json({"message": "Already exists"});
                            } else {
                                return res.status(400).json({
                                    message: errorHandler.getErrorMessage(err)
                                });
                            }
                        } else {
                            return res.status(200).json({message: "success"});
                        }
                    });
                }
            ], function (err, result) {

            })
        } else {
            res.status(400).json({message: "Invalid data"});
        }
    }
}

function findFuncSetting(clientID, callback) {
    FunctionSettings.aggregate([
        {
            $match: {
                clientID: mongoose.Types.ObjectId(clientID),
                enabled: true
            }
        },
        {
            $group: {
                _id: "$clientID",
                action: {
                    $push: "$functionCode"
                }
            }
        }
    ]).exec(function (err, doc) {
        callback(err, doc);
    });
}
