module.exports = {

  createSetting: async function (req, res) {
    try{
      const isAuthorized = await sails.helpers.authorizeUser.with
      ({token: req.headers.authorization, "permission": "SHOP_EDITOR"})
      .tolerate(()=>false)
      .intercept('tokenExpired', ()=>{
        return res.successResponse({code:"tokenExpired"}, 403, null, false, "Permission denied. Token Expired.");
      })
      .intercept('invalidToken', ()=>{
        return res.successResponse({code: "invalidToken"}, 403, null, false, "Permission denied");
      }).intercept('dbError', ()=>{
        return res.successResponse({code: "dbError"}, 500, null, false, "Some database error occured");
      });;

      if (isAuthorized) {
        var setting = await Setting.create(req.body).intercept('E_UNIQUE', 'duplicate').fetch();
        if(setting){
          return res.successResponse(setting, 201, null, true, `Setting ${req.body.title} created successfully`);
        }else{
          return res.successResponse({msg: "Failed to create setting"}, 400, null, false, "Failed to create setting.");
        }
      }else{
        return res.successResponse({msg: "Permission denied"}, 403, null, false, "Permission denied");
      }  

    }catch(e){
      console.log(e);
      if(e.raw=="duplicate"){
        return res.successResponse({msg: "Route name already in use"}, 500, null, false, "Route name already in use");
      }
      return res.successResponse({msg: "Bad request"}, 500, null, false, "Bad request");
    }
  }, 

  updateSetting: async function (req, res) {
    try{
      const isAuthorized = await sails.helpers.authorizeUser.with
      ({token: req.headers.authorization, "permission": "SHOP_EDITOR"})
      .tolerate(()=>false)
      .intercept('tokenExpired', ()=>{
        return res.successResponse({code:"tokenExpired"}, 403, null, false, "Permission denied. Token Expired.");
      })
      .intercept('invalidToken', ()=>{
        return res.successResponse({code: "invalidToken"}, 403, null, false, "Permission denied");
      }).intercept('dbError', ()=>{
        return res.successResponse({code: "dbError"}, 500, null, false, "Some database error occured");
      });;

      if (isAuthorized) {
        var setting = await Setting.updateOne({id: req.body.id}).set(req.body).intercept('E_UNIQUE', 'duplicate');
        if(setting){
          return res.successResponse(setting, 200, null, true, `Setting ${req.body.title} updated successfully`);
        }else{
          return res.successResponse({msg: "Failed to create setting"}, 400, null, false, "Failed to create setting.");
        }
      }else{
        return res.successResponse({msg: "Permission denied"}, 403, null, false, "Permission denied");
      }  

    }catch(e){
      console.log(e);
      if(e.raw=="duplicate"){
        return res.successResponse({msg: "Route name already in use"}, 500, null, false, "Route name already in use");
      }
      return res.successResponse({msg: "Bad request"}, 500, null, false, "Bad request");
    }
  }, 

  deleteSetting: async function (req, res) {
    try{
      const isAuthorized = await sails.helpers.authorizeUser.with
      ({token: req.headers.authorization, "permission": "SHOP_EDITOR"})
      .tolerate(()=>false)
      .intercept('tokenExpired', ()=>{
        return res.successResponse({code:"tokenExpired"}, 403, null, false, "Permission denied. Token Expired.");
      })
      .intercept('invalidToken', ()=>{
        return res.successResponse({code: "invalidToken"}, 403, null, false, "Permission denied");
      }).intercept('dbError', ()=>{
        return res.successResponse({code: "dbError"}, 500, null, false, "Some database error occured");
      });;

      if (isAuthorized) {
        var setting = await Setting.destroyOne({id: req.params.id}).intercept('E_UNIQUE', 'duplicate');
        if(setting){
          return res.successResponse(setting, 200, null, true, `Setting ${setting.title} delete successfully`);
        }else{
          return res.successResponse({msg: "Failed to create setting"}, 400, null, false, "Failed to create setting.");
        }
      }else{
        return res.successResponse({msg: "Permission denied"}, 403, null, false, "Permission denied");
      }  

    }catch(e){
      console.log(e);
      if(e.raw=="duplicate"){
        return res.successResponse({msg: "Route name already in use"}, 500, null, false, "Route name already in use");
      }
      return res.successResponse({msg: "Bad request"}, 500, null, false, "Bad request");
    }
  }, 

  getSettings: async function (req, res) {
    if(req.params.id!==undefined && req.params.id!==null){
      var settings = await Setting.findOne({where: {'id': req.params.id}});
      console.log(settings);
      return res.successResponse(settings, 200, null, true, "Setting retrieved successfully");
    }else{
      var settings = await Setting.find({select: ['id', 'title', 'routeName']});
      return res.successResponse(settings, 200, null, true, `Settings retrieved successfully`);
    } 
  }
}