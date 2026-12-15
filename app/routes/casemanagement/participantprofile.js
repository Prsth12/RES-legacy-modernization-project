var express                 = require('express'),
    prcntProfileCtrl        = require('../../controllers'),
    auth                    = require('../../middleware/auth'),
    matchapp                = require('../../middleware/matchapp');
    /*rnrAnalysisWrite        = auth.verifyAccess('rnranalysis.write');*/


var prcntProfileRouter  = express.Router();

prcntProfileRouter.get("/profile/participantInfo/:participantID",matchapp.bulidMatchCond(), prcntProfileCtrl.getPrcntProfileInfo);
prcntProfileRouter.get("/profile/participantSmry/:participantID", prcntProfileCtrl.getPrcntProfileSmry);
prcntProfileRouter.get("/profile/participantPgmSmry/:participantID", prcntProfileCtrl.getPrcntPgmSmry);
prcntProfileRouter.get("/profile/participantRflHstry/:participantID", prcntProfileCtrl.getPrcntRefrlHstry);
prcntProfileRouter.get("/profile/participantCaseNts/:participantID", prcntProfileCtrl.getPrcntCaseNotesLog);
prcntProfileRouter.get("/profile/participantCntctRivws/:participantID", prcntProfileCtrl.getPrcntCntctAndRvwLog);
prcntProfileRouter.get("/profile/participantClntIvsmt/:participantID", prcntProfileCtrl.getPrcntClntInvstmnt);
prcntProfileRouter.get("/profile/participantClntIvsmt/assignmentCosts/:participantID", prcntProfileCtrl.getAsgmtsForClntInvstmt);
prcntProfileRouter.get("/profile/participantClntIvsmt/additionalCosts/:participantID", prcntProfileCtrl.getAdditionalForCntandRevws);
prcntProfileRouter.get("/profile/participantAsmntHstry/:participantID", prcntProfileCtrl.getAssessmentsHistory);
prcntProfileRouter.get("/profile/participantAdhocHstry/:participantID", prcntProfileCtrl.getAdhocHistory);

prcntProfileRouter.get("/profile/participants/:participantID", prcntProfileCtrl.getClntInvstmt);
prcntProfileRouter.get("/profile/participants/documents/:participantID", prcntProfileCtrl.getDocumentsLib);
prcntProfileRouter.get("/profile/participants/totalExpenses/:participantID", prcntProfileCtrl.getParticipantExpenses);
prcntProfileRouter.get("/profile/participants/totalNetInvestment/:participantID", prcntProfileCtrl.getNetInvestment);

module.exports = prcntProfileRouter;