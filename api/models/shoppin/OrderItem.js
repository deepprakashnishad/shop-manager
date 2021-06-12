module.exports = {
	attributes: {
	    prodId: {type: "string",required: true},
	    name: {type: "string", required: true},
	    qty: {type: "number", required: true},
	    sellPrice: {type: "number"},
	    discount: {type: "json"},
	    tax: {type: "number"},
	    order: {model: "Order"}
	},
};