module.exports = {
	attributes: {
	    title: {type: "string", required: true},
	    imgs: {type: "ref"},
	    text: {type: "string", required: true},
	    type: {type: "string", defaultsTo: "BestSellers"},
	    backgroundColor: {type: "string", defaultsTo: "#ffffff"},
	    status: {type: "string", defaultsTo: "Active"},
	    productIds: {type: "ref"}
	},

};