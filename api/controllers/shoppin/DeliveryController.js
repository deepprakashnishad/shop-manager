module.exports = {

	bulkUpload: async function(req, res){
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
	    	var db = Delivery.getDatastore().manager;
	    	try{
				db.collection(Delivery.tableName).drop();
	    	}catch(ex){
	    		console.log(ex);
	    	}
	    	try{
    			var result = db.collection(Delivery.tableName).insertMany(req.body, {ordered: false});
    			return res.successResponse(result, 201, null, true, "Data written successfully");
	    	}catch(ex){
	    		console.log(ex);
	    	}
	    }
	},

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

	    			//Log to activity log table
	    			sails.helpers.activityLogger.with({
			          token: req.headers.authorization,
			          entityAffected: Section.tableName,
			          actionType: 'CREATE',
			          newValue: section
			        }).tolerate(()=>{
			          console.log("Failed to log activity");
			        }).then((result)=>{
			          if(result){
			            console.log("Activity logged successfully");
			          }else{
			            console.log("Failed to log activity");
			          }
			        });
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
	      		var oldSection = await Section.findOne({id: req.body.id});
          		var result = await Section.update({id: req.body.id}).set(req.body).fetch();
	          	if(!result){
    				res.successResponse({success: false, "msg": "Failed to update section"}, 400, null, false, "Failed to update section");
	    		}else{
	    			//Log to activity log table
	    			sails.helpers.activityLogger.with({
			          token: req.headers.authorization,
			          entityAffected: Section.tableName,
			          actionType: 'UPDATE',
			          newValue: result,
			          oldValue: oldSection
			        }).tolerate(()=>{
			          console.log("Failed to log activity");
			        }).then((result)=>{
			          if(result){
			            console.log("Activity logged successfully");
			          }else{
			            console.log("Failed to log activity");
			          }
			        });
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
		var oldSection = await Section.findOne({id: req.body.sectionId});
	    var section = await Section.updateOne({id: req.body.sectionId}).set({productIds: req.body.productIds});
	    //Log to activity log table
		sails.helpers.activityLogger.with({
          token: req.headers.authorization,
          entityAffected: Section.tableName,
          actionType: 'UPDATE',
          newValue: section,
          oldValue: oldSection
        }).tolerate(()=>{
          console.log("Failed to log activity");
        }).then((result)=>{
          if(result){
            console.log("Activity logged successfully");
          }else{
            console.log("Failed to log activity");
          }
        });
	    return res.successResponse(section, 200, null, true, "Section updated successfully");
	},

	delete: async function(req, res){
		var section = await Section.destroyOne({id: req.body.sectionId});
	    //Log to activity log table
		sails.helpers.activityLogger.with({
          token: req.headers.authorization,
          entityAffected: Section.tableName,
          actionType: 'DELETE',
          oldValue: section
        }).tolerate(()=>{
          console.log("Failed to log activity");
        }).then((result)=>{
          if(result){
            console.log("Activity logged successfully");
          }else{
            console.log("Failed to log activity");
          }
        });
	    return res.successResponse(section, 200, null, true, "Section updated successfully");
	},

	async checkPincodeAvailability(req, res){
		console.log(req.params);
		result = await Delivery.find({'pincode': req.params.pincode, 'status': 'Active'});
		if(result?.length > 0){
			return res.successResponse(result, 200, null, true, "Pincode available for service");
		}
		return res.successResponse(result, 200, null, false, "Pincode not available for service");
	}
};
