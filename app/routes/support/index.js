var express = require('express'),
    supportCtrl = require('../../controllers');

var supportRouter = express.Router();
supportRouter.post("/supportticket", supportCtrl.sendSupportTicket);
supportRouter.get("/client/support_tickets", supportCtrl.getClientSupportTickets);
supportRouter.get("/client/support_tickets/:supportID", supportCtrl.getclientSupportTicketById);

module.exports = supportRouter;