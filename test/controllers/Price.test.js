var request = require('supertest');
var assert = require('assert');
var should = require('should');
var randomstring = require('randomstring');
describe("PriceController", function () {
	var user;
	let token;
	let VARIANT_PRICE_DETAIL={
        price:1100,
        sale:{salePrice:950, saleEndDate:"2050-12-31 23:59:59"}
    };
	let data = {
			variants:[],
			price_detail:{
		        price:1100,
		        sale:{salePrice:950, saleEndDate:"2050-12-31 23:59:59"
		    }
		}
	};

	let variant1 = {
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
			.get('/Store')
			.end(function(err, res){
				if(err) throw err;
				data.store = res.body[0].id;
				done();
			});
		});
	});

	before(function(){
		return new Promise(function(done){
			request(sails.hooks.http.app)
			.get('/Product')
			.end(function(err, res){
				if(err) throw err;
				data.product = res.body[0].id;
				done();
			});
		});
	});	

	before(function(){
		return new Promise(function(done){
			request(sails.hooks.http.app)
				.post('/Variant')
				.send(variant1)
				.set({Authorization: "Bearer "+token})
			.end(function(err, res){
				if(err) throw err;
				variant1.id = res.body.id;
				data.variants.push({"id":variant1.id, "price_detail":VARIANT_PRICE_DETAIL});
				request(sails.hooks.http.app)
				.patch('/Product/assignVariants')
				.set('Authorization', 'Bearer '+token)
				.send({"id":data.product, "variations":[variant1]})
				.end(function(err, res){
					if(err) throw err;

					done();
				});
			});
		});
	});

	after(function(){
		return new Promise(function(done){
			request(sails.hooks.http.app)
			.delete(`/Variant/${variant1.id}`)
			.set('Authorization', 'Bearer '+token)
			.end(function(err, res){
				if(err) throw err;
				done();
			});
		});
	});		

	describe('createPrice', function(){
		it('should not create price and return permission denied', function(done){
			request(sails.hooks.http.app)
			.post('/Price')
				.send(data)
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(403);
				res.body.should.have.property("msg", "Permission denied");
				done();
			});
		});

		it('should create price and return price with id', function(done){
			request(sails.hooks.http.app)
				.post('/Price')
				.send(data)
				.set({Authorization: "Bearer "+token})
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(201);
				res.body.should.have.property("id", `${data.store}_${data.product}`);
				res.body.should.have.property("store", `${data.store}`);
				res.body.should.have.property("product", `${data.product}`);
				res.body.should.have.property("price_detail");
				res.body.variants[0].price_detail.price.should.eql(1100);
				data.id = res.body.id;
				done();
			});
		});
	});

	describe('getPriceByQuery', function(){
		it('should get price with given store id and product id', function(done){
			request(sails.hooks.http.app)
			.get(`/Price`)
			.query({store:data.store,product:data.product})
			.end(function(err, res){
				if(err) throw err;

				res.status.should.eql(200);
				res.body[0].should.have.property("store", data.store);
				res.body[0].should.have.property("product", data.product);
				res.body[0].variants[0].price_detail.price.should.eql(1100);
				done();
			});
		});

		it('should get list of prices', function(done){
			request(sails.hooks.http.app)
			.get('/Price')
			.end(function(err, res){
				if(err) throw err;

				res.status.should.eql(200);
				res.body.length.should.not.eql(0);
				done()
			});
		});
	});


	describe('updatePrice', function(){
		it('should not update price and return permission denied', function(done){
			request(sails.hooks.http.app)
			.put('/Price')
				.send(data)
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(403);
				res.body.should.have.property("msg", "Permission denied");
				done();
			});
		});

		it('should update price and return updated value', function(done){
			data.price = 1200;
			request(sails.hooks.http.app)
				.put("/Price")
				.set('Authorization', 'Bearer '+token)
				.send(data)
				.end(function(err, res){
					if(err) throw err;
					res.status.should.eql(200);
					res.body.price.should.eql(1200);
					done();
				});
		});
	});

	describe('deletePrice', function(){
		it('should not delete price and return permission denied', function(done){
			request(sails.hooks.http.app)
			.delete(`/Price/${data.store}/${data.product}`)
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(403);
				res.body.should.have.property("msg", "Permission denied");
				done();
			});
		});

		it('should delete price and return deleted record', function(done){
			request(sails.hooks.http.app)
			.delete(`/Price/${data.store}/${data.product}`)
			.set('Authorization', 'Bearer '+token)
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(200);
				res.body.id.should.eql(data.id);
				done();
			});
		});
	});
});