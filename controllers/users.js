//controllers
const User=require("../Models/user.js");
//signUp
module.exports.rederSignupForm=(req,res)=>{
    res.render("users/signup.ejs");
}


//post request for signUp
// register(user, password, cb) Convenience method to register a new 
// user instance with a given password. Checks if username is unique
module.exports.signup=async(req,res)=>{
    try{
        let {username,email,password}=req.body;
        const newUser=new User({email,username});
        const registeredUser=await User.register(newUser,password);
//Passport's login method automatically establishes a login session.we invoke login to automatically login a user
//This function is primarily used when users sign up, during which req.login() can be invoked to automatically log in the newly registered user.
        req.login(registeredUser,(err)=>{
            if(err){
                return next(err);
            }
            console.log(registeredUser);
            req.flash("success","Welcome! to ResortWala");
            res.redirect("/listings");
        })
    }catch(err){
        req.flash("error",err.message);
        res.redirect("/signup");
    }
}



//login form
module.exports.renderLoginForm=(req,res)=>{
    res.render("users/login.ejs");
}


//login -post request
//passport.authenticate() ek esa middleware he jo hume authenticate karne madad karta he ki user pehle se humare database me he ya nahi 
module.exports.login=async(req,res)=>{
    req.flash("success","Welcome back to ResortWala!");
    let redirectUrl=res.locals.redirectUrl||"/listings";
    res.redirect(redirectUrl);
}

//logout 
module.exports.logout=(req,res,next)=>{
    //for logout we use functionality of passport
    req.logout((err)=>{
        if(err){
            return next(err);
        }
        req.flash("success","You are logged out!");
        res.redirect("/listings");
    })
}