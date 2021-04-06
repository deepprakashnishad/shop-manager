/**
 * PriceController
 *
 * @description :: Server-side actions for handling incoming requests.
 * @help        :: See https://sailsjs.com/docs/concepts/actions
 */

module.exports = {
  create: async function (req, res) {
    const isAuthorized = await sails.helpers.authorizeUser.with
    ({token: req.headers.authorization, "permission": "CREATE_PRODUCT"})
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
        var price = await Price.findOne({id: req.body.productId});
        if(price){
          var isFound = false;
          if(req.body.storeId === undefined 
            || req.body.stockData.storeId===undefined){
            return res.successResponse({"success":false, msg: "Store id is missing"}, 400, null, true, "Store id is missing");
          }
          if(price.primaryStockDetail.id === req.body.stockData.id){
            price.primaryStockDetail = req.body.stockData;
          }
          if(req.body.stockData.id.substring(0,4)==="PROD"){
            for (var i = 0; i < price.altStockDetails.length; i++) {
              if(price.altStockDetails[i].id === req.body.stockData.id){
                price.altStockDetails[i] = req.body.stockData;
                isFound = true;
              }

              if(price.primaryStockDetail.price > req.body.stockData.price){
                price.primaryStockDetail = req.body.stockData;
              }
            }

            if(!isFound){
              price.altStockDetails.push(req.body.stockData);
            }
          }else{
            if(price.variantStockDetails){
              for (var i = 0; i < price.variantStockDetails.length; i++) {
                if(price.variantStockDetails[i].id === req.body.stockData.id){
                  price.variantStockDetails[i] = req.body.stockData;
                  isFound = true;
                }
              }
              if(!isFound){
                price.variantStockDetails.push(req.body.stockData);
              }
            }else{
              price.variantStockDetails = [req.body.stockData];
            }

          }          

          price = await Price.updateOne({id: req.body.productId}, price);
          return res.successResponse(price, 200, null, true, "Price updated successfully");
        }else{
          //Create a new price document
          price ={};
          price.id = req.body.productId;
          price.product = req.body.productId;
          price.primaryStockDetail = req.body.stockData;
          if(req.body.stockData.id.substring(0,4)==="PROD"){
            price.altStockDetails = [req.body.stockData];
            price.variantStockDetails = [];
          }else{
            price.variantStockDetails = [req.body.stockData];
          }

          price = await Price.create(price).fetch();
          return res.successResponse(price, 201, null, true, "Price created successfully");
        }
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

  /**
   * `ClassroomSyllabusController.update()`
   */
  update: async function (req, res) {
    const isAuthorized = await sails.helpers.authorizeUser.with(
      {token: req.headers.authorization, "permission": "UPDATE_PRODUCT"})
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
        let price = req.body;
        price.id = `${price.store}_${price.product}`; 
        if(price.variants.length>0){
          price.qty=0;
          for (var i = 0; i < price.variants.length; i++) {
            price.qty = price.qty+price.variants[i].qty;
          }
        }
        price = await Price.updateOne({id: price.id}, price);
        return res.successResponse(price, 200, null, true, "Price updated successfully");
      }catch(err){
        switch(err){
          case 'UsageError': return res.badRequest(err);
            break;
          default: {
            throw err;
          }
        }
      }
    }else{
      return res.successResponse({msg: "Permission denied"}, 403, null, false, "Permission denied");
    }
  },

  /**
   * `ClassroomSyllabusController.delete()`
   */
  delete: async function (req, res) {
    const isAuthorized = await sails.helpers.authorizeUser.with(
      {token: req.headers.authorization, "permission": "DELETE_PRODUCT"})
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
        id = `${req.params.storeid}_${req.params.productid}`;  
        price = await Price.destroyOne({id: id});
        return res.successResponse(price, 200, null, true, "Price deleted successfully");
      }catch(err){
        switch(err){
          case 'UsageError': return res.badRequest(err);
            break;
          default: {
            throw err;
          }
        }
      }
    }else{
      return res.successResponse({msg: "Permission denied"}, 403, null, false, "Permission denied");
    }
  },

  /**
   * `ClassroomSyllabusController.get()`
   */
  get: async function (req, res) {
    var prices;
    if(req.query){
      prices = await Price.findOne({product: req.query.product});
    }else{
      prices = await Price.find();      
    }
    return res.successResponse(prices, 200, null, true, '${prices.size()} prices are found.');
  }
};


