module.exports = {
	attributes: {
	    method: {type: "string"},
	    status: {type: "string", required: true},
	    transactionId: {type: "string"},
	    amount: {type: "number", required: true},
	    currency: {type: "string", defaultsTo: "INR"},
	    via: {type: "string"},
	    details: {type: "json"},
	    isCredit: {type: "boolean", defaultsTo: true},
	    order: {model: "Order"},
	    channel: {type: "string"}
	},

	afterCreate: async function (valuesToSet, proceed) {
        await sails.helpers.updateOrderPaymentStatus.with({order_id: valuesToSet.order});
        return proceed();
	},

	afterUpdate: async function (valuesToSet, proceed) {
		console.log("Going to update order after updating payment");
        await sails.helpers.updateOrderPaymentStatus.with({order_id: valuesToSet.order});
        return proceed();
  	},
};