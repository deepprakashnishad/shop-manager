/**
 * BrandController
 *
 * @description :: Server-side actions for handling incoming requests.
 * @help        :: See https://sailsjs.com/docs/concepts/actions
 */

 const fs = require('fs');

module.exports = {

  update: async function (req, res) {
    payload = await sails.helpers.verifyJwt.with({token: req.headers.authorization})
    .tolerate(()=>{});
    if(payload){
      try{
          var cart_item;
          cart_item = await Cart.findOne({id: `${payload.uid}_${req.body.product.id}`});
          if((cart_item===null || cart_item===undefined) && req.body.qty>0){
            var db = Cart.getDatastore().manager;
            const {ObjectId} = require('mongodb');
            var cart_item = {
              _id: `${payload.uid}_${req.body.product.id}`, 
              product: ObjectId(req.body.product.id), 
              qty: req.body.qty
            };
            var result = await db.collection(Cart.tableName).insertOne(cart_item);

          }else if((cart_item!==null || cart_item!==undefined) && req.body.qty>0){
            cart_item = await Cart.updateOne({
              id: `${payload.uid}_${req.body.product.id}`, 
            }).set({
              qty: req.body.qty
            });
          }else if((cart_item!==null || cart_item!==undefined) && req.body.qty<=0){
            cart_item = await Cart.destroyOne({id: `${payload.uid}_${req.body.product.id}`});
          }
          return res.successResponse(cart_item, 200, null, true, "Cart updated successfully");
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
    ({token: req.headers.authorization, "permission": "GET_CART"})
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

    var cart_id = payload.uid;
    if(req.query.cartId && req.query.cartId!==payload.uid){
      cart_id = req.query.cartId;
    }

    if (isAuthorized || payload.uid===cart_id) {
      //Change query to fetch brand detail along with broduct
      var cart = await Cart.find({id: {startsWith: cart_id}}).populate("product");
      var brandIds = cart.map((ele, index)=>{
        if(ele.product !== null){
          return ele.product.brand;
        }else{
          cart.splice(index, 1);
          return null;
        }          
      });
      brandIds = brandIds.filter(ele=>ele!=null);
      var brands = await Brand.find({id: {in: brandIds}});
      for(var i=0; i < cart.length; i++){
        if(cart[i].product !== null && cart[i].product.qty>0 && cart[i].product.status==='Active'){
          if(cart[i].product.qty < cart[i].qty || cart[i].product.maxAlwdQty < cart[i].qty){
            if(cart[i].product.qty > cart[i].product.maxAlwdQty){
              cart[i].qty = cart[i].product.maxAlwdQty;
            }else{
              cart[i].qty = cart[i].product.qty;
            }
          }
          cart[i]['product']['brand'] = brands.find((brand, index)=>{
            if(brand.id === cart[i]['product']['brand']){
              return brand;
            }
          });
        }else{
          delete cart[index];
          i--;
        }
        
      }
      return res.successResponse(cart, 200, null, true, "Person with role ${req.body.role} created successfully");
    } else {
      return res.successResponse({msg: "Permission denied"}, 403, null, false, "Permission denied");    
    }
  },

  syncCart: async function (req, res) {
    payload = await sails.helpers.verifyJwt.with({token: req.headers.authorization})
    .tolerate(()=>{});
    if(payload){
      try{
        var itemsToUpdate = [];
        var itemsToCreate = [];
        var cart = await Cart.find({id: {startsWith: payload.uid}});
        for (var i = req.body.length - 1; i >= 0; i--) {
          var clientItem = req.body[i];
          for (var j = cart.length - 1; j >= 0; j--) {
            var dbItem = cart[j];
            var found = false;
            if(clientItem['product']===dbItem['product']){
              found=true;
              if(clientItem['qty']!==dbItem['qty']){
                delete clientItem['id'];
                clientItem['_id'] = `${payload['uid']}_${clientItem['product']}`;
                itemsToUpdate.push(clientItem);
              }
              break;
            }
          }
          if(!found){
            const {ObjectId} = require('mongodb');
            delete clientItem['id'];
            clientItem['product'] = ObjectId(clientItem['product']);
            clientItem['_id'] = `${payload['uid']}_${clientItem['product']}`;
            itemsToCreate.push(clientItem);
          }
        }

        var operations = [];

        for (var i = itemsToCreate.length - 1; i >= 0; i--) {
          var item = itemsToCreate[i];
          operations.push({insertOne: {"document": item}});
        }

        for (var i = itemsToUpdate.length - 1; i >= 0; i--) {
          var item = itemsToUpdate[i];
          operations.push({
            updateOne: {
              "filter": {"_id": item['_id']},
              "update": { $set: {qty: item['qty']}}
            }
          });
        }
        if(operations.length>0){
          var db = Cart.getDatastore().manager;
          var result = await db.collection(Cart.tableName).bulkWrite(operations);
        }

        var cart = await Cart.find({id: {startsWith: payload.uid}}).populate("product");
        var brandIds = cart.map((ele, index)=>{
          if(ele.product !== null){
            return ele.product.brand;
          }else{
            cart.splice(index, 1);
            return null;
          }          
        });
        brandIds = brandIds.filter(ele=>ele!=null);
        var brands = await Brand.find({id: {in: brandIds}});
        for(var i=0; i < cart.length; i++){
          if(cart[i].product !== null){
            cart[i]['product']['brand'] = brands.find((brand, index)=>{
              if(brand.id === cart[i]['product']['brand']){
                return brand;
              }
            });
          }else{
            delete cart[index];
            i--;
          }
          
        }
        
        return res.successResponse(cart, 200, null, true, "Cart sync completed");
      }catch(err){
        switch(err.code){
          case 'UsageError': return res.badRequest(err);
            break;
          case 'E_UNIQUE': return res.successResponse({msg: "Unique constraint voilated"}, 400, null, false, "Unique constraint voilated");
          default: {
            console.log(err);
            throw err;
          }
        }
      }
    }else{
      return res.successResponse({msg: "Permission denied"}, 403, null, false, "Permission denied");
    }
  },
};


