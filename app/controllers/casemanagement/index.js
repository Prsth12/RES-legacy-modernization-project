
var _ = require('lodash');

module.exports = _.extend(
    require('./assessment.controller'),
    require('./custodyreview.controller'),
    require('./programreview.controller'),
    require('./casemgntreview.controller'),
    require('./incidentmgnt.controller'),
    require('./riskanalysis.controller'),
    require('./participantprofile.controller'),
    require('./caseplan.controller'),
    require('./indserviceplan.controller')
);