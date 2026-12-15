var express         = require('express'),
    matchapp        = require('../../middleware/matchapp'),
    reportCtrl      = require('../../controllers'),
    assessmentCtrl = require('../../controllers');



var reportRouter = express.Router();

reportRouter.get("/reports/contactlist/:isExcel/:draw", matchapp.bulidMatchCond(), reportCtrl.getContactListReport);
reportRouter.get("/reports/participantsbyprograms", reportCtrl.getParticipantsByPrograms);
reportRouter.get("/reports/participantsbyrace", matchapp.bulidMatchCond(), reportCtrl.getParticipantsByRace);
reportRouter.get("/reports/participantsbyreviews/:year", matchapp.bulidMatchCond(), reportCtrl.getParticipantsByReviews);
reportRouter.get("/reports/participantsbyemployer", reportCtrl.getParticipantsByEmployer);
reportRouter.get("/reports/participantstatistics", matchapp.bulidMatchCond(), reportCtrl.getParticipantStatistics);
reportRouter.get("/reports/participantsdemographic/:isExcel/:draw", matchapp.bulidMatchCond(), reportCtrl.getDemographicReport);
reportRouter.get("/reports/basicrecidivism", matchapp.bulidMatchCond(), reportCtrl.getBasicRecidivism);
reportRouter.get("/reports/recidivismbyoffense", matchapp.bulidMatchCond(), reportCtrl.getRecidivismByOffense);
reportRouter.get("/reports/criminaljusticereport/:isExcel/:draw", matchapp.bulidMatchCond(), reportCtrl.getCriminalJusticeReport);
reportRouter.get("/reports/supplier/:supplierID", reportCtrl.getSupplierReport);
reportRouter.get("/reports/programbudget", matchapp.bulidMatchCond(), reportCtrl.getProgramBudgetReport);
reportRouter.get("/reports/participation/:initiativeID", matchapp.bulidMatchCond(), reportCtrl.getParticipationReport);
reportRouter.get("/reports/utilizationreport", matchapp.bulidMatchCond(), reportCtrl.getUtilizationReport);
reportRouter.get("/reports/completionreport/:isExcel/:draw", matchapp.bulidMatchCond(), reportCtrl.getCompletionReport);
reportRouter.get("/reports/needreport", matchapp.bulidMatchCond(), reportCtrl.getNeedReport);
reportRouter.get("/reports/customreport/category", reportCtrl.getCustomReportCategory);
reportRouter.get("/reports/customreport/subcategory/:category", reportCtrl.getSubCategory);
reportRouter.get("/reports/customreport/fields/:subcategory", reportCtrl.getCustomReportFields);
reportRouter.post("/reports/customreport", matchapp.bulidMatchCond(), reportCtrl.getCustomReport);
reportRouter.post("/reports/saveCustomReport", reportCtrl.saveCustomReportHistory);
reportRouter.get("/reports/customReportHistory", reportCtrl.getCustomReportHistory);
reportRouter.delete("/reports/customReportHistory/:historyID", reportCtrl.deleteCustomReportHistory);
reportRouter.get("/reports/caseloadreport/:isExcel/:draw", matchapp.bulidMatchCond(), reportCtrl.getCaseLoadReport);
reportRouter.get("/reports/attendancereport/:category/:idLists", matchapp.bulidMatchCond(), reportCtrl.getAttendanceReport);
reportRouter.get("/reports/attendancereport/:startDate/:endDate/:category/:idLists", matchapp.bulidMatchCond(), reportCtrl.getAttendanceReport);
reportRouter.get("/reports/casenotesreport/:category/:prcntsList/:isExcel/:draw", matchapp.bulidMatchCond(), reportCtrl.getCaseNotesReports);
reportRouter.get("/reports/justicehistorybycrmtype", matchapp.bulidMatchCond(), reportCtrl.getJusticeHstryByCrmType);
reportRouter.get("/reports/pgmprtptnbysrvetype", matchapp.bulidMatchCond(), reportCtrl.getPgmPrtptnBySrveType);
reportRouter.get("/reports/participantsbycounty", matchapp.bulidMatchCond(), reportCtrl.getParticipantsByCounty);
/*reportRouter.get("/reports/participantsbygender", matchapp.bulidMatchCond(), reportCtrl.getParticipantsByGender);
reportRouter.get("/reports/participantbymaritalstatus", matchapp.bulidMatchCond(), reportCtrl.getParticipantsByMaritalStatus);
reportRouter.get("/reports/participantbyveteranstatus", matchapp.bulidMatchCond(), reportCtrl.getParticipantsByVeteranStatus);
reportRouter.get("/reports/participantsbydependents", matchapp.bulidMatchCond(), reportCtrl.getParticipantsByDependents);
reportRouter.get("/reports/participantbycurrentincome", matchapp.bulidMatchCond(), reportCtrl.getParticipantsByCurrentIncome);
reportRouter.get("/reports/participantsbyfoodstampeligible", matchapp.bulidMatchCond(), reportCtrl.getParticipantsByFoodStampEligible);
reportRouter.get("/reports/participantbycurrentlegalstatus", matchapp.bulidMatchCond(), reportCtrl.getParticipantsByCurrentLegalStatus);
reportRouter.get("/reports/participantsbyreferralsource", matchapp.bulidMatchCond(), reportCtrl.getParticipantsByReferralSource);*/
reportRouter.get("/reports/homeplan/:isExcel/:draw", matchapp.bulidMatchCond(), reportCtrl.getHomeplanReport);
reportRouter.get("/reports/participantactivity/:participantID", reportCtrl.getParticipantActivityReport);
reportRouter.get("/reports/participantstatus/:clientID/:participantID",reportCtrl.getParticipantStatus);

reportRouter.post("/reports/custom/createpdf", reportCtrl.createCustomReport);
reportRouter.get("/reports/supplier/createpdf/:supplierID", reportCtrl.createSupplierReport);
reportRouter.get("/reports/assessments/cppa/programs/:programs",matchapp.bulidMatchCond(), reportCtrl.getCPPAReportByProgram);
reportRouter.get("/reports/assessments/cppa/participants/:participants",matchapp.bulidMatchCond(), reportCtrl.getCPPAReportByParticipants);
reportRouter.get("/reports/participant/jobreports/:clientID",reportCtrl.getParticipantJobReports);
reportRouter.get("/reports/participant/productivityAllCount/:startDate/:endDate/:clientID", reportCtrl.getProductivityAllCount);
reportRouter.get("/reports/participant/productivity/:startDate/:endDate/:clientID", reportCtrl.getProductivityReport);
reportRouter.get("/reports/goalsReport/:clientID",reportCtrl.getAllGoals);
reportRouter.get("/attendanceDetails/:startDate/:endDate/:initiativeID/:attendanceID", reportCtrl.getAttendanceDetails);
reportRouter.get("/attendanceInitiative/attendancesupplier/:initiativeID", reportCtrl.getAttendanceSupplier);
reportRouter.get("/attendanceByInitiative/attendancetracks/:initiativeID/:supplierID", reportCtrl.getAttendanceInitiativeTracks);
reportRouter.get("/reports/participant/attendanceInitiative/:startDate/:endDate/:initiativeID", reportCtrl.getAttendanceByInitiativReportCount);
reportRouter.get("/attendanceByInitiative/:startDate/:endDate/:initiativeID", reportCtrl.getAttendanceByInitiativReport);
reportRouter.get("/reports/incidentManagement/:clientID",reportCtrl.getAllIncidentMangement);
reportRouter.get("/reports/adhocService/:startDate/:endDate/:clientID", reportCtrl.getAdhocServiceReport);


reportRouter.get("/reports/uploadeddocs", matchapp.bulidMatchCond(), reportCtrl.getParticipantUploadDoc);
reportRouter.get("/reports/docs/history", matchapp.bulidMatchCond(), reportCtrl.getParticipantDeletedDoc);
reportRouter.post("/participantIDs",matchapp.bulidMatchCond(), assessmentCtrl.getPdfDocDownload);
module.exports = reportRouter;