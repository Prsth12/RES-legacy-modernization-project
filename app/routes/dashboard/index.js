var express                     = require('express'),
    matchapp                    = require('../../middleware/matchapp'),
    dashboardController         = require('../../controllers');


var dashboardRouter = express.Router();

//dashboard  routes
dashboardRouter.get("/dashboard/cardnames", matchapp.bulidMatchCond(), dashboardController.getCardName);
dashboardRouter.get("/dashboard/counter/:cardname", matchapp.bulidMatchCond(), dashboardController.getCounts);
dashboardRouter.get("/dashboard/todoList",matchapp.bulidMatchCond(), dashboardController.getTodoList);
dashboardRouter.post("/dashboard/todoList",matchapp.bulidMatchCond(), dashboardController.addTodoList);
dashboardRouter.put("/dashboard/todoList", dashboardController.updateTodoList);
dashboardRouter.delete("/dashboard/deletetodoList/:taskID",matchapp.bulidMatchCond(),dashboardController.deleteTodoList);

dashboardRouter.post("/dashboard/event", dashboardController.addEvent);
dashboardRouter.get("/dashboard/events/:event",matchapp.bulidMatchCond(), dashboardController.getEvents);
dashboardRouter.get("/dashboard/program/:serviceType",matchapp.bulidMatchCond(), dashboardController.getServiceInitiative);
dashboardRouter.get("/dashboard/service/initiative/event/:initiative",matchapp.bulidMatchCond(), dashboardController.getServiceInitiativeEvents);
dashboardRouter.get("/dashboard/service/event", dashboardController.getServiceType);
dashboardRouter.get("/dashboard/event/:eventID",dashboardController.getEventInfo);
//update when calendar default event occurs (eventDrop, eventResize)
dashboardRouter.put("/dashboard/event", dashboardController.updateEvent);
//update when user updates event manually
dashboardRouter.put("/dashboard/updateevent",matchapp.bulidMatchCond(), dashboardController.updateEventDetails);
dashboardRouter.delete("/dashboard/delevent/:groupID/:docID/:isAll", dashboardController.deleteEvent);

//dashboard settings
dashboardRouter.get("/dashboard/settings/:plan",dashboardController.getdashboardConfig);

module.exports = dashboardRouter;
