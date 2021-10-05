module.exports = {


  friendlyName: 'Calculate ',


  description: '',


  inputs: {
    cart:{ 
      type:"json"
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
    if(inputs.cart){
      try{
        var totalAmount=0;
        var totalDiscount = 0;
        for (var i = inputs.cart.length - 1; i >= 0; i--) {
          var item = inputs.cart[i];
          if(item.product.discount && item.product.discount.length>0){
            totalAmount = totalAmount + item.product.discount[0].salePrice * item.qty;
            totalDiscount = totalDiscount + item.product.discount[0].discount * item.qty;
          }else{
            totalAmount = totalAmount + item.product.sellPrice * item.qty;
          }
        }
        return exits.success({"totalDiscount": totalDiscount, "totalAmount": totalAmount});
      }catch(err){
        // throw 'invalidToken';
      }
      return exits.success(false);
    }else{
      return exits.success(false);
    }
  }
};

