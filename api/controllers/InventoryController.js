/**
 * InventoryController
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
        let inventory = req.body;
        inventory.id = `${inventory.store}_${inventory.product}`;  
        if(inventory.variants.length>0){
          inventory.qty=0;
          for (var i = 0; i < inventory.variants.length; i++) {
            inventory.qty = inventory.qty+inventory.variants[i].qty;
          }  
        }
        
        inventory = await Inventory.create(req.body).fetch();

        return res.successResponse(inventory, 201, null, true, "Inventory created successfully");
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
        let inventory = req.body;
        inventory.id = `${inventory.store}_${inventory.product}`; 
        if(inventory.variants.length>0){
          inventory.qty=0;
          for (var i = 0; i < inventory.variants.length; i++) {
            inventory.qty = inventory.qty+inventory.variants[i].qty;
          }
        }
        inventory = await Inventory.updateOne({id: inventory.id}, inventory);
        return res.successResponse(inventory, 200, null, true, "Inventory updated successfully");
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
        inventory = await Inventory.destroyOne({id: id});
        return res.successResponse(inventory, 200, null, true, "Inventory deleted successfully");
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
    if(req.query){
    var inventorys = await Inventory.find(req.query);       
    }else{
      var inventorys = await Inventory.find();      
    }
    return res.successResponse(inventorys, 200, null, true, '${inventorys.size()} inventorys are found.');
  }
};


