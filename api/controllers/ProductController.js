/**
 * ProductController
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
          let product = req.body;
          if(product.attrs === undefined){
            product.attrs = [];
          }
          if(product.taxonomies === undefined){
            product.taxonomies = [];
          }
          product.brand = req.body.brand.id;
          product = await Product.create(product).fetch();
          return res.successResponse(product, 201, null, true, "Product created successfully");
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
        if(req.body.brand && req.body.brand.id){
          req.body.brand = req.body.brand.id;
        }
        console.log(req.body.id);
        let product = await Product.updateOne({id: req.body.id}, req.body);

        return res.successResponse(product, 200, null, true, "Product updated successfully");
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

  assignVariants: async function(req, res){
    const isAuthorized = await sails.helpers.authorizeUser
    .with({token: req.headers.authorization, "permission": "UPDATE_CATEGORY"})
    .intercept('tokenExpired', ()=>{
      return res.successResponse({code:"tokenExpired"}, 403, null, false, "Permission denied. Token Expired.");
    })
    .intercept('invalidToken', ()=>{
      return res.successResponse({code: "invalidToken"}, 403, null, false, "Permission denied");
    }).intercept('dbError', ()=>{
      return res.successResponse({code: "dbError"}, 500, null, false, "Some database error occured");
    });
    if(isAuthorized){
      var variationIds=[];
      if(typeof req.body.variations[0] == "string"){
        variationIds = req.body.variations;
      }else{
        for (var i = 0; i < req.body.variations.length; i++) {
          variationIds.push(req.body.variations[i].id);
        }
      }
      await Product.addToCollection(req.body.id, "variations").members(variationIds);
      var product = await Product.findOne({id: req.body.id}).populate("variations");
      return res.successResponse(product, 200, null, true, "Variants assigned successfully to product");      
    }else{
      return res.successResponse({msg: "Permission denied"}, 403, null, false, "Permission denied"); 
    }
  },
  
  removeVariants: async function(req, res){
    const isAuthorized = await sails.helpers.authorizeUser
    .with({token: req.headers.authorization, "permission": "UPDATE_CATEGORY"})
    .intercept('tokenExpired', ()=>{
      return res.successResponse({code:"tokenExpired"}, 403, null, false, "Permission denied. Token Expired.");
    })
    .intercept('invalidToken', ()=>{
      return res.successResponse({code: "invalidToken"}, 403, null, false, "Permission denied");
    }).intercept('dbError', ()=>{
      return res.successResponse({code: "dbError"}, 500, null, false, "Some database error occured");
    });
    var variationIds=[];
    if(typeof req.body.variations[0] == "string"){
      variationIds = req.body.variations;
    }else{
      for (var i = 0; i < req.body.variations.length; i++) {
        variationIds.push(req.body.variations[i].id);
      }
    }
    if(isAuthorized){
      await Product.removeFromCollection(req.body.id, "variations").members(variationIds);
      var product = await Product.findOne({id: req.body.id}).populate("variations");
      return res.successResponse(product, 200, null, true, "Variants removed successfully");      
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
          let product = await Product.destroyOne({id: req.params.id});
        return res.successResponse(product, 202, null, true, "Product deleted successfully");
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
    var products = await Product.find(req.query).populate("brand");       
    }else{
      var products = await Product.find().populate("brand");      
    }
    return res.successResponse(products, 200, null, true, '${products.size()} products are found.');
  },

  getProductById: async function(req, res){
    var product = await Product.findOne({id: req.params.id}).populate("brand");
    var ratings = await Rating.find({recipientId: req.params.id, recipientType: "product"});
    product['ratings'] = ratings;
    return res.successResponse(product, 200, null, true, `${product.name} has been found`);
  },

  getByIds: async function(req, res){
    ids = req.query.productIds.split(",");
    var products = await Product.find().where({id: ids});
    return res.successResponse(products, 200, null, true, `Product list retrieved successfully`);
  },

  getByFilter: async function(req, res){
    var products = await Product.find(req.query);
    return res.successResponse(products, 200, null, true, `Product list retrieved successfully`);
  },  

  uploadImages: async function (req, res) {
    var reqProduct = JSON.parse(req.body.data);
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
        var path = `images/products/${reqProduct.id}`;
        // var path = require('path').resolve(sails.config.paths.public, `/images/products/${reqProduct.id}`);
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
          var product = await Product.findOne({id: reqProduct.id});
          if (product.assets !== null && product.assets.hasOwnProperty("imgs")) {
            product.assets.imgs.push({
              img: {
                src: `${sails.config.custom.baseurl}/${path}/${filename}`
              }
            });  
          }else{
            product.assets = {imgs:[{
              img: {
                src: `${sails.config.custom.baseurl}/${path}/${filename}`
              }
            }]};
          }
          
          try{
            product = await Product.updateOne({id: reqProduct.id}, {assets:  product.assets});
            return res.successResponse({product:product, msg: "Upload successfull"}, 200, null, false, "Image uploaded successfully");  
          }catch(e){
            console.log(e);
          }          
        });
      }
    } else {
      return res.successResponse({msg: "Permission denied"}, 403, null, false, "Permission denied");
    }
    
  },

  removeProductImage:async function(req, res){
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

          var product = await Product.updateOne({id: req.body.id}, {assets: {imgs: req.body.newAssets}});
          return res.successResponse(product, 200, null, false, "Product image deleted successfully");              
        });
      }else{
        return res.successResponse({msg: "Need to upload to google storage"}, 200, null, false, "Permission denied");      
      }
    }else{
      return res.successResponse({msg: "Permission denied"}, 403, null, false, "Permission denied");      
    }
  },

  updateProductPriceInventory:  async function (req, res) {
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
        req.body.brand = req.body.brand.id;
        let product = await Product.updateOne({id: req.body.id}, req.body);
        return res.successResponse(product, 200, null, true, "Product updated successfully");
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
  }
};


