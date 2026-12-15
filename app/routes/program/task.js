var express             = require('express'),
    taskController      = require('../../controllers'),
    auth                = require('../../middleware/auth'),
    taskWrite           =  auth.verifyAccess('task_allocate.write');


var taskRouter = express.Router();

taskRouter.post("/taskAllocate",taskWrite, taskController.addNewTask);
taskRouter.get("/allTask", taskController.getTask);
taskRouter.put("/taskAllocate/:taskID",taskWrite, taskController.updateTask);
taskRouter.delete("/taskAllocate/:taskID",taskWrite, taskController.deleteNewTask);
taskRouter.get("/viewTask/:taskID", taskController.getTaskByID);



module.exports = taskRouter;