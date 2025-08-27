const express=require("express");
const router=express.Router();

const Listing=require("../Models/listing.js");
const wrapAsync=require("../utils/wrapAsync.js");

//middleware for checking if the user is authenticated
const {isLoggedIn,isOwner,validateListing}=require("../middleware.js");

//controllers
const listingController=require("../controllers/listings.js");


//Multer is used to parse multipart/form data from form
const multer=require("multer");
const { cloudinary, upload } = require("../cloudConfig.js");


//router.route()=>A way to group together routes with different verbs but same path
//sabhi listing dekhne ke liye->index route
//create 
router.route("/")
    .get(wrapAsync(listingController.index))
    .post(isLoggedIn,validateListing,upload.single("listing[image]"),wrapAsync(listingController.createListing))


//new route
router.get("/new",isLoggedIn,listingController.renderNewForm);


//individual listing dekhne ke liye-show route
//update route
//delete route
router.route("/:id")
      .get(wrapAsync(listingController.showListing))
      .put(isLoggedIn,isOwner,upload.single("listing[image]"),validateListing,wrapAsync(listingController.updateListing))
      .delete(isLoggedIn,isOwner,wrapAsync(listingController.destroyListing))



//edit route
router.get("/:id/edit",isLoggedIn,isOwner,wrapAsync(listingController.renderEditForm));

module.exports=router;