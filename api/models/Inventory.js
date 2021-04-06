/**
 * Inventory.js
 *
 * @description :: A model definition represents a database table/collection.
 * @docs        :: https://sailsjs.com/docs/concepts/models-and-orm/models
 */

module.exports = {
	dontUseObjectIds: true,
	primaryKey: 'id',
  	attributes: {
  		//Id is concatenation of store id and product id
		id: {type: "string", unique: true, columnName: '_id'},
	    store:{model: "Store"},
	    product: {model: "product"},
	    variant: {model: "variant"},
	    location: {type: "json"},
	    qty: {type: "number", required: true},
	    price: {type: "number", required: true}
	},

};

