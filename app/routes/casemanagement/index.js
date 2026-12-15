var express = require('express'),
    custodyReviewRoutes = require('./custodyreview'),
    programReviewRoutes = require('./programreview'),
    caseMgntReviewRoutes = require('./casemgntreview'),
    incidentReportRouter = require('./incidentmgnt'),
    rnrAnalysisRoutes = require('./riskanalysis'),
    prcntProfileRoutes = require('./participantprofile'),
    casePlanRoutes = require('./caseplan'),
    assessmentCtrl = require('../../controllers'),
    auth = require('../../middleware/auth'),
    asmtWrite = auth.verifyAccess('assessments.write'),
    frmTmplteWrite = auth.verifyAccess('formstemplates.write'),
    matchapp = require('../../middleware/matchapp'),
    indServicePlanRouter=require('./indserviceplan');


var assessmentRouter = express.Router();

assessmentRouter.post("/:participantID/participants/assessment", asmtWrite, assessmentCtrl.addAssessment);
assessmentRouter.get("/participants/assessment/getAllParticipantAssessments/:isExcel/:draw", matchapp.bulidMatchCond(), assessmentCtrl.getAllParticipantAssessments);
assessmentRouter.get("/participants/assessment/:assessmentID", assessmentCtrl.getAssessmentByID);
assessmentRouter.put("/participants/assessment/:assessmentID", asmtWrite, assessmentCtrl.updateAssessment);
assessmentRouter.delete("/participants/assessment/:assessmentID", asmtWrite, assessmentCtrl.deleteAssessment);
assessmentRouter.post("/participants/assessment/sendmaillink", matchapp.bulidMatchCond(), assessmentCtrl.sendAssessmentLink);
assessmentRouter.put("/participants/archive/assessment", asmtWrite, assessmentCtrl.updateArchiveAssessment);

//Final Measure
assessmentRouter.post("/participants/finalassessment", asmtWrite, assessmentCtrl.addFinalAssessment);
assessmentRouter.get("/participants/finalassessment/:assessmentID", assessmentCtrl.getFmAssessmentByID);
assessmentRouter.put("/participants/finalassessment/:assessmentID", asmtWrite, assessmentCtrl.updateFinalAssessment);
assessmentRouter.delete("/participants/finalassessment/:assessmentID", asmtWrite, assessmentCtrl.deleteFinalAssessment);

assessmentRouter.get("/assessmentquestions/getassessmentquestions/:type", assessmentCtrl.getAssessmentQuestions);
assessmentRouter.get("/participants/assessment/urica/:assessmentID", assessmentCtrl.getUricaScore);
assessmentRouter.get("/participants/assessment/uricapdf/:assessmentID", assessmentCtrl.getUricaScorePdf);
assessmentRouter.get("/participants/assessment/finalpdf/:assessmentID", assessmentCtrl.getFinalMeasurePdf);

//upload clients Forms and Templates documents
assessmentRouter.post("/clients/document/:category", frmTmplteWrite, assessmentCtrl.uploadFormTmpt);
assessmentRouter.get("/clients/document/:category", assessmentCtrl.getFormTmpts);
assessmentRouter.delete("/clients/document/:docID", frmTmplteWrite, assessmentCtrl.deleteFormTmpt);

assessmentRouter.get("/participants/assessment/dates/:participantID/:type", assessmentCtrl.getAssessmentDates);
assessmentRouter.get("/participants/assessment/cppa/:assessmentID", assessmentCtrl.getCPPAScore);
assessmentRouter.get("/assessment/cppa/programs", assessmentCtrl.getPrograms);
assessmentRouter.get("/assessment/cppa/participants", matchapp.bulidMatchCond(), assessmentCtrl.getCPPAParticipants);
assessmentRouter.get("/participants/assessments/cppaprogression/:participantID", assessmentCtrl.getCppaProgression);
assessmentRouter.get("/participants/assessment/ace/:type/:assessmentID", assessmentCtrl.getAceScoreOrPdf);

assessmentRouter.use(custodyReviewRoutes);
assessmentRouter.use(programReviewRoutes);
assessmentRouter.use(caseMgntReviewRoutes);
assessmentRouter.use(incidentReportRouter);
assessmentRouter.use(rnrAnalysisRoutes);
assessmentRouter.use(prcntProfileRoutes);
assessmentRouter.use(casePlanRoutes);
assessmentRouter.use(indServicePlanRouter);

module.exports = assessmentRouter;
