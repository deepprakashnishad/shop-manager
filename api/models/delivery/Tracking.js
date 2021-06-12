module.exports = {
	attributes: {
	    company: {model: "Company",required: true},
	    trackingNumber: {type: "string", required: true},
	    status: {type: "string",  required: true},
	    estTime: {type: "number"}
	},
};