/**
 * Price.js
 *
 * @description :: A model definition represents a database table/collection.
 * @docs        :: https://sailsjs.com/docs/concepts/models-and-orm/models
 */

module.exports = {
	dontUseObjectIds: true,
	primaryKey: 'id',

  attributes: {
    id: {type: "string", unique: true, columnName: '_id'},
    product: {model: "product",required: true},
    primaryStockDetail: {type: "json", required: true},
    altStockDetails: {type: "json"},
    variantStockDetails:{type: "json"}
  },

};

/*
  {
    id: prodid_qty
    
  }
*/


/*{
  price_detail:{
    price:1200,
    sale:{salePrice:1000, saleEndDate:"2050-12-31 23:59:59"}
  },
  variants:[
    {
      sku: "465453543543534"
      price_detail:{
        price:1100,
        sale:{salePrice:950, saleEndDate:"2050-12-31 23:59:59"}
      }
    }
  ]
}*/


/*The Price document obviously represents the price of an item, 
but there is quite a bit more to it. 
We want to be able to vary the price per variant (e.g. gold color is more expensive)
 or per store (e.g. online store is cheaper). 
 While we will not touch on the store model in this post, 
 let’s just imagine we have a few thousand stores which are grouped into a dozen
  store groups (e.g. online, west coast, etc). If we implement this naively, 
  we would end up with 1000 stores x 200m variants = 2 billion price documents! 
  Instead let’s be a bit smarter and make good use of MongoDB’s querying capability,
   by allowing to price products at different levels as needed, thus keeping the number 
   of documents in the millions. A document looks like:

{
    "_id": "SPM8824542513_1234",
        "price": "69.99",
        "sale": {
            "salePrice": "42.72",
            "saleEndDate": "2050-12-31 23:59:59"
        },
    "lastUpdated": 1374647707394
}

Fields of interest:

    _id: the id is built in a specific way. 
    It is the concatenation of the item information and store information.
    The item information is either the item id or the variant id (SKU). 
    The store information is either the store group id or the store id.
    price: the regular price
    sale: sales information, optional

Common queries (indexed):

    find all prices by item id:

    { _id: { "$regex": "^itemId_" } }

    find all prices by SKU (price could be at item level):

    { _id: { "$in: [ { "$regex": "^itemId_" }, { "$regex": "^sku_" } ] }

    find price for a given SKU and store (4 combinations are possible):

    { _id: { "$in: [ "itemId_storeGroupId", "itemId_storeId", "sku_storeGroupId", "sku_storeId" ] }

    find items on sale, starting with ones ending soonest:

    { "sale.saleEndDate": { $ne: null } } with sort by { "sale.saleEndDate": 1 } (sparse index on "sale.saleEndDate")


*/