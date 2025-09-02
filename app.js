// Dotenv is a zero-dependency module that loads environment variables from a .env file into process.env
if(process.env.NODE_ENV!="production"){
   require('dotenv').config();
}




const express=require("express");
const app=express();
const mongoose=require("mongoose");
const dbUrl="mongodb://127.0.0.1:27017/Resort";
// const dbUrl=process.env.ATLASDB_URL;





const ejsMate=require("ejs-mate");

const path=require("path")

const methodOverrride=require("method-override");
app.use(methodOverrride("_method"));

const ExpressError=require("./utils/ExpressError.js");

const Review=require("./Models/review.js");


//for server side validation
const {listingSchema,reviewSchema}=require("./schema.js");


//requiring express session
const session=require("express-session");

// const MongoStore = require('connect-mongo');//express session by default ek local storage use karta he isiliye we are using mongo session store
// const store=MongoStore.create({
//     mongoUrl:dbUrl,
//     crypto: {
//       secret: process.env.SECRET
//     },
//     touchAfter:24*3600
// })

// store.on("error",()=>{
//     console.log("Mongo session store");
// })
const sessionOptions={
    secret:process.env.SECRET,
    resave:false,
    saveUninitialized:true,
    cookie:{
        expires:Date.now()+7*24*60*60*1000,
        maxAge:7*24*60*60*1000,
        httpOnly:true
    }
};
app.use(session(sessionOptions));





//DataBase Part
main().then(()=>{
    console.log("Connected to DB");
   }).catch(err=>{
    console.log(err);
});

async function main(){
    await mongoose.connect(dbUrl);
}

//ejs setup
app.set("view engine","ejs");
app.set("views",path.join(__dirname,"views"));

//Humare form se url encoded data ko backend me parse karne ke liye
app.use(express.urlencoded({extended:true}));


//ejs mate-used for templating for fixed part on every page eg footer and navbar
app.engine('ejs', ejsMate);

//static files like css ,js ko use karne ke liye
app.use(express.static(path.join(__dirname,"/public")));



//authentication using passport
const passport=require("passport");
const LocalStrategy=require("passport-local");

const User=require("./Models/user.js");

app.use(passport.initialize());
app.use(passport.session());


// authenticate() Generates a function that is used in Passport's LocalStrategy
// serializeUser() Generates a function that is used by Passport to serialize users into the session
// deserializeUser() Generates a function that is used by Passport to deserialize users into the session

passport.use(new LocalStrategy(User.authenticate()));

// use static serialize and deserialize of model for passport session support
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());


//for flash messages which are like alerts but they appear only once and on refresh it does not appear
const flash=require("connect-flash");
app.use(flash());
app.use((req,res,next)=>{
    res.locals.success=req.flash("success");
    res.locals.error=req.flash("error");
    res.locals.currUser=req.user;
    next();
})


//routes

//We have used express -routers which helps in organising our code.it helps to make out code organise such that our files 
// does not become bloated 

//For Listings

const listingsRouter=require("./routes/listing.js");
app.use("/listings",listingsRouter);

//Reviews
const reviewsRouter=require("./routes/review.js");
app.use("/listings/:id/reviews",reviewsRouter);

//for users
const usersRouter=require("./routes/user.js");
app.use("/",usersRouter);




// //upper kisi route ke sath match nahi ho hum simply ispe bhej denge
app.use((req, res, next) => {
    next(new ExpressError(404, "Page not found"));
});



// koi bhi client side ke error the wo to form validation se solve ho jate he abb server side se error 
// handle karne ke liye hum error handler bana kar chizo ko karnege 
app.use((err,req,res,next)=>{
    let {statusCode=500,message="something went wrong"}=err;
    res.status(statusCode).render("error.ejs",{message});
    // res.status(statusCode).send(message);
})



app.listen(8080,()=>{
    console.log("Server is listening port 8080");
})