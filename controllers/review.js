//controller for review

const Review=require("../Models/review.js");
const Listing=require("../Models/listing.js");

//Post request jisse hum  review ko add kar sake
module.exports.createReview=async(req,res)=>{
    let listing=await Listing.findById(req.params.id);
    let newReview=new Review(req.body.review);
    newReview.author=req.user._id;
    listing.reviews.push(newReview);
    await newReview.save();
    await listing.save();
    req.flash("success","New Review created!");
    res.redirect(`/listings/${listing._id}`);
}


//delete route for reviews
module.exports.destroyReview=async(req,res)=>{
    let {id,reviewId}=req.params;
    await Review.findByIdAndDelete(reviewId);
    //hume listings se bhi uss review ko delete karna hoga
    
    await Listing.findByIdAndUpdate(id,{$pull:{reviews:reviewId}});
    req.flash("success","Review deleted successfully!");
    res.redirect(`/listings/${id}`);
}