var request = require('supertest');
var assert = require('assert');
var should = require('should');
var randomstring = require('randomstring');
describe("AddressController", function () {
	let adminToken, normalToken;
	let user = {
		"name": "mName"+randomstring.generate(4)+" "+randomstring.generate(4),
						"mobile": randomstring.generate({length: 10, charset: 'numeric'}),
						"email": randomstring.generate(10)+"@gmail.com",
						"password":"pass"};
	let data = {
		"recipientName": randomstring.generate(8).toUpperCase(),
		"addressLine1": "Lane 1"+randomstring.generate(5),
		"addressLine2": "Lane 2"+randomstring.generate(5),
		"colony": randomstring.generate(5) + " Colony",
		"contact": [
			randomstring.generate({length: 10, charset: 'numeric'}),
			randomstring.generate({length: 10, charset: 'numeric'}),
			randomstring.generate({length: 10, charset: 'numeric'})
		],
		"areaname":randomstring.generate({length: 6, charset: 'numeric'}),
		"pincode": randomstring.generate({length: 6, charset: 'numeric'}),
		"city": "Allahabad",
		"state": "UP",
		"country": "India"
	};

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
				.send(user)
				.end(function(err, res){
					if(err) throw err;		
					normalToken = ***REMOVED***
					delete res.body.success;
					delete res.body.msg
					user = res.body;
					data.person = user.id;
					done();
				});
		});
	});

	after(function(){
		return new Promise(function(done){
			request(sails.hooks.http.app)
				.delete(`/UserLogin/${user.id}`)
				.end(function(err, res){
					if(err) throw err;		
					normalToken = ***REMOVED***
					delete res.body.success;
					delete res.body.msg
					user = res.body;
					done();
				});
		});
	});

	describe('createAddress', function(){
		it('should not create address and return permission denied', function(done){
			request(sails.hooks.http.app)
			.post('/Address')
			.send(data)
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(403);
				res.body.should.have.property("msg", "Permission denied");
				done();
			});
		});

		it('should create address and return address with id', function(done){
			request(sails.hooks.http.app)
				.post('/Address')
				.send(data)
				.set({Authorization: "Bearer "+normalToken})
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(201);
				res.body.should.have.property("recipientName", data.recipientName);
				res.body.should.have.property("id");
				data.id = res.body.id;
				done();
			});
		});
	});

	describe('getAddress', function(){
		it('should get list of addresss', function(done){
			request(sails.hooks.http.app)
			.get('/Address')
			.set('Authorization', 'Bearer '+normalToken)
			.end(function(err, res){
				if(err) throw err;

				res.status.should.eql(200);
				res.body.length.should.not.eql(0);
				done()
			});
		});
	});


	describe('updateAddress', function(){
		it('should not update address and return permission denied', function(done){
			request(sails.hooks.http.app)
			.put('/Address')
				.send(data)
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(403);
				res.body.should.have.property("msg", "Permission denied");
				done();
			});
		});

		it('should not update address and return permission denied', function(done){
			request(sails.hooks.http.app)
			.put('/Address')
			.set('Authorization', 'Bearer '+adminToken)
			.send(data)
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(403);
				res.body.should.have.property("msg", "Permission denied");
				done();
			});
		});

		it('should update address and return updated value', function(done){
			data.recipientName = randomstring.generate(6).toUpperCase();
			request(sails.hooks.http.app)
				.put("/Address")
				.set('Authorization', 'Bearer '+normalToken)
				.send(data)
				.end(function(err, res){
					if(err) throw err;
					res.status.should.eql(200);
					res.body[0].should.have.property("recipientName", data.recipientName);
					done();
				});
		});
	});

	describe('deleteAddress', function(){
		it('should not delete address and return permission denied', function(done){
			request(sails.hooks.http.app)
			.delete('/Address/'+data.id)
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(403);
				res.body.should.have.property("msg", "Permission denied");
				done();
			});
		});

		it('should delete address and return deleted record', function(done){
			request(sails.hooks.http.app)
			.delete('/Address/'+data.id)
			.set('Authorization', 'Bearer '+normalToken)
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(202);
				res.body.should.have.property("recipientName", data.recipientName);
				done();
			});
		});
	});
});