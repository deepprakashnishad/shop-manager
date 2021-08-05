module.exports = {


  friendlyName: 'Update Order Payment Status',


  description: '',


  inputs: {
    order_items:{ 
      type:"ref"
    },
    isIncrement:{
      type: "boolean",
      defaultsTo: false
    }
  },


  exits: {
    success: {},
    invalidToken: {"description":"Provided token is invalid."},
    tokenExpired: {"description": "Permission denied. Token Expired."},
    authorizationFailed: {"success": false, "msg":"Permission denied", "description": "Unauthorized access attempted."},
    dbError: {success: false, "msg": "Some database error occured"}
  },


  fn: async function (inputs, exits) {
    if(inputs.order_items){
      order_items = inputs.order_items;
      var modificationOperator = -1;
      if(inputs.isIncrement){
        modificationOperator = 1;
      }
      try{
        var mongo = require('mongodb');
        var db = Product.getDatastore().manager;
        try{
          for (var i = order_items.length - 1; i >= 0; i--) {
            db.collection(Product.tableName).updateOne(
              {"_id": mongo.ObjectID(order_items[i].prodId)},
              { $inc: {"qty": order_items[i].qty * modificationOperator}}
            ); 
          }
        }catch(ex){
          console.log(ex);
        }
        return exits.success(true);
      }catch(err){
        console.log(err);
        // throw 'invalidToken';
      }
      return exits.success(false);
    }else{
      return exits.success(false);
    }
  }
};

