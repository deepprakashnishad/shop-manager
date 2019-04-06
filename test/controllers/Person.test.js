var request = require('supertest');
var assert = require('assert');
var should = require('should');
var randomstring = require('randomstring');
describe("PersonController", function () {
	var user;
	let adminToken, normalToken;
	let permissions;
	let permissionsToAssign = []; 

	let normalUser = {
		"name": "mName"+randomstring.generate(4)+" "+randomstring.generate(4),
						"mobile": randomstring.generate({length: 10, charset: 'numeric'}),
						"email": randomstring.generate(10)+"@gmail.com",
						"password":"pass"};
	let data = {"name": randomstring.generate(6)+ " " + randomstring.generate(5),
				"mobile": randomstring.generate({length: 10, charset: 'numeric'}),
				"email": randomstring.generate(10)+"@gmail.com"
			};

	let permissionLength = 0;

	before(function(){
		return new Promise(function(done){
			request(sails.hooks.http.app)
				.post("/UserLogin/login")
				.auth("0000000000", "admin")
				.send()
				.end(function(err, res){
					if(err) throw err;
					adminToken = ***REMOVED***
					done();
				});
		});
	});
	before(function(){
		return new Promise(function(done){
			request(sails.hooks.http.app)
				.post('/UserLogin')
				.send(normalUser)
				.end(function(err, res){
					if(err) throw err;		
					normalToken = ***REMOVED***
					delete res.body.success;
					delete res.body.msg
					normalUser = res.body;
					done();
				});
		});
	});

	before(function(){
		return new Promise(function(done){
			request(sails.hooks.http.app)
				.get('/Permission')
				.set('Authorization', 'Bearer '+adminToken)
				.end(function(err, res){
					if(err) throw err;
					res.status.should.eql(200);
					permissions = res.body;
					permissionsToAssign[0] = permissions[0].id;
					permissionsToAssign[1] = permissions[1].id;
					permissionsToAssign[2] = permissions[2].id;
					done();
				});
		});
	})


	describe('createPerson', function(){
		it('should not create person and return permission denied without token', function(done){
			request(sails.hooks.http.app)
			.post('/Person')
				.send(data)
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(403);
				res.body.should.have.property("msg", "Permission denied");
				done();
			});
		});

		it('should not create person and return permission denied with insufficient permission', function(done){
			request(sails.hooks.http.app)
			.post('/Person')
				.send(data)
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(403);
				res.body.should.have.property("msg", "Permission denied");
				done();
			});
		});		

		it('should create person and return person with id', function(done){
			request(sails.hooks.http.app)
				.post('/Person')
				.send(data)
				.set({Authorization: "Bearer "+adminToken})
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(201);
				res.body.should.have.property("name", data.name);
				res.body.should.have.property("id");
				delete res.body.success;
				delete res.body.msg
				data = res.body;
				done();
			});
		});
	});

	describe('getPersonByQuery', function(){
		it('should not get person details and return status 403 without token', function(done){
			request(sails.hooks.http.app)
			.get('/Person')
			.end(function(err, res){
				if(err) throw err;

				res.status.should.eql(403);
				res.body.should.have.property("msg", "Permission denied");
				done();
			});
		});

		it('should get once own details with valid token', function(done){
			request(sails.hooks.http.app)
			.get('/Person')
			.set('Authorization', 'Bearer '+normalToken)
			.end(function(err, res){
				if(err) throw err;

				res.status.should.eql(200);
				res.body.should.have.property('id', normalUser.id);
				done();
			});
		});

		it('should return person list for authorize user', function(done){
			request(sails.hooks.http.app)
			.get('/Person')
			.set('Authorization', 'Bearer '+ adminToken)
			.end(function(err, res){
				if(err) throw err;

				res.status.should.eql(200);
				res.body.length.should.be.aboveOrEqual(2);
				done();
			});
		});

		it('should return person with requested query for authorize user', function(done){
			request(sails.hooks.http.app)
			.get('/Person')
			.set('Authorization', 'Bearer '+ adminToken)
			.query({'name': normalUser.name})
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(200);
				res.body.length.should.be.aboveOrEqual(1);
				done();
			});
		});
	});


	describe('updatePerson', function(){
		it('should not update person and return permission denied', function(done){
			request(sails.hooks.http.app)
			.put('/Person')
				.send(data)
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(403);
				res.body.should.have.property("msg", "Permission denied");
				done();
			});
		});

		it('should update own record and return updated value', function(done){
			normalUser.name = randomstring.generate(8);
			request(sails.hooks.http.app)
				.put("/Person")
				.set('Authorization', 'Bearer '+ normalToken)
				.send(normalUser)
				.end(function(err, res){
					if(err) throw err;
					res.status.should.eql(200);
					res.body.should.have.property("name", normalUser.name);
					done();
				});
		});

		it('should not update other person record without authorization', function(done){
			data.name = randomstring.generate(8);
			request(sails.hooks.http.app)
				.put("/Person")
				.set('Authorization', 'Bearer '+ normalToken)
				.send(data)
				.end(function(err, res){
					if(err) throw err;
					res.status.should.eql(403);
					res.body.should.have.property("msg", "Permission denied");
					done();
				});
		});

		it('should update other person record and return updated value with Authorization', function(done){
			data.name = randomstring.generate(8);
			request(sails.hooks.http.app)
				.put("/Person")
				.set('Authorization', 'Bearer '+ adminToken)
				.send(data)
				.end(function(err, res){
					if(err) throw err;
					res.status.should.eql(200);
					res.body.should.have.property("name", data.name);
					done();
				});
		});		
	});

	describe('assignPermissionToPerson', function(){
		it('should not assign permission with insufficient permission', function(done){
			request(sails.hooks.http.app)
			.patch('/Person/assignPermission')
			.set('Authorization', 'Bearer '+normalToken)
			.send({"personid":data.id, "permissions":permissionsToAssign})
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(403);
				res.body.should.have.property("msg", "Permission denied");
				done();
			});
		});

		it('should assign permission with proper Authorization', function(done){
			request(sails.hooks.http.app)
			.patch('/Person/assignPermission')
			.set('Authorization', 'Bearer '+adminToken)
			.send({"personid":data.id, "permissions":permissionsToAssign})
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(200);
				res.body.should.have.property("permissions");
				res.body.permissions.length.should.be.aboveOrEqual(3);
				permissionLength = res.body.permissions.length;
				done();
			});
		});
	});

	describe('removePermissionFromPerson', function(){
		it('should not remove permission from person with insufficient permission', function(done){
			request(sails.hooks.http.app)
			.patch('/Person/removePermission')
			.set('Authorization', 'Bearer '+normalToken)
			.send({"personid":data.id, "permissions":permissionsToAssign})
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(403);
				res.body.should.have.property("msg", "Permission denied");
				done();
			});
		});

		it('should remove permission with proper Authorization', function(done){
			request(sails.hooks.http.app)
			.patch('/Person/removePermission')
			.set('Authorization', 'Bearer '+adminToken)
			.send({"personid":data.id, "permissions":permissionsToAssign})
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(200);
				res.body.should.have.property("permissions");
				res.body.permissions.length.should.be.eql(permissionLength-3);
				done();
			});
		});
	});

	describe('deletePerson', function(){
		it('should not delete person and return permission denied without Authorization token', function(done){
			request(sails.hooks.http.app)
			.delete('/Person/'+data.id)
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(403);
				res.body.should.have.property("msg", "Permission denied");
				done();
			});
		});

		it('should not delete other person and return permission denied with insufficient permission', function(done){
			request(sails.hooks.http.app)
			.delete('/Person/'+data.id)
			.set('Authorization', 'Bearer ' + normalToken)
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(403);
				res.body.should.have.property("msg", "Permission denied");
				done();
			});
		});

		it('should delete oneself with valid token', function(done){
			request(sails.hooks.http.app)
			.delete('/Person/'+normalUser.id)
			.set('Authorization', 'Bearer ' + normalToken)
			.end(function(err, res){
				if(err) throw err;

				res.status.should.eql(200);
				res.body[0].should.have.property("name", normalUser.name);
				done();
			});
		})

		it('should delete other person and return deleted record with proper Authorization', function(done){
			request(sails.hooks.http.app)
			.delete('/Person/'+data.id)
			.set('Authorization', 'Bearer '+ adminToken)
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(200);
				res.body[0].should.have.property("name", data.name);
				done();
			});
		});
	});
});