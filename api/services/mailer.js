module.exports.sendWelcomeMail = function(obj) {
 sails.hooks.email.send(
 	"forgotPassword", 
 	{
 		name: obj.name,
 		code: obj.code
 	},
 	{
		to: obj.email,
		subject: "Zen - Reset password"
 	},
	function(err) {console.log(err ||"Mail Sent!");}
	)
}

module.exports.sendFeedbackMail = function(obj) {
 sails.hooks.email.send(
 	"feedback", 
 	{
 		title: obj.title,
 		comment: obj.comment,
 		name: obj.name,
 		mobile: obj.mobile
 	},
 	{
		to: obj.email,
		subject: obj.subject
 	},
	function(err) {console.log(err ||"Mail Sent!");}
	)
}

module.exports.sendPasswordUpdatedMail = function(obj) {
 sails.hooks.email.send(
 	"passwordUpdated", 
 	{
 		name: obj.name,
 	},
 	{
		to: obj.email,
		subject: obj.subject
 	},
	function(err) {console.log(err ||"Mail Sent!");}
	)
}