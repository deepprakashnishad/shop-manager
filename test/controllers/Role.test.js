var request = require('supertest');
var assert = require('assert');
var should = require('should');
var randomstring = require('randomstring');
describe("RoleController", function () {
	var user;
	let token;
	let data = {"name": randomstring.generate(8).toUpperCase()};

	before(function(){
		return new Promise(function(done){
			request(sails.hooks.http.app)
				.post("/UserLogin/login")
				.auth("0000000000", "admin")
				.send()
				.end(function(err, res){
					if(err) throw err;
					token = ***REMOVED***
					done();
				});
		});
	});
	describe('createRole', function(){
		it('should not create role and return permission denied', function(done){
			request(sails.hooks.http.app)
			.post('/Role')
				.send(data)
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(403);
				res.body.should.have.property("msg", "Permission denied");
				done();
			});
		});

		it('should create role and return role with id', function(done){
			request(sails.hooks.http.app)
				.post('/Role')
				.send(data)
				.set({Authorization: "Bearer "+token})
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(201);
				res.body.should.have.property("name", data.name);
				res.body.should.have.property("id");
				data.id = res.body.id;
				done();
			});
		});
	});

	describe('getRoleByQuery', function(){
		it('should get role with given name', function(done){
			request(sails.hooks.http.app)
			.get('/Role')
			.query({"name": data.name})
			.end(function(err, res){
				if(err) throw err;

				res.status.should.eql(200);
				res.body[0].should.have.property("name", data.name);
				done();
			});
		});

		it('should get list of roles', function(done){
			request(sails.hooks.http.app)
			.get('/Role')
			.end(function(err, res){
				if(err) throw err;

				res.status.should.eql(200);
				res.body.length.should.not.eql(0);
				done()
			});
		});
	});


	describe('updateRole', function(){
		it('should not update role and return permission denied', function(done){
			request(sails.hooks.http.app)
			.put('/Role')
				.send(data)
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(403);
				res.body.should.have.property("msg", "Permission denied");
				done();
			});
		});

		it('should update role and return updated value', function(done){
			data.name = randomstring.generate(6).toUpperCase();
			request(sails.hooks.http.app)
				.put("/Role")
				.set('Authorization', 'Bearer '+token)
				.send(data)
				.end(function(err, res){
					if(err) throw err;
					res.status.should.eql(200);
					res.body[0].should.have.property("name", data.name);
					done();
				});
		});
	});

	describe('deleteRole', function(){
		it('should not delete role and return permission denied', function(done){
			request(sails.hooks.http.app)
			.delete('/Role/'+data.id)
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(403);
				res.body.should.have.property("msg", "Permission denied");
				done();
			});
		});

		it('should delete role and return deleted record', function(done){
			request(sails.hooks.http.app)
			.delete('/Role/'+data.id)
			.set('Authorization', 'Bearer '+token)
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(200);
				res.body[0].should.have.property("name", data.name);
				done();
			});
		});
	});
});