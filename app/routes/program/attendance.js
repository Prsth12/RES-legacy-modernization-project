var express                 = require('express'),
    attendanceCtrl          = require('../../controllers'),
    auth                    = require('../../middleware/auth'),
    matchapp                = require('../../middleware/matchapp'),
    attndnceWrite           = auth.verifyAccess('attendances.write');


var attendanceRouter = express.Router();

attendanceRouter.post("/attendance",attndnceWrite, attendanceCtrl.addAttendance);
attendanceRouter.get("/attendance/participant/:isExcel/:draw", matchapp.bulidMatchCond(), attendanceCtrl.getAttendanceByPrcnt);
attendanceRouter.get("/attendance/:startDate/:endDate/:initiativeID/:supplierID/:track", attendanceCtrl.getAllAttendances);
attendanceRouter.get("/attendance/administrator",attendanceCtrl.getAdministratorAccess);
attendanceRouter.get("/attendance/initiative",matchapp.bulidMatchCond(), attendanceCtrl.getviewAttendanceInitiatives);
attendanceRouter.get("/attendance/supplier/:initiativeID",matchapp.bulidMatchCond(),  attendanceCtrl.getviewAttendanceSuppliers);
attendanceRouter.get("/attendance/track/:initiativeID/:supplierID", attendanceCtrl.getViewTracks);
attendanceRouter.get("/attendance/:attendanceID", attendanceCtrl.getAttendance);
attendanceRouter.put("/attendance",attndnceWrite, attendanceCtrl.updateAttendance);
attendanceRouter.delete("/log/attendance/:logID/:logData",attndnceWrite, attendanceCtrl.deleteAttendance);
attendanceRouter.delete("/attendance/:docID",attndnceWrite, attendanceCtrl.deleteAllAttendance);
attendanceRouter.get("/attendances/participants", matchapp.bulidMatchCond(), attendanceCtrl.getAttendanceParticipants);
//To get details for report - inititative or participants
attendanceRouter.get("/attendance/getInitvesorPrcnt/:category", matchapp.bulidMatchCond(), attendanceCtrl.getInitvesOrPrcnts);

attendanceRouter.get("/attendance/generate/:startDate/:endDate/:initiativeID/:supplierID/:track/:region", attendanceCtrl.generateAttendance);

//To get case notes by participant
attendanceRouter.get("/attendance/casenotesbyprcnt/:attendanceID", attendanceCtrl.getcaseNotesByPrcnt);
module.exports = attendanceRouter;