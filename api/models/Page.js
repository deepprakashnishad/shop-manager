module.exports = {
	schema: true,
	attributes: {
	    title: {type: "string",required: true},
	    routeName: {type: "string", required: true, unique: true},
	    htmlText: {type: "string",  required: true},
	    status: {type: "boolean", defaultsTo: false}
	},

};