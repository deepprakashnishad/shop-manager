var request = require('supertest');
var assert = require('assert');
var should = require('should');
var randomstring = require('randomstring');
describe("StoreController", function () {
	var user;
	let token;
	let data = {
		"storeId": randomstring.generate(8).toUpperCase(),
		"title": "Store "+randomstring.generate(8)
	};

	before(function(){
		return new Promise(function(done){
			request(sails.hooks.http.app)
				.post("/UserLogin/login")
				.auth("0000000000", "admin")
				.send()
				.end(function(err, res){
					if(err) throw err;
					data.person = res.body.id;
					token = ***REMOVED***
					done();
				});
		});
	});

	before(function(){
		return new Promise(function(done){
			request(sails.hooks.http.app)
				.get("/Address")
				.set({Authorization: "Bearer "+token})
				.end(function(err, res){
					if(err) throw err;
					data.address = res.body[0];
					data.location = res.body[0].location;
					done();
				});
		});
	});

	describe('createStore', function(){
		it('should not create store and return permission denied', function(done){
			request(sails.hooks.http.app)
			.post('/Store')
				.send(data)
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(403);
				res.body.should.have.property("msg", "Permission denied");
				done();
			});
		});

		it('should create store and return store with id', function(done){
			request(sails.hooks.http.app)
				.post('/Store')
				.send(data)
				.set({Authorization: "Bearer "+token})
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(201);
				res.body.should.have.property("title", data.title);
				res.body.should.have.property("id");
				data.id = res.body.id;
				done();
			});
		});
	});

	describe('getStoreByQuery', function(){
		it('should get store with given name', function(done){
			request(sails.hooks.http.app)
			.get('/Store')
			.query({"title": data.title})
			.end(function(err, res){
				if(err) throw err;

				res.status.should.eql(200);
				res.body[0].should.have.property("title", data.title);
				done();
			});
		});

		it('should get list of stores', function(done){
			request(sails.hooks.http.app)
			.get('/Store')
			.end(function(err, res){
				if(err) throw err;

				res.status.should.eql(200);
				res.body.length.should.not.eql(0);
				done()
			});
		});
	});


	describe('updateStore', function(){
		it('should not update store and return permission denied', function(done){
			request(sails.hooks.http.app)
			.put('/Store')
				.send(data)
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(403);
				res.body.should.have.property("msg", "Permission denied");
				done();
			});
		});

		it('should update store and return updated value', function(done){
			data.title = randomstring.generate(6).toUpperCase();
			request(sails.hooks.http.app)
				.put("/Store")
				.set('Authorization', 'Bearer '+token)
				.send(data)
				.end(function(err, res){
					if(err) throw err;
					res.status.should.eql(200);
					res.body.should.have.property("title", data.title);
					done();
				});
		});
	});

	describe('deleteStore', function(){
		it('should not delete store and return permission denied', function(done){
			request(sails.hooks.http.app)
			.delete('/Store/'+data.id)
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(403);
				res.body.should.have.property("msg", "Permission denied");
				done();
			});
		});

		it('should delete store and return deleted record', function(done){
			request(sails.hooks.http.app)
			.delete('/Store/'+data.id)
			.set('Authorization', 'Bearer '+token)
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(202);
				res.body.should.have.property("title", data.title);
				done();
			});
		});
	});
});