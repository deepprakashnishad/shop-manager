module.exports = {

    dontUseObjectIds: true,
    primaryKey: 'id',
    schema: true,

	attributes: {
	    id: {type: "string", unique: true, columnName: '_id'},
	    product: {model: "product",required: true, allowNull: false},
	    qty: {type: "number", required: true}
	},

};