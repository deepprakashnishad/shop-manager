/**
 * PersonController
 *
 * @description :: Server-side actions for handling incoming requests.
 * @help        :: See https://sailsjs.com/docs/concepts/actions
 */

module.exports = {
  

  /**
   * `PersonController.create()`
   */
  create: async function (req, res) {
    const isAuthorized = await sails.helpers.authorizeUser.with
    ({token: req.headers.authorization, "permission": "CREATE_PERSON"})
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
      if(req.body.role===undefined || req.body.role===null){
        req.body.role="GUEST";
      }
      var person = await Person.create({name:req.body.name, 
      mobile: req.body.mobile, email: req.body.email})
      .intercept('E_UNIQUE', ()=>'emailAlreadyInUse')
      .intercept('UsageError', (err)=>{return "Invalid user";}).fetch();  
      var role = await Role.findOne({name: req.body.role}).populate("permissions");
      await Person.update({id: person.id}, {role: role.id});

      var permissionIds = [];
      for (var i = 0; i <role.permissions.length; i++) {
        permissionIds[i] = role.permissions[i].id;
      }
      await Person.addToCollection(person.id, "permissions").members(permissionIds);
      person = await Person.findOne({id: person.id}).populate("permissions").populate("role");

    } else {
      return res.successResponse({msg: "Permission denied"}, 403, null, false, "Permission denied");
    }
    if(person){
      return res.successResponse(person, 201, null, true, "Person with role ${req.body.role} created successfully");
    }else{
      return res.successResponse({msg: "Failed to create person"}, 400, null, false, "Failed to create person.");
    }
  },

  /**
   * `PersonController.update()`
   */
  update: async function (req, res) {
    const isAuthorized = await sails.helpers.authorizeUser.with
    ({token: req.headers.authorization, "permission": "UPDATE_PERSON"})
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

    if (payload && (isAuthorized || payload.id === req.body.id)) {
      var person = await Person.updateOne({id: req.body.id}, {name:req.body.name, 
      mobile: req.body.mobile, email: req.body.email, status: req.body.status, role: req.body.role.id})
      .intercept('E_UNIQUE', ()=>{
        return res.successResponse({msg: "Failed to update person"}, 400, null, false, "Failed to update person.");
      })
      .intercept('UsageError', (err)=>{
        return res.successResponse({msg: "Failed to update person"}, 400, null, false, "Failed to update person.");
      });  
    } else {
        return res.successResponse({msg: "Permission denied"}, 403, null, false, "Permission denied");    
    }
    return res.successResponse(person, 200, null, true, "Person with role ${req.body.role} created successfully");
  },

  /**
   * `PersonController.delete()`
   */
  delete: async function (req, res) {
    const isAuthorized = await sails.helpers.authorizeUser.with
    ({token: req.headers.authorization, "permission": "DELETE_PERSON"})
    .intercept(()=>{return false});
    
    payload = await sails.helpers.verifyJwt.with({token: req.headers.authorization}).tolerate(()=>{});
    // return res.json({"payload":payload, "id":req.params.id, "isAuthorized":isAuthorized});
    if (payload && (isAuthorized || payload.id == req.params.id)) {
      var person = await Person.destroy({id: req.params.id})
      .intercept('UsageError', (err)=>{
        return res.successResponse({msg: "Failed to delete person"}, 400, null, false, "Failed to delete person.");
      }).fetch();  
    } else {
        return res.successResponse({msg: "Permission denied"}, 403, null, false, "Permission denied");    
    }
    return res.successResponse(person, 200, null, true, "Person with role ${req.body.role} deleted successfully");    
  },

  /**
   * `PersonController.get()`
   */
  get: async function (req, res) {
    const isAuthorized = await sails.helpers.authorizeUser.with(
      {token: req.headers.authorization, permission: "GET_PERSON"})
      .intercept('tokenExpired', ()=>{
      return res.successResponse({code:"tokenExpired"}, 403, null, false, "Permission denied. Token Expired.");
    })
    .intercept('invalidToken', ()=>{
      return res.successResponse({code: "invalidToken"}, 403, null, false, "Permission denied");
    }).intercept('dbError', ()=>{
      return res.successResponse({code: "dbError"}, 500, null, false, "Some database error occured");
    });
    if(isAuthorized){
      if(req.query){
        var result = await Person.find(req.query).populate("permissions").populate("role");
        res.json(result);
      }else{
        res.json(await Person.find().populate("permissions").populate("role"));
      }
    }else if(req.headers.authorization){
      const payload = await sails.helpers.verifyJwt.with({"token": req.headers.authorization})
      .intercept('invalidToken', ()=>{
            return res.successResponse({msg: "Permission denied 1"}, 403, null, false, "Permission denied 1");
          });
      return res.json(payload);
      if(payload)
        res.json(await Person.findOne({id: payload.id}).populate("permissions").populate("role"));
    }else{
      return res.successResponse({msg: "Permission denied"}, 403, null, false, "Permission denied");
    }
  },

  fetchFilteredList: async function(req,res){
    const isAuthorized = await sails.helpers.authorizeUser.with(
      {token: req.headers.authorization, permission: "GET_PERSON"})
      .intercept('tokenExpired', ()=>{
      return res.successResponse({code:"tokenExpired"}, 403, null, false, "Permission denied. Token Expired.");
    })
    .intercept('invalidToken', ()=>{
      return res.successResponse({code: "invalidToken"}, 403, null, false, "Permission denied");
    }).intercept('dbError', ()=>{
      return res.successResponse({code: "dbError"}, 500, null, false, "Some database error occured");
    });
    console.log(isAuthorized);
    if(isAuthorized){
      console.log("Hello");
      var result = await Person.find({
          or: [
            {name: {contains: req.query.strQuery}},
            {mobile: {contains: req.query.strQuery}},
            {email: {contains: req.query.strQuery}},
          ]          
        }).populate("permissions").populate("role");
      console.log(result);
      res.json(result);  
    }else if(req.headers.authorization){
      const payload = await sails.helpers.verifyJwt.with({"token": req.headers.authorization})
      .intercept('invalidToken', ()=>{
            return res.successResponse({msg: "Permission denied 1"}, 403, null, false, "Permission denied 1");
          });
      return res.json(payload);
      if(payload)
        res.json(await Person.findOne({id: payload.id}).populate("permissions").populate("role"));
    }else{
      return res.successResponse({msg: "Permission denied"}, 403, null, false, "Permission denied");
    }
  },

  assignPermissionToPerson: async function(req, res){
    const isAuthorized = await sails.helpers.authorizeUser
    .with({token: req.headers.authorization, "permission": "ASSIGN_PERMISSION_TO_USER"})
    .intercept('tokenExpired', ()=>{
      return res.successResponse({code:"tokenExpired"}, 403, null, false, "Permission denied. Token Expired.");
    })
    .intercept('invalidToken', ()=>{
      return res.successResponse({code: "invalidToken"}, 403, null, false, "Permission denied");
    }).intercept('dbError', ()=>{
      return res.successResponse({code: "dbError"}, 500, null, false, "Some database error occured");
    });
    if(isAuthorized){
      await Person.addToCollection(req.body.personid, "permissions").members(req.body.permissions);
      var person = await Person.findOne({id: req.body.personid}).populate("permissions");
      return res.successResponse(person, 200, null, true, "Role assigned successResponse");      
    }else{
      return res.successResponse({msg: "Permission denied"}, 403, null, false, "Permission denied"); 
    }
  },
  
  removePermissionFromPerson: async function(req, res){
    const isAuthorized = await sails.helpers.authorizeUser
    .with({token: req.headers.authorization, "permission": "REMOVE_PERMISSION_FROM_USER"})
    .intercept('tokenExpired', ()=>{
      return res.successResponse({code:"tokenExpired"}, 403, null, false, "Permission denied. Token Expired.");
    })
    .intercept('invalidToken', ()=>{
      return res.successResponse({code: "invalidToken"}, 403, null, false, "Permission denied");
    }).intercept('dbError', ()=>{
      return res.successResponse({code: "dbError"}, 500, null, false, "Some database error occured");
    });
    if(isAuthorized){
      await Person.removeFromCollection(req.body.personid, "permissions").members(req.body.permissions);
      var person = await Person.findOne({id: req.body.personid}).populate("permissions");
      return res.successResponse(person, 200, null, true, "Role removed successResponse");      
    }else{
      return res.successResponse({msg: "Permission denied"}, 403, null, false, "Permission denied");
    }
  },

  updatePermissions: async function(req, res){
    const isAuthorized = await sails.helpers.authorizeUser
    .with({token: req.headers.authorization, "permission": "REMOVE_PERMISSION_FROM_USER"})
    .intercept('tokenExpired', ()=>{
      return res.successResponse({code:"tokenExpired"}, 403, null, false, "Permission denied. Token Expired.");
    })
    .intercept('invalidToken', ()=>{
      return res.successResponse({code: "invalidToken"}, 403, null, false, "Permission denied");
    }).intercept('dbError', ()=>{
      return res.successResponse({code: "dbError"}, 500, null, false, "Some database error occured");
    });
    if(isAuthorized){
      let permissionIds = [];
      for(let i=0; i< req.body.permissions.length;i++){
        permissionIds.push(req.body.permissions[i].id);
      }
      await Person.replaceCollection(req.body.id, "permissions").members(permissionIds);
      var person = await Person.findOne({id: req.body.id}).populate("permissions").populate("role");
      return res.successResponse(person, 200, null, true, "Person updated successfully");
    }else{
      return res.successResponse({msg: "Permission denied"}, 403, null, false, "Permission denied");
    }
  }
};

