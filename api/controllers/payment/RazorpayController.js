/**
 * AddressController
 *
 * @description :: Server-side actions for handling incoming requests.
 * @help        :: See https://sailsjs.com/docs/concepts/actions
 */

module.exports = {
	verifyPayment: async function (req, res) {
    const crypto = require('crypto');
    const hash = crypto.createHmac('sha256', sails.config.custom.RAZORPAY.keySecret)
                   .update(`${req.body.razorpay_order_id}|${req.body.razorpay_payment_id}`)
                   .digest('hex');
    if(hash === req.body.razorpay_signature){
      try{
        const axios = require('axios');
        var paymentResult = await axios.get(
          sails.config.custom.RAZORPAY.url.paymentStatus.replace(":payment_id", req.body.razorpay_payment_id), {
          auth: {
            username: sails.config.custom.RAZORPAY.keyId,
            password: sails.config.custom.RAZORPAY.keySecret
          },
          headers: {"content-type": "application/json"}
        });

        paymentResult = paymentResult['data'];
        if(paymentResult["status"]==="authorized"){
          var paymentResult = await axios.post(
            sails.config.custom.RAZORPAY.url.capture.replace(":payment_id", req.body.razorpay_payment_id), {
            amount: req.body.amount,
            currency: req.body.currency
          }, {
            auth: {
              username: sails.config.custom.RAZORPAY.keyId,
              password: sails.config.custom.RAZORPAY.keySecret
            },
            headers: {"content-type": "application/json"}
          });
          paymentResult = paymentResult['data'];
        }
        if(paymentResult["status"]==="captured" || paymentResult["status"]==="authorized"){
          var payment = await Payment.updateOne({
            "id": req.body.payment_id
          }).set({
            transactionId: req.body.razorpay_payment_id,
            status: "captured"
          });
        }
      }catch(err){
        console.log(err);
        res.successResponse({msg: "Failed to capture payment. Check in my order", success: false}, 200, null, false, "Payment failed");        
      }
      
      // var order = await Order.updateOne({"id": req.body.order_id}).set({status: "In Progress"});
      // await Order.addToCollection(req.body.order_id, 'paymentDetails').members([payment['id']]);
      res.successResponse({msg: "Payment successfully processed", success: true}, 200, null, true, "Payment successfull");

      // Send order confirmation mail
      var order = await Order.findOne({"id": req.body.order_id}).populate("items")
      .populate("fulfillment").populate("paymentDetails").populate("personId");
      var items = order.items;
        if(items[0].brand===null || items[0].brand===undefined){
          var prodIds = items.map(ele=>ele.prodId);
          var products = await Product.find(
          {where: {id: {in: prodIds}}, 
          select: ["id", "brand"]}
          ).populate("brand");
          for(var i=0; i < order.items.length; i++){
            order.items[i]['brand'] = products.find((product, index)=>{
              if(product.id === order.items[i]['prodId']){
                return product;
              }
            })['brand'];
        }
      }
      mailer.sendOrderConfirmationMail(order.personId.email, order);
    }else{
      return res.successResponse({msg: "Signature mismatch. Try again later"}, 400, null, true, "Bad request");  
    }
  },
};

