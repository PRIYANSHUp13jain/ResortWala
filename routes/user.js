const express=require("express");
const router=express.Router();
const User=require("../Models/user.js");
const wrapAsync=require("../utils/wrapAsync.js");
const passport =require("passport");
const {saveRedirectUrl}=require("../middleware.js");


//controllers
const userController=require("../controllers/users.js");


//router.route()=>A way to group together routes with different verbs but same path


//1)signUp
//2)post request for signUp
// register(user, password, callback) Convenience method to register a new 
// user instance with a given password. Checks if username is unique
router.route("/signup")
      .get(userController.rederSignupForm)
      .post(wrapAsync(userController.signup))


//1)login form
//2)login -post request
//passport.authenticate() ek esa middleware he jo hume authenticate karne madad karta he ki user pehle se humare database me he ya nahi 
router.route("/login")
      .get(userController.renderLoginForm)
      .post(saveRedirectUrl,passport.authenticate("local",{failureRedirect:"/login",failureFlash:true}),userController.login);

//logout 
router.get("/logout",userController.logout);

module.exports=router;