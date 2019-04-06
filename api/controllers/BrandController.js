/**
 * BrandController
 *
 * @description :: Server-side actions for handling incoming requests.
 * @help        :: See https://sailsjs.com/docs/concepts/actions
 */

 const fs = require('fs');

module.exports = {
  create: async function (req, res) {
    const isAuthorized = await sails.helpers.authorizeUser.with
    ({token: req.headers.authorization, "permission": "CREATE_BRAND"})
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
          let brand = await Brand.create(req.body).fetch();
          return res.successResponse(brand, 201, null, true, "Brand created successfully");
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
      {token: req.headers.authorization, "permission": "UPDATE_BRAND"})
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
        let brand = await Brand.updateOne({id: req.body.id}, req.body);
        return res.successResponse(brand, 200, null, true, "Brand updated successfully");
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
      {token: req.headers.authorization, "permission": "DELETE_BRAND"})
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
          let brand = await Brand.destroyOne({id: req.params.id});
        return res.successResponse(brand, 200, null, true, "Brand deleted successfully");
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
    var brands = await Brand.find(req.query);       
    }else{
      var brands = await Brand.find();      
    }
  return res.successResponse(brands, 200, null, true, '${brands.size()} brands are found.');
  },

  uploadAvatar: async function (req, res) {
    console.log(req.body);
    console.log(req._fileparser.upstreams[0]._files[0]);
    console.log(req.headers.authorization);
    const isAuthorized = await sails.helpers.authorizeUser.with(
      {token: req.headers.authorization, "permission": "CREATE_BRAND, UPDATE_BRAND"})
    .intercept('tokenExpired', ()=>{
      return res.successResponse({code:"tokenExpired"}, 403, null, false, "Permission denied. Token Expired.");
    })
    .intercept('invalidToken', ()=>{
      return res.successResponse({code: "invalidToken"}, 403, null, false, "Permission denied");
    }).intercept('dbError', ()=>{
      return res.successResponse({code: "dbError"}, 500, null, false, "Some database error occured");
    });
    if (isAuthorized) {
        let filename = req._fileparser.upstreams[0]._files[0].stream.filename;
        var fileNameParts = filename.split(".");
        var extention = fileNameParts[fileNameParts.length - 1];
        filename = `${req.body.id}.${extention}`;

        req.file('avatar').upload({
        dirname: require('path').resolve(sails.config.appPath, 'assets/images/brands'),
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
        try{
          let brand = await Brand.updateOne({id: req.body.id}, {
            img:[{
              type: "web",
              // Generate a unique URL where the avatar can be downloaded.
              src: require('util').format('%simages/brands/%s', sails.config.custom.baseUrl, filename),

              // Grab the first file and use it's `fd` (file descriptor)
              fd: uploadedFiles[0].fd
            }]
          });
          return res.successResponse(brand, 200, null, true, "Brand updated successfully");
        }catch(err){
          switch(err){
            case 'UsageError': return res.badRequest(err);
              break;
            default: {
              throw err;
            }
          }
        }
        // Save the "fd" and the url where the avatar for a user can be accessed
        
        return res.successResponse(brand, 200, null, true, "Avatar uploaded successfully");
      });
    } else {
      return res.successResponse({msg: "Permission denied"}, 403, null, false, "Permission denied");
    }
    
  },

  avatar:async function (req, res){

    const isAuthorized = await sails.helpers.authorizeUser.with(
      {token: req.headers.authorization, "permission": "DELETE_BRAND"})
    .intercept('tokenExpired', ()=>{
      return res.successResponse({code:"tokenExpired"}, 403, null, false, "Permission denied. Token Expired.");
    })
    .intercept('invalidToken', ()=>{
      return res.successResponse({code: "invalidToken"}, 403, null, false, "Permission denied");
    }).intercept('dbError', ()=>{
      return res.successResponse({code: "dbError"}, 500, null, false, "Some database error occured");
    });

    User.findOne(req.param('id')).exec(function (err, user){
      if (err) return res.serverError(err);
      if (!user) return res.notFound();

      // User has no avatar image uploaded.
      // (should have never have hit this endpoint and used the default image)
      if (!user.avatarFd) {
        return res.notFound();
      }

      var SkipperDisk = require('skipper-disk');
      var fileAdapter = SkipperDisk(/* optional opts */);

      // set the filename to the same file as the user uploaded
      res.set("Content-disposition", "attachment; filename='" + file.name + "'");

      // Stream the file down
      fileAdapter.read(user.avatarFd)
      .on('error', function (err){
        return res.serverError(err);
      })
      .pipe(res);
    });
  }

};


