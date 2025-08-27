//function is made for validation on server side for forms of new and edit

//for server side validation
const {listingSchema,reviewSchema}=require("./schema.js");

const ExpressError=require("./utils/ExpressError.js");

module.exports.validateListing=(req,res,next)=>{
    let result=listingSchema.validate(req.body);
    let {error}=result;
    if(error){
        let errMsg=error.details.map((el)=>{
            return el.message;
        }).join(",");
        throw new ExpressError(400,errMsg);
    }else{
        next();
    }
}



//function is made for validation on server side for form of review
module.exports.validateReview=(req,res,next)=>{
    let {error}=reviewSchema.validate(req.body);
    if(error){
        let errMsg=error.details.map((el)=>el.message).join(",");
        throw new ExpressError(400,errMsg); 
    }else{
        next();
    }
};

module.exports.isLoggedIn = (req, res, next) => {
    if (!req.isAuthenticated()) {
        req.flash("error", "You Must Be Logged In!");

        let redirectUrl = req.originalUrl;

        // if the url has _method=PUT or _method=DELETE → redirect to parent listing
        if (redirectUrl.includes("_method=PUT") || redirectUrl.includes("_method=DELETE")) {
            const listingId = redirectUrl.split("/")[2]; 
            redirectUrl = `/listings/${listingId}`;
        }

        req.session.redirectUrl = redirectUrl;
        return res.redirect("/login");
    }
    next();
};



 //agar user logged in nahi he to,hum use /login par to redirect kar denge lekin usse pehle wo jis link par jana chahta tha use hum store kar denge
 module.exports.saveRedirectUrl=(req,res,next)=>{
   if(req.session.redirectUrl){
      res.locals.redirectUrl=req.session.redirectUrl;
   }
   next();
 }



 //middleWare for authorization 
 const Listing=require("./Models/listing.js");

 module.exports.isOwner=async (req,res,next)=>{
   let {id}=req.params;
   let listing=await Listing.findById(id);
    //authorization
   if(!((listing.owner).equals(res.locals.currUser._id))){
      req.flash("error","You are not the owner of this Listing");
      return res.redirect(`/listings/${id}`);
    }
    next();
 }

//To check authorization for review
const Review=require("./Models/review.js");
module.exports.isReviewAuthor=async (req,res,next)=>{
   let {id,reviewId}=req.params;
   let review=await Review.findById(reviewId);
    //authorization
   if(!((review.author).equals(res.locals.currUser._id))){
      req.flash("error","You are not author of this review");
      return res.redirect(`/listings/${id}`);
    }
    next();
 }