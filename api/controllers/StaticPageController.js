/**
 * CookController
 *
 * @description :: Server-side actions for handling incoming requests.
 * @help        :: See https://sailsjs.com/docs/concepts/actions
 */

module.exports = {

  createStaticPage: async function (req, res) {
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
        var page = await Page.create(req.body).intercept('E_UNIQUE', 'duplicate').fetch();
        if(page){
          //Log to activity log table
          sails.helpers.activityLogger.with({
              token: req.headers.authorization,
              entityAffected: Page.tableName,
              actionType: 'CREATE',
              newValue: page
            }).tolerate(()=>{
              console.log("Failed to log activity");
            }).then((result)=>{
              if(result){
                console.log("Activity logged successfully");
              }else{
                console.log("Failed to log activity");
              }
            });
          return res.successResponse(page, 201, null, true, `Page ${req.body.title} created successfully`);
        }else{
          return res.successResponse({msg: "Failed to create page"}, 400, null, false, "Failed to create page.");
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

  updateStaticPage: async function (req, res) {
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
        var oldPage = await Page.findOne({id: req.body.id});
        var page = await Page.updateOne({id: req.body.id}).set(req.body).intercept('E_UNIQUE', 'duplicate');
        if(page){
          //Log to activity log table
          sails.helpers.activityLogger.with({
              token: req.headers.authorization,
              entityAffected: Page.tableName,
              actionType: 'UPDATE',
              newValue: page,
              oldValue: oldPage
            }).tolerate(()=>{
              console.log("Failed to log activity");
            }).then((result)=>{
              if(result){
                console.log("Activity logged successfully");
              }else{
                console.log("Failed to log activity");
              }
            });
          return res.successResponse(page, 200, null, true, `Page ${req.body.title} updated successfully`);
        }else{
          return res.successResponse({msg: "Failed to create page"}, 400, null, false, "Failed to create page.");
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

  deleteStaticPage: async function (req, res) {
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
        var page = await Page.destroyOne({id: req.params.id}).intercept('E_UNIQUE', 'duplicate');
        if(page){
          //Log to activity log table
          sails.helpers.activityLogger.with({
                token: req.headers.authorization,
                entityAffected: Page.tableName,
                actionType: 'DELETE',
                oldValue: page
              }).tolerate(()=>{
                console.log("Failed to log activity");
              }).then((result)=>{
                if(result){
                  console.log("Activity logged successfully");
                }else{
                  console.log("Failed to log activity");
                }
              });
          return res.successResponse(page, 200, null, true, `Page ${page.title} delete successfully`);
        }else{
          return res.successResponse({msg: "Failed to create page"}, 400, null, false, "Failed to create page.");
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

  getStaticPages: async function (req, res) {
    if(req.query.routeName){
      var pages = await Page.find({where: {'routeName': req.query.routeName}});
      if(pages===undefined || pages.length===0){
        return res.successResponse({"msg": "Page not found"}, 400, null, true, "Page not found");  
      }
      return res.successResponse(pages[0], 200, null, true, "Page retrieved successfully");
    }
    if(req.query.id!==undefined && req.query.id!==null && req.query.id!=="null"){
      var page = await Page.findOne({where: {'id': req.query.id}});
      if(page===undefined){
        return res.successResponse({"msg": "Page not found"}, 400, null, true, "Page not found");  
      }
      return res.successResponse(page, 200, null, true, "Page retrieved successfully");
    }else{
      var pages = await Page.find({select: ['id', 'title', 'routeName']});
      return res.successResponse(pages, 200, null, true, `Pages retrieved successfully`);
    } 
  }, 

  getPrivacyPolicy: async function (req, res) {
  	return res.view("layouts/privacy_policy");
  }, 

  getTnC: async function (req, res) {
    return res.view("layouts/tnc");
  },

  submitFeedback: async function(req, res){
    try{
      var data = {"email": "support@thezencooks.com", "subject": `Feedback from ${req.body.name}`};
      if(req.body.title){
        data['title'] = req.body.title;
      }

      if(req.body.title){
        data['comment'] = req.body.comment;
      }

      if(req.body.name){
        data['name'] = req.body.name;
      }

      if(req.body.mobile){
        data['mobile'] = req.body.mobile;
      }

      await mailer.sendFeedbackMail(data);
      return res.successResponse({"msg": "Feedback submitted"}, 200, "Feedback submitted");
    }catch(e){
      console.log(e);
      return res.successResponse({"msg": "Could not submit feedback"}, 500, "Could not submit feedback");
    }
  },

  /*testSender: async function(req, res){
    try{
      var fbAdmin = require('firebase-admin');
      if(!fbAdmin.apps.length){
        fbAdmin.initializeApp({
          credential: fbAdmin.credential.cert(sails.config.custom.FIREBASE_CREDENTIAL),
          databaseURL: "https://cooksonfly1.firebaseio.com",
          storageBucket: "gs://cooksonfly1.appspot.com"
        });
      }
      var customToken = await fbAdmin.auth().createCustomToken("Haribol", {role: "admin"})
      
      return res.successResponse({"msg": customToken}, 200, "Feedback submitted");
    }catch(e){
      console.log(e);
      return res.successResponse({"msg": "Could not submit feedback"}, 500, "Could not submit feedback");
    }
  },*/

  /*testSender: async function(req, res){
    try{
      var data = {"email": "manikantan.iyer@yahoo.com", "subject": `Feedback from Deep`};
      data['title'] = "Test Email";

      data['comment'] = "This is body of email";
      data['name'] = "Deep";
      data['mobile'] = "9865321232";
      await mailer.sendFeedbackMail(data);
      return res.successResponse({"msg": "Feedback submitted"}, 200, "Feedback submitted");
    }catch(e){
      console.log(e);
      return res.successResponse({"msg": "Could not submit feedback"}, 500, "Could not submit feedback");
    }
  },*/

  logger: async function(req, res){
  	console.log(req.body.title);
  	console.log(req.body.msg);

  	return res.successResponse({"msg": "Message logged"}, 200, "Message logged");
  },

  getActivityLog: async function(req, res){
    var pageSize = 50;
    var offset = 0;
    if(req.query.pageSize){
      pageSize = req.query.pageSize;
      delete req.query.pageSize;
    }

    if(req.query.offset){
      offset = req.query.offset;
      delete req.query.offset;
    }
    var logs = await ActivityLog.find(req.query).populate("person").sort("createdAt DESC").skip(offset).limit(pageSize);
    return res.successResponse(logs, 200, "Logs retrieved");
  },

  getActivityLogCount: async function(req, res){
    var totalRecords = await ActivityLog.count(req.query);
    return res.successResponse(totalRecords, 200, "Logs retrieved");
  },

  deleteFacebookData: async function(req, res){
    var crypto = require('crypto');
    console.log(req.body.signedRequest);
    var signedRequest = req.body.signedRequest;

    var data = parseSignedRequest(signedRequest, sails.config.custom.FB_APP_SECRET);
    console.log(data);
    var userId = data['user_id'];

    var statusUrl = `${sails.config.custom.baseUrl}/fbuserstatus/userid=${data['user_id']}`;
    var confirmationCode = data['user_id'];

    return res.json({'url': statusUrl, 'confirmation_code': confirmationCode});

    function base64decode(data) {
      while (data.length % 4 !== 0){
        data += '=';
      }
      data = data.replace(/-/g, '+').replace(/_/g, '/');
      return new Buffer(data, 'base64').toString('utf-8');
    }

    function parseSignedRequest(signedRequest, secret) {
      var encoded_data = signedRequest.split('.', 2);
      // decode the data
      var sig = encoded_data[0];
      var json = base64decode(encoded_data[1]);
      var data = JSON.parse(json);
      if (!data.algorithm || data.algorithm.toUpperCase() != 'HMAC-SHA256') {
      throw Error('Unknown algorithm: ' + data.algorithm + '. Expected HMAC-SHA256');
      }
      var expected_sig = crypto.createHmac('sha256', secret).update(encoded_data[1]).digest('base64').replace(/\+/g, '-').replace(/\//g, '_').replace('=', '');
      if (sig !== expected_sig) {
      throw Error('Invalid signature: ' + sig + '. Expected ' + expected_sig);
      }
      return data;
    }
  },

  paytmCallback: async function(req, res){
    console.log(req);
  }
};

