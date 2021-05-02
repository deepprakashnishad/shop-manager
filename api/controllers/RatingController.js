/*
 * RatingController
 *
 * @description :: Server-side actions for handling incoming requests.
 * @help        :: See https://sailsjs.com/docs/concepts/actions
 */

module.exports = {
  /**
   * `RatingController.create()`
   */
  create: async function (req, res) {
    payload = await sails.helpers.verifyJwt.with({token: req.headers.authorization})
    .tolerate(()=>{});
    var rating;
    try{
    	console.log(payload);
    	if (payload) {
			rating = await Rating.findOne({
				recipientId: req.body.recipientId, 
				recipientType: req.body.recipientType, 
	      		byPerson: payload['uid']
	      	});
	      	var giver = await Person.findOne({id: payload['uid']});
	      	console.log(giver);
	      	if(!rating){
	      		rating = await Rating.create({
			      	stars: req.body.stars, 
			      	comment: req.body.comment, 
			      	recipientId: req.body.recipientId,
			      	recipientType: req.body.recipientType, 
			      	byPerson: payload['uid'],
			      	byPersonName: giver['name'],
		        }).fetch(); 
	      	}else{
	      		rating = await Rating.updateOne({
	      			recipientId: req.body.recipientId, 
					recipientType: req.body.recipientType, 
		      		byPerson: payload['uid']
	      		}, {
			      	stars: req.body.stars, 
			      	comment: req.body.comment,
			      	byPersonName: giver['name'],
		        }); 
	      	}

	    } else {
	      return res.successResponse({msg: "Permission denied"}, 403, null, false, "Permission denied");
	    }
	    if(rating){
	      return res.successResponse(rating, 200, null, true, "Rating given successfully");
	    }else{
	      return res.successResponse({msg: "Failed to create rating"}, 400, null, false, "Failed to create rating.");
	    }
    }catch(e){
    	console.log(e);
    	return res.serverError()
    }
  },

  
  get: async function (req, res) {
	try{
		if(req.query.byPerson && req.query.toProduct===undefined){

		    return res.json(await Rating.find({byPerson: req.query.byPerson}));

		}else if(req.query.toProduct && req.query.byPerson===undefined){

		    return res.json(await Rating.find({toProduct: req.query.toProduct}));

		}else if(req.query){

		    return res.json(await Rating.find(receivedRatings.query));

		}else{
		    return res.badRequest("No search criteria specified");
		}
	}catch(e){
		console.log(e);
	}
  }
}