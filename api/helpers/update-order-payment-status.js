module.exports = {


  friendlyName: 'Update Order Payment Status',


  description: '',


  inputs: {
    order_id:{ 
      type:"string"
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
    if(inputs.order_id){
      try{
        var order = await Order.findOne({id: inputs.order_id}).populate("paymentDetails");
        var totalAmountPaid = 0;
        order.paymentDetails.map(payment=>{
          if(payment.status==="captured"){
            totalAmountPaid = totalAmountPaid + payment.amount;
          }
        });
        if(totalAmountPaid >= order.netPrice){
          var data = {"amountPaid": totalAmountPaid};
          if(order.status==="New"){
            data['status'] = "In Progress"
          }
          var r = await Order.updateOne({id: inputs.order_id}).set(data);
        }else if(totalAmountPaid !== order.amountPaid){
          var r =await Order.updateOne({id: inputs.order_id}).set(data);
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

