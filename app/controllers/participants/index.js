
var _       = require('lodash');

module.exports = _.extend(
    require('./participant.demographic.controller'),
    require('./participant.address.controller'),
    require('./participant.education.controller'),
    require('./participant.employment.controller'),
    require('./participant.health.controller'),
    require('./participant.criminaljusticehistory.controller'),
    require('./participant.prereleasecontact.controller'),
    require('./participant.custom.controller')
);
