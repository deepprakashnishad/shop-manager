
module.exports = {
	schema: true,
	attributes: {
	    pincode:{
	        type: "String",
	        required: true,
	        maxLength: 100
	    },
	    status:{
	        type: "String",
	        maxLength: 50,
	        defaultsTo: "Active"
	    },
	},
};