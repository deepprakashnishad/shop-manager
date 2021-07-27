/**
 * Custom configuration
 * (sails.config.custom)
 *
 * One-off settings specific to your application.
 *
 * For more information on custom configuration, visit:
 * https://sailsjs.com/config/custom
 */

module.exports.custom = {

  /***************************************************************************
  *                                                                          *
  * Any other custom config this Sails app should use during development.    *
  *                                                                          *
  ***************************************************************************/
  // mailgunDomain: 'transactional-mail.example.com',
  // mailgunSecret: '***REMOVED***',
  // stripeSecret: '***REMOVED***',
  // …
  baseurl: 'http://localhost:1337',
  enableActivityLog: true,

  FIREBASE_CREDENTIAL: {
    "type": "service_account",
    "project_id": "fir-erp-944d6",
    "private_key_id": "***REMOVED***",
    "private_key": "***REMOVED***",
    "client_email": "firebase-adminsdk-burcu@fir-erp-944d6.iam.gserviceaccount.com",
    "client_id": "106893142998045827566",
    "auth_uri": "https://accounts.google.com/o/oauth2/auth",
    "token_uri": "https://oauth2.googleapis.com/token",
    "auth_provider_x509_cert_url": "https://www.googleapis.com/oauth2/v1/certs",
    "client_x509_cert_url": "https://www.googleapis.com/robot/v1/metadata/x509/firebase-adminsdk-burcu%40fir-erp-944d6.iam.gserviceaccount.com"
  },

  ORDER_VALIDITY_TIME: 604800, // 7 days in seconds

  MIN_ORDER_FREE_DELIVERY: 500,
  DELIVERY_CHARGE: 100,

  PAYTM: {
    merchantId: "PvIEXq67462511961659",
    merchantKey: "***REMOVED***",
    websiteName: "WEBSTAGING",
    hostname: "https://securegw-stage.paytm.in"
  },

    //Deep test mode
  /*RAZORPAY: {
    keyId: "***REMOVED***",
    keySecret: "***REMOVED***",
    url: {
      createOrder: "https://api.razorpay.com/v1/orders",
      capture: "https://api.razorpay.com/v1/payments/:payment_id/capture",
      fetchPaymentsByOrderId: "https://api.razorpay.com/v1/orders/:order_id/payments"
    }
  }*/
    // Everything satvik test mode
  RAZORPAY: {
    keyId: "***REMOVED***",
    keySecret: "***REMOVED***",
    url: {
      createOrder: "https://api.razorpay.com/v1/orders",
      capture: "https://api.razorpay.com/v1/payments/:payment_id/capture",
      paymentStatus: "https://api.razorpay.com/v1/payments/:payment_id",
      fetchPaymentsByOrderId: "https://api.razorpay.com/v1/orders/:order_id/payments"
    }
  }
};
