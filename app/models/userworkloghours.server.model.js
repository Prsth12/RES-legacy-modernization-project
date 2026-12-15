var mongoose = require('mongoose'),
    Schema = mongoose.Schema;
var UserWorkLogHoursSchema = new Schema({

    clientID : {
        type:  Schema.Types.ObjectId, ref: 'Client'
    },

    userID: {
        type: Schema.Types.ObjectId, ref: 'User'
    },
    loginTime: {
        type: Date
    },
    logoutTime: {
        type: Date
    },
    created : {
        type : Date,
        trim : true
    },
    time_Spent :{
        type : Number
    }
});

mongoose.model('UserWorkLogHours', UserWorkLogHoursSchema);