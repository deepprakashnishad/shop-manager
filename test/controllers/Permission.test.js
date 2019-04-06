var request = require('supertest');
var assert = require('assert');
var should = require('should');
var randomstring = require('randomstring');
describe("PermissionController", function () {
	var user;
	let token;
	let data = {"permission": randomstring.generate(8).toUpperCase()};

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
	describe('createPermission', function(){
		it('should not create permission and return permission denied', function(done){
			request(sails.hooks.http.app)
			.post('/Permission')
				.send(data)
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(403);
				res.body.should.have.property("msg", "Permission denied");
				done();
			});
		});

		it('should create permission and return permission with id', function(done){
			request(sails.hooks.http.app)
				.post('/Permission')
				.send(data)
				.set({Authorization: "Bearer "+token})
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(201);
				res.body.should.have.property("permission", data.permission);
				res.body.should.have.property("id");
				data.id = res.body.id;
				done();
			});
		});
	});

	describe('getPermissionByQuery', function(){
		it('should get permission with given permission', function(done){
			request(sails.hooks.http.app)
			.get('/Permission')
			.query({"permission": data.permission})
			.end(function(err, res){
				if(err) throw err;

				res.status.should.eql(200);
				res.body[0].should.have.property("permission", data.permission);
				done();
			});
		});

		it('should get list of permissions', function(done){
			request(sails.hooks.http.app)
			.get('/Permission')
			.end(function(err, res){
				if(err) throw err;

				res.status.should.eql(200);
				res.body.length.should.not.eql(0);
				done()
			});
		});
	});


	describe('updatePermission', function(){
		it('should not update permission and return permission denied', function(done){
			request(sails.hooks.http.app)
			.put('/Permission')
				.send(data)
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(403);
				res.body.should.have.property("msg", "Permission denied");
				done();
			});
		});

		it('should update permission and return updated value', function(done){
			data.permission = randomstring.generate(6).toUpperCase();
			request(sails.hooks.http.app)
				.put("/Permission")
				.set('Authorization', 'Bearer '+token)
				.send(data)
				.end(function(err, res){
					if(err) throw err;
					res.status.should.eql(200);
					res.body[0].should.have.property("permission", data.permission);
					done();
				});
		});
	});

	describe('deletePermission', function(){
		it('should not delete permission and return permission denied', function(done){
			request(sails.hooks.http.app)
			.delete('/Permission/'+data.id)
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(403);
				res.body.should.have.property("msg", "Permission denied");
				done();
			});
		});

		it('should delete permission and return deleted record', function(done){
			request(sails.hooks.http.app)
			.delete('/Permission/'+data.id)
			.set('Authorization', 'Bearer '+token)
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(200);
				res.body[0].should.have.property("permission", data.permission);
				done();
			});
		});
	});
});