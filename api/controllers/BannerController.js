/**
 * BannerController
 *
 * @description :: Server-side actions for handling incoming requests.
 * @help        :: See https://sailsjs.com/docs/concepts/actions
 */

 const fs = require('fs');

module.exports = {
  create: async function (req, res) {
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
    if(isAuthorized){
      try{
          var bannerData = {};
          if(req.body.url){
            bannerData['url'] = req.body.url;
          }
          if(req.body.name){
            bannerData['name'] = req.body.name;
          }
          if(req.body.uploadPath){
            bannerData['uploadPath'] = req.body.uploadPath;
          }
          if(req.body.link){
            bannerData['link'] = req.body.link;
          }
          if(req.body.index){
            bannerData['index'] = req.body.index;
          }
          if(req.body.bannerType){
            bannerData['bannerType'] = req.body.bannerType;
          }
          if(req.body.bannerText){
            bannerData['bannerText'] = req.body.bannerText;
          }
          let banner = await Banner.create(bannerData).fetch();
          sails.helpers.activityLogger.with({
            token: req.headers.authorization,
            entityAffected: Banner.tableName,
            actionType: 'CREATE',
            newValue: banner
          }).tolerate(()=>{
            console.log("Failed to log activity");
          }).then((result)=>{
            if(result){
              console.log("Activity logged successfully");
            }else{
              console.log("Failed to log activity");
            }
          });
          return res.successResponse(banner, 201, null, true, "Banner created successfully");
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
      {token: req.headers.authorization, "permission": "SHOP_EDITOR"})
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
        var bannerData = {};
        if(req.body.url){
          bannerData['url'] = req.body.url;
        }
        if(req.body.name){
          bannerData['name'] = req.body.name;
        }
        if(req.body.uploadPath){
          bannerData['uploadPath'] = req.body.uploadPath;
        }
        if(req.body.link){
          bannerData['link'] = req.body.link;
        }
        if(req.body.index){
          bannerData['index'] = req.body.index;
        }
        if(req.body.bannerType){
          bannerData['bannerType'] = req.body.bannerType;
        }
        if(req.body.bannerText){
          bannerData['bannerText'] = req.body.bannerText;
        }
        let oldBanner = await Banner.findOne({id: req.body.id});
        let banner = await Banner.updateOne({id: req.body.id}, bannerData);

        sails.helpers.activityLogger.with({
          token: req.headers.authorization,
          entityAffected: Banner.tableName,
          actionType: 'UPDATE',
          oldValue: oldBanner,
          newValue: banner
        }).tolerate(()=>{
          console.log("Failed to log activity");
        }).then((result)=>{
          if(result){
            console.log("Activity logged successfully");
          }else{
            console.log("Failed to log activity");
          }
        });

        return res.successResponse(banner, 200, null, true, "Banner updated successfully");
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
      {token: req.headers.authorization, "permission": "SHOP_EDITOR"})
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
        let banner = await Banner.destroyOne({id: req.params.id});
        sails.helpers.activityLogger.with({
          token: req.headers.authorization,
          entityAffected: Banner.tableName,
          actionType: 'DELETE',
          oldValue: banner
        }).tolerate(()=>{
          console.log("Failed to log activity");
        }).then((result)=>{
          if(result){
            console.log("Activity logged successfully");
          }else{
            console.log("Failed to log activity");
          }
        });
        return res.successResponse(banner, 200, null, true, "Banner deleted successfully");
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
    var banners = await Banner.find(req.query);       
    }else{
      var banners = await Banner.find();      
    }
  return res.successResponse(banners, 200, null, true, '${banners.size()} banners are found.');
  },

};


