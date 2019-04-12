/**
 * TestController
 *
 * @description :: Server-side actions for handling incoming requests.
 * @help        :: See https://sailsjs.com/docs/concepts/actions
 */

module.exports = {
  
  initializeFirebase:async function(req, res){
  	let firebaseAdmin = await sails.helpers.firebaseAuthenticator.with();
  	console.log("step 2");
  	console.log(firebaseAdmin.name);
  	res.status(202).json(firebaseAdmin.name);
  }

};

