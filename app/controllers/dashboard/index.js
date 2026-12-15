
var _                           = require('lodash'),
    mongoose                    = require('mongoose'),
    Participant                 = mongoose.model('Participant'),
    Initiative                  = mongoose.model('Initiative'),
    User                        = mongoose.model('User'),
    TodoList                    = mongoose.model('TodoList'),
    Supplier                    = mongoose.model('Supplier'),
    Attendance                  = mongoose.model('Attendance'),
    DashboardSettings			= mongoose.model('DashboardSettings'),
    Settings 					= mongoose.model('Settings'),
    Client                      = mongoose.model('Client'),
    Caseplan                    = mongoose.model('Caseplan'),
    DocumentMapping             = mongoose.model('DocumentMapping'),
    Referral                    = mongoose.model('Referral'),
    RiskAnalysis                = mongoose.model('RiskAnalysis'),
    NeedAnalysis                = mongoose.model('NeedAnalysis'),
    RnrAnalysis                 = mongoose.model('RnrAnalysis'),
    AssignmentStatus            = mongoose.model('AssignmentStatus'),
    async                       = require("async"),
    moment                      = require("moment"),
    logger                      = require('../../logger'),
    mailer                      = require('../email.server.controller'),
    ObjectID                    = require('mongodb').ObjectID,
    errorHandler                = require('../errors.server.controller.js'),
    config                      = require('./../../config'),
    nodemailer                  = require('nodemailer'),
    sendGrid                    = require('sendgrid')(config.mailKey);
    require('moment-recur2');

var dashboardCardDetails = {
    "Analytics and Graphs":{'role':'reprot_chart','functionName':reports,'access':'reports.view_reports'},
    "All Crimes Report":{'role':'recidivism_report','functionName':allcrimeCount,'access':'reports.view_reports_basicrecidivism'},
    "Assessments":{'role':'assessments','functionName':assessmentCount,'access':'assessments.view_assessments'},
    "Assignments":{'role':'assignments','functionName':assignmentsCount,'access':'programming.view_assignments'},
    "Attendance":{'role':'attendances','functionName':attendanceCount,'access':'programming.view_attendances'},
    "Attendance Report":{'role':'case_mgnt_report','functionName':reports,'access':'reports.view_reports_attendance'},
    "Billings":{'role':'billing','functionName':transactionCount,'access':'administration.billing'},
    "Case Load Report":{'role':'case_mgnt_report','functionName':caseloadCount,'access':'reports.view_reports_caseload'},
    "Case Notes Report":{'role':'case_mgnt_report','functionName':reports,'access':'reports.view_reports_casenotes'},
    "Case Plan":{'role':'case_plan','functionName':caseplanCount,'access':'assessments.view_caseplan'},
    "Clients":{'role':'demographic_info','functionName':participantsCount,'access':'participants.view_participants'},
    "Client Activity Report":{'role':'administrative_report','functionName':reports,'access':'reports.participant_activity_report'},
    "Client Contact Listing":{'role':'general_report','functionName':participantsCount,'access':'reports.view_reports_general'},
    "Completion Report":{'role':'programming_report','functionName':completionCount,'access':'reports.view_reports_completion'},
    "Contacts and Reviews":{'role':'reviews','functionName':reviewsCount,'access':'assessments.view_reviews'},
    "Custom Report":{'role':'custom_report','functionName':reports,'access':'reports.custom'},
    "Demographics Report":{'role':'general_report','functionName':participantsCount,'access':'reports.view_reports_demographics'},
    "Forms and Templates":{'role':'formstemplates','functionName':formandtemplateCount,'access':'assessments.forms_templates'},
    "Home Plan Report":{'role':'general_report','functionName':homeplanCount,'access':'reports.view_reports_homeplan'},
    "Justice History Report":{'role':'general_report','functionName':criminaljusticeCount,'access':'reports.view_reports_criminaljusticehistory'},
    "Like-Crime Report":{'role':'recidivism_report','functionName':likecrimeCount,'access':'reports.view_reports_recidivismbyoffense'},
    "Need Report":{'role':'programming_report','functionName':programsCount,'access':'reports.view_reports_need'},
    "Participation Report":{'role':'programming_report','functionName':reports,'access':'reports.view_reports_participation'},
    "Partners":{'role':'suppliers', 'functionName':partnerCount,'access':'suppliers.view_suppliers'},
    "Partner Report":{'role':'case_mgnt_report', 'functionName':reports,'access':'reports.view_reports_supplier'},
    "Pre-Admit Programming":{'role':'inmate_program', 'functionName':preadmitCount,'access':'programming.view_inmate_program'},
    "Program Budget Report":{'role':'programming_report', 'functionName':programsCount,'access':'reports.view_reports_programbudget'},
    "Referrals":{'role':'referral', 'functionName':referralCount,'access':'assessments.view_referrals'},
    "RNR":{'role':'rnrtools', 'functionName':rnrCount,'access':'assessments.rnr_toolkit'},
    "Services":{'role':'initiatives', 'functionName':programsCount,'access':'programming.view_initiatives'},
    "User Audit Log":{'role':'user_auditlog', 'functionName':usersCount,'access':'administration.view_reports_userauditlog'},
    "User Management":{'role':'user_mgnt', 'functionName':usersCount,'access':'administration.view_user'},
    "Utilization Report":{'role':'programming_report', 'functionName':programsCount,'access':'reports.view_reports_utilization'}}

module.exports = {

    /* Dashboard counter */
    getdashboardConfig: function (req, res) {
        DashboardSettings.findOne({
            plan : req.params.plan
        },{countWidgets: 1}, function (err, data) {
            if (err) {
                logger.error("Error on getdashboardConfig for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                res.status(400).json({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(data);
            }
        })
    },

    /*getCount: function (req, res) {
        async.waterfall([
            function (list) {
                Settings.findOne({
                    clientID: mongoose.Types.ObjectId(req.session.clientID),
                    userID: mongoose.Types.ObjectId(req.session.userID)
                }, {counts: 1}, function (err, setting) {
                    if (err) {
                        logger.error("Error on getCount for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                        res.status(400).json({
                            message: errorHandler.getErrorMessage(err)
                        });
                    } else {
                        if(!setting){
                            res.send({message: "Setting Not available"});
                        }else{
                            list(err, setting.counts);
                        }
                    }
                })
            },
            function (list, delInitiative) {
                var queryList = {};
                for (i = 0; i < list.length; i++) {
                    switch (list[i]) {
                        case 'Analytics and Graphs':
                            queryList["Analytics and Graphs"] = function (report) {
                                if(req.params.dashboardCard == "true") {
                                    cardName(req.matchCondObj, 'reports.view_reports', '', '', report)
                                }else if(req.session.rols.indexOf('reports')> -1 && req.session.rols.indexOf('reprot_chart.read')> -1){
                                    reports(req.matchCondObj, 'reports.view_reports', '', '', report);
                                }else{
                                    reports(req.matchCondObj, '#', 'disabled', 'Not accessed', report);
                                }
                            }
                            break;
                        case 'All Crimes Report':
                            queryList["All Crimes Report"] = function (allcrime) {
                                if(req.params.dashboardCard == "true") {
                                    cardName(req.matchCondObj, 'reports.view_reports_basicrecidivism', '', '', allcrime)
                                }else if(req.session.rols.indexOf('reports')> -1 && req.session.rols.indexOf('recidivism_report.read')> -1){
                                    allcrimeCount(req.matchCondObj, 'reports.view_reports_basicrecidivism', '', '', allcrime);
                                }else{
                                    allcrimeCount(req.matchCondObj, '#', 'disabled', 'Not accessed', allcrime);
                                }
                            }
                            break;
                        case 'Assessments':
                            queryList.Assessments = function (assessment) {
                                if(req.params.dashboardCard == "true") {
                                    cardName(req.matchCondObj, 'assessments.view_assessments', '', '', assessment)
                                }else if(req.session.rols.indexOf('assessments.read')> -1 || req.session.rols.indexOf('assessments.write')> -1){
                                    assessmentCount(req.matchCondObj, 'assessments.view_assessments', '', '', assessment);
                                }else{
                                    assessmentCount(req.matchCondObj, '#', 'disabled', 'Not accessed', assessment);
                                }
                            }
                            break;
                        case 'Assignments':
                            queryList.Assignments = function (assignment) {
                                if(req.params.dashboardCard == "true") {
                                    cardName(req.matchCondObj, 'programming.view_assignments', '', '', assignment)
                                }else if(req.session.rols.indexOf('assignments.read')> -1 || req.session.rols.indexOf('assignments.write')> -1){
                                    assignmentsCount(req.matchCondObj, 'programming.view_assignments', '', '', assignment);
                                }else{
                                    assignmentsCount(req.matchCondObj, '#', 'disabled', 'Not accessed', assignment);
                                }
                            }
                            break;
                        case 'Attendance':
                            queryList.Attendance = function (attendance) {
                                if(req.params.dashboardCard == "true") {
                                    cardName(req.matchCondObj, 'programming.view_attendances', '', '', attendance)
                                }else if(req.session.rols.indexOf('attendances.read')> -1 || req.session.rols.indexOf('attendances.write')> -1){
                                    attendanceCount(req.matchCondObj, 'programming.view_attendances', '', '', attendance);
                                }else{
                                    attendanceCount(req.matchCondObj, '#', 'disabled', 'Not accessed', attendance);
                                }
                            }
                            break;
                        case 'Attendance Report':
                            queryList["Attendance Report"] = function (report) {
                                if(req.params.dashboardCard == "true") {
                                    cardName(req.matchCondObj, 'reports.view_reports_attendance', '', '', report)
                                }else if(req.session.rols.indexOf('reports')> -1 && req.session.rols.indexOf('case_mgnt_report.read')> -1){
                                    reports(req.matchCondObj, 'reports.view_reports_attendance', '', '', report);
                                }else{
                                    reports(req.matchCondObj, '#', 'disabled', 'Not accessed', report);
                                }
                            }
                            break;
                        case 'Billings':
                            queryList.Billings = function (billing) {
                                if(req.params.dashboardCard == "true") {
                                    cardName(req.matchCondObj, 'administration.billing', '', '', billing)
                                }else if(req.session.rols.indexOf('billing.read')> -1 || req.session.rols.indexOf('billing.write')> -1){
                                    transactionCount(req.matchCondObj, 'administration.billing', '', '', billing);
                                }else{
                                    transactionCount(req.matchCondObj, '#', 'disabled', 'Not accessed', billing);
                                }
                            }
                            break;
                        case 'Case Load Report':
                            queryList["Case Load Report"] = function (caseload) {
                                if(req.params.dashboardCard == "true") {
                                    cardName(req.matchCondObj, 'reports.view_reports_caseload', '', '', caseload)
                                }else if(req.session.rols.indexOf('reports')> -1 && req.session.rols.indexOf('case_mgnt_report.read')> -1){
                                    caseloadCount(req.matchCondObj, 'reports.view_reports_caseload', '', '', caseload);
                                }else{
                                    caseloadCount(req.matchCondObj, '#', 'disabled', 'Not accessed', caseload);
                                }
                            }
                            break;
                        case 'Case Notes Report':
                            queryList["Case Notes Report"] = function (report) {
                                if(req.params.dashboardCard == "true") {
                                    cardName(req.matchCondObj, 'reports.view_reports_casenotes', '', '', report)
                                }else if(req.session.rols.indexOf('reports')> -1 && req.session.rols.indexOf('case_mgnt_report.read')> -1){
                                    reports(req.matchCondObj, 'reports.view_reports_casenotes', '', '', report);
                                }else{
                                    reports(req.matchCondObj, '#', 'disabled', 'Not accessed', report);
                                }
                            }
                            break;
                        case 'Case Plan':
                            queryList["Case Plan"] = function (caseplan) {
                                if(req.params.dashboardCard == "true") {
                                    cardName(req.matchCondObj, 'assessments.view_caseplan', '', '', caseplan)
                                }else if(req.session.rols.indexOf('case_plan.read')> -1 || req.session.rols.indexOf('case_plan.write')> -1){
                                    caseplanCount(req.matchCondObj, 'assessments.view_caseplan', '', '', caseplan);
                                }else{
                                    caseplanCount(req.matchCondObj, '#', 'disabled', 'Not accessed', caseplan);
                                }
                            }
                            break;
                        case 'Clients':
                            queryList.Clients = function (client) {
                                if(req.params.dashboardCard == "true") {
                                    cardName(req.matchCondObj, 'participants.view_participants', '', '', client)
                                }else if(req.session.rols.indexOf('demographic_info.read')> -1 || req.session.rols.indexOf('demographic_info.write')> -1){
                                    participantsCount(req.matchCondObj, 'participants.view_participants', '', '', client);
                                }else{
                                    participantsCount(req.matchCondObj, '#', 'disabled', 'Not accessed', client);
                                }
                            }
                            break;
                        case 'Client Activity Report':
                            queryList["Client Activity Report"] = function (report) {
                                if(req.params.dashboardCard == "true") {
                                    cardName(req.matchCondObj, 'reports.participant_activity_report', '', '', report)
                                }else if(req.session.rols.indexOf('reports')> -1 && req.session.rols.indexOf('administrative_report.read')> -1){
                                    reports(req.matchCondObj, 'reports.participant_activity_report', '', '', report);
                                }else{
                                    reports(req.matchCondObj, '#', 'disabled', 'Not accessed', report);
                                }
                            }
                            break;
                        case 'Client Contact Listing':
                            queryList["Client Contact Listing"] = function (report) {
                                if(req.params.dashboardCard == "true") {
                                    cardName(req.matchCondObj, 'reports.view_reports_general', '', '', report)
                                }else if(req.session.rols.indexOf('reports')> -1 && req.session.rols.indexOf('general_report.read')> -1){
                                    participantsCount(req.matchCondObj, 'reports.view_reports_general', '', '', report);
                                }else{
                                    participantsCount(req.matchCondObj, '#', 'disabled', 'Not accessed', report);
                                }
                            }
                            break;
                        case 'Completion Report':
                            queryList["Completion Report"] = function (report) {
                                if(req.params.dashboardCard == "true") {
                                    cardName(req.matchCondObj, 'reports.view_reports_completion', '', '', report)
                                }else if(req.session.rols.indexOf('reports')> -1 && req.session.rols.indexOf('programming_report.read')> -1){
                                    completionCount(req, 'reports.view_reports_completion', '', '', report);
                                }else{
                                    completionCount(req, '#', 'disabled', 'Not accessed', report);
                                }
                            }
                            break;
                        case 'Contacts and Reviews':
                            queryList["Contacts and Reviews"] = function (reviews) {
                                if(req.params.dashboardCard == "true") {
                                    cardName(req.matchCondObj, 'assessments.view_reviews', '', '', reviews)
                                }else if(req.session.rols.indexOf('reviews.read')> -1 || req.session.rols.indexOf('reviews.write')> -1){
                                    reviewsCount(req.matchCondObj, 'assessments.view_reviews', '', '', reviews);
                                }else{
                                    reviewsCount(req.matchCondObj, '#', 'disabled', 'Not accessed', reviews);
                                }
                            }
                            break;
                        case 'Custom Report':
                            queryList["Custom Report"] = function (report) {
                                if(req.params.dashboardCard == "true") {
                                    cardName(req.matchCondObj, 'reports.custom', '', '', report)
                                }else if(req.session.rols.indexOf('reports')> -1 && req.session.rols.indexOf('custom_report.read')> -1){
                                    reports(req.matchCondObj, 'reports.custom', '', '', report);
                                }else{
                                    reports(req.matchCondObj, '#', 'disabled', 'Not accessed', report);
                                }
                            }
                            break;
                        case 'Demographics Report':
                            queryList["Demographics Report"] = function (demographic) {
                                if(req.params.dashboardCard == "true") {
                                    cardName(req.matchCondObj, 'reports.view_reports_demographics', '', '', demographic)
                                }else if(req.session.rols.indexOf('reports')> -1 && req.session.rols.indexOf('general_report.read')> -1){
                                    participantsCount(req.matchCondObj, 'reports.view_reports_demographics', '', '', demographic);
                                }else{
                                    participantsCount(req.matchCondObj, '#', 'disabled', 'Not accessed', demographic);
                                }
                            }
                            break;
                        case 'Forms and Templates':
                            queryList["Forms and Templates"] = function (template) {
                                if(req.params.dashboardCard == "true") {
                                    cardName(req.matchCondObj, 'assessments.forms_templates', '', '', template)
                                }else if(req.session.rols.indexOf('formstemplates.read')> -1 || req.session.rols.indexOf('formstemplates.write')> -1){
                                    formandtemplateCount(req.matchCondObj, 'assessments.forms_templates', '', '', template);
                                }else{
                                    formandtemplateCount(req.matchCondObj, '#', 'disabled', 'Not accessed', template);
                                }
                            }
                            break;
                        case 'Home Plan Report':
                            queryList["Home Plan Report"] = function (homeplan) {
                                if(req.params.dashboardCard == "true") {
                                    cardName(req.matchCondObj, 'reports.view_reports_homeplan', '', '', homeplan)
                                }else if(req.session.rols.indexOf('reports')> -1 && req.session.rols.indexOf('general_report.read')> -1){
                                    homeplanCount(req.matchCondObj, 'reports.view_reports_homeplan', '', '', homeplan);
                                }else{
                                    homeplanCount(req.matchCondObj, '#', 'disabled', 'Not accessed', homeplan);
                                }
                            }
                            break;
                        case 'Justice History Report':
                            queryList["Justice History Report"] = function (criminaljustice) {
                                if(req.params.dashboardCard == "true") {
                                    cardName(req.matchCondObj, 'reports.view_reports_criminaljusticehistory', '', '', criminaljustice)
                                }else if(req.session.rols.indexOf('reports')> -1 && req.session.rols.indexOf('general_report.read')> -1){
                                    criminaljusticeCount(req.matchCondObj, 'reports.view_reports_criminaljusticehistory', '', '', criminaljustice);
                                }else{
                                    criminaljusticeCount(req.matchCondObj, '#', 'disabled', 'Not accessed', criminaljustice);
                                }
                            }
                            break;
                        case 'Like-Crime Report':
                            queryList["Like-Crime Report"] = function (likecrime) {
                                if(req.params.dashboardCard == "true") {
                                    cardName(req.matchCondObj, 'reports.view_reports_recidivismbyoffense', '', '', likecrime)
                                }else if(req.session.rols.indexOf('reports')> -1 && req.session.rols.indexOf('recidivism_report.read')> -1){
                                    likecrimeCount(req.matchCondObj, 'reports.view_reports_recidivismbyoffense', '', '', likecrime);
                                }else{
                                    likecrimeCount(req.matchCondObj, '#', 'disabled', 'Not accessed', likecrime);
                                }
                            }
                            break;
                        case 'Need Report':
                            queryList["Need Report"] = function (need) {
                                if(req.params.dashboardCard == "true") {
                                    cardName(req.matchCondObj, 'reports.view_reports_need', '', '', need)
                                }else if(req.session.rols.indexOf('reports')> -1 && req.session.rols.indexOf('programming_report.read')> -1){
                                    programsCount(req.matchCondObj, 'reports.view_reports_need', '', '', need);
                                }else{
                                    programsCount(req.matchCondObj, '#', 'disabled', 'Not accessed', need);
                                }
                            }
                            break;
                        case 'Participation Report':
                            queryList["Participation Report"] = function (report) {
                                if(req.params.dashboardCard == "true") {
                                    cardName(req.matchCondObj, 'reports.view_reports_participation', '', '', report)
                                }else if(req.session.rols.indexOf('reports')> -1 && req.session.rols.indexOf('programming_report.read')> -1){
                                    reports(req.matchCondObj, 'reports.view_reports_participation', '', '', report);
                                }else{
                                    reports(req.matchCondObj, '#', 'disabled', 'Not accessed', report);
                                }
                            }
                            break;
                        case 'Partners':
                            queryList.Partners = function (partner) {
                                if(req.params.dashboardCard == "true") {
                                    cardName(req.matchCondObj, 'suppliers.view_suppliers', '', '', partner)
                                }else if(req.session.rols.indexOf('suppliers')> -1){
                                    partnerCount(req.matchCondObj, 'suppliers.view_suppliers', '', '', partner);
                                }else{
                                    partnerCount(req.matchCondObj, '#', 'disabled', 'Not accessed', partner);
                                }
                            }
                            break;
                        case 'Partner Report':
                            queryList["Partner Report"] = function (report) {
                                if(req.params.dashboardCard == "true") {
                                    cardName(req.matchCondObj, 'reports.view_reports_supplier', '', '', report)
                                }else if(req.session.rols.indexOf('reports')> -1 && req.session.rols.indexOf('case_mgnt_report.read')> -1){
                                    reports(req.matchCondObj, 'reports.view_reports_supplier', '', '', report);
                                }else{
                                    reports(req.matchCondObj, '#', 'disabled', 'Not accessed', report);
                                }
                            }
                            break;
                        case 'Pre-Admit Programming':
                            queryList["Pre-Admit Programming"] = function (preadmit) {
                                if(req.params.dashboardCard == "true") {
                                    cardName(req.matchCondObj, 'programming.view_inmate_program', '', '', preadmit)
                                }else if(req.session.rols.indexOf('inmate_program.read')> -1 || req.session.rols.indexOf('inmate_program.write')> -1){
                                    preadmitCount(req.matchCondObj, 'programming.view_inmate_program', '', '', preadmit);
                                }else{
                                    preadmitCount(req.matchCondObj, '#', 'disabled', 'Not accessed', preadmit);
                                }
                            }
                            break;
                        case 'Program Budget Report':
                            queryList["Program Budget Report"] = function (programs) {
                                if(req.params.dashboardCard == "true") {
                                    cardName(req.matchCondObj, 'reports.view_reports_programbudget', '', '', programs)
                                }else if(req.session.rols.indexOf('reports')> -1 && req.session.rols.indexOf('programming_report.read')> -1){
                                    programsCount(req.matchCondObj, 'reports.view_reports_programbudget', '', '', programs);
                                }else{
                                    programsCount(req.matchCondObj, '#', 'disabled', 'Not accessed', programs);
                                }
                            }
                            break;
                        case 'Referrals':
                            queryList.Referrals = function (referral) {
                                if(req.params.dashboardCard == "true") {
                                    cardName(req.matchCondObj, 'assessments.view_referrals', '', '', referral)
                                }else if(req.session.rols.indexOf('referral.read')> -1 || req.session.rols.indexOf('referral.write')> -1){
                                    referralCount(req.matchCondObj, 'assessments.view_referrals', '', '', referral);
                                }else{
                                    referralCount(req.matchCondObj, '#', 'disabled', 'Not accessed', referral);
                                }
                            }
                            break;
                        case 'RNR Toolkit':
                            queryList.RNR = function (rnr) {
                                if(req.params.dashboardCard == "true") {
                                    cardName(req.matchCondObj, 'assessments.rnr_toolkit', '', '', rnr)
                                }else if(req.session.rols.indexOf('rnrtools.read')> -1 || req.session.rols.indexOf('rnrtools.write')> -1){
                                    rnrCount(req.matchCondObj, 'assessments.rnr_toolkit', '', '', rnr);
                                }else{
                                    rnrCount(req.matchCondObj, '#', 'disabled', 'Not accessed', rnr);
                                }
                            }
                            break;
                        case 'Services':
                            queryList.Services = function (service) {
                                if(req.params.dashboardCard == "true") {
                                    cardName(req.matchCondObj, 'programming.view_initiatives', '', '', service)
                                }else if(req.session.rols.indexOf('initiatives.read')> -1 || req.session.rols.indexOf('initiatives.write')> -1){
                                    programsCount(req.matchCondObj, 'programming.view_initiatives', '', '', service);
                                }else{
                                    programsCount(req.matchCondObj, '#', 'disabled', 'Not accessed', service);
                                }
                            }
                            break;
                        case 'User Audit Log':
                            queryList["User Audit Log"] = function (user) {
                                if(req.params.dashboardCard == "true") {
                                    cardName(req.matchCondObj, 'administration.view_reports_userauditlog', '', '', user)
                                }else if(req.session.rols.indexOf('user_auditlog.read')> -1 || req.session.rols.indexOf('user_auditlog.write')> -1){
                                    usersCount(req.matchCondObj, 'administration.view_reports_userauditlog', '', '', user);
                                }else{
                                    usersCount(req.matchCondObj, '#', 'disabled', 'Not accessed', user);
                                }
                            }
                            break;
                        case 'User Management':
                            queryList["User Management"] = function (user) {
                                if(req.params.dashboardCard == "true") {
                                    cardName(req.matchCondObj, 'administration.view_user', '', '', user)
                                }else if(req.session.rols.indexOf('user_mgnt.read')> -1 || req.session.rols.indexOf('user_mgnt.write')> -1){
                                    usersCount(req.matchCondObj, 'administration.view_user', '', '', user);
                                }else{
                                    usersCount(req.matchCondObj, '#', 'disabled', 'Not accessed', user);
                                }
                            }
                            break;
                        case 'Utilization Report':
                            queryList["Utilization Report"] = function (utilization) {
                                if(req.params.dashboardCard == "true") {
                                    cardName(req.matchCondObj, 'reports.view_reports_utilization', '', '', utilization)
                                }else if(req.session.rols.indexOf('reports')> -1 && req.session.rols.indexOf('programming_report.read')> -1){
                                    programsCount(req.matchCondObj, 'reports.view_reports_utilization', '', '', utilization);
                                }else{
                                    programsCount(req.matchCondObj, '#', 'disabled', 'Not accessed', utilization);
                                }
                            }
                            break;
                    }
                }
                async.parallel(queryList, function (err, result) {
                    if (err) {
                        logger.error('Error occured at getCount for clientID ' + req.session.clientID + ' and userID ' + req.session.userID + 'info ' + JSON.stringify(err));
                        res.status(400).json(err);
                    } else {
                        res.status(200).json({'status': 'success', 'counter': result});
                    }
                });
            }
        ], function (err, result) {
            if (err) {
                res.status(400).json(err);
            }
        });
    },*/

    getCardName: function (req, res){
        Settings.findOne({
            clientID: mongoose.Types.ObjectId(req.session.clientID),
            userID: mongoose.Types.ObjectId(req.session.userID)
        }, {counts: 1}, function (err, setting) {
            if (err) {
                logger.error("Error on getCardName for clientID " + req.session.clientID + " userID " + req.session.userID + " stack " + JSON.stringify(err));
                res.status(400).json({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                var cardObj = {}
                var reportList = ["Analytics and Graphs","Attendance Report","Case Notes Report","Client Activity Report","Custom Report","Participation Report","Partner Report"];
                if (setting.counts) {
                    for (i = 0; i < setting.counts.length; i++) {
                        var dashboardName = setting.counts[i] == 'RNR Toolkit' ? 'RNR' : setting.counts[i];
                        var separateCard = dashboardCardDetails[dashboardName]
                        if (req.session.rols.toString().indexOf(separateCard.role) > -1) {
                            if (reportList.indexOf(dashboardName) > -1) {
                                cardObj[setting.counts[i]] = {count: -1,link: separateCard.access,class: '',message: ''};
                            } else {
                                cardObj[dashboardName] = {count: '',link: separateCard.access,class: '', message: ''};
                            }
                        }
                    }
                }
                res.status(200).json({'counter': cardObj});
            }
        })
    },

    getCounts: function(req,res){
        var cardname = req.params.cardname;
        var individualCard = dashboardCardDetails[cardname];
        var queryList = {};
        var matchCond = req.params.cardname == 'Completion Report' ? req : req.matchCondObj;
        var functionName = dashboardCardDetails[cardname].functionName;
        if (req.session.rols.toString().indexOf(individualCard.role) > -1) {
            functionName(matchCond, individualCard.access, '', '', function(err,result){
                if (err) {
                    logger.error('Error occured at getCounts for clientID ' + req.session.clientID + ' and userID ' + req.session.userID + 'info ' + JSON.stringify(err));
                    res.status(400).json(err);
                } else {
                    queryList[cardname]=result;
                    res.status(200).json({'status': 'success', 'counter':queryList});
                }
            });
        }
    },

    getTodoList:function(req,res){
       getTodoList(req.session.clientID,req.session.userID,req.matchCondObj["region"] ,function(err,list){
           if(err){
               logger.error('Error occured at getTodoList for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
               res.status(400).json({"status":'error',"message":'Something went wrong while retrieving tasks'});
           }else{
               res.status(200).json({"todoList":list});
           }
       });
    },

    addTodoList:function(req,res){
        var task = new TodoList();
        task.title=req.body.newTask;
        task.clientID = req.session.clientID;
        task.privacy = 'Private';
        task.type = 'todo';
        task.created = new Date();
        task.updated = new Date();
        task.userID = req.session.userID;
        task.groupDateID = new ObjectID();
        task.status="uncompleted";
        task.save(function(err,data){
            if(err){
                logger.error('Error occurred at addTodoList task save for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                res.status(400).json({"status":'error',"message":'Something went wrong while adding task'});
            }else{
                getTodoList(req.session.clientID,req.session.userID,req.matchCondObj["region"],function(err,list){
                    if(err){
                        logger.error('Error occurred at addTodoList getTodoList call for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                        res.status(400).json({"status":'error',"message":'Something went wrong while retrieving tasks'});
                    }else{
                        res.status(200).json({"todoList":list});
                    }
                });
            }

        });
    },

    updateTodoList:function(req,res){
        TodoList.update({"_id":mongoose.Types.ObjectId(req.body.id)},{'completed' : req.body.completed,"updated":new Date()},function(err,data){
            if(err){
                logger.error('Error occurred at updateTodoList for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                res.status(400).json({"status":'error',"message":'Something went wrong while changing status'});
            }else{
                res.status(200).json({"status":'success',"message":'Task status changed successfully!'});
            }
        });
    },

    deleteTodoList:function(req,res){
        TodoList.find({ "groupDateID":mongoose.Types.ObjectId(req.params.taskID) }).remove().exec();
        getTodoList(req.session.clientID,req.session.userID,req.matchCondObj["region"],function(err,list){
            if(err){
                logger.error('Error occurred at deleteTodoList getTodoList call  for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                res.status(400).json({"status":'error',"message":'Something went wrong while retrieving task'});
            }else{
                res.status(200).json({"status":'success',"message":'Task deleted successfully',"todoList":list});
            }
        });
    },

    addEvent: function (req, res) {

        var nftnDateList = [];
        var participants = [];
        async.waterfall([
            function (sendemail) {
                try {
                    var startDate = new Date(req.body.startDate),
                     startDateCpy = new Date(req.body.startDate),
                     endDate = new Date(req.body.endDate),
                     startTime = new Date(req.body.startTime),
                     clientID = req.session.clientID,
                     userID = req.session.userID,
                     dateList = [],
                     groupID = new ObjectID(),
                     nftnDates = [],
                     users = req.body.usersList,
                     timeOffset = req.body.timeOffset;

                    _.forEach(req.body.prcntsContacts, function (prcnt) {
                        var prcntObj = {};
                        if(prcnt.prcntID){
                            prcntObj.prcntID = prcnt.prcntID;
                            prcntObj.prcntEmail = prcnt.prcntEmail;
                            participants.push(prcntObj);
                        }
                    });
                    //Create array for date
                    if (startDate <= endDate) {

                        if(req.body.repeat === true) {

                            var recurrence = moment();
                            var recurrences =[];
                            if(req.body.repeatType =='Daily'){
                                if(req.body.dailyOption == 'days') {
                                    recurrences = recurrence.recur({ start:startDate, end :endDate }).every(req.body.dailyFreq, "days");
                                } else if(req.body.dailyOption == 'weekday'){
                                    recurrences = recurrence.recur({ start:startDate,end :endDate }).every([1,2,3,4,5]).daysOfWeek();
                                }
                            } else if(req.body.repeatType == 'Weekly'){
                                recurrences = recurrence.recur({ start:startDate,end :endDate }).every(req.body.weeklyOption).daysOfWeek();
                            } else if(req.body.repeatType == 'Monthly') {
                                if(req.body.monthlyOption == 'day') {
                                    recurrences = recurrence.recur({ start:startDate,end :endDate }).every(req.body.monthDay).daysOfMonth();
                                } else if(req.body.monthlyOption == 'weekday') {
                                    recurrences = recurrence.recur({ start:startDate,end :endDate }).every(req.body.monthWeekDay).daysOfWeek().every([req.body.monthWeek]).weeksOfMonthByDay();
                                }
                            }
                            dateList = recurrences.all("MM-DD-YYYY");
                        } else {
                            dateList.push(startDate);
                        }
                        _.forEach(dateList, function (date, index) {
                            date = new Date(date);
                            //Notification list dates
                            if(req.body.isNftnEmail){
                                if(_.isEmpty(req.body.nftnLists)){
                                    nftnDates = [];
                                } else {
                                    /*calndarNftnDatesCalc(req.body.nftnLists, startDateCpy, date, startTime,function (nftnDateList) {
                                        nftnDates = nftnDateList;
                                    });*/
                                    calndarNftnDatesCalc(req.body.nftnLists, startDateCpy, date, startTime, function (nftnDateList) {
                                        nftnDates = nftnDateList;
                                    });
                                }
                            }
                            if(date < new Date()){
                                nftnDateList = nftnDates;
                            }

                            var task = new TodoList(req.body);
                            task.created = new Date();
                            task.updated = new Date();
                            task.userID = userID;
                            task.clientID = clientID;
                            task.allDay = (req.body.allday)?true:false;
                            task.groupDateID = groupID;
                            task.nftnLists = req.body.nftnLists;
                            task.isNftnEmail = req.body.isNftnEmail;
                            task.users = users;
                            task.participants = participants;
                            task.startdate = startDate;
                            task.endDate = endDate;
                            task.start = date;
                            task.end = (req.body.repeat)?date:endDate;
                            task.nftnDates = nftnDates;
                            task.timeOffset = timeOffset;
                            task.save(function (err, data) {
                                if (err) {
                                    logger.error('Error occurred at addTodoList for clientID ' + req.session.clientID + ' and userID ' + req.session.userID + 'info ' + JSON.stringify(err));
                                }
                            });
                        });
                    }
                    if(_.isEmpty(dateList)){
                        var error = [];
                        error['errors']={"date":{"message":"No date falls within this range!"}};
                        sendemail(error,null);
                    }else {
                        sendemail(null,'success');
                    }
                }
                catch(e){
                    sendemail(e,null);
                }
            },
            function (data, done) {

                if(req.body.isNftnEmail){
                    if(!_.isEmpty(nftnDateList)){
                        var event = req.body;
                        event.startTime = formatAMPM(new Date(event.startTime), req.body.timeOffset).toString();
                        event.endTime = formatAMPM(new Date(event.endTime), req.body.timeOffset).toString();
                        var emailDetail = {};
                        if(req.body.privacy === 'Public'){
                            var users = [],
                                participantsList = [];
                            users.push(mongoose.Types.ObjectId(req.session.userID));
                            _.forEach(req.body.usersList, function (uid) {
                                users.push(mongoose.Types.ObjectId(uid));
                            });

                            _.forEach(participants, function (prcnt) {
                                participantsList.push(mongoose.Types.ObjectId(prcnt.prcntID));
                            });
                            edetailsForEmail(users,participantsList,participants, function (err, contacts) {
                                if(err){
                                    res.send(400).json({"message": "Cannot send mail..."})
                                } else {
                                    emailDetail.contacts = contacts;
                                    emailDetail.startTime = event.startTime;
                                    emailDetail.endTime = event.endTime;
                                    emailDetail.title = event.title;
                                    emailDetail.notes = event.notes|| '';
                                    emailDetail.date = new Date();
                                    emailDetail.nftnDates = nftnDateList;
                                    calndarEmailNftnMail(emailDetail, function (err, email) {
                                        if(err){
                                            done(err,null);
                                        } else {
                                            done(null,'success');
                                        }
                                    });
                                }
                            });
                        } else {
                            User.find({ "_id": mongoose.Types.ObjectId(req.session.userID)}, { "firstName": 1, "lastName": 1, "email": 1}, function (err, contacts) {
                                if(err){
                                    res.send(400).json({"message": "Cannot send mail..."})
                                } else {
                                    if(!_.isEmpty(contacts)){
                                        emailDetail.contacts = contacts;
                                        emailDetail.startTime = event.startTime;
                                        emailDetail.endTime = event.endTime;
                                        emailDetail.title = event.title;
                                        emailDetail.notes = event.notes;
                                        emailDetail.date = new Date();
                                        emailDetail.nftnDates = nftnDateList;
                                        calndarEmailNftnMail(emailDetail, function (err, email) {
                                            if(err){
                                                done(err,null);
                                            } else {
                                                done(null,'success');
                                            }
                                        });
                                    }
                                }
                            });
                        }
                    }
                }
                done(null,'success');
            }
        ], function (err,data) {
            if (err) {
                logger.error("Error occurred during calendar add event " + err.stack);
                res.status(400).json({"message" : "Something went wrong!"});
            } else {
                res.status(200).json({"message" : "success"});
            }
        });
    },

    getServiceInitiative: function (req, res) {
        req.matchCondObj["programname"] = mongoose.Types.ObjectId(req.params.serviceType);
        Initiative.aggregate(
            [
                // Stage 1
                {
                    $match: req.matchCondObj
                },
                // Stage 2
                {
                    $lookup: // Equality Match
                        {
                            from: "initiativelookups",
                            localField: "initiativename",
                            foreignField: "_id",
                            as: "initiative"
                        }
                },
                // Stage 3
                {
                    $unwind: {
                        path : "$initiative",
                        preserveNullAndEmptyArrays : true // optional
                    }
                },
                // Stage 4
                {
                    $group: {
                        "_id": "clientID",
                        "groupDateID": {$first: ""},
                        "initiative": {"$addToSet": {"_id": "$initiative._id", "initiative": "$initiative.initiative"}},
                    }
                },
                // Stage 5
                {
                    $project: {
                        "_id": 1,
                        "initiative": 1,
                    }
                },
            ]
    ).exec(function (err, initiative) {
            if (err) {
                logger.error('Error occurred at getServiceInitiative for clientID ' + req.session.clientID + ' and userID ' + req.session.userID + 'info ' + JSON.stringify(err));
                res.status(400).json({"message": 'Something went wrong while retrieving Initiative'});
            } else {
                res.status(200).json(initiative);
            }
        });
    },
    getServiceType: function (req, res) {
        TodoList.aggregate([
            {
                $match: {
                    "clientID" : mongoose.Types.ObjectId(req.session.clientID),
                    "type" : "Initiative"
                }
            },
            // Stage 2
            {
                $lookup: // Equality Match
                    {
                        from: "initiatives",
                        localField: "groupDateID",
                        foreignField: "initiativeEventID",
                        as: "initiative"
                    }
            },
            // Stage 3
            {
                $unwind: {
                    path : "$initiative",
                    preserveNullAndEmptyArrays : true
                }
            },
            // Stage 4
            {
                $project: {
                    "_id": 1,
                    "groupDateID": 1,
                    "programnameID": "$initiative.programname",
                }
            },
            // Stage 5
            {
                $lookup: // Equality Match
                    {
                        from: "programnames",
                        localField: "programnameID",
                        foreignField: "_id",
                        as: "programnames"
                    }
            },
            // Stage 6
            {
                $unwind: {
                    path : "$programnames",
                    preserveNullAndEmptyArrays : true // optional
                }
            },
            {
                $match: {
                    "programnames": { "$exists": true, "$ne": {} }
                }
            },
            // Stage 7
            {
                $group: {
                    "_id": "clientID",
                    "programnames": {"$addToSet": {"_id": "$programnames._id", "programNameDesc": "$programnames.programNameDesc"}},
                }
            },
            {
                $project: {
                    "_id": 1,
                    "programnames": 1,
                }
            },
        ]).exec(function (err, programname) {
            if (err) {
                logger.error("Error occurred during getServiceType for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(programname);
            }
        });
    },
    getServiceInitiativeEvents: function (req, res) {
        if (req.matchCondObj["region"]) {
            req.matchCondObj["regions"] = req.matchCondObj["region"];
            delete req.matchCondObj["region"];
        }
        var initiative = JSON.parse(req.params.initiative);
        if(!initiative.initiativename){
            req.matchCondObj["programname"] = mongoose.Types.ObjectId(initiative.programname);

        }else {
            req.matchCondObj["programname"] = mongoose.Types.ObjectId(initiative.programname);
            req.matchCondObj["initiativename"] =  mongoose.Types.ObjectId(initiative.initiativename);
        }
        Initiative.aggregate([
            // Stage 1
            {
                $match: req.matchCondObj
            },
            // Stage 2
            {
                $project: {
                    _id: 1,
                    clientID: 1,
                    programname: 1,
                    initiativename: 1,
                    initiativeEventID: {$ifNull: ["$initiativeEventID", 0]}
                }
            },
            // Stage 3
            {
                $lookup: // Equality Match
                    {
                        from: "todolists",
                        localField: "initiativeEventID",
                        foreignField: "groupDateID",
                        as: "todo"
                    }
            },
            // Stage 4
            {
                $unwind: {
                    path : "$todo",
                    preserveNullAndEmptyArrays : true // optional
                }
            },
            // Stage 5
            {
                $group: {
                    "_id": "initiativeEventID",
                    "todo": {"$addToSet":
                        {
                            id: "$todo._id",
                            title: "$todo.title",
                            type: "$todo.type",
                            start: "$todo.start",
                            end: "$todo.end",
                            startTime: "$todo.startTime",
                            endTime: "$todo.endTime",
                            color: "$todo.color",
                            allDay: "$todo.allDay",
                            groupDateID: "$todo.groupDateID",
                            nftnLists: "$todo.nftnLists",
                            isNftnEmail: "$todo.isNftnEmail",
                            timeOffset: "$todo.timeOffset",
                            EventID: "$todo.EventID"
                        }
                    }
                }
            },
        ]).exec(function (err, todo) {
            if (err) {
                logger.error("Error occurred during getServiceInitiativeEvents for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                return res.status(400).send({
                    message: errorHandler.getErrorMessage(err)
                });
            } else {
                res.status(200).json(todo);
            }
        });
    },
    getEvents: function (req, res) {
        var event = JSON.parse(req.params.event);
        event.firstDay = new Date(event.firstDay);
        event.lastDay = new Date(event.lastDay);
        if(event.cType == 'program'){
           /* var cType = {
                "clientID": mongoose.Types.ObjectId(req.session.clientID),
                "type" : "Initiative",
                "start": { $gte : event.firstDay , $lte : event.lastDay}
            }*/
            var cType = {
                $and: [{
                    "clientID":   mongoose.Types.ObjectId(req.session.clientID),
                    $or:[{
                        "start": { $gte : event.firstDay , $lte : event.lastDay}
                    }]
                }],
                $or:[
                    {
                        "type" : "Initiative"
                    },
                    {
                        "type" : "OneTimeEvent"
                    },
                ]
            }
        }else{
            var cType = {
                $and:[{ "clientID": mongoose.Types.ObjectId(req.session.clientID)},{$or: [{
                        "start": { $gte: event.firstDay, $lte: event.lastDay },
                    },
                        {
                            $and: [{"start": { $lte: event.firstDay }},{"end": { $gte:event.firstDay }}]
                        }]},{$or: [
                        {
                            "privacy": "Public", $or: [
                                {
                                    "userID": mongoose.Types.ObjectId(req.session.userID)
                                },
                                {
                                    "users": mongoose.Types.ObjectId(req.session.userID)
                                }]
                        },
                        {
                            "privacy": "Private", $or: [
                                {
                                    "type": {$nin: ["todo", "Initiative","OneTimeEvent"]},
                                    "userID": mongoose.Types.ObjectId(req.session.userID),
                                },
                                {
                                    "type": "Followup",
                                    "users": mongoose.Types.ObjectId(req.session.userID)
                                },
                                {
                                    "type": "Goals",
                                    "users": mongoose.Types.ObjectId(req.session.userID)
                                }
                            ]
                        }]}]
               // "start": { $gte : event.firstDay , $lte : event.lastDay}
            }
        }
        var getEventRegion = [
            {
                $match: cType
            },
            {
                $lookup: {
                    "from": "participants",
                    "localField": "groupDateID",
                    "foreignField": "assignments.assignmentEventID",
                    "as": "participantAssignment"
                }
            },
            {
                $unwind: {
                    path: "$participantAssignment",
                    "preserveNullAndEmptyArrays": true
                }
            },
            {
                $lookup: {
                    "from": "participants",
                    "localField": "groupDateID",
                    "foreignField": "caseMgntReviews.followupEventID",
                    "as": "participantFollowup"
                }
            },
            {
                $lookup: {
                    "from": "participants",
                    "localField": "groupDateID",
                    "foreignField": "dependents.litigationEventID",
                    "as": "participantLitigation"
                }
            },
            {
                $lookup: {
                    "from": "initiatives",
                    "localField": "groupDateID",
                    "foreignField": "initiativeEventID",
                    "as": "initiative"
                }
            },
            {
                $unwind: {
                    path: "$initiative",
                    "preserveNullAndEmptyArrays": true
                }
            },
            {
                $project: {
                    id: "$_id",
                    title: 1,
                    type: 1,
                    start: 1,
                    end: 1,
                    startTime: 1,
                    endTime: 1,
                    color: 1,
                    allDay: 1,
                    groupDateID: 1,
                    nftnLists: 1,
                    isNftnEmail: 1,
                    timeOffset: 1,
                    EventID: 1,
                    assignmentEventRegion: "$participantAssignment.assignments.region",
                    followupEventRegion: "$participantFollowup.region",
                    letigationEventRegion: "$participantLitigation.region",
                    initiativeRegion: "$initiative.regions"
                }
            }
        ];
        if (req.matchCondObj["region"]) {
            var withoutRegionTodo = ["Assignment", "Followup", "Litigation", "Initiative"];
            getEventRegion.push({
                $match: {
                    $or: [{assignmentEventRegion: req.matchCondObj["region"]}, {followupEventRegion: req.matchCondObj["region"]}, {letigationEventRegion: req.matchCondObj["region"]},
                        {initiativeRegion: req.matchCondObj["region"]},{type: {$nin: withoutRegionTodo}}]
                }
            })
        }
        TodoList.aggregate(getEventRegion).exec(function (err, list) {
            if (err) {
                logger.error('Error occurred at getEvents for clientID ' + req.session.clientID + ' and userID ' + req.session.userID + 'info ' + JSON.stringify(err));
                res.status(400).json({"message": 'Something went wrong while retrieving events'});
            } else {
                res.status(200).json({"events": list});
            }
        });
    },

    getEventInfo: function (req, res) {
        TodoList.findOne({"_id": mongoose.Types.ObjectId(req.params.eventID)}, {}).populate('users', '_id firstName lastName email status').exec(function (err, info) {
           if(err){
               res.status(400).json({"message":"Something went wrong"});
           } else {
              var info = info.toObject();
               info.edit = false;
               if(info.userID.toString() == req.session.userID.toString()){
                   info.edit = true;
               }
               if (info.type == "Event" || info.type == "Reminder" || info.type == "Task") {
                   info.isAutoGenerated = false;
               } else {
                   info.isAutoGenerated = true;
               }
               res.status(200).json(info);
           }
        });
    },

    updateEvent: function (req, res) {

        var nftnDates = [];
        var nftnDateList = [];
        var updateQry = {
            mthCondObj: {},
            setDataObj: {},
            multiOpt: {}
        };
        var startDateCpy = new Date(req.body.start);
        var startDateCpy1 = new Date(req.body.start);
        startDateCpy1.setHours(00,00,00,00);
        //Notification list dates
        if(!_.isEmpty(req.body.nftnLists)){
            _.forEach(req.body.nftnLists, function (date) {
                switch (date.nftnFrqncy) {
                    case "minutes":
                        startDateCpy = new Date(req.body.start);
                        nftnDates.push(new Date(startDateCpy.setMinutes(startDateCpy.getMinutes()- date.nftnNumber)));
                        break;
                    case "hours":
                        startDateCpy = new Date(req.body.start);
                        nftnDates.push(new Date(startDateCpy.setHours(startDateCpy.getHours()- date.nftnNumber)));
                        break;
                    case "days":
                        startDateCpy = new Date(req.body.start);
                        nftnDates.push(new Date(startDateCpy.setDate(startDateCpy.getDate()- date.nftnNumber)));
                        break;
                    case "weeks":
                        startDateCpy = new Date(req.body.start);
                        nftnDates.push(new Date(startDateCpy.setDate(startDateCpy.getDate()- (date.nftnNumber * 7))));
                        break;
                }
            })
        }

        if(startDateCpy1 < new Date()){
            nftnDateList = nftnDates;
        }

        TodoList.find({"groupDateID": mongoose.Types.ObjectId(req.body.groupDateID)}).exec(function (err, info) {
            if (err) {
                logger.error('Error occurred at updateEvent find for clientID ' + req.session.clientID + ' and userID ' + req.session.userID + 'info ' + JSON.stringify(err));
                res.status(400).json({"message": 'Something went wrong while update'});
            } else {
                if (_.isEmpty(info)) {
                    res.status(404).json({'type': 'warning', message: 'No rows found!'});
                } else {
                    if(info[0].userID.toString() === req.session.userID.toString()){
                        if(info.length >= 2 && (info[0].type !== 'Assignment' && info[0].type !== 'Followup' && info[0].type !== 'Litigation'&& info[0].type !== 'Goals')){
                            res.status(400).json({"message": 'Cannot change long event date/time. please delete and recreate new event'});
                        } else {
                            updateQry.mthCondObj = {
                                "groupDateID": mongoose.Types.ObjectId(req.body.groupDateID), "_id": mongoose.Types.ObjectId(req.body.id)
                            };
                            updateQry.multiOpt = {
                                multi: false
                            };
                            if( req.body.evntType === 'evntDrop') {
                                if(info[0].allDay){
                                    updateQry.setDataObj = {
                                        $set: { "startDate": new Date(req.body.start), "endDate": new Date(req.body.end), "startTime": new Date(req.body.startTime), "endTime": new Date(req.body.endTime), "updated": new Date(),
                                            "isNftnEmail": req.body.isNftnEmail, "timeOffset": req.body.timeOffset, "isUpdated": true
                                        }
                                    };
                                }else {
                                    updateQry.setDataObj = {
                                        $set: { "startDate": new Date(req.body.start), "endDate": new Date(req.body.end),"start": new Date(req.body.start), "end": new Date(req.body.end),"startTime": new Date(req.body.startTime), "endTime": new Date(req.body.endTime), "updated": new Date(),
                                            "isNftnEmail": req.body.isNftnEmail, "timeOffset": req.body.timeOffset, "isUpdated": true
                                        }
                                    };
                                }

                                calndarUpdate(updateQry.mthCondObj, updateQry.setDataObj, updateQry.multiOpt, function (err, todo) {
                                    if(err){
                                        res.status(400).json({"status": 'error', "message": 'Something went wrong'});
                                    } else {
                                        var event = info[0];
                                        if(event.isNftnEmail){
                                            if(!_.isEmpty(nftnDateList)){
                                                event.startTime = formatAMPM(new Date(event.startTime), req.body.timeOffset).toString();
                                                event.endTime = formatAMPM(new Date(event.endTime), req.body.timeOffset).toString();
                                                var emailDetail = {};
                                                if(info[0].privacy === 'Public'){
                                                    var users = [],
                                                        participantsList = [];
                                                    users.push(mongoose.Types.ObjectId(req.session.userID));
                                                    _.forEach(event.users, function (uid) {
                                                        users.push(mongoose.Types.ObjectId(uid));
                                                    });

                                                    _.forEach(event.participants, function (prcnt) {
                                                        participantsList.push(mongoose.Types.ObjectId(prcnt.prcntID));
                                                    });
                                                    edetailsForEmail(users,participantsList,event.participants, function (err, contacts) {
                                                        if(err){
                                                            res.send(400).json({"message": "Cannot send mail..."});
                                                        } else {
                                                            emailDetail.contacts = contacts;
                                                            emailDetail.startTime = event.startTime;
                                                            emailDetail.endTime = event.endTime;
                                                            emailDetail.title = event.title;
                                                            emailDetail.notes = event.notes;
                                                            emailDetail.date = new Date();
                                                            emailDetail.nftnDates = nftnDateList;

                                                            calndarEmailNftnMail(emailDetail, function (err, email) {
                                                                if(err){
                                                                    res.send(400).json({"message": "Cannot send mail..."});
                                                                } else {
                                                                    res.status(200).json({"status": 'success', "message": 'success'});
                                                                }
                                                            });
                                                        }
                                                    });
                                                } else {
                                                    User.find({ "_id": mongoose.Types.ObjectId(req.session.userID)}, { "firstName": 1, "lastName": 1, "email": 1}, function (err, contacts) {
                                                        if(err){
                                                            res.send(400).json({"message": "Cannot send mail..."})
                                                        } else {
                                                            if(!_.isEmpty(contacts)){
                                                                emailDetail.contacts = contacts;
                                                                emailDetail.startTime = event.startTime;
                                                                emailDetail.endTime = event.endTime;
                                                                emailDetail.title = event.title;
                                                                emailDetail.notes = event.notes;
                                                                emailDetail.date = new Date();
                                                                emailDetail.nftnDates = nftnDateList;
                                                                calndarEmailNftnMail(emailDetail, function (err, email) {
                                                                    if(err){
                                                                        res.send(400).json({"message": "Cannot send mail..."});
                                                                    } else {
                                                                        res.status(200).json({"status": 'success', "message": 'success'});
                                                                    }
                                                                });
                                                            }
                                                        }
                                                    });
                                                }
                                            } else {
                                                res.status(200).json({"status": 'success', "message": 'success'});
                                            }
                                        } else {
                                            res.status(200).json({"status": 'success', "message": 'success'});
                                        }
                                    }
                                });
                            } else if(req.body.evntType === 'evntResize'){
                                updateQry.setDataObj = {
                                    $set: { "startTime": new Date(req.body.start), "endTime": new Date(req.body.end), "updated": new Date(), "timeOffset": req.body.timeOffset}
                                };

                                calndarUpdate(updateQry.mthCondObj, updateQry.setDataObj, updateQry.multiOpt, function (err, todo) {
                                    if(err){
                                        res.status(400).json({"status": 'error', "message": 'Something went wrong'});
                                    } else {
                                        res.status(200).json({"status": 'success', "message": 'success'});

                                    }
                                });
                            } else {
                                res.status(200).json({"status": 'success', "message": 'success'})
                            }
                            /*res.status(200).json({"status": 'success', "message": 'success'});*/
                        }
                    } else {
                        res.status(400).json({"status": 'error', "message": 'You are not allowed to edit this event'});
                    }
                }
            }
        });
    },

    updateEventDetails: function (req, res) {
        delete req.body.userID;

        var startDate = new Date(req.body.startDate),
            startDateCpy = new Date(req.body.startDate),
            endDate = new Date(req.body.endDate),
            startTime = new Date(req.body.startTime),
            endTime = new Date(req.body.endTime),
            clientID = req.session.clientID,
            userID = req.session.userID,
            dateList = [],
            groupID = req.body.groupDateID,
            docmtID = req.body._id,
            users = req.body.usersList,
            participants = [],
            nftnDates = [],
            nftnDateList = [],
            timeOffset = req.body.timeOffset;
        var updateQry = {
            mthCondObj: {},
            setDataObj: {},
            multiOpt: {}
        };


        if(docmtID && groupID){
            TodoList.findOne({"groupDateID": mongoose.Types.ObjectId(groupID), "_id": mongoose.Types.ObjectId(docmtID)}).exec(function (err, todoDoc) {
                if (err) {
                    logger.error('Error occurred at updateEvent for clientID ' + req.session.clientID + ' and userID ' + req.session.userID + 'info ' + JSON.stringify(err));
                    res.status(400).json({"status": 'error', "message": 'Something went wrong'});
                } else {
                    if(!_.isEmpty(todoDoc)){
                        if(todoDoc.userID){
                            if(todoDoc.userID.toString() === req.session.userID.toString()){
                                //To collect valid participants from req.body
                                if(req.body.privacy === "Public"){
                                    if(_.isEmpty(req.body.prcntsContacts)){
                                        participants = [];
                                    } else {
                                         prcntValidCalc(req.body.prcntsContacts, function (prcntList) {
                                             participants = prcntList;
                                        });
                                    }
                                }
                                if(req.body.occrencePttrn || (!todoDoc.repeat && req.body.repeat)){
                                    /*console.log('regenerate the event like add event');*/
                                    //Delete all group data
                                    TodoList.remove({"groupDateID": mongoose.Types.ObjectId(groupID)}, function (err, event) {
                                        if (err) {
                                            logger.error("Error occurred during deleteEvent for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                                            res.status(400).json({"status":'error',"message":'Something went wrong'});
                                        } else {
                                            //start
                                            var calndrEvntData = req.body;
                                            delete calndrEvntData._id;
                                            async.waterfall([
                                                function (sendemail) {
                                                    try {
                                                        var groupID = new ObjectID();
                                                        //Create array for date
                                                        if (startDate <= endDate) {
                                                             if(req.body.repeat === true) {
                                                                var recurrence = moment();
                                                                var recurrences =[];
                                                                if(req.body.repeatType ==='Daily'){
                                                                    if(req.body.dailyOption === 'days') {
                                                                        recurrences = recurrence.recur({ start:startDate, end :endDate }).every(req.body.dailyFreq, "days");
                                                                    } else if(req.body.dailyOption === 'weekday'){
                                                                        recurrences = recurrence.recur({ start:startDate,end :endDate }).every([1,2,3,4,5]).daysOfWeek();
                                                                    }
                                                                } else if(req.body.repeatType === 'Weekly'){
                                                                    recurrences = recurrence.recur({ start:startDate,end :endDate }).every(req.body.weeklyOption).daysOfWeek();
                                                                } else if(req.body.repeatType === 'Monthly') {
                                                                    if(req.body.monthlyOption ==='day') {
                                                                        recurrences = recurrence.recur({ start:startDate,end :endDate }).every(req.body.monthDay).daysOfMonth();
                                                                    } else if(req.body.monthlyOption === 'weekday') {
                                                                        recurrences = recurrence.recur({ start:startDate,end :endDate }).every(req.body.monthWeekDay).daysOfWeek().every([req.body.monthWeek]).weeksOfMonthByDay();
                                                                    }
                                                                }
                                                                dateList = recurrences.all("MM-DD-YYYY");
                                                            } else {
                                                                dateList.push(startDate);
                                                            }
                                                            _.forEach(dateList, function (date, index) {
                                                                date = new Date(date);
                                                                //Notification list dates
                                                                if(req.body.isNftnEmail){
                                                                    if(_.isEmpty(req.body.nftnLists)){
                                                                        nftnDates = [];
                                                                    } else {
                                                                        calndarNftnDatesCalc(req.body.nftnLists, startDateCpy, date, startTime, function (nftnDateList) {
                                                                            nftnDates = nftnDateList;
                                                                        });
                                                                    }
                                                                }

                                                                if(date < new Date()){
                                                                    nftnDateList = nftnDates;
                                                                }

                                                                var task = new TodoList(calndrEvntData);
                                                                task.created = todoDoc.created;
                                                                task.updated = new Date();
                                                                task.userID = userID;
                                                                task.clientID = clientID;
                                                                task.allDay = (calndrEvntData.allDay)?true:false;
                                                                task.groupDateID = groupID;
                                                                task.nftnLists =calndrEvntData.nftnLists;
                                                                task.isNftnEmail = calndrEvntData.isNftnEmail;
                                                                task.users = users;
                                                                task.participants = participants;
                                                                task.startDate = startDate;
                                                                task.endDate = endDate;
                                                                task.start = date;
                                                                task.end = (calndrEvntData.repeat)?date:endDate;
                                                                task.nftnDates = nftnDates;
                                                                task.timeOffset = timeOffset;
                                                                task.isUpdated = true;
                                                                task.save(function (err, data) {
                                                                    if (err) {
                                                                        logger.error('Error occurred at addTodoList for clientID ' + req.session.clientID + ' and userID ' + req.session.userID + 'info ' + JSON.stringify(err));
                                                                    }
                                                                });
                                                            });
                                                        }
                                                        if(_.isEmpty(dateList)){
                                                            var error = [];
                                                            error['errors']={"date":{"message":"No date falls within this range!"}};
                                                            sendemail(error,null);
                                                        }else {
                                                            sendemail(null,'success');
                                                        }
                                                    }
                                                    catch(e){
                                                        sendemail(e,null);
                                                    }
                                                },
                                                function (data, done) {

                                                    if(req.body.isNftnEmail){
                                                        if(!_.isEmpty(nftnDateList)){
                                                            var event = req.body;
                                                            event.startTime = formatAMPM(new Date(event.startTime), req.body.timeOffset).toString();
                                                            event.endTime = formatAMPM(new Date(event.endTime), req.body.timeOffset).toString();
                                                            var emailDetail = {};
                                                            if(req.body.privacy === 'Public'){
                                                                var users = [],
                                                                    participantsList = [];
                                                                users.push(mongoose.Types.ObjectId(req.session.userID));
                                                                _.forEach(req.body.usersList, function (uid) {
                                                                    users.push(mongoose.Types.ObjectId(uid));
                                                                });

                                                                _.forEach(participants, function (prcnt) {
                                                                    participantsList.push(mongoose.Types.ObjectId(prcnt.prcntID));
                                                                });
                                                                edetailsForEmail(users,participantsList,participants, function (err, contacts) {
                                                                    if(err){
                                                                        res.send(400).json({"message": "Cannot send mail..."})
                                                                    } else {
                                                                        emailDetail.contacts = contacts;
                                                                        emailDetail.startTime = event.startTime;
                                                                        emailDetail.endTime = event.endTime;
                                                                        emailDetail.title = event.title;
                                                                        emailDetail.notes = event.notes;
                                                                        emailDetail.date = new Date();
                                                                        emailDetail.nftnDates = nftnDateList;
                                                                        calndarEmailNftnMail(emailDetail, function (err, email) {
                                                                            if(err){
                                                                                done(err,null);
                                                                            } else {
                                                                                done(null,'success');
                                                                            }
                                                                        });
                                                                    }
                                                                });
                                                            } else {
                                                                User.find({ "_id": mongoose.Types.ObjectId(req.session.userID)}, { "firstName": 1, "lastName": 1, "email": 1}, function (err, contacts) {
                                                                    if(err){
                                                                        res.send(400).json({"message": "Cannot send mail..."})
                                                                    } else {
                                                                        if(!_.isEmpty(contacts)){
                                                                            emailDetail.contacts = contacts;
                                                                            emailDetail.startTime = event.startTime;
                                                                            emailDetail.endTime = event.endTime;
                                                                            emailDetail.title = event.title;
                                                                            emailDetail.notes = event.notes;
                                                                            emailDetail.date = new Date();
                                                                            emailDetail.nftnDates = nftnDateList;
                                                                            calndarEmailNftnMail(emailDetail, function (err, email) {
                                                                                if(err){
                                                                                    done(err,null);
                                                                                } else {
                                                                                    done(null,'success');
                                                                                }
                                                                            });
                                                                        }
                                                                    }
                                                                });
                                                            }
                                                        }
                                                    }
                                                    done(null,'success');
                                                }
                                            ], function (err,data) {
                                                if (err) {
                                                    return res.status(400).send({
                                                        message: errorHandler.getErrorMessage(err)
                                                    });
                                                } else {
                                                    res.status(200).json({"message" : "success"});
                                                }
                                            });
                                            //end
                                        }
                                    });

                                } else if(!req.body.occrencePttrn && req.body.updateCtry) {

                                    /*console.log('no need to re-generate repeat, just update posssible values also ignore event start date and end date (fetch from above query)');*/

                                    if(req.body.isNftnEmail){
                                        if(_.isEmpty(req.body.nftnLists)){
                                            nftnDates = [];
                                        } else {
                                            calndarNftnDatesCalc(req.body.nftnLists, startDateCpy, startDate, startTime, function (nftnDateList) {
                                                nftnDates = nftnDateList;
                                            });
                                        }
                                    }

                                    updateQry.mthCondObj = {
                                        "groupDateID": mongoose.Types.ObjectId(groupID)
                                    };
                                    updateQry.setDataObj = {
                                        $set: { "title": req.body.title, "type": req.body.type, "startDate": startDate, "endDate": endDate, "startTime": startTime, "endTime": endTime,
                                            "allDay": req.body.allDay, "privacy": req.body.privacy, "users": users, "participants": participants, "color": req.body.color, "notes": req.body.notes,
                                            "isNftnEmail": req.body.isNftnEmail, "nftnDates": nftnDates, "nftnLists": req.body.nftnLists, "updated": new Date(),"timeOffset": req.body.timeOffset,
                                            "isUpdated": true
                                        }
                                    };
                                    updateQry.multiOpt = {
                                        multi: true
                                    };

                                    if(startDate < new Date()){
                                        nftnDateList = nftnDates;
                                    }

                                    calndarUpdate(updateQry.mthCondObj, updateQry.setDataObj, updateQry.multiOpt, function (err, todo) {
                                        if(err){
                                            res.status(400).json({"status": 'error', "message": 'Something went wrong'});
                                        } else {

                                            if(req.body.isNftnEmail){
                                                if(!_.isEmpty(nftnDateList)){
                                                    var event = req.body;
                                                    event.startTime = formatAMPM(new Date(event.startTime), req.body.timeOffset).toString();
                                                    event.endTime = formatAMPM(new Date(event.endTime), req.body.timeOffset).toString();
                                                    var emailDetail = {};
                                                    if(req.body.privacy === 'Public'){
                                                        var users = [],
                                                            participantsList = [];
                                                        users.push(mongoose.Types.ObjectId(req.session.userID));
                                                        _.forEach(req.body.usersList, function (uid) {
                                                            users.push(mongoose.Types.ObjectId(uid));
                                                        });

                                                        _.forEach(participants, function (prcnt) {
                                                            participantsList.push(mongoose.Types.ObjectId(prcnt.prcntID));
                                                        });
                                                        edetailsForEmail(users,participantsList,participants, function (err, contacts) {
                                                            if(err){
                                                                res.send(400).json({"message": "Cannot send mail..."});
                                                            } else {
                                                                if (contacts[0].status === "Active") {
                                                                    emailDetail.contacts = contacts;
                                                                    emailDetail.startTime = event.startTime;
                                                                    emailDetail.endTime = event.endTime;
                                                                    emailDetail.title = event.title;
                                                                    emailDetail.notes = event.notes;
                                                                    emailDetail.date = new Date();
                                                                    emailDetail.nftnDates = nftnDateList;

                                                                    calndarEmailNftnMail(emailDetail, function (err, email) {
                                                                        if(err){
                                                                            res.status(200).json({"status": 'error',"message": 'Mail not sent..'});
                                                                        } else {
                                                                            res.status(200).json({"status": 'success',"message": 'success'});
                                                                        }
                                                                    });
                                                                }
                                                            }
                                                        });
                                                    } else {
                                                        User.find({ "_id": mongoose.Types.ObjectId(req.session.userID)}, { "firstName": 1, "lastName": 1, "email": 1}, function (err, contacts) {
                                                            if(err){
                                                                res.send(400).json({"message": "Cannot send mail..."})
                                                            } else {
                                                                if(!_.isEmpty(contacts)){
                                                                    emailDetail.contacts = contacts;
                                                                    emailDetail.startTime = event.startTime;
                                                                    emailDetail.endTime = event.endTime;
                                                                    emailDetail.title = event.title;
                                                                    emailDetail.notes = event.notes;
                                                                    emailDetail.date = new Date();
                                                                    emailDetail.nftnDates = nftnDateList;
                                                                    calndarEmailNftnMail(emailDetail, function (err, email) {
                                                                        if(err){
                                                                            res.status(200).json({"status": 'error', "message": 'Mail not sent..'});
                                                                        } else {
                                                                            res.status(200).json({"status": 'success', "message": 'success'});
                                                                        }
                                                                    });
                                                                }
                                                            }
                                                        });
                                                    }
                                                } else {
                                                    res.status(200).json({"status": 'success', "message": 'success'});
                                                }
                                            } else {
                                                res.status(200).json({"status": 'success', "message": 'success'});
                                            }
                                        }
                                    });

                                } else if(!req.body.occrencePttrn && !req.body.updateCtry && req.body.repeat && req.body.type !== 'Initiative'){

                                    /*console.log('new scenario - update the current doc don t change startDate and endDate of main');*/

                                    //start
                                    if(req.body.isNftnEmail){
                                        if(_.isEmpty(req.body.nftnLists)){
                                            nftnDates = [];
                                        } else {
                                            calndarNftnDatesCalc(req.body.nftnLists, new Date(req.body.start), new Date(req.body.start), startTime, function (nftnDateList) {
                                                nftnDates =  nftnDateList;
                                            });
                                        }
                                    }

                                    updateQry.mthCondObj = {
                                        "groupDateID": mongoose.Types.ObjectId(groupID), "_id": mongoose.Types.ObjectId(docmtID)
                                    };
                                    updateQry.setDataObj = {
                                        $set: { "title": req.body.title, "type": req.body.type,"startTime": startTime, "endTime": endTime, "start": new Date(req.body.start), "end": new Date(req.body.end),
                                            "allDay": req.body.allDay, "privacy": req.body.privacy, "users": users, "participants": participants, "color": req.body.color, "notes": req.body.notes,
                                            "isNftnEmail": req.body.isNftnEmail, "nftnDates": nftnDates, "nftnLists": req.body.nftnLists, "updated": new Date(), "timeOffset": req.body.timeOffset,
                                            "isUpdated": true
                                        }
                                    };
                                    updateQry.multiOpt = {
                                        multi: false
                                    };

                                    if(new Date(req.body.start) < new Date()){
                                        nftnDateList = nftnDates;
                                    }

                                    calndarUpdate(updateQry.mthCondObj, updateQry.setDataObj, updateQry.multiOpt, function (err, todo) {
                                        if(err){
                                            res.status(400).json({"status": 'error', "message": 'Something went wrong'});
                                        } else {
                                            /*res.status(200).json({"status": 'success', "message": 'success'});*/
                                            if(req.body.isNftnEmail){
                                                if(!_.isEmpty(nftnDateList)){
                                                    var event = req.body;
                                                    event.startTime = formatAMPM(new Date(event.startTime), req.body.timeOffset).toString();
                                                    event.endTime = formatAMPM(new Date(event.endTime), req.body.timeOffset).toString();
                                                    var emailDetail = {};
                                                    if(req.body.privacy === 'Public'){
                                                        var users = [],
                                                            participantsList = [];
                                                        users.push(mongoose.Types.ObjectId(req.session.userID));
                                                        _.forEach(req.body.usersList, function (uid) {
                                                            users.push(mongoose.Types.ObjectId(uid));
                                                        });

                                                        _.forEach(participants, function (prcnt) {
                                                            participantsList.push(mongoose.Types.ObjectId(prcnt.prcntID));
                                                        });
                                                        edetailsForEmail(users,participantsList,participants, function (err, contacts) {
                                                            if(err){
                                                                res.send(400).json({"message": "Cannot send mail..."});
                                                            } else {
                                                                emailDetail.contacts = contacts;
                                                                emailDetail.startTime = event.startTime;
                                                                emailDetail.endTime = event.endTime;
                                                                emailDetail.title = event.title;
                                                                emailDetail.notes = event.notes;
                                                                emailDetail.date = new Date();
                                                                emailDetail.nftnDates = nftnDateList;

                                                                calndarEmailNftnMail(emailDetail, function (err, email) {
                                                                    if(err){
                                                                        res.status(200).json({"status": 'error', "message": 'Mail not sent..'});
                                                                    } else {
                                                                        res.status(200).json({"status": 'success', "message": 'success'});
                                                                    }
                                                                });
                                                            }
                                                        });
                                                    } else {
                                                        User.find({ "_id": mongoose.Types.ObjectId(req.session.userID)}, { "firstName": 1, "lastName": 1, "email": 1}, function (err, contacts) {
                                                            if(err){
                                                                res.send(400).json({"message": "Cannot send mail..."})
                                                            } else {
                                                                if(!_.isEmpty(contacts)){
                                                                    emailDetail.contacts = contacts;
                                                                    emailDetail.startTime = event.startTime;
                                                                    emailDetail.endTime = event.endTime;
                                                                    emailDetail.title = event.title;
                                                                    emailDetail.notes = event.notes;
                                                                    emailDetail.date = new Date();
                                                                    emailDetail.nftnDates = nftnDateList;
                                                                    calndarEmailNftnMail(emailDetail, function (err, email) {
                                                                        if(err){
                                                                            res.status(200).json({"status": 'error', "message": 'Mail not sent..'});
                                                                        } else {
                                                                            res.status(200).json({"status": 'success', "message": 'success'});
                                                                        }
                                                                    });
                                                                }
                                                            }
                                                        });
                                                    }
                                                } else {
                                                    res.status(200).json({"status": 'success', "message": 'success'});
                                                }
                                            } else {
                                                res.status(200).json({"status": 'success', "message": 'success'});
                                            }
                                        }
                                    })
                                    //end

                                } else if(req.body.type === 'Assignment' || req.body.type === 'Followup' || req.body.type === 'Litigation' || req.body.type === 'Initiative'|| req.body.type === 'Goals') {
                                    if(req.body.type === 'Initiative'){
                                        var eDate = req.body.start;
                                        var eventDate = eDate.substring(6,10)+"-"+eDate.substring(0,2)+"-"+eDate.substring(3,5);
                                        req.body.start = eventDate+'T00:00:00Z';
                                        req.body.end = eventDate+'T23:59:59Z';
                                        startTime = req.body.startTime;
                                        endTime = req.body.endTime;
                                    }
                                    updateQry.mthCondObj = {
                                        "groupDateID": mongoose.Types.ObjectId(groupID), "_id": mongoose.Types.ObjectId(docmtID)
                                    };
                                    updateQry.setDataObj = {
                                        $set: { "title": req.body.title, "startTime": startTime, "endTime": endTime, "start": new Date(req.body.start), "end": new Date(req.body.end),
                                            "updated": new Date(), "timeOffset": req.body.timeOffset, "isUpdated": true
                                        }
                                    };
                                    updateQry.multiOpt = {
                                        multi: false
                                    };
                                    calndarUpdate(updateQry.mthCondObj, updateQry.setDataObj, updateQry.multiOpt, function (err, todo) {
                                        if (err) {
                                            res.status(400).json({
                                                "status": 'error',
                                                "message": 'Something went wrong'
                                            });
                                        } else {
                                            res.status(200).json({"status": 'success', "message": 'success'});
                                        }
                                    });
                                } else if(req.body.type == 'todo'){
                                    updateQry.mthCondObj = {
                                        "groupDateID": mongoose.Types.ObjectId(groupID), "_id": mongoose.Types.ObjectId(docmtID)
                                    };
                                    updateQry.setDataObj = {
                                        $set: { "title": req.body.title, "updated": new Date(), "timeOffset": req.body.timeOffset,
                                            "isUpdated": true
                                        }
                                    };
                                    updateQry.multiOpt = {
                                        multi: false
                                    };

                                    calndarUpdate(updateQry.mthCondObj, updateQry.setDataObj, updateQry.multiOpt, function (err, todo) {
                                        if(err){
                                            logger.error('Error occured at updateEventDetails under if type is todo for clientID '+req.session.clientID+' and userID '+req.session.userID + 'info '+JSON.stringify(err));
                                            res.status(400).json({"status": 'error', "message": 'Something went wrong'});
                                        } else {
                                            res.status(200).json({"status": 'success', "message": 'success'});
                                        }
                                    });
                                } else {
                                    //update only this event
                                    //To calculate notification dates, it will comes
                                    if(req.body.isNftnEmail){
                                        if(_.isEmpty(req.body.nftnLists)){
                                            nftnDates = [];
                                        } else {
                                            calndarNftnDatesCalc(req.body.nftnLists, startDateCpy, startDate, startTime, function (nftnDateList) {
                                                nftnDates = nftnDateList;
                                            });
                                        }
                                    }

                                    updateQry.mthCondObj = {
                                        "groupDateID": mongoose.Types.ObjectId(groupID), "_id": mongoose.Types.ObjectId(docmtID)
                                    };
                                    updateQry.setDataObj = {
                                        $set: { "title": req.body.title, "type": req.body.type, "startDate": startDate, "endDate": endDate, "startTime": startTime, "endTime": endTime, "start": startDate, "end": endDate,
                                            "allDay": req.body.allDay, "privacy": req.body.privacy, "users": users, "participants": participants, "color": req.body.color, "notes": req.body.notes,
                                            "isNftnEmail": req.body.isNftnEmail, "nftnDates": nftnDates, "nftnLists": req.body.nftnLists, "updated": new Date(), "timeOffset": req.body.timeOffset,
                                            "isUpdated": true
                                        }
                                    };
                                    updateQry.multiOpt = {
                                        multi: false
                                    };

                                    if(startDate < new Date()){
                                        nftnDateList = nftnDates;
                                    }

                                    calndarUpdate(updateQry.mthCondObj, updateQry.setDataObj, updateQry.multiOpt, function (err, todo) {
                                        if(err){
                                            res.status(400).json({"status": 'error', "message": 'Something went wrong'});
                                        } else {
                                            /*res.status(200).json({"status": 'success', "message": 'success'});*/

                                            if(req.body.isNftnEmail){
                                                if(!_.isEmpty(nftnDateList)){
                                                    var event = req.body;
                                                    event.startTime = formatAMPM(new Date(event.startTime), req.body.timeOffset).toString();
                                                    event.endTime = formatAMPM(new Date(event.endTime), req.body.timeOffset).toString();
                                                    var emailDetail = {};
                                                    if(req.body.privacy === 'Public'){
                                                        var users = [],
                                                            participantsList = [];
                                                        users.push(mongoose.Types.ObjectId(req.session.userID));
                                                        _.forEach(req.body.usersList, function (uid) {
                                                            users.push(mongoose.Types.ObjectId(uid));
                                                        });

                                                        _.forEach(participants, function (prcnt) {
                                                            participantsList.push(mongoose.Types.ObjectId(prcnt.prcntID));
                                                        });
                                                        edetailsForEmail(users,participantsList,participants, function (err, contacts) {
                                                            if(err){
                                                                res.send(400).json({"message": "Cannot send mail..."});
                                                            } else {
                                                                emailDetail.contacts = contacts;
                                                                emailDetail.startTime = event.startTime;
                                                                emailDetail.endTime = event.endTime;
                                                                emailDetail.title = event.title;
                                                                emailDetail.notes = event.notes;
                                                                emailDetail.date = new Date();
                                                                emailDetail.nftnDates = nftnDateList;

                                                                calndarEmailNftnMail(emailDetail, function (err, email) {
                                                                    if(err){
                                                                        res.status(200).json({"status": 'error', "message": 'Mail not sent..'});
                                                                    } else {
                                                                        res.status(200).json({"status": 'success', "message": 'success'});
                                                                    }
                                                                });
                                                            }
                                                        });
                                                    } else {
                                                        User.find({ "_id": mongoose.Types.ObjectId(req.session.userID)}, { "firstName": 1, "lastName": 1, "email": 1}, function (err, contacts) {
                                                            if(err){
                                                                res.send(400).json({"message": "Cannot send mail..."})
                                                            } else {
                                                                if(!_.isEmpty(contacts)){
                                                                    emailDetail.contacts = contacts;
                                                                    emailDetail.startTime = event.startTime;
                                                                    emailDetail.endTime = event.endTime;
                                                                    emailDetail.title = event.title;
                                                                    emailDetail.notes = event.notes;
                                                                    emailDetail.date = new Date();
                                                                    emailDetail.nftnDates = nftnDateList;
                                                                    calndarEmailNftnMail(emailDetail, function (err, email) {
                                                                        if(err){
                                                                            res.status(200).json({"status": 'error', "message": 'Mail not sent..'});
                                                                        } else {
                                                                            res.status(200).json({"status": 'success', "message": 'success'});
                                                                        }
                                                                    });
                                                                }
                                                            }
                                                        });
                                                    }
                                                } else {
                                                    res.status(200).json({"status": 'success', "message": 'success'});
                                                }
                                            } else {
                                                res.status(200).json({"status": 'success', "message": 'success'});
                                            }
                                        }
                                    })
                                }
                            } else {
                                res.status(400).json({"status": 'error', "message": 'You are not allowed to edit this event'});
                            }
                        }
                    } else {
                        res.status(404).json({"status": 'error', "message": 'ID_NOT_FOUND'});
                    }
                }
            })
        } else {
            res.status(404).json({"status": 'error', "message": 'ID_NOT_FOUND'});
        }
    },

    deleteEvent : function (req, res) {

        TodoList.find({"groupDateID": mongoose.Types.ObjectId(req.params.groupID), "_id": mongoose.Types.ObjectId(req.params.docID)},{}).exec( function (err, todo) {
            if(err){
                logger.error("Error occurred inside deleteEvent to find document for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                res.status(400).json({"status":'error',"message":'Something went wrong'});
            } else {
                if(!_.isEmpty(todo)){
                    if(todo[0].userID.toString() === req.session.userID.toString()){
                        var deleteCond = {};
                        if(req.params.groupID && req.params.docID){
                            if(req.params.isAll === 'true'){
                                deleteCond = {
                                    'groupDateID': mongoose.Types.ObjectId(req.params.groupID)};
                                calndarDelete(deleteCond, function (err, todo) {
                                    if (err) {
                                        logger.error("Error occurred during deleteEvent for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                                        res.status(400).json({"status":'error',"message":'Something went wrong'});
                                    } else {
                                        res.status(200).json({"message":"success"});
                                    }
                                })
                            } else {
                                if(todo[0].type !== 'Assignment' && todo[0].type !== 'Followup' && todo[0].type !== 'Litigation'&& todo[0].type !== 'Goals'){
                                    deleteCond = {
                                        "groupDateID": mongoose.Types.ObjectId(req.params.groupID), "_id": mongoose.Types.ObjectId(req.params.docID)};
                                    calndarDelete(deleteCond, function (err, todo) {
                                        if (err) {
                                            logger.error("Error occurred during deleteEvent for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                                            res.status(400).json({"status":'error',"message":'Something went wrong'});
                                        } else {
                                            res.status(200).json({"message":"success"});
                                        }
                                    })
                                } else {
                                    if(todo[0].type === 'Assignment') {
                                        TodoList.find({"groupDateID": mongoose.Types.ObjectId(req.params.groupID)},{}).exec( function (err, todoAll) {
                                            if (err) {
                                                logger.error("Error occurred during deleteEvent find inside assignment for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                                                res.status(400).json({"status":'error',"message":'Something went wrong'});
                                            } else {
                                                if(!_.isEmpty(todoAll)){
                                                    deleteCond = {
                                                        "groupDateID": mongoose.Types.ObjectId(req.params.groupID), "_id": mongoose.Types.ObjectId(req.params.docID)};
                                                    calndarDelete(deleteCond, function (err, todo) {
                                                        if (err) {
                                                            logger.error("Error occurred during deleteEvent if assignment for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                                                            res.status(400).json({"status":'error',"message":'Something went wrong'});
                                                        } else {
                                                            if(todoAll.length >= 2){
                                                                res.status(200).json({"message":"success"});
                                                            } else {
                                                                Participant.findOneAndUpdate({"assignments.assignmentEventID": req.params.groupID}, {
                                                                    $unset: {
                                                                        "assignments.$.assignmentEventID": ""
                                                                    }
                                                                }, { fields: { _id: 1, firstname: 1, lastname: 1}}, function (err, clientContact) {
                                                                    if(err){
                                                                        logger.error("Error occurred during deleteEvent in assignment update for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                                                                        res.status(400).json({"status":'error',"message":'Something went wrong'});
                                                                    } else {
                                                                        res.status(200).json({"message":"success"});
                                                                    }
                                                                });
                                                            }
                                                        }
                                                    })
                                                } else {
                                                    res.status(200).json({"message":"success"});
                                                }
                                            }
                                        });
                                    } else if(todo[0].type === 'Litigation'){
                                        TodoList.find({"groupDateID": mongoose.Types.ObjectId(req.params.groupID)},{}).exec( function (err, todoAll) {
                                            if (err) {
                                                logger.error("Error occurred during deleteEvent find inside Litigation for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                                                res.status(400).json({"status":'error',"message":'Something went wrong'});
                                            } else {
                                                if(!_.isEmpty(todoAll)){
                                                    deleteCond = {
                                                        "groupDateID": mongoose.Types.ObjectId(req.params.groupID), "_id": mongoose.Types.ObjectId(req.params.docID)};
                                                    calndarDelete(deleteCond, function (err, todo) {
                                                        if (err) {
                                                            logger.error("Error occurred during deleteEvent if assignment for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                                                            res.status(400).json({"status":'error',"message":'Something went wrong'});
                                                        } else {
                                                            if(todoAll.length >= 2){
                                                                res.status(200).json({"message":"success"});
                                                            } else {
                                                                Participant.findOneAndUpdate({litigationEventID: req.params.groupID}, {
                                                                    $unset: {
                                                                        "litigationEventID": ""
                                                                    }
                                                                }, { fields: { _id: 1, firstname: 1, lastname: 1}}, function (err, doc) {
                                                                    if(err){
                                                                        logger.error("Error occurred during deleteEvent in Litigation update for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                                                                        res.status(400).json({"status":'error',"message":'Something went wrong'});
                                                                    } else {
                                                                        res.status(200).json({"message":"success"});
                                                                    }
                                                                });
                                                            }
                                                        }
                                                    })
                                                } else {
                                                    res.status(200).json({"message":"success"});
                                                }
                                            }
                                        });
                                    }
                                    else if(todo[0].type === 'Goals'){
                                        TodoList.find({"groupDateID": mongoose.Types.ObjectId(req.params.groupID)},{}).exec( function (err, todoAll) {
                                            if (err) {
                                                logger.error("Error occurred during deleteEvent find inside Litigation for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                                                res.status(400).json({"status":'error',"message":'Something went wrong'});
                                            } else {
                                                if(!_.isEmpty(todoAll)){
                                                    deleteCond = {
                                                        "groupDateID": mongoose.Types.ObjectId(req.params.groupID), "_id": mongoose.Types.ObjectId(req.params.docID)};
                                                    calndarDelete(deleteCond, function (err, todo) {
                                                        if (err) {
                                                            logger.error("Error occurred during deleteEvent if assignment for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                                                            res.status(400).json({"status":'error',"message":'Something went wrong'});
                                                        } else {
                                                            casePlanGoalSetup(req.params.groupID, function (err, result) {
                                                                if (err) {
                                                                    logger.error("Error occurred during deleteEvent in casePlanGoalSetup for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                                                                    res.status(400).json({
                                                                        "status": 'error',
                                                                        "message": 'Something went wrong'
                                                                    });
                                                                } else {
                                                                    if (result) {
                                                                        Caseplan.findOneAndUpdate({"cplanGoals.goalEventID": req.params.groupID}, {
                                                                            $unset: {
                                                                                "cplanGoals.$.goalEventID": ""
                                                                            }
                                                                        }, {fields: {_id: 1}}, function(err, caseplan) {
                                                                            if (err) {
                                                                                logger.error("Error occurred during deleteEvent in casePlanGoalSetup for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                                                                                res.status(400).json({
                                                                                    "status": 'error',
                                                                                    "message": 'Something went wrong'
                                                                                });
                                                                            } else {
                                                                                res.status(200).json({"message": "success"});
                                                                            }
                                                                        });
                                                                    }
                                                                }
                                                            })
                                                        }
                                                    })
                                                } else {
                                                    res.status(200).json({"message":"success"});
                                                }
                                            }
                                        });
                                    }

                                    else {
                                        deleteCond = {
                                            "groupDateID": mongoose.Types.ObjectId(req.params.groupID), "_id": mongoose.Types.ObjectId(req.params.docID)};
                                        calndarDelete(deleteCond, function (err, eventDel) {
                                            if (err) {
                                                logger.error("Error occurred during deleteEvent for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                                                res.status(400).json({"status":'error',"message":'Something went wrong'});
                                            } else {
                                                /*res.status(200).json({"message":"success"});*/
                                                casePlanSetup(req.params.groupID, function (err, result) {
                                                    if (err) {
                                                        logger.error("Error occurred during deleteEvent for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                                                        res.status(400).json({
                                                            "status": 'error',
                                                            "message": 'Something went wrong'
                                                        });
                                                    } else {
                                                        if (result) {
                                                            //case plan
                                                            Caseplan.findOneAndUpdate({"actionPlans.followupEventID": req.params.groupID}, {
                                                                $unset: {
                                                                    "actionPlans.$.followupEventID": ""
                                                                }
                                                            }, {fields: {_id: 1}}, function(err, caseplan) {
                                                                if (err) {
                                                                    logger.error("Error occurred during deleteEvent in caseplan for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                                                                    res.status(400).json({
                                                                        "status": 'error',
                                                                        "message": 'Something went wrong'
                                                                    });
                                                                } else {
                                                                    res.status(200).json({"message": "success"});
                                                                }
                                                            });
                                                        } else {
                                                            Participant.findOneAndUpdate({"caseMgntReviews.followupEventID": req.params.groupID}, {
                                                                $unset: {
                                                                    "caseMgntReviews.$.followupEventID": ""
                                                                }
                                                            }, { fields: { _id: 1, firstname: 1, lastname: 1}}, function (err, clientContact) {
                                                                if(err){
                                                                    logger.error("Error occurred during deleteEvent in client contact for ClientID- " + req.session.clientID + " and UserID- " + req.session.userID + " Stack" + JSON.stringify(err));
                                                                    res.status(400).json({"status":'error',"message":'Something went wrong'});
                                                                } else {
                                                                    res.status(200).json({"message":"success"});
                                                                }
                                                            });
                                                        }
                                                    }
                                                })
                                            }
                                        })
                                    }
                                }
                            }
                        } else {
                            res.status(400).json({"message":"Invalid data"});
                        }
                    } else {
                        res.status(400).json({"message":"You are not allowed to delete this event"});
                    }
                } else{
                    res.status(404).json({"message":"Not found"});
                }
            }
        })
    },

    populateCalendarEmailDetails : function (callback) {

        var startDate = new Date();
        var endDate = new Date();
        endDate.setDate(endDate.getDate() + 1);

        TodoList.aggregate(
            [
                {
                    $match: {
                        "$and": [
                            {
                                "isNftnEmail": true
                            },
                            {
                                "nftnDates": {
                                    "$gt": startDate
                                }
                            },
                            {
                                "nftnDates": {
                                    "$lt": endDate
                                }
                            }
                        ]
                    }
                },
                {$unwind: "$nftnDates"},
                {
                    $match: {
                        "$and": [
                            {
                                "nftnDates": {
                                    "$gt": startDate
                                }
                            },
                            {
                                "nftnDates": {
                                    "$lt": endDate
                                }
                            }
                        ]
                    }
                },
                {
                    $group: {
                        "_id": "$_id",
                        "participants": {
                            "$first": "$participants"
                        },
                        "users": {
                            "$first": "$users"
                        },
                        "userID": {
                            "$first": "$userID"
                        },
                        "notifDate": {
                            "$push": "$nftnDates"
                        },
                        "notes": {
                            "$first": "$notes"
                        },
                        "title": {$first: "$title"},
                        "startTime": {$first: "$startTime"},
                        "endTime": {$first: "$endTime"},
                        "allDay": {$first: "$allDay"},
                        "type": {$first: "$type"},
                        "timeOffset": {$first: "$timeOffset"}
                    }
                },
                {
                    $unwind: {
                        "path": "$participants",
                        "preserveNullAndEmptyArrays": true
                    }
                },
                {
                    $lookup: {
                        "from": "participants",
                        "localField": "participants.prcntID",
                        "foreignField": "_id",
                        "as": "participantInfo"
                    }
                },
                {
                    $unwind: {
                        "path": "$participantInfo",
                        "preserveNullAndEmptyArrays": true
                    }
                },
                {
                    $group: {
                        "_id": "$_id",
                        "participants": {
                            "$push": {
                                "name": "$participantInfo.firstname",
                                "email": "$participants.prcntEmail"
                            }
                        },
                        "notifDates": {
                            "$first": "$notifDate"
                        },
                        "users": {
                            "$first": "$users"
                        },
                        "userID": {
                            "$first": "$userID"
                        },
                        "notes": {
                            "$first": "$notes"
                        },
                        "title": {$first: "$title"},
                        "startTime": {$first: "$startTime"},
                        "endTime": {$first: "$endTime"},
                        "allDay": {$first: "$allDay"},
                        "type": {$first: "$type"},
                        "timeOffset": {$first: "$timeOffset"}
                    }
                },
                {
                    $unwind: {
                        "path": "$users",
                        "preserveNullAndEmptyArrays": true
                    }
                },
                {
                    $lookup: {
                        "from": "users",
                        "localField": "users",
                        "foreignField": "_id",
                        "as": "userInfo"
                    }
                },
                {
                    $project: {
                        "_id": 1,
                        "participants": 1,
                        "notifDates": 1,
                        "users": 1,
                        "userID": 1,
                        "notes": 1,
                        "title": 1,
                        "startTime": 1,
                        "endTime": 1,
                        "allDay": 1,
                        "type": 1,
                        "timeOffset": 1,
                        userInfo: {
                            $cond: {
                                if: {$eq: ["$userInfo.status", ["Active"]]}, then: "$userInfo", else: []
                            }
                        }
                    }
                },
                {
                    $unwind: {
                        "path": "$userInfo",
                        "preserveNullAndEmptyArrays": true
                    }
                },
                {
                    $group: {
                        "_id": "$_id",
                        "participants": {
                            "$first": "$participants"
                        },
                        "notifDates": {
                            "$first": "$notifDates"
                        },
                        "users": {
                            "$push": {
                                "name": "$userInfo.firstName",
                                "email": "$userInfo.email"
                            }
                        },
                        "userID": {
                            "$first": "$userID"
                        },
                        "notes": {
                            "$first": "$notes"
                        },
                        "title": {$first: "$title"},
                        "startTime": {$first: "$startTime"},
                        "endTime": {$first: "$endTime"},
                        "allDay": {$first: "$allDay"},
                        "type": {$first: "$type"},
                        "timeOffset": {$first: "$timeOffset"}
                    }
                },
                {
                    $lookup: {
                        "from": "users",
                        "localField": "userID",
                        "foreignField": "_id",
                        "as": "owner"
                    }
                },
                {
                    $unwind: "$owner"
                },
                {
                    $project: {
                        "notifDates": 1,
                        "owner": [
                            {
                                "name": "$owner.firstName",
                                "email": "$owner.email"
                            }
                        ],
                        "participants": "$participants",
                        "users": "$users",
                        "notes": 1,
                        "title": 1,
                        "startTime": 1,
                        "endTime": 1,
                        "allDay": 1,
                        "type": 1,
                        "timeOffset": 1
                    }
                },
                {
                    $project: {
                        "notifDates": 1,
                        "receivers": {
                            "$setUnion": [
                                "$participants",
                                "$users",
                                "$owner"
                            ]
                        },
                        "notes": 1,
                        "title": 1,
                        "startTime": 1,
                        "endTime": 1,
                        "allDay": 1,
                        "type": 1,
                        "timeOffset": 1
                    }
                },
                {$unwind: "$notifDates"},
                {$unwind: "$receivers"}

            ]).exec(function (err, nfts) {
            if (err) {
                callback(err, null);
            } else {
                callback(null, nfts);
            }
        });

    },

/*
    participantsCount:participantsCount,

    programsCount:programsCount,

    assignmentsCount: assignmentsCount,

    reviewsCount: reviewsCount,

    usersCount:usersCount*/
}

function participantsCount(matchCond, access, style, message, retCount){
    Participant.count(matchCond,function(err,count){
        if(err){
            retCount(err,null);
        }else{
            retCount(null,{"count":count,"link":access,"class":style,"message":message});
        }
    });
}

function programsCount (matchCond, access, style, message, retCount){
    var cond = {};
    cond["clientID"] =  matchCond["clientID"];
    if (matchCond["region"]) {
        cond["regions"] = matchCond["region"];
    }
    Initiative.count(matchCond,function(err,count){
        if(err){
            retCount(err,null);
        }else{
            retCount(null,{"count":count,"link":access,"class":style,"message":message});
        }
    });
}

function assignmentsCount(matchCond, access, style, message, retCount){
    var cond = {};
    cond["clientID"] =  matchCond["clientID"];
    if (matchCond["region"]) {
        cond["assignments.region"] = matchCond["region"];
    }
    Participant.aggregate([
        {
            $match: {
                clientID: mongoose.Types.ObjectId(cond["clientID"])
            }
        },
        {
            $project: {
                assignments:1,
                clientID :1,
                region :1
            }
        },
        {
            $unwind: "$assignments"
        },
        {
            $match: cond
        }
    ]).exec(function (err, data) {
        if (err) {
            retCount(err, null);
        } else {
            retCount(err, {"count":data.length,"link":access,"class":style,"message":message});
        }
    });
}

function reviewsCount(matchCond, access, style, message, retCount){
    var regCond = {};
    // matchCond.incidentMgnts={$exists: true}
    if(matchCond["region"]){
        regCond ={"programreviews.region" : matchCond["region"]};
    }
    async.parallel({
        reviews: function (review) {
            Participant.aggregate([
                {
                    $match: matchCond
                },
                {
                    $project:{
                        _id:1,
                        clientID:1,
                        custodyreviews:1,
                        incidentMgnts:{$ifNull: ["$incidentMgnts", []]},
                        caseMgntReviews:1,


                    }
                },
                {
                    $group: {
                        _id: {clientID: mongoose.Types.ObjectId(matchCond["clientID"])},
                        total: {
                            $sum: {$add: [{$size: "$custodyreviews"}, {$size: "$incidentMgnts"},{$size: "$caseMgntReviews"}]}
                        }
                    }
                }
            ]).exec(function (err, data) {
                if (err) {
                    review(err, null);
                } else {
                    if (data.length > 0) {
                        review(err, data[0].total);
                    } else {
                        review(err, '0');
                    }
                }
            });
        },
        programs: function (program) {
            Participant.aggregate(
                [
                    {
                        $match: matchCond
                    },
                    {
                        $unwind: {
                            path: "$programreviews"
                        }
                    },
                    {
                        $match: regCond
                    },
                    {
                        $project: {
                            _id: 1,
                        }
                    }
                ]
            ).exec(function (err, data) {
                if (err) {
                    program(err, null);
                } else {
                    program(err, data.length);
                }
            });
        }
    }, function (err, result) {
        if (err) {
            retCount(err, null);
        } else {
            retCount(err, {"count":(parseInt(result.programs) + parseInt(result.reviews)),"link":access,"class":style,"message":message});
        }
    });
}

function attendanceCount(matchCond, access, style, message, retCount){
    var cond = {};
    cond["clientID"] =  matchCond["clientID"];
    cond["participant.isActive"] =  true;
    cond["initiatives"] =   { "$exists" : true };
    if (matchCond["region"]) {
        cond["region"] = matchCond["region"];
    }
    Attendance.aggregate([
        {
            $match: {
                clientID: mongoose.Types.ObjectId(cond["clientID"])
            }
        },
        {
            $lookup: {
                from: "initiatives",
                localField: "initiativeID",
                foreignField: "_id",
                as: "initiatives"
            }
        },
        {
            $unwind: "$initiatives"
        },
        {
            $lookup: {
                from: "participants",
                localField: "participant",
                foreignField: "_id",
                as: "participant"
            }
        },
        {
            $project: {
                "_id": 1,
                "assignmentID": 1,
                "updatedBy": 1,
                "updated": 1,
                "createdBy": 1,
                "created": 1,
                "region": 1,
                "initiativeID": 1,
                "clientID": 1,
                "log": 1,
                "participant.isActive" :1
            }
        },
        {
            $unwind: "$participant"
        },
        {
            $match: {
                'participant.isActive': true
            }
        },
       /* {
            $match: cond
        },
        {
            $project: {
                "_id": 1,
                "assignmentID": 1,
                "updatedBy": 1,
                "updated": 1,
                "createdBy": 1,
                "created": 1,
                "region": 1,
                "initiativeID": 1,
                "clientID": 1,
                "log": 1,
                /!*"participant":1,
                "initiatives":1*!/
            }
        },*/
    ]).exec(function (err, data) {
        if (err) {
            retCount(err, null);
        } else {
            if (data.length > 0) {
                retCount(err, {"count":data.length,"link":access,"class":style,"message":message});
            } else {
                retCount(err, {"count": 0,"link":access,"class":style,"message":message});
            }
        }
    });
}

function assessmentCount(matchCond, access, style, message, retCount){
    async.parallel({
        assessment: function (review) {
            Participant.aggregate([
                {
                    $match: matchCond
                },
                {
                    $group: {
                        _id: {clientID: mongoose.Types.ObjectId(matchCond["clientID"])},
                        total: {
                            $sum: {$size: "$assessments"}
                        }
                    }
                }
            ]).exec(function (err, data) {
                if (err) {
                    review(err, null);
                } else {
                    if (data.length > 0) {
                        review(err, data[0].total);
                    } else {
                        review(err, '0');
                    }
                }
            });
        },
        finalmeasure: function (program) {
            Participant.aggregate(
                [
                    {
                        $match: matchCond
                    },
                    {
                        $lookup:
                            {
                                from: "finalmeasures",
                                localField: "_id",
                                foreignField: "participantID",
                                as: "finalMeasures"
                            }
                    },
                    {
                        $unwind: {
                            path: "$finalMeasures"
                        }
                    },
                    {
                        $group: {
                            _id: "$clientID",
                            total: {
                                $sum: {$size: "$finalMeasures.finalMeasures"}
                            }
                        }
                    }
                ]
            ).exec(function (err, data) {
                if (err) {
                    program(err, null);
                } else {
                    if (data.length > 0) {
                        program(err, data[0].total);
                    } else {
                        program(err, '0');
                    }
                }
            });
        }
    }, function (err, result) {
        if (err) {
            retCount(err, null);
        } else {
            retCount(err, {"count":(parseInt(result.finalmeasure) + parseInt(result.assessment)),"link":access,"class":style,"message":message});
        }
    });
}

function usersCount(matchCond, access, style, message, retCount){
    var cond = {};
    cond["client.clientID"] = matchCond["clientID"];
    cond["isAdmin"] = false;
    User.count(cond,function(err,count){
        if(err){
            retCount(err,null);
        }else{
            retCount(null,{"count":count,"link":access,"class":style,"message":message});
        }
    });
}

function formandtemplateCount(matchCond, access, style, message, retCount){
    var cond = {};
    cond["clientID"] = matchCond["clientID"];
    cond["category"] = "formstemplates";
    DocumentMapping.count(cond,function(err,count){
        if(err){
            retCount(err,null);
        }else{
            retCount(null,{"count":count,"link":access,"class":style,"message":message});
        }
    });
}

function partnerCount(matchCond, access, style, message, retCount){
    var cond = {};
    cond["clientID"] = matchCond["clientID"];
    if (matchCond["region"]) {
        cond["regions"] = matchCond["region"];
    }
    Supplier.count(cond,function(err,count){
        if(err){
            retCount(err,null);
        }else{
            retCount(null,{"count":count,"link":access,"class":style,"message":message});
        }
    });
}

function transactionCount(matchCond, access, style, message, retCount){
    Client.aggregate([
        {
            $match: {
                _id: mongoose.Types.ObjectId(matchCond["clientID"])
            }
        },
        {
            $project: {
                _id: 1,
                "count": {$size:"$payments"}
            }
        }
    ]).exec(function (err, data) {
        if (err) {
            retCount(err, null);
        } else {
            if (data.length > 0) {
                retCount(err, {"count":data[0].count,"link":access,"class":style,"message":message});
            } else {
                retCount(err, {"count":0 ,"link":access,"class":style,"message":message});
            }
        }
    });
}

function preadmitCount(matchCond, access, style, message, retCount){
    var cond = {};
    cond["clientID"] = matchCond["clientID"];
    if (matchCond["region"]) {
        cond["region"] = matchCond["region"];
    }
    Participant.aggregate([
        {
            $match: cond
        },
        {
            $group: {
                _id: "$clientID",
                count: {
                    $sum: {$size: "$inmateprograms"}
                }
            }
        }
    ]).exec(function (err, data) {
        if (err) {
            retCount(err, null);
        } else {
            if (data.length > 0) {
                retCount(err, {"count":data[0].count,"link":access,"class":style,"message":message});
            } else {
                retCount(err, {"count":0 ,"link":access,"class":style,"message":message});
            }
        }
    });
}

function caseplanCount(matchCond, access, style, message, retCount){
    var cond = {};
    cond["clientID"] = matchCond["clientID"];
    if (matchCond["region"]) {
        cond["participant.region"] = matchCond["region"];
    }
    Caseplan.aggregate([
        {
            $match: {
                clientID: mongoose.Types.ObjectId(matchCond["clientID"])
            }
        },
        {
            $lookup : {
                "from" : "participants",
                "localField" : "participantID",
                "foreignField" : "_id",
                "as" : "participant"
            }
        },
        {
            $unwind : {
                "path" : "$participant",
                "preserveNullAndEmptyArrays" : true
            }
        },
        {
            $match : cond
        }
    ]).exec(function (err, data) {
        if (err) {
            retCount(err, null);
        } else {
            retCount(err, {"count":data.length,"link":access,"class":style,"message":message});
        }
    });
}

function referralCount(matchCond, access, style, message, retCount){
    var cond = {};
    cond["clientID"] = matchCond["clientID"];
    if (matchCond["region"]) {
        cond["participant.region"] = matchCond["region"];
    }
    Referral.aggregate([
        {
            $match: {
                clientID: mongoose.Types.ObjectId(matchCond["clientID"])
            }
        },
        {
            "$unwind" : {
                "path" : "$participants"
            }
        },
        {
            "$lookup" : {
                "from" : "participants",
                "localField" : "participants",
                "foreignField" : "_id",
                "as" : "participant"
            }
        },
        {
            "$unwind" : {
                "path" : "$participant",
                "preserveNullAndEmptyArrays" : true
            }
        },
        {
            $match : cond
        },
        {
            $group : {
                "_id" : "$_id",
            }
        }
    ]).exec(function (err, data) {
        if (err) {
            retCount(err, null);
        } else {
            retCount(err, {"count":data.length,"link":access,"class":style,"message":message});
        }
    });
}

function rnrCount(matchCond, access, style, message, retCount){
    var cond = {};
    cond["clientID"] = matchCond["clientID"];
    if (matchCond["region"]) {
        cond["participantInfo.region"] = matchCond["region"];
    }
    async.parallel({
        riskAnalysis: function (risk) {
            RiskAnalysis.aggregate([
                {
                    $match: {
                        clientID: mongoose.Types.ObjectId(matchCond["clientID"]),
                        saved : true
                    }
                },
                {
                    $lookup : {
                        "from" : "participants",
                        "localField" : "participant",
                        "foreignField" : "_id",
                        "as" : "participantInfo"
                    }
                },
                /*{
                    $match: cond
                },*/
                {
                    $project: {
                        participantInfo :1
                    }

                },
                {
                    $unwind: "$participantInfo"
                }
            ]).exec(function (err, data) {
                if (err) {
                    risk(err, null);
                } else {
                    risk(err, data.length);
                }
            });
        },
        needAnalysis: function (need) {
            NeedAnalysis.aggregate([
                {
                    $match: {
                        clientID: mongoose.Types.ObjectId(matchCond["clientID"]),
                    }
                },
                {
                    $lookup : {
                        "from" : "participants",
                        "localField" : "participant",
                        "foreignField" : "_id",
                        "as" : "participantInfo"
                    }
                },
               /* {
                    $match: cond
                },*/
                {
                    $project: {
                        participantInfo :1
                    }

                },
                {
                    $unwind: "$participantInfo"
                }
            ]).exec(function (err, data) {
                if (err) {
                    need(err, null);
                } else {
                    need(err, data.length);
                }
            });
        },
        rnrAnalysis: function (rnr) {
            RnrAnalysis.aggregate([
                {
                    $match: {
                        clientID: mongoose.Types.ObjectId(matchCond["clientID"]),
                    }
                },
                {
                    $lookup : {
                        "from" : "participants",
                        "localField" : "participant",
                        "foreignField" : "_id",
                        "as" : "participantInfo"
                    }
                },
               /* {
                    $match: cond
                },*/
                {
                    $project: {
                        participantInfo :1
                    }

                },
                {
                    $unwind: "$participantInfo"
                }
            ]).exec(function (err, data) {
                if (err) {
                    rnr(err, null);
                } else {
                    rnr(err, data.length);
                }
            });
        }
    }, function (err, result) {
        if (err) {
            retCount(err, null);
        } else {
            retCount(err, {"count":(parseInt(result.riskAnalysis) + parseInt(result.needAnalysis) + parseInt(result.rnrAnalysis)),"link":access,"class":style,"message":message});
        }
    });
}

function allcrimeCount(matchCond, access, style, message, retCount){
    Participant.aggregate([
        {
            $match: matchCond
        },
        {
            "$unwind" : {
                "path" : "$criminaljusticehistory",
                "preserveNullAndEmptyArrays" : true
            }
        },
        {
            "$match" : {
                "criminaljusticehistory.status" : "Convicted"
            }
        },
        {
            "$group" : {
                "_id" : "$_id",
                "criminaljusticehistory" : {
                    "$first" : "$criminaljusticehistory"
                },
                "clientID" : {
                    "$first" : "$clientID"
                },
                "total" : {
                    "$sum" : 1
                }
            }
        },
        {
            "$match" : {
                "total" : {
                    "$gte" : 2
                }
            }
        },
        {
            "$group" : {
                "_id" : "$clientID",
                "count" : {
                    "$sum" : "$total"
                }
            }
        }
    ]).exec(function (err, data) {
        if (err) {
            retCount(err, null);
        } else {
            if (data.length > 0) {
                retCount(err, {"count":data[0].count,"link":access,"class":style,"message":message});
            } else {
                retCount(err, {"count":0 ,"link":access,"class":style,"message":message});
            }
        }
    });
}

function likecrimeCount(matchCond, access, style, message, retCount){
    Participant.aggregate([
        {
            $match: matchCond
        },
        {
            "$unwind" : "$criminaljusticehistory"
        },
        {
            "$match" : {
                "criminaljusticehistory.status" : "Convicted"
            }
        },
        {
            "$group" : {
                "_id" : {
                    "participantID" : "$_id",
                    "type" : "$criminaljusticehistory.crimetype"
                },
                "total" : {
                    "$sum" : 1
                }
            }
        },
        {
            "$match" : {
                "total" : {
                    "$gte" : 2
                }
            }
        },
        {
            "$group" : {
                "_id" : "$clientId",
                "count" : {
                    "$sum" : "$total"
                }
            }
        }
    ]).exec(function (err, data) {
        if (err) {
            retCount(err, null);
        } else {
            if (data.length > 0) {
                retCount(err, {"count":data[0].count,"link":access,"class":style,"message":message});
            } else {
                retCount(err, {"count":0 ,"link":access,"class":style,"message":message});
            }
        }
    });
}

function caseloadCount(matchCond, access, style, message, retCount){
    Participant.aggregate([
        {
            $match: matchCond
        },
        {
            $project: {
                assignedTo :1
            }

        },
        {
            "$unwind" : {
                "path" : "$assignedTo"
            }
        }
    ]).exec(function (err, data) {
        if (err) {
            retCount(err, null);
        } else {
            retCount(err, {"count":data.length,"link":access,"class":style,"message":message});
        }
    });
}

function homeplanCount(matchCond, access, style, message, retCount){
    var cond = {};
    cond['clientID'] = matchCond['clientID'];
    cond["isActive"] = true;
    if(matchCond['region']){
        cond['region'] = matchCond['region'];
    }
    Participant.aggregate([
        {
            $match: cond
        },
        {
            "$unwind" : {
                "path" : "$prereleasecontacts"
            }
        }
    ]).exec(function (err, data) {
        if (err) {
            retCount(err, null);
        } else {
            retCount(err, {"count":data.length,"link":access,"class":style,"message":message});
        }
    });
}

function criminaljusticeCount(matchCond, access, style, message, retCount){
    Participant.aggregate([
        {
            $match: matchCond
        },
        {
            $project: {
                criminaljusticehistory :1
            }

        },
        {
            "$unwind" : {
                "path" : "$criminaljusticehistory"
            }
        }
    ]).exec(function (err, data) {
        if (err) {
            retCount(err, null);
        } else {
            retCount(err, {"count":data.length,"link":access,"class":style,"message":message});
        }
    });
}

function completionCount(rCond, access, style, message, retCount){
    var cond = {};
    if (rCond.matchCondObj["region"]) {
        cond["assignments.initiative.regions"] = rCond.matchCondObj["region"];
    }
    async.waterfall([
        function (getClientStatus) {
            AssignmentStatus.findOne({
                clientID: mongoose.Types.ObjectId(rCond.session.clientID),
                assignmentstatusDesc: "Completed"
            }).exec(function (err, statusInfo) {
                getClientStatus(err, statusInfo);
            })
        },
        function (statusInfo, completion) {
            Participant.aggregate([
                {
                    $match: {
                        "clientID": mongoose.Types.ObjectId(rCond.session.clientID)
                    }
                },
                {
                    $project: {
                        assignments:1
                    }
                },
                {
                    "$unwind" : {
                        "path" : "$assignments"
                    }
                },
                {
                    $match: {
                        "assignments.status": mongoose.Types.ObjectId(statusInfo._id)
                    }
                },
                {
                    $lookup: {
                        "from": "initiatives",
                        "localField": "assignments.initiativeID",
                        "foreignField": "_id",
                        "as": "assignments.initiative"
                    }
                },
                {
                    $unwind: "$assignments.initiative"
                },
                {
                    $match: cond
                }
            ]).exec(function (err, data) {
                if (err) {
                    completion(err, null);
                } else {
                    completion(null, data.length)
                }
            })
        }
    ], function (err, result) {
        if (err) {
            retCount(err, null);
        }else {
            retCount(null, {"count":result,"link":access,"class":style,"message":message});
        }
    });
}

function reports(matchCond, access, style, message, retCount){
    retCount(null, {"count": -1 ,"link":access,"class":style,"message":message});
}

function cardName(matchCond, access, style, message, retCount){
    retCount(null, {"count": "" ,"link":access,"class":style,"message":message});
}

function getTodoList(clientID, userID, reqRegion, retList) {
    var today = moment().startOf('day');
    var twodays = moment(today).add(2, 'days');
    var todoListRegion = [
        {
            $match: {
                "clientID": mongoose.Types.ObjectId(clientID),
                $and:[{
                    "type": {$ne:"Initiative"},
                    "userID": mongoose.Types.ObjectId(userID)
                },{
                   $or: [{
                       "type": "todo",
                       "userID": mongoose.Types.ObjectId(userID)
                   },
                       {
                           "privacy": "Public", $or: [
                               {
                                   "userID": mongoose.Types.ObjectId(userID),
                                   start: {$gte: today.toDate(), $lt: twodays.toDate()}
                               }, {
                                   "users": mongoose.Types.ObjectId(userID),
                                   start: {$gte: today.toDate(), $lt: twodays.toDate()}
                               }]
                       },
                       {
                           "privacy": "Private", $or: [
                               {
                                   "userID": mongoose.Types.ObjectId(userID),
                                   start: {$gte: today.toDate(), $lt: twodays.toDate()}
                               },
                               {
                                   "users": mongoose.Types.ObjectId(userID),
                                   "type": "Followup",
                                   start: {$gte: today.toDate(), $lt: twodays.toDate()}
                               }, {
                                   "users": mongoose.Types.ObjectId(userID),
                                   "type": "Goals",
                                   start: {$gte: today.toDate(), $lt: twodays.toDate()}
                               }]
                       }
                   ]
               }]
            }
        },
        {
            $lookup: {
                "from": "participants",
                "localField": "groupDateID",
                "foreignField": "assignments.assignmentEventID",
                "as": "participantAssignment"
            }
        },
        {
            $unwind: {
                path: "$participantAssignment",
                "preserveNullAndEmptyArrays": true
            }
        },
        {
            $lookup: {
                "from": "participants",
                "localField": "groupDateID",
                "foreignField": "caseMgntReviews.followupEventID",
                "as": "participantFollowup"
            }
        },
        {
            $lookup: {
                "from": "participants",
                "localField": "groupDateID",
                "foreignField": "dependents.litigationEventID",
                "as": "participantLitigation"
            }
        },
        {
            $project: {
                _id: 1,
                clientID: 1,
                userID: 1,
                start: 1,
                end: 1,
                created: 1,
                groupDateID: 1,
                completed: 1,
                type: 1,
                title: 1,
                isUpdated: 1,
                assignmentEventRegion: "$participantAssignment.assignments.region",
                followupEventRegion: "$participantFollowup.region",
                letigationEventRegion: "$participantLitigation.region"

            }
        }
    ];
    var todoRegion = {};
    if (reqRegion) {
        var withoutRegionTodo = ["Assignment", "Followup", "Litigation"];
        todoListRegion.push({
            $match: {
                $or: [{assignmentEventRegion: reqRegion}, {followupEventRegion: reqRegion}, {letigationEventRegion: reqRegion},
                    {type: {$nin: withoutRegionTodo}}]
            }
        })
        var todoRegion = {initiativeEventRegion: reqRegion}
    }
    /*TodoList.aggregate(todoListRegion).exec(function (err, list) {
        retList(err, list);
    });*/

    var todoInit =
        [
            // Stage 1
            {
                $match: {
                    "clientID": mongoose.Types.ObjectId(clientID),
                    "type": "Initiative",
                    start: {$gte: today.toDate(), $lt: twodays.toDate()}
                }
            },
            // Stage 2
            {
                $project: {
                    _id: 1,
                    clientID: 1,
                    userID: 1,
                    start: 1,
                    end: 1,
                    created: 1,
                    groupDateID: 1,
                    completed: 1,
                    type: 1,
                    title: 1,
                    isUpdated: 1,
                }
            },
            // Stage 3
            {
                $lookup: // Equality Match
                    {
                        from: "initiatives",
                        localField: "groupDateID",
                        foreignField: "initiativeEventID",
                        as: "initiative"
                    }
            },
            // Stage 4
            {
                $unwind: {
                    path : "$initiative",
                    preserveNullAndEmptyArrays : true // optional
                }
            },

            // Stage 5
            {
                $project: {
                    _id: 1,
                    clientID: 1,
                    userID: 1,
                    start: 1,
                    end: 1,
                    created: 1,
                    groupDateID: 1,
                    completed: 1,
                    type: 1,
                    title: 1,
                    isUpdated: 1,
                    initiativeEventRegion: "$initiative.regions",
                }
            },
            {
                $match: todoRegion
            },
            /*{
                $project: {
                    _id: 1,
                    clientID: 1,
                    userID: 1,
                    start: 1,
                    end: 1,
                    created: 1,
                    groupDateID: 1,
                    completed: 1,
                    type: 1,
                    title: 1,
                    isUpdated: 1,
                    initiativeEventRegion: 1,
                }
            }*/
        ];

    async.parallel({
        general: function(general){
            TodoList.aggregate(todoListRegion).exec(function (err, list) {
                general(err, list);
            });
        },
        initiative:function(initiative){
            TodoList.aggregate(todoInit).exec(function (err, list) {
                initiative(err,list);
            });
        }
    },function(err,result){
        if(err){
            retList(err,null);
        }else{
            if(result){
                var List = result.general.concat(result.initiative)
                    retList(null, List);
            }
        }
    });

}

function formatAMPM(date, timeOffset) {

    var evntDate  = new Date(date);
    var offset_time = parseInt(timeOffset);

    var tt = moment(evntDate).utcOffset(offset_time).format('HH:mm').split(':',2);
    var hours = parseInt(tt[0]);
    var minutes = parseInt(tt[1]);
    var ampm = hours >= 12 ? 'pm' : 'am';
    hours = hours % 12;
    hours = hours ? hours : 12; // the hour '0' should be '12'
    minutes = minutes < 10 ? '0'+minutes : minutes;
    var strTime = hours + ':' + minutes + ' ' + ampm;
    return strTime;
}

function prcntValidCalc(prcntList, prcntCallback) {
    var participants = [];
    if(!_.isEmpty(prcntList)){
        _.forEach(prcntList, function (prcnt) {
            var prcntObj = {};
            if(prcnt.prcntID){
                prcntObj.prcntID = prcnt.prcntID;
                prcntObj.prcntEmail = prcnt.prcntEmail;
                participants.push(prcntObj);
            }
        });
    }
    prcntCallback(participants);
}

function calndarNftnDatesCalc(nftnLists,startDateCpy1,date, startTime, nftnDatesCallback) {
    var nftnDates = [];
    if(!_.isEmpty(nftnLists)){
        _.forEach(nftnLists, function (notif) {
            var startDateCpy = null;
            switch (notif.nftnFrqncy) {

                case "minutes":
                    startDateCpy = new Date(date);
                    startDateCpy.setHours(startTime.getHours(),startTime.getMinutes(),00);
                    nftnDates.push(new Date(startDateCpy.setMinutes(startDateCpy.getMinutes()- notif.nftnNumber)));
                    break;
                case "hours":
                    startDateCpy = new Date(date);
                    startDateCpy.setHours(startTime.getHours(),startTime.getMinutes(),00);
                    nftnDates.push(new Date(startDateCpy.setHours(startDateCpy.getHours()- notif.nftnNumber)));
                    break;
                case "days":
                    startDateCpy = new Date(date);
                    startDateCpy.setHours(startTime.getHours(),startTime.getMinutes(),00);
                    nftnDates.push(new Date(startDateCpy.setDate(startDateCpy.getDate()- notif.nftnNumber)));
                    break;
                case "weeks":
                    startDateCpy = new Date(date);
                    startDateCpy.setHours(startTime.getHours(),startTime.getMinutes(),00);
                    nftnDates.push(new Date(startDateCpy.setDate(startDateCpy.getDate()- notif.nftnNumber * 7)));
                    break;
            }
        });
    }
    nftnDatesCallback(nftnDates);
}

function calndarUpdate(mthCond, setData, multOpt, updateCallback) {
    TodoList.update(mthCond,setData,multOpt).exec(function (err, todo) {
        updateCallback(err,todo);
    })
}

function calndarDelete(mthCond, deleteCallback){
    TodoList.remove(mthCond).exec( function (err, todo) {
        deleteCallback(err,todo);
    })
}

function casePlanSetup(mthCond, findCallback){
    Caseplan.find({"actionPlans.followupEventID": mongoose.Types.ObjectId(mthCond)}).exec(function (err, caseplan) {
        if(caseplan.length && caseplan[0].actionPlans){
            findCallback(err,true);
        } else {
            findCallback(err,false);
        }
    })
}

function casePlanGoalSetup(mthCond, findCallback){
    Caseplan.find({"cplanGoals.goalEventID": mongoose.Types.ObjectId(mthCond)}).exec(function (err, goals) {
        if(goals.length && goals[0].cplanGoals){
            findCallback(err,true);
        } else {
            findCallback(err,false);
        }
    })
}

function edetailsForEmail(users,participantsList,prcntCnt, emailCallback){
    async.parallel({
        users:function(userResult){
            User.aggregate([
                {
                    $match: {
                        "_id": { $in: users}
                    }
                },
                {
                    $project: {
                        firstName : 1,
                        lastName : 1,
                        email: 1,
                        status:1
                    }
                }
            ]).exec(function (err, usersList) {
                userResult(err,usersList);
            });
        },
        participants:function(prcntResult){
            Participant.aggregate([
                {
                    $match: {
                        "_id": { $in: participantsList}
                    }
                },
                {
                    $project : {
                        firstname : 1,
                        lastname : 1
                    }
                }
            ]).exec(function (err, prcntList) {
                prcntResult(err,prcntList);
            });
        }
    },function(err,result){
        if(err){
            emailCallback(err,null);
        }else{
            var contacts = [];
            var prcnts = [];
            if(!_.isEmpty(result.participants)){
                _.forEach(result.participants, function (prcntData) {
                    _.forEach(prcntCnt, function (prcntemail) {
                        if(prcntData._id.toString() === prcntemail.prcntID.toString()){
                            var tempObj = {};
                            tempObj.firstName =prcntData.firstname;
                            tempObj.lastName =prcntData.lastname;
                            tempObj.email =prcntemail.prcntEmail;
                            prcnts.push(tempObj);
                        }
                    })
                })

            }
            contacts = result.users.concat(prcnts);
            emailCallback(null,contacts);
        }
    });
}

function calndarEmailNftnMail(emailDetail, emailCallback) {
    try {
        var helper = require('sendgrid').mail;
        var fromEmail = new helper.Email('noreply@reentrysoftware.com');
        var subject = 'Reentry Notification - '+emailDetail.title;
        var htmlContent = '<p>'+'Date : Today'+'</br /><br />'+
            'Start At : '+emailDetail.startTime + '<br />'+
            'End At : '+emailDetail.endTime + '<br />'+
            'Notes : '+emailDetail.notes + '<br />'
            +'</p>';

        var content = new helper.Content('text/html',htmlContent);
        _.forEach(emailDetail.contacts, function (contact) {
            var toEmail = new helper.Email(contact.email);
            var mail = new helper.Mail(fromEmail, subject, toEmail, content);
            _.forEach(emailDetail.nftnDates, function (nftnDate) {
                mail.setSendAt(Math.floor(nftnDate) / 1000);

                var request = sendGrid.emptyRequest({
                    method: 'POST',
                    path: '/v3/mail/send',
                    body: mail.toJSON()
                });

                sendGrid.API(request, function (error, response) {
                    emailCallback(error, response);
                });
            })

        })
    } catch (err){
        emailCallback(err, null);
    }
}