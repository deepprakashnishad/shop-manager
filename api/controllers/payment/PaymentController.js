const axios = require("axios");

module.exports = {
	checkPayment: async function (req, res) {
    var order = await Order.findOne({id: req.query.order_id}).populate("paymentDetails");
    try{
      if(req.query.channel === "RAZORPAY"){
        var response = await axios.get(
          sails.config.custom.RAZORPAY.url.fetchPaymentsByOrderId.replace(":order_id", req.query.pg_order_id),  {
          auth: {
            username: sails.config.custom.RAZORPAY.keyId,
            password: sails.config.custom.RAZORPAY.keySecret
          },
        });
        var data = response.data;
        console.log("Payment details");
        console.log(data);
        for (var i = data.count - 1; i >= 0; i--) {
          var rpayment = data.items[i];
          if(rpayment.status==="authorized"){
            var result = await axios.post(sails.config.custom.RAZORPAY.url.capture.replace(":payment_id", rpayment.id), {
              amount: rpayment.amount,
              currency: rpayment.currency
            }, {
              auth: {
                username: sails.config.custom.RAZORPAY.keyId,
                password: sails.config.custom.RAZORPAY.keySecret
              },
              headers: {"content-type": "application/json"}
            });
            console.log(result.data);
            if(result.data.status==="captured"){
              rpayment.status = "captured";
            }
          }

          if(rpayment.status==="authorized" || rpayment.status==="captured" || rpayment.status==="failed" || rpayment.status==="refunded"){
            var payment = await Payment.updateOne({
              "details.razorpay_order_id": rpayment.order_id, 
              "amount": rpayment.amount/100,
              "currency": rpayment.currency,
              "order": order.id
            }).set({status: rpayment.status, transactionId: rpayment.id}).meta({enableExperimentalDeepTargets:true});

            console.log(payment);

            order = await Order.findOne({"id": order.id}).populate("items").populate("fulfillment").populate("paymentDetails");
          }
        }
      }
      res.successResponse(order, 200, null, true, "Payment recheck process completed");
    }catch(ex){
      return res.serverError();
    }
  },
};

