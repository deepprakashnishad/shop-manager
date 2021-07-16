module.exports.email = {
 service: "Godaddy",
 port: 465,
 auth: {
	user: "support@thezencooks.com", 
	pass: "Welcome@123"
 },
 templateDir: "api/emailTemplates",
 from: "support@thezencooks.com",
 testMode: false,
 ssl: true
};
/*module.exports.email = {
 service: "Gmail",
 auth: {
	user: "cooksonfly@gmail.com", 
	pass: "zzkwvkcpfxekkyvg"
 },
 templateDir: "api/emailTemplates",
 from: "Zen",
 testMode: false,
 ssl: true
};*/