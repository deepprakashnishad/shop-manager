/**
 * BrandController
 *
 * @description :: Server-side actions for handling incoming requests.
 * @help        :: See https://sailsjs.com/docs/concepts/actions
 */

 const fs = require('fs');

module.exports = {

	create: async function(req, res){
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
	      });
		
	    if(isAuthorized){
	    	try{
	    		var section = await Section.create(req.body).fetch();
	    		if(!section){
	    			res.successResponse({success: false, "msg": "Failed to create section"}, 400, null, false, "Failed to create section");
	    		}else{
	    			return res.successResponse(section, 201, null, true, "Section created successfully");
	    		}	    		
	    	}catch(err){
	    		console.log(err);
	    		return res.successResponse({msg: "Bad requests"}, 400, null, false, "Bad request");
	    	}
	    }else{
	      return res.successResponse({msg: "Permission denied"}, 403, null, false, "Permission denied");
	    }
	},

  	update: async function (req, res) {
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
	    if(isAuthorized){
	      try{
          		var result = await Section.update({id: req.body.id}).set(req.body).fetch();
	          	if(!result){
    				res.successResponse({success: false, "msg": "Failed to update section"}, 400, null, false, "Failed to update section");
	    		}else{
	    			return res.successResponse(result, 200, null, true, "Section updated successfully");
	    		}	    		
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
  
  	get: async function (req, res) {
      var sections = await Section.find(req.query);
      return res.successResponse(sections, 200, null, true, "Sections retrieved successfully");
	},

	updateProductIds: async function (req, res) {
      var section = await Section.updateOne({id: req.body.sectionId}).set({productIds: req.body.productIds});
      return res.successResponse(section, 200, null, true, "Section updated successfully");
	},
};


