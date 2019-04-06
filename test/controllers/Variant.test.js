var request = require('supertest');
var assert = require('assert');
var should = require('should');
var randomstring = require('randomstring');
describe("VariantController", function () {
	var user;
	let token;
	let data = {
	    "name": "Width:Medium,Color:Ivory,Shoe Size:6.5",
	    "lname": "width:medium,color:ivory,shoe size:6.5",
	    "altIds": {
	        "upc": "632576103580"
	    },
	    "assets": {
	        "imgs": [
	            {
	                "width": "1900",
	                "height": "1900",
	                "src": "http://c.shld.net/rpx/i/s/i/spin/image/spin_prod_945348512"
	            },
	            {
	                "width": "1900",
	                "height": "1900",
	                "src": "http://c.shld.net/rpx/i/s/i/spin/image/spin_prod_945348612"
	            }
	        ]
	    },
	    "attrs": [
	        {
	            "name": "Width",
	            "value": "Medium"
	        },
	        {
	            "name": "Color",
	            "family": "White",
	            "value": "Ivory"
	        },
	        {
	            "name": "6.5",
	            "value": "6.5"
	        }
	    ]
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

	before(function(){
		return new Promise(function(done){
			request(sails.hooks.http.app)
			.get(`/Product`)
			.end(function(err, res){
				if(err) throw err;
				data.product = res.body[0].id;
				done();
			});
		});
	});	

	describe('createVariant', function(){
		it('should not create variant and return permission denied', function(done){
			request(sails.hooks.http.app)
			.post('/Variant')
				.send(data)
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(403);
				res.body.should.have.property("msg", "Permission denied");
				done();
			});
		});

		it('should create variant and return variant with id', function(done){
			request(sails.hooks.http.app)
				.post('/Variant')
				.send(data)
				.set({Authorization: "Bearer "+token})
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(201);
				res.body.should.have.property("name", data.name);
				res.body.should.have.property("lname", data.lname);
				res.body.should.have.property("id");
				data.id = res.body.id;
				done();
			});
		});
	});

	describe('Fetch Variant(s)', function(){
		it('should get variant with given variant id', function(done){
			request(sails.hooks.http.app)
			.get(`/VariantById/${data.id}`)
			.end(function(err, res){
				if(err) throw err;

				res.status.should.eql(200);
				res.body.should.have.property("name", data.name);
				res.body.should.have.property("lname", data.lname);
				done();
			});
		});

		it('should get list of variants for given product id', function(done){
			request(sails.hooks.http.app)
			.get(`/VariantsByProduct/${data.product}`)
			.end(function(err, res){
				if(err) throw err;

				res.status.should.eql(200);
				res.body.length.should.not.eql(0);
				done()
			});
		});
	});


	describe('updateVariant', function(){
		it('should not update variant and return permission denied', function(done){
			request(sails.hooks.http.app)
			.put('/Variant')
				.send(data)
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(403);
				res.body.should.have.property("msg", "Permission denied");
				done();
			});
		});

		it('should update variant and return updated value', function(done){
			data.name = randomstring.generate(6).toUpperCase();
			request(sails.hooks.http.app)
				.put("/Variant")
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

	describe('deleteVariant', function(){
		it('should not delete variant and return permission denied', function(done){
			request(sails.hooks.http.app)
			.delete('/Variant/'+data.id)
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(403);
				res.body.should.have.property("msg", "Permission denied");
				done();
			});
		});

		it('should delete variant and return deleted record', function(done){
			request(sails.hooks.http.app)
			.delete('/Variant/'+data.id)
			.set('Authorization', 'Bearer '+token)
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(202);
				res.body.should.have.property("name", data.name);
				done();
			});
		});
	});
});