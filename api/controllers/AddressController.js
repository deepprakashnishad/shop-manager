/**
 * AddressController
 *
 * @description :: Server-side actions for handling incoming requests.
 * @help        :: See https://sailsjs.com/docs/concepts/actions
 */

module.exports = {
	create: async function (req, res) {
    var err={};
    payload = await sails.helpers.verifyJwt.with({token: req.headers.authorization})
    .tolerate('tokenExpired', ()=>{
      err.code = "tokenExpired";
      err.msg = "Permission denied. Token Expired";
    })
    .tolerate('invalidToken', ()=>{
      err.code = "invalidToken";
      err.msg = "Permission denied";
    });
    if(payload && payload.uid){    
      try{    
        var address = req.body;
        var forType = "Person";
        if(forType==="Person"){
          address['forId'] = payload.uid;
        }else{
          return res.successResponse({msg: "Bad Request"}, 400, null, true, "Bad request");  
        }
      	address = await Address.create(address).fetch();
      	return res.successResponse({"address": address, success: true}, 201, null, true, "Address created successfully");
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
      return res.successResponse({code: err.code}, 403, null, false, err.msg);
    }
  },

  update: async function (req, res) {
    var err={};
    payload = await sails.helpers.verifyJwt.with({token: req.headers.authorization})
    .tolerate('tokenExpired', ()=>{
      err.code = "tokenExpired";
      err.msg = "Permission denied. Token Expired";
    })
    .tolerate('invalidToken', ()=>{
      err.code = "invalidToken";
      err.msg = "Permission denied";
    });

    if(payload && payload.id == req.body.person){
      try{
        let address = await Address.updateOne({id: req.body.id}, req.body);
        return res.successResponse({"address": address, success: true}, 200, null, true, "Address updated successfully");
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

  delete: async function (req, res) {
    
    var err={};
    payload = await sails.helpers.verifyJwt.with({token: req.headers.authorization})
    .tolerate('tokenExpired', ()=>{
      err.code = "tokenExpired";
      err.msg = "Permission denied. Token Expired";
    })
    .tolerate('invalidToken', ()=>{
      err.code = "invalidToken";
      err.msg = "Permission denied";
    });
    let address = await Address.findOne({id: req.params.id});
    if(payload && payload.id == address.person){
      try{
          address = await Address.destroyOne({id: req.params.id});
        return res.successResponse(address, 202, null, true, "Address deleted successfully");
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

  get: async function (req, res) {
    var err={};

    payload = await sails.helpers.verifyJwt.with({token: req.headers.authorization})
    .tolerate('tokenExpired', ()=>{
      err.code = "tokenExpired";
      err.msg = "Permission denied. Token Expired";
    })
    .tolerate('invalidToken', ()=>{
      err.code = "invalidToken";
      err.msg = "Permission denied";
    });
    if(payload){
      var forId = payload.uid;
      console.log(req.params.forType);
      if(req.params.forType==="self_pick"){
        var addresses = await Address.find({"forType": "self_pick"});      
        console.log(addresses);
      }else{
        var addresses = await Address.find({"forId": forId, "forType": "Person"});     
      }
      return res.successResponse(addresses, 200, null, true, `${addresses.length} addresses are found.`);
    }else{
      return res.successResponse([], 403, null, true, "Permission denied");
    }
  }

};

