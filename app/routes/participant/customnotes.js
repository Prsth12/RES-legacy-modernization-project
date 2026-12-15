
var express             = require('express'),
    participants        = require('../../controllers'),
    auth                = require('../../middleware/auth'),
    matchapp            = require('../../middleware/matchapp'),
    notesWrite          = auth.verifyAccess('notes.write');

var notesRouter = express.Router();
//
notesRouter.get("/participants/custNotes/:participantID", participants.getNotes);
notesRouter.post("/:participantID/participants/custNotes", notesWrite,participants.addNotes);
notesRouter.put("/participants/custNotes",notesWrite, participants.updateNotes);
notesRouter.delete("/participants/custNotes/:notesID",notesWrite, participants.deleteNotes);
notesRouter.get("/participants/Notes/:notesID", participants.getNotesByID);

module.exports = notesRouter;
