/**
 * UserLoginController
 *
 * @description :: Server-side actions for handling incoming requests.
 * @help        :: See https://sailsjs.com/docs/concepts/actions
 */

module.exports = {
  signup: async function (req, res) {
    var person = await Person.create({name:req.body.name, 
      mobile: req.body.mobile, email: req.body.email})
      .intercept('E_UNIQUE', (err)=> {
        if(err.attrNames[0]=="mobile"){
          return {"code":"mobileAlreadyInUse", "msg": "Mobile number already registered"}
        }else{
          return {"code":"emailAlreadyInUse", "msg": "Email already registered"}
        }
      })
      .intercept('UsageError', (err)=>{return {"code":"InvalidUser", "msg": "Invalid user"}}).fetch();
    var user;
    if(person){
      var role = await Role.findOne({name: "GUEST"}).populate("permissions");
      await Person.update({id: person.id}, {role: role.id});

      var permissionIds = [];
      for (var i = 0; i <role.permissions.length; i++) {
        permissionIds[i] = role.permissions[i].id;
      }
      await Person.addToCollection(person.id, "permissions").members(permissionIds);
      person = await Person.findOne({id: person.id}).populate("permissions").populate("role");

      user = await UserLogin.create({loginType: "Portal", 
      userid: req.body.mobile, person: person.id, password: req.body.password })
      .intercept('E_UNIQUE', ()=> {return {"code":"usernameAlreadyInUse", "msg": "Username already taken"}})
      .intercept('UsageError', (err)=>{return {"code":"InvalidUser", "msg": "Invalid user"}}).fetch();
    }else{
      return res.successResponse(person, 400, null, false, "Failed to create user");
    }

    // var user = await UserLogin.findOne({email: req.body.email}).populate("role");
    if(user){
      // const hashedSentPassword = await sails.helpers.hash.with({inputStr:req.body.password});
      person.token = await sails.helpers.jwt.with({payload:person});
      return res.successResponse(person, 201, null, true, "User created successfully created successfully");
    }else{
      await Person.destroy({id:person.id});
      return res.successResponse(person, 400, null, false, "Failed to create person.");
    }
  },

  /**
   * `UserController.get()`
   */
  get: async function (req, res) {
    const payload = await sails.helpers.verifyJwt.with({"token": req.headers.authorization});
    const isAuthorized = await sails.helpers.authorizeUser.with({token: req.headers.authorization, permission: "GET_USERS"});
    if(isAuthorized){
      if(req.params.userid){
        res.json(await UserLogin.findOne({id: req.params.userid}).populate("permissions").populate("role"));
      }else{
        res.json(await UserLogin.find().populate("permissions").populate("role"));
      }

    }else{
      res.json(await UserLogin.findOne({id: payload.id}).populate("permissions").populate("role"));
    }
  },

  /**
   * `UserController.update()`
   */
  update: async function (req, res) {
    
  },

  /**
   * `UserController.login()`
   */
  login: async function (req, res) {
    var auth = req.headers.authorization;
    if (!auth) {
      res.statusCode = 401;
      res.json({"success": true, "msg":"Credentials missing"});
    }else{
      var tmp = auth.split(' ');   // Split on a space, the original auth looks like  "Basic Y2hhcmxlczoxMjM0NQ==" and we need the 2nd part

      var buf = new Buffer(tmp[1], 'base64'); // create a buffer and tell it the data coming in is base64
      var plain_auth = buf.toString();        // read it back out as a string
      var creds = plain_auth.split(':');      // split on a ':'
      var username = creds[0];
      var password = creds[1];
    }
    var user = await UserLogin.findOne({'userid': username}).populate("person");
    console.log(user);
    const hashedSentPassword = await sails.helpers.hash.with({inputStr:password});
    if (user && user.password==hashedSentPassword) {
      var person = await Person.findOne({'id': user.person.id}).populate("role").populate("permissions")
      person.token = await sails.helpers.jwt.with({payload: user.person})
      res.successResponse(person, 200, null);
    } else {
      return res.errResponse({"msg": "Invalid credentials"}, 403, null, false, "Invalid credentials");
    }
  },

  /**
   * `UserController.logout()`
   */
  logout: async function (req, res) {
    
  },

  delete:async function(req, res){
    const isAuthorized = await sails.helpers.authorizeUser.with({token: req.headers.authorization, "permission": "DELETE_PERSON"});
    if(isAuthorized){
      try{
          return res.successResponse(req.params.personId, 202, null, true, "User deleted successfully");
          // let user = await UserLogin.destroyOne({person: req.params.personId});
          // let person = await Person.destroyOne({id: req.params.personId});
          // return res.successResponse(person, 202, null, true, "User deleted successfully");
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
      return res.successResponse(null, 403, null, false, "Permission denied");
    }
  }, 

  loginWithGoogle: async function(req, res){  
    const token = req.body.id_token;
    const {OAuth2Client} = require('google-auth-library');
    
    const client = new OAuth2Client(sails.config.custom.GOOGLE_APP_CLIENT_ID);
    async function verify() {
      const ticket = await client.verifyIdToken({
          idToken: token,
          audience: sails.config.custom.GOOGLE_APP_CLIENT_ID
      });
      const payload = ticket.getPayload();
      const userid = payload['sub'];
      // If request specified a G Suite domain:
      //const domain = payload['hd'];

      var user = await UserLogin.findOne({issuer_unique_userid: userid}).populate("permissions").populate("role");
      if(user){
        user.token = await sails.helpers.jwt.with({payload:user});        
        user.success = true;
        res.json(user);
      }else{
        user = await UserLogin.create({name: payload['name'], email: payload['email'],
                        isEmailVerified: payload['email_verified'], issuer: payload['iss'], 
                        issuer_unique_userid: userid, 
        }).intercept('E_UNIQUE', ()=>'emailAlreadyInUse')
          .intercept('UsageError', (err)=>{return "invalid";}).fetch();

        if(user){
          var role = await Role.findOne({name: "customer"}).populate("permissions");
          await UserLogin.update({id: user.id}, {role: role.id});
          var permissionIds = [];
          for (var i = 0; i <role.permissions.length; i++) {
            permissionIds[i] = role.permissions[i].id;
          }
          await UserLogin.addToCollection(user.id, "permissions").members(permissionIds);
          user = await UserLogin.findOne({id: user.id}).populate("permissions").populate("role");
          user.token = await sails.helpers.jwt.with({payload:user});
          user.success = true;
          res.json(user);

          var formdata = {
            "code": req.headers.authorization.split(" ")[1],
            "client_id": sails.config.custom.GOOGLE_APP_CLIENT_ID,
            "grant_type": "authorization_code",
            "client_secret": sails.config.custom.GOOGLE_APP_CLIENT_SECRET,
            "redirect_uri": sails.config.custom.GOOGLE_REDIRECT_AUTH_URL,
          };

          var request = require('request');
          request({
            method: "POST",
            uri: sails.config.custom.GOOGLE_TOKEN_EXCHANGE_URL,
            form: formdata 
          },async function (error, response, body) {
            if(response.statusCode == 200){
              console.log("I am in response block");
              body = JSON.parse(body);
              console.log(body.access_token);
              console.log(body.refresh_token);
              var finalUser = await UserLogin.update({issuer_unique_userid: "114281083845556484431"}, {issuer_token1: body.refresh_token, issuer_token2: body.access_token}).fetch();
              console.log(finalUser);
            } else {
              console.log('error: '+ response.statusCode)
              console.log(body)
            }
          });
        }
      }
    }
    // verify().catch(console.error);
    verify().catch((error=>{
      console.error;
      res.json({success: false, msg:error});
    }));
  }
};

