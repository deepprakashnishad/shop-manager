module.exports = {
	attributes: {
		personId: {model: "Person"},
	    fulfillment: {model: "Fulfillment"},
	    items: {collection: "OrderItem", via: "order"},
	    netPrice: {type: "number", required: true},
	    deliveryCharge: {type: "number", defaultsTo: 0},
	    amountPaid: {type: "number", defaultsTo: 0},
	    netSaving: {type: "number", defaultsTo: 0},
	    status: {type: "string", defaultsTo: "New"},
	    modeOfPayment: {type: "string", defaultsTo: "cod"},
	    paymentDetails: {collection: "Payment",  via: "order"},
	},
};