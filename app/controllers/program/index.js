
var _       = require('lodash');

module.exports = _.extend(
    require('./initiative.controller'),
    require('./inmate.controller'),
    require('./assignment.controller'),
    require('./attendance.controller'),
    require('./task.controller'),
    require('./onetimeevent.controller'),
    require('./adhocservice.controller')
);
