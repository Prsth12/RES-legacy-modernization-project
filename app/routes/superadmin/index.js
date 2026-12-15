var express = require('express'),
    controller = require('../../controllers'),
    auth = require('../../middleware/auth'),
    clntADMINWrite = auth.verifyAccess('client.write'),
    appAdminWrite = auth.verifyAccess('appadmin.write'),
    fireManAccess = auth.verifyAccess('fireman');


var adminRouter = express.Router();

adminRouter.get("/superadmin/support_tickets", controller.getSupportTickets);
adminRouter.get("/superadmin/support_tickets/:supportID", controller.getSupportTicketById);
adminRouter.get("/superadmin/clients", controller.getAllClients);
adminRouter.get("/superadmin/clients/:clientId", controller.getClientById);
adminRouter.get("/superadmin/fireman/clients", fireManAccess, controller.getClients);
adminRouter.put("/superadmin/fireman/clients", fireManAccess, controller.updateFireman);
adminRouter.put("/superadmin/clients/update", clntADMINWrite, controller.clientUpdate);
adminRouter.put("/superadmin/clients/activate/:clientID", clntADMINWrite, controller.activateClientManually);
adminRouter.put("/superadmin/clients/inactivate/:clientID", clntADMINWrite, controller.deactivateClientManually);
adminRouter.get("/superadmin/activities", clntADMINWrite, controller.iuActivities);
adminRouter.get("/client/excel/download/:clientID", clntADMINWrite, controller.getExcelDownload);
//routing for admin
adminRouter.get("/superadmin/clientssummary", appAdminWrite, controller.getClientsSummary);
adminRouter.get("/superadmin/clientshistory/:year", appAdminWrite, controller.getClientHistoryByYear);
adminRouter.get("/superadmin/paymenthistory/:year", appAdminWrite, controller.getBrainTreePaymentHistory);

adminRouter.param("clientID", controller.clientByID);

// Add new release features
adminRouter.post("/clients/releasenotes", controller.addFeature);
adminRouter.put("/clients/releasenotes", controller.updateReleaseNotes);
adminRouter.get("/clients/:user/releasenotes", controller.getAllReleaseNotes);
adminRouter.get("/clients/releasenotes/:releasenoteID", controller.viewReleaseNotes);
adminRouter.put("/superadmin/clients/pwdreset/:clientID", controller.pwdResetByClientID);
adminRouter.get("/clients/releasenotes/sendEmail/:releasenoteID", controller.sendReleaseNotes);
adminRouter.get("/clients/releasenotes/publish/:releasenoteID", controller.releasepublishFeature);

module.exports = adminRouter;
