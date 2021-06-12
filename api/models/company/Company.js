module.exports = {
	attributes: {
	    name: {type: "string",required: true},
	    displayName: {type: "string", required: true, unique: true},
	    contactPerson: {model: "Person",  required: true},
	    status: {type: "string", defaultsTo: "Active"}
	},
};