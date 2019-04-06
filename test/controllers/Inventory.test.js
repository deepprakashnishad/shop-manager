var request = require('supertest');
var assert = require('assert');
var should = require('should');
var randomstring = require('randomstring');
describe("InventoryController", function () {
	var user;
	let token;
	const VARIANT_QTY_1=3;
	let data = {
		variants:[],
		qty:0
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
				data.variants.push({"id":variant1.id, "qty":VARIANT_QTY_1});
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

	describe('createInventory', function(){
		it('should not create inventory and return permission denied', function(done){
			request(sails.hooks.http.app)
			.post('/Inventory')
				.send(data)
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(403);
				res.body.should.have.property("msg", "Permission denied");
				done();
			});
		});

		it('should create inventory and return inventory with id', function(done){
			request(sails.hooks.http.app)
				.post('/Inventory')
				.send(data)
				.set({Authorization: "Bearer "+token})
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(201);
				res.body.should.have.property("id", `${data.store}_${data.product}`);
				res.body.should.have.property("store", `${data.store}`);
				res.body.should.have.property("product", `${data.product}`);
				res.body.should.have.property("qty", VARIANT_QTY_1);
				data.id = res.body.id;
				done();
			});
		});
	});

	describe('getInventoryByQuery', function(){
		it('should get inventory with given store id and product id', function(done){
			request(sails.hooks.http.app)
			.get(`/Inventory`)
			.query({store:data.store,product:data.product})
			.end(function(err, res){
				if(err) throw err;

				res.status.should.eql(200);
				res.body[0].should.have.property("store", data.store);
				res.body[0].should.have.property("product", data.product);
				res.body[0].qty.should.eql(VARIANT_QTY_1);
				done();
			});
		});

		it('should get list of inventories', function(done){
			request(sails.hooks.http.app)
			.get('/Inventory')
			.end(function(err, res){
				if(err) throw err;

				res.status.should.eql(200);
				res.body.length.should.not.eql(0);
				done()
			});
		});
	});


	describe('updateInventory', function(){
		it('should not update inventory and return permission denied', function(done){
			request(sails.hooks.http.app)
			.put('/Inventory')
				.send(data)
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(403);
				res.body.should.have.property("msg", "Permission denied");
				done();
			});
		});

		it('should update inventory and return updated value', function(done){
			data.qty = VARIANT_QTY_1+2;
			request(sails.hooks.http.app)
				.put("/Inventory")
				.set('Authorization', 'Bearer '+token)
				.send(data)
				.end(function(err, res){
					if(err) throw err;
					res.status.should.eql(200);
					res.body[0].qty.should.eql(VARIANT_QTY_1+2);
					done();
				});
		});
	});

	describe('deleteInventory', function(){
		it('should not delete inventory and return permission denied', function(done){
			request(sails.hooks.http.app)
			.delete(`/Inventory/${data.store}/${data.product}`)
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(403);
				res.body.should.have.property("msg", "Permission denied");
				done();
			});
		});

		it('should delete inventory and return deleted record', function(done){
			request(sails.hooks.http.app)
			.delete(`/Inventory/${data.store}/${data.product}`)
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