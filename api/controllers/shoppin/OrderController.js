/**
 * BrandController
 *
 * @description :: Server-side actions for handling incoming requests.
 * @help        :: See https://sailsjs.com/docs/concepts/actions
 */

 const fs = require('fs');

module.exports = {

	create: async function(req, res){
		payload = await sails.helpers.verifyJwt.with({token: req.headers.authorization})
	    .tolerate(()=>{});
	    if(payload){
	    	try{
	    		var userId = payload.uid;
	    		var cart = await Cart.find({id: {startsWith: userId}}).populate("product");
	    		cart.forEach((ele, index)=>{
	    			if(ele.product===null){
	    				cart.splice(index, 1);
	    			}
	    		});
	    		if(cart.length === 0){
	    			res.successResponse({success: false, "msg": "Cart is empty"}, 400, null, false, "Cart is empty");
	    		}
	    		var netCartWorth = await sails.helpers.calculateTotalAmount(cart);

	    		if(netCartWorth['totalAmount'] < sails.config.custom.MIN_ORDER_FREE_DELIVERY){
	    			var deliveryCharge = sails.config.custom.DELIVERY_CHARGE;
	    		}else{
					var deliveryCharge = 0;
	    		}

	    		var status = "New";
	    		if(req.body.modeOfPayment==="cod"){
	    			status = "In Progress";
	    		}

	    		//To be removed
	    		return res.successResponse({success: false, msg: "Testing"}, 201, null, true, "Order created successfully");

	    		var order = await Order.create({
	    			personId: userId, 
	    			netPrice: (netCartWorth['totalAmount']+deliveryCharge), 
	    			netSaving: netCartWorth['totalDiscount'],
	    			"deliveryCharge": deliveryCharge,
	    			modeOfPayment: req.body.modeOfPayment,
	    			"status": status
	    		}).fetch();
	    		var orderItems = [];
	    		for (var i = cart.length - 1; i >= 0; i--) {
	    			var item = cart[i];
	    			orderItems.push({prodId: item.product.id, name: item.product.name, 
	    				qty: item.qty, sellPrice: item.product.sellPrice, discount: item.product.discount, 
	    				tax: item.product.tax, "order": order.id});
	    		}
	    		var items = await OrderItem.createEach(orderItems).fetch();
	    		if(items.length < orderItems.length){
	    			console.log("Not all items are inserted");
	    		}
	    		try{
					//Reduce stock quantity against each item
	    			sails.helpers.updateProductInventory.with({order_items: orderItems}).then(ele=>{});
	    		}catch(e){console.log(e)}
	    		
	    		if(req.body.fulfillmentAddress){
	    			var fulfillment = req.body.fulfillmentAddress;
	    			delete fulfillment['id'];
	    			fulfillment['fulfillmentType'] = req.body.fulfillmentType;
	    			fulfillment['order'] = order.id;
	    			var resFulfillment = await Fulfillment.create(fulfillment).fetch();
	    			if(resFulfillment){
	    				await Order.updateOne({"id": order.id}).set({"fulfillment": resFulfillment.id});
	    			}
	    		}
	    		await Cart.destroy({id: {startsWith: userId}});
	    		if(req.body.modeOfPayment==="cod"){
	    			return res.successResponse(order, 201, null, true, "Order created successfully");
	    		}else{
	    			if(req.body.paymentGateway === "PAYTM"){
	    				var result = await sails.helpers.initiateTransactionWithPaytm.with({
		    				orderId: order.id,
		    				personId: payload.uid,
		    				transactionValue: order.netPrice
		    			});
	    			}else if(req.body.paymentGateway === "RAZORPAY"){
	    				var result = await sails.helpers.initiatePaymentWithRazorpay.with({
	    					orderId: order.id,
		    				amount: order.netPrice
	    				});
	    				var payment = await Payment.create({
	    					channel: "RAZORPAY",
	    					amount: result['amount'],
	    					currency: result['currency'],
						    status: result['status'],
						    order: result['receipt'],
						    details: {
						    	razorpay_order_id: result['id'],
						    	attempts: result['attempts'],
						    },
	    				}).fetch();
	    				result['order'] = order;
	    				result['payment_details'] = payment;
	    			}
	    			return res.successResponse(result, 201, null, true, "Order created successfully");
	    		}
	    		
	    	}catch(err){
	    		console.log(err);
	    		if(items && cart && items.length!==cart.length){
	    			await Order.destroy({id: order.id});
	    			await OrderItem.destroy({"order": order.id});
	    		}
	    		return res.successResponse({msg: "Some error occurred."}, 500, null, true, "Failed to create order");
	    	}
	    }else{
	      return res.successResponse({msg: "Permission denied"}, 403, null, false, "Permission denied");
	    }
	},

  	update: async function (req, res) {
	    payload = await sails.helpers.verifyJwt.with({token: req.headers.authorization})
	    .tolerate(()=>{});
	    if(payload){
	      try{
	          
	      }catch(err){
	        switch(err.code){
	          case 'UsageError': return res.badRequest(err);
	            break;
	          case 'E_UNIQUE': return res.successResponse({msg: "Unique constraint voilated"}, 400, null, false, "Unique constraint voilated");
	          default: {
	            throw err;
	          }
	        }
	      }
	    }else{
	      return res.successResponse({msg: "Permission denied"}, 403, null, false, "Permission denied");
	    }
	},

	updateStatus: async function (req, res) {
	    isAuthorized = await sails.helpers.authorizeUser.with({token: req.headers.authorization, "permission": "SHOP_EDITOR"})
	    .intercept('tokenExpired', ()=>{
	      return res.successResponse({code:"tokenExpired"}, 403, null, false, "Permission denied. Token Expired.");
	    })
	    .intercept('invalidToken', ()=>{
	      return res.successResponse({code: "invalidToken"}, 403, null, false, "Permission denied");
	    }).intercept('dbError', ()=>{
	      return res.successResponse({code: "dbError"}, 500, null, false, "Some database error occured");
	    });
	    if(isAuthorized){
	      try{
          	var order = await Order.updateOne({id: req.body.id}).set({status: req.body.status});
          	if(order && order.status==="Cancelled"){
          		try{
					//Reduce stock quantity against each item
					var orderItems = await OrderItem.find({order: order.id});
	    			sails.helpers.updateProductInventory.with({order_items: orderItems, isIncrement: true}).then(ele=>{});
	    		}catch(e){console.log(e)}
          	}
          	return res.successResponse({"order": order, msg: `Status updated successfully to ${order.status}`}, 200, null, true, `Status updated successfully to ${order.status}`);
	      }catch(err){
	        switch(err.code){
	          case 'UsageError': return res.badRequest(err);
	            break;
	          case 'E_UNIQUE': return res.successResponse({msg: "Unique constraint voilated"}, 400, null, false, "Unique constraint voilated");
	          default: {
	            throw err;
	          }
	        }
	      }
	    }else{
	      return res.successResponse({msg: "Permission denied"}, 403, null, false, "Permission denied");
	    }
	},

  
  	get: async function (req, res) {
	    const isAuthorized = await sails.helpers.authorizeUser.with
	    ({token: req.headers.authorization, "permission": "GET_ORDER"})
	    .intercept('tokenExpired', ()=>{
	      return res.successResponse({code:"tokenExpired"}, 403, null, false, "Permission denied. Token Expired.");
	    })
	    .intercept('invalidToken', ()=>{
	      return res.successResponse({code: "invalidToken"}, 403, null, false, "Permission denied");
	    }).intercept('dbError', ()=>{
	      return res.successResponse({code: "dbError"}, 500, null, false, "Some database error occured");
	    });
	    payload = await sails.helpers.verifyJwt.with({token: req.headers.authorization})
	    .tolerate(()=>{});

	    var personId = payload.uid;
	    if(req.query.personId && req.query.personId!==payload.personId){
	      personId = req.query.personId;
	    }

	    if (isAuthorized || payload.uid===personId) {
	      var orders = await Order.find({where: {"personId": personId}, limit: 50, sort: 'createdAt DESC'});
	      return res.successResponse(orders, 200, null, true, "Order list retrieved successfully");
	    } else {
	      return res.successResponse({msg: "Permission denied"}, 403, null, false, "Permission denied");    
	    }
	},

	list: async function (req, res) {
	    const isAuthorized = await sails.helpers.authorizeUser.with
	    ({token: req.headers.authorization, "permission": "SHOP_EDITOR"})
	    .intercept('tokenExpired', ()=>{
	      return res.successResponse({code:"tokenExpired"}, 403, null, false, "Permission denied. Token Expired.");
	    })
	    .intercept('invalidToken', ()=>{
	      return res.successResponse({code: "invalidToken"}, 403, null, false, "Permission denied");
	    }).intercept('dbError', ()=>{
	      return res.successResponse({code: "dbError"}, 500, null, false, "Some database error occured");
	    });

	    if (isAuthorized) {
			var statuses = req.query.statuses.split(",");
			var limit = parseInt(req.query.pageSize);
			var offset = parseInt(req.query.offset);
			
	      var orders = await Order.find({
	      	where: {
	      		status: { in: statuses}
	      	},
	      	skip: offset,
	      	limit: limit,
	      	sort: 'createdAt DESC'
	      }).limit(limit);
	      return res.successResponse(orders, 200, null, true, "Order list retrieved successfully");
	    } else {
	      return res.successResponse({msg: "Permission denied"}, 403, null, false, "Permission denied");    
	    }
	},

	getOrderDetail: async function(req, res){
		const isAuthorized = await sails.helpers.authorizeUser.with
	    ({token: req.headers.authorization, "permission": "SHOP_EDITOR"})
	    .intercept('tokenExpired', ()=>{
	      return res.successResponse({code:"tokenExpired"}, 403, null, false, "Permission denied. Token Expired.");
	    })
	    .intercept('invalidToken', ()=>{
	      return res.successResponse({code: "invalidToken"}, 403, null, false, "Permission denied");
	    }).intercept('dbError', ()=>{
	      return res.successResponse({code: "dbError"}, 500, null, false, "Some database error occured");
	    });
	    payload = await sails.helpers.verifyJwt.with({token: req.headers.authorization})
	    .tolerate(()=>{});
	    try{
	    	var personId = payload.uid;
		    if(req.query.personId && req.query.personId!==payload.personId){
		      personId = req.query.personId;
		    }
		    if (isAuthorized || payload.uid===personId) {	
	    	  	if(isAuthorized){
	    	  		var order = await Order.findOne({"id": req.query.orderId}).populate("items").populate("fulfillment").populate("paymentDetails").populate("personId");
	    	  	}else{
	    	  		var order = await Order.findOne({"id": req.query.orderId}).populate("items").populate("fulfillment").populate("paymentDetails");
	    	  	}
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
				// mailer.sendOrderConfirmationMail(order.personId.email, order);      				
		      	if(order===undefined){
		      		return res.successResponse({msg: "Order not found"}, 400, null, false, "Order not found");    
		      	}
		      return res.successResponse(order, 200, null, true, "Order retrieved successfully");
		    } else {
		      return res.successResponse({msg: "Permission denied"}, 403, null, false, "Permission denied");    
		    }
	    }catch(err){
	    	console.log(err);
	    	return res.successResponse({code: "server-error"}, 500, null, false, "Internal server error");
	    }	
	}
};


