var mongoose 	= require('mongoose'),
	Schema 		= mongoose.Schema;
var validation = require('../validation');

var RoleSchema = new Schema({
	clientID : {
		type:  Schema.Types.ObjectId, ref: 'Client'
	},
	roleName : {
		type: String, trim: true,
		required : validation.requiredvalidation,
		match : validation.regexpName,
		maxlength : validation.addresslength
	},
	roleDesc : {
		type: String, trim: true,
		maxlength : validation.lookupprogramlength
	},
	access : [{
		type: String, trim: true
	}],
	created : {
		type : Date,
		trim : true
	},
	createdBy : {
		type:  Schema.Types.ObjectId,
		 ref: 'User'
	},
	updated : {
		type : Date,
		trim : true
	},
	updatedBy : {
		type:  Schema.Types.ObjectId,
		 ref: 'User'
	}
});

RoleSchema.index({ clientID: 1, roleName: 1}, { unique: true }, {dropDups : true});
mongoose.model('Role', RoleSchema);
