var request = require('supertest');
var assert = require('assert');
var should = require('should');
var randomstring = require('randomstring');
describe("UserLoginController", function () {
	var user;
	describe('createUser', function(){
		let data = {"name": "mName"+randomstring.generate(4)+" "+randomstring.generate(4),
						"mobile": randomstring.generate({length: 10, charset: 'numeric'}),
						"email": randomstring.generate(10)+"@gmail.com",
						"password":"pass"
			};
		it('should create user and return success with token', function(done){
			request(sails.hooks.http.app)
				.post('/UserLogin')
				.send(data)
			.end(function(err, res){
				if(err) throw err;
				res.status.should.eql(201);
				res.body.should.have.property("token");
				done();
			});
		});

		it('should login and return token with valid username and password', function(done){
			request(sails.hooks.http.app)
				.post("/UserLogin/login")
				.auth(data.mobile, data.password)
				.send()
				.end(function(err, res){
					if(err) throw err;
					res.status.should.eql(200);
					res.body.should.have.property("token");
					done();
				});
		});

		/*it('should update user and return success', function(){
			
		});

		it('should delete user and return success', function(){
			request(sails.hooks.http.app)
			.delete('UserLogin')
			.end(function(err, res){

			});
		});*/
	});

	/*describe('delete', function(){
		it('should delete service and return success', function(done){
			request(sails.hooks.http.app)
				.delete('/Service/')
				.send({displayTitle: "TestService", displayTitle:"TestService"})
				.expect(200, done);
		});

		it('service is present in database', function(){
			request(sails.hooks.http.app)
				.get('/Service')
				.then(function(res){
					assert(200, res.status);
				});
		});
	});	*/
});