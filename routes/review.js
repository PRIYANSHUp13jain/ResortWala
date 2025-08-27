const express=require("express");
const router=express.Router({mergeParams:true});

const Review=require("../Models/review.js");
const Listing=require("../Models/listing.js");

const wrapAsync=require("../utils/wrapAsync.js");

const {validateReview,isLoggedIn,isReviewAuthor}=require("../middleware.js");


//controller
const reviewController=require("../controllers/review.js");

//routes for review
//Post request jisse hum  review ko add kar sake
router.post("/",isLoggedIn,validateReview,wrapAsync(reviewController.createReview));


//delete route for reviews
router.delete("/:reviewId",isLoggedIn,isReviewAuthor,wrapAsync(reviewController.destroyReview));


module.exports=router;