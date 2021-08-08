module.exports = {
	attributes: {
	    name:{
	        type: "String",
	        required: true,
	        maxLength: 100
	    },
	    line1:{
	        type: "String",
	        required: true,
	        maxLength: 50
	    },
	    line2:{
	        type: "String",
	        maxLength: 50
	    },
	    landmark:{
	        type: "String",
	        maxLength: 150
	    },
	    area:{
	        type: "String",
	        maxLength: 100
	    },
	    mob1:{
	        type: "string",
	        required: true
	    },
	    mob2:{
	        type: "string",
	    },
	    pincode:{
	        type: "String",
	        maxLength: 8,
	        minLength: 4,
	        required: true
	    },
	    city:{
	        type: "String",
	        required: true
	    },
	    state: {
	        type: "String",
	        required: true
	    },
	    country:{
	        type: "String",
	        defaultsTo: "India"
	    },
	    type: {
	        type: "String",
	        defaultsTo: "Home"
	    },
	    fulfillmentType: {
    		type: "string",  required: true
    	},
	    trackingId: {
	    	model: "tracking"
	    },
	    status: {
	    	type: "string",  defaultsTo: "New"
	    },
	    estTime: {
	    	type: "number"
	    },
	    order: {
	    	model: "order",
	    }
	},
};