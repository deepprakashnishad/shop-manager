/**
 * VariantController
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
          if(typeof req.body.product !== "string"){
            req.body.product = req.body.product.id;
          }
          let variant = await Variant.create(req.body).fetch();
          return res.successResponse(variant, 201, null, true, "Variant created successfully");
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
        let variant = await Variant.updateOne({id: req.body.id}, req.body);
        return res.successResponse(variant, 200, null, true, "Variant updated successfully");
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
          let variant = await Variant.destroyOne({id: req.params.id});
        return res.successResponse(variant, 202, null, true, "Variant deleted successfully");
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
  getById: async function (req, res) {
    
    var variant = await Variant.findOne({id: req.params.id});       
    
    return res.successResponse(variant, 200, null, true, '${variants.size()} variants are found.');
  },

  getByProductId: async function (req, res) {
    
    var variants = await Variant.find({product: req.params.productId});       
    
    return res.successResponse(variants, 200, null, true, `${variants.length} variants are found.`);
  },

  uploadImages: async function (req, res) {
    var reqVariant = JSON.parse(req.body.data);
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
    if (isAuthorized) {
      for (var i = 0; i < req._fileparser.upstreams[0]._files.length; i++) {
        let file = req._fileparser.upstreams[0]._files[i];
      
        let filename = file.stream.filename.replace(/ /g,'_');
        var path = `images/products/${reqVariant.product.id}/variants/${reqVariant.id}`;
        req.file('product_image').upload({
          dirname: `${sails.config.paths.public}/${path}`,
          saveAs:filename,
          maxBytes: 1000000
        },async function whenDone(err, uploadedFiles) {
          if (err) {
            return res.serverError(err);
          }

          // If no files were uploaded, respond with an error.
          if (uploadedFiles.length === 0){
            return res.badRequest('No file was uploaded');
          }
          var variant = await Variant.findOne({id: reqVariant.id});
          if (variant.assets !== null && variant.assets.hasOwnProperty("imgs")) {
            variant.assets.imgs.push({
              img: {
                src: `${sails.config.custom.baseurl}/${path}/${filename}`
              }
            });  
          }else{
            variant.assets = {imgs:[{
              img: {
                src: `${sails.config.custom.baseurl}/${path}/${filename}`
              }
            }]};
          }
          
          try{
            variant = await Variant.updateOne({id: reqVariant.id}, {assets:  variant.assets});
            return res.successResponse({variant:variant, msg: "Upload successfull"}, 200, null, false, "Image uploaded successfully");  
          }catch(e){
            console.log(e);
          }          
        });
      }
    } else {
      return res.successResponse({msg: "Permission denied"}, 403, null, false, "Permission denied");
    }
    
  },

  removeVariantImage:async function(req, res){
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
    if (isAuthorized) {
      if(req.body.item.img.src.indexOf(sails.config.custom.baseurl)>-1){
        var path = req.body.item.img.src.replace(sails.config.custom.baseurl,sails.config.paths.public);
        var fs = require('fs');
        fs.unlink(path,async function(err){
          if(err){
            console.log(err);
          }else{
            console.log("File deleted successfully");
          }

          var variant = await Variant.updateOne({id: req.body.id}, {assets: {imgs: req.body.newAssets}});
          return res.successResponse(variant, 200, null, false, "Variant image deleted successfully");              
        });
      }else{
        return res.successResponse({msg: "Need to upload to google storage"}, 200, null, false, "Permission denied");      
      }
    }else{
      return res.successResponse({msg: "Permission denied"}, 403, null, false, "Permission denied");      
    }
  }
};


