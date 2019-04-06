var request = require('supertest');
var assert = require('assert');
var should = require('should');
var randomstring = require('randomstring');
describe("FacetController", function () {
	var user;
	let token;
	let data = {
		"title": "title "+randomstring.generate(8).toUpperCase(),
		"valueType": "Enumeration",
		"values":[randomstring.generate(8).toUpperCase(), randomstring.generate(8).toUpperCase(), randomstring.generate(8).toUpperCase()]
	};

	let facet1 = {
		"title": "title "+randomstring.generate(8).toUpperCase()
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



	describe('createFacet', function(){
		it('should not create facet and return permission denied', function(done){
			request(sails.hooks.http.app)
			.post('/Facet')
				.send(data)
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(403);
				res.body.should.have.property("msg", "Permission denied");
				done();
			});
		});

		it('should create facet and return facet with id', function(done){
			request(sails.hooks.http.app)
				.post('/Facet')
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

		it('should create facet and return facet with id', function(done){
			request(sails.hooks.http.app)
				.post('/Facet')
				.send(facet1)
				.set({Authorization: "Bearer "+token})
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(201);
				res.body.should.have.property("title", facet1.title);
				res.body.should.have.property("id");
				data.id = res.body.id;
				done();
			});
		});
	});

	describe('getFacetByQuery', function(){
		it('should get facet with given name', function(done){
			request(sails.hooks.http.app)
			.get('/Facet')
			.query({"title": data.title})
			.end(function(err, res){
				if(err) throw err;

				res.status.should.eql(200);
				res.body[0].should.have.property("title", data.title);
				done();
			});
		});

		it('should get list of facets', function(done){
			request(sails.hooks.http.app)
			.get('/Facet')
			.end(function(err, res){
				if(err) throw err;

				res.status.should.eql(200);
				res.body.length.should.not.eql(0);
				done()
			});
		});
	});


	describe('updateFacet', function(){
		it('should not update facet and return permission denied', function(done){
			request(sails.hooks.http.app)
			.put('/Facet')
				.send(data)
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(403);
				res.body.should.have.property("msg", "Permission denied");
				done();
			});
		});

		it('should update facet and return updated value', function(done){
			data.title = randomstring.generate(6).toUpperCase();
			request(sails.hooks.http.app)
				.put("/Facet")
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

	describe('deleteFacet', function(){
		it('should not delete facet and return permission denied', function(done){
			request(sails.hooks.http.app)
			.delete('/Facet/'+data.id)
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(403);
				res.body.should.have.property("msg", "Permission denied");
				done();
			});
		});

		it('should delete facet and return deleted record', function(done){
			request(sails.hooks.http.app)
			.delete('/Facet/'+data.id)
			.set('Authorization', 'Bearer '+token)
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(200);
				res.body.should.have.property("title", data.title);
				done();
			});
		});
	});
});