var request = require('supertest');
var assert = require('assert');
var should = require('should');
var randomstring = require('randomstring');
describe("BrandController", function () {
	var user;
	let token;
	let data = {
		"sname": "sname "+randomstring.generate(8).toUpperCase(),
		"lname": "lname "+randomstring.generate(8).toUpperCase(),
	};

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
	describe('createBrand', function(){
		it('should not create brand and return permission denied', function(done){
			request(sails.hooks.http.app)
			.post('/Brand')
				.send(data)
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(403);
				res.body.should.have.property("msg", "Permission denied");
				done();
			});
		});

		it('should create brand and return brand with id', function(done){
			request(sails.hooks.http.app)
				.post('/Brand')
				.send(data)
				.set({Authorization: "Bearer "+token})
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(201);
				res.body.should.have.property("sname", data.sname);
				res.body.should.have.property("lname", data.lname);
				res.body.should.have.property("id");
				data.id = res.body.id;
				done();
			});
		});
	});

	describe('getBrandByQuery', function(){
		it('should get brand with given name', function(done){
			request(sails.hooks.http.app)
			.get('/Brand')
			.query({"sname": data.sname})
			.end(function(err, res){
				if(err) throw err;

				res.status.should.eql(200);
				res.body[0].should.have.property("sname", data.sname);
				res.body[0].should.have.property("lname", data.lname);
				done();
			});
		});

		it('should get list of brands', function(done){
			request(sails.hooks.http.app)
			.get('/Brand')
			.end(function(err, res){
				if(err) throw err;

				res.status.should.eql(200);
				res.body.length.should.not.eql(0);
				done()
			});
		});
	});


	describe('updateBrand', function(){
		it('should not update brand and return permission denied', function(done){
			request(sails.hooks.http.app)
			.put('/Brand')
				.send(data)
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(403);
				res.body.should.have.property("msg", "Permission denied");
				done();
			});
		});

		it('should update brand and return updated value', function(done){
			data.name = randomstring.generate(6).toUpperCase();
			request(sails.hooks.http.app)
				.put("/Brand")
				.set('Authorization', 'Bearer '+token)
				.send(data)
				.end(function(err, res){
					if(err) throw err;
					res.status.should.eql(200);
					res.body.should.have.property("name", data.name);
					done();
				});
		});
	});

	describe('deleteBrand', function(){
		it('should not delete brand and return permission denied', function(done){
			request(sails.hooks.http.app)
			.delete('/Brand/'+data.id)
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(403);
				res.body.should.have.property("msg", "Permission denied");
				done();
			});
		});

		it('should delete brand and return deleted record', function(done){
			request(sails.hooks.http.app)
			.delete('/Brand/'+data.id)
			.set('Authorization', 'Bearer '+token)
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(200);
				res.body.should.have.property("name", data.name);
				done();
			});
		});
	});
});