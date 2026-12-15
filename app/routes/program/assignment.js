var express                 = require('express'),
    assignmentCtrl          = require('../../controllers'),
    auth                    = require('../../middleware/auth'),
    matchapp                = require('../../middleware/matchapp'),
    asgnmtWrite             = auth.verifyAccess('assignments.write');

var assignmentRouter = express.Router();

assignmentRouter.post("/assignments",asgnmtWrite, assignmentCtrl.addAssignments);
assignmentRouter.get("/assignments/getAssignment/:assignmentID", assignmentCtrl.getAssignmentByID);
assignmentRouter.get("/assignments/getAssignmentforview/:assignmentID", assignmentCtrl.viewAssignmentDetailsById);
assignmentRouter.put("/assignments/updateassignment",asgnmtWrite, assignmentCtrl.updateAssignment);
assignmentRouter.get("/assignedinitiatives/:isExcel/:draw",matchapp.bulidMatchCond(), assignmentCtrl.getAssignedInitiatives);
assignmentRouter.delete("/assignments/:assignmentID",asgnmtWrite, assignmentCtrl.deleteAssignment);
assignmentRouter.get("/participants/assignments/initiativeforattendance/:regionID" ,matchapp.bulidMatchCond(), assignmentCtrl.getAssignedInitiativesForAtnce);
assignmentRouter.get("/participants/assignments/supplierbyinitiative/:initiativeID/:regionID",matchapp.bulidMatchCond(), assignmentCtrl.getSupplierByAssignInit);
assignmentRouter.get("/participants/assignments/participantslist/:assignment", matchapp.bulidMatchCond(), assignmentCtrl.getParticipantsByInitSupplier);
assignmentRouter.get("/participants/assignments/attendancetracks/:initiativeID/:supplierID/:regionID", assignmentCtrl.getAttendanceTracks);
assignmentRouter.get("/participants/assignments/region/:initiativeID/:supplierID/:track", assignmentCtrl.getAssignedRegionsForAtnce);
//getting assignments information for attendance
/*assignmentRouter.get("/participants/assignments/attendance/:initiativeID/:supplierID/:track", assignmentCtrl.getAssignmentDetailForAtt);*/
assignmentRouter.get("/participants/assignments/initiative/:participantID/:regionID",matchapp.bulidMatchCond(), assignmentCtrl.getAssignedInitByPart);
assignmentRouter.get("/participants/assignments/:participantID/:initiativeID/:regionID",matchapp.bulidMatchCond(), assignmentCtrl.getSupplierByAssigendInitPart);
assignmentRouter.get("/participants/assignments/track/:participantID/:initiativeID/:supplierID/:regionID", assignmentCtrl.getPgmReviewTracks);

module.exports = assignmentRouter;