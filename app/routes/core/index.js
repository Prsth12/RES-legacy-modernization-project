var express				= require('express'),
	controller 			= require('../../controllers');


var coreRouter = express.Router();

coreRouter.post("/contactus", controller.contact);
coreRouter.post("/careers", controller.careers);
coreRouter.get("/participants/upload/errfile", controller.downloadParticipantsErrorFile);
coreRouter.get("/selfassessment/assessment/questions/:type/:token",
	controller.validateToken,controller.getAssessmentQuestions);
coreRouter.get("/mentalhealth/assessment/questions/:type/:token",
	controller.validateToken,controller.getAssessmentQuestions);
coreRouter.get("/socialandfamilialInf/assessment/questions/:type/:token",
	controller.validateToken,controller.getAssessmentQuestions);
coreRouter.get("/substanceuse/assessment/questions/:type/:token",
	controller.validateToken,controller.getAssessmentQuestions);
coreRouter.get("/directtraumaassessment/assessment/questions/:type/:token",
	controller.validateToken,controller.getAssessmentQuestions);
coreRouter.get("/lifestabilizers/assessment/questions/:type/:token",
	controller.validateToken,controller.getAssessmentQuestions);
coreRouter.get("/cogandbehvlthinking/assessment/questions/:type/:token",
	controller.validateToken,controller.getAssessmentQuestions);
coreRouter.get("/uricaAssessment/assessment/questions/:type/:token",
	controller.validateToken,controller.getAssessmentQuestions);
coreRouter.get("/clientperiodicalprogress/assessment/questions/:type/:token",
	controller.validateToken,controller.getAssessmentQuestions);
coreRouter.get("/ace/assessment/questions/:type/:token",
	controller.validateToken,controller.getAssessmentQuestions);
coreRouter.post("/participants/assessment/sendmaillink/callback/:token",
	controller.validateToken, controller.selfAssessmentFBFromLink);

coreRouter.get("/supportticket/download/:fileID/:fileName", controller.downloadSTAttchment);
coreRouter.get("/participants/document/:documentID", controller.downloadUploadedDocument);
coreRouter.get("/urinalysis/document/:documentID", controller.downloadUploadedUADocument);
coreRouter.get("/clients/document/download/:documentID", controller.downloadUploadedDocument);
coreRouter.get("/initiatives/document/:documentID", controller.downloadUploadedDocument);
coreRouter.get("/participants/document/generateview/:documentID", controller.copyUploadedDocument);
coreRouter.get("/participants/document/view/:filename", controller.viewDocument);
coreRouter.get("/download/:folder/:filename", controller.downloadDocument);
coreRouter.get("/download/:folder/:filename/:file", controller.downloadDoc);

//Plans
coreRouter.get("/getplans/:isNewPlan", controller.getPlans);

coreRouter.get("/reports/downloadpdf/:reportname", controller.downloadPDFReport);

coreRouter.get("/reports/disclosure/:participantID", controller.downloadDisclosureForm);
//Referral
coreRouter.get("/referral/document/:documentID", controller.downloadReferralDoc);

coreRouter.post("/admin/braintreeWebhook", controller.braintreeWebhook);

coreRouter.get("/clientToken", controller.getClientToken);
//download user agreement
coreRouter.get("/superadmin/useragreement/:clientID",controller.downloadUserAgreement);

//NNRJ
coreRouter.post("/api/participants",  controller.addParticipants);
coreRouter.put("/api/participants", controller.addParticipants);

module.exports = coreRouter;
