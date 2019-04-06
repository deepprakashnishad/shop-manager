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
	    store:{model: "Store", required: true},
	    location:{type: "json"},
	    product: {model: "product"},
	    qty: {type: "number", required: true},
	    variants:{type: "json"}
	    
	},

};

