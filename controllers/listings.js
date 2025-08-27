//controller is a part of MVC design it converts our code into more readable form.Basically in all files of routes folder we
//cut the callbacks and stores in our controller,the aim is simple to make our code more readable and modular
//MVC(M(models)->database,V(views)->frontend,C(controllers)->Backend)

const Listing=require("../Models/listing.js");

//sabhi listing dekhne ke liye (index route)
module.exports.index=async (req,res)=>{
    const allListings=await Listing.find({});
    res.render("listings/index.ejs",{allListings});
};

//new route
module.exports.renderNewForm=(req,res)=>{
    res.render("listings/new.ejs");
}


//individual listing dekhne ke liye-show route
module.exports.showListing=async (req,res)=>{
    let {id}=req.params;
    //Hum chahte he ki har listing ke sath  
    // 1) jitne bhi reviews array me review he wo populate hoJaye aur sath me har review ka author bhi populate hoJaye=>.populate({path:"reviews",populate:{path:"author"}})
    // 2)listing ka owner bhi populate hokar jaye =>.populate("owner")
    const listing=await Listing.findById(id).populate({path:"reviews",populate:{path:"author"}}).populate("owner");
    if(!listing){
        req.flash("error","Listing you requested does not exist!");
        res.redirect("/listings");
    }else{
        res.render("listings/show.ejs",{listing});
    }
}





//create 
//Map functionality taken help from claude.ai

const { cloudinary } = require("../cloudConfig.js");
const { Readable } = require("stream");
// Add this line at the top with other requires
const NodeGeocoder = require('node-geocoder');
const options = {
  provider: 'openstreetmap',
  httpAdapter: 'https',
  formatter: null
};
const geocoder = NodeGeocoder(options);

module.exports.createListing = async (req, res, next) => {
    try {
        // Step 1: Create new listing with form data (except image)
        const newListing = new Listing(req.body.listing);
        newListing.owner = req.user._id;

        // Step 2: Geocoding - Convert location to coordinates
        try {
            const location = req.body.listing.location;
            console.log("Trying to geocode:", location);
            
            // Try multiple geocoding approaches
            let response = await geocoder.geocode(location);
            console.log("Geocoding response:", response);
            
            if (response.length === 0) {
                // Try with country appended
                console.log("Trying with India appended...");
                response = await geocoder.geocode(location + ", India");
                console.log("Second geocoding response:", response);
            }
            
            if (response.length > 0 && response[0].latitude && response[0].longitude) {
                newListing.geometry = {
                    type: "Point",
                    coordinates: [response[0].longitude, response[0].latitude]
                };
                console.log("Coordinates set:", newListing.geometry.coordinates);
            } else {
                console.log("Geocoding failed completely, using location-based coordinates");
                // Smart default coordinates based on common Indian cities
                const cityCoordinates = {
                    'delhi': [77.2090, 28.6139],
                    'mumbai': [72.8777, 19.0760],
                    'bangalore': [77.5946, 12.9716],
                    'chennai': [80.2707, 13.0827],
                    'kolkata': [88.3639, 22.5726],
                    'hyderabad': [78.4867, 17.3850],
                    'pune': [73.8567, 18.5204],
                    'ahmedabad': [72.5714, 23.0225],
                    'jaipur': [75.7873, 26.9124],
                    'lucknow': [80.9462, 26.8467],
                    'kanpur': [80.3319, 26.4499],
                    'nagpur': [79.0882, 21.1458],
                    'goa': [73.8278, 15.4909],
                    'kerala': [76.2711, 10.8505],
                    'rajasthan': [73.0243, 26.2389],
                    'gujarat': [71.1924, 22.2587]
                };
                
                let foundCoords = null;
                const locationLower = location.toLowerCase();
                
                // Check if location contains any city name
                for (const [city, coords] of Object.entries(cityCoordinates)) {
                    if (locationLower.includes(city)) {
                        foundCoords = coords;
                        console.log(`Found coordinates for ${city}:`, coords);
                        break;
                    }
                }
                
                newListing.geometry = {
                    type: "Point",
                    coordinates: foundCoords || [77.2090, 28.6139] // Default to Delhi
                };
            }
        } catch (geocodeError) {
            console.error("Geocoding error:", geocodeError);
            // Set default coordinates if geocoding throws error
            newListing.geometry = {
                type: "Point",
                coordinates: [77.2090, 28.6139] // [lng, lat] format for database
            };
        }

        // Step 3: Check if user uploaded an image
        if (req.file) {
            console.log("Image file received:", req.file.originalname);
            
            // Step 4: Upload image to Cloudinary
            // We need to convert the buffer (image data) to a stream that Cloudinary can read
            const uploadResult = await new Promise((resolve, reject) => {
                const uploadStream = cloudinary.uploader.upload_stream(
                    {
                        resource_type: "auto", // Automatically detect file type (image, video, etc.)
                        folder: "ResortWala" // Create a folder in Cloudinary to organize images
                    },
                    (error, result) => {
                        if (error) {
                            console.log("Cloudinary upload error:", error);
                            reject(error);
                        } else {
                            console.log("Cloudinary upload successful:", result.secure_url);
                            resolve(result);
                        }
                    }
                );

                // Convert buffer to stream and pipe to Cloudinary
                // Think of this like: taking the image data and sending it through a pipe to Cloudinary
                const bufferStream = new Readable();
                bufferStream.push(req.file.buffer); // Add the image data
                bufferStream.push(null); // Signal end of data
                bufferStream.pipe(uploadStream); // Send it to Cloudinary
            });

            // Step 5: Save Cloudinary response to our listing
            newListing.image = {
                url: uploadResult.secure_url,     // The web address where image is stored
                filename: uploadResult.public_id  // Cloudinary's internal filename/ID
            };
        }

        // Step 6: Save listing to database
        await newListing.save();
        
        req.flash("success", "New listing created successfully!");
        res.redirect("/listings");

    } catch (error) {
        console.error("Error creating listing:", error);
        req.flash("error", "Failed to create listing. Please try again.");
        res.redirect("/listings/new");
    }
};

//edit route

module.exports.renderEditForm=async(req,res)=>{
    let {id}=req.params;
    const listing=await Listing.findById(id);
    if(!listing){
        req.flash("error","Listing you requested for does not exist!");
        res.redirect("/listings");
    }else{
       res.render("listings/edit.ejs",{listing});
    }
}




module.exports.updateListing = async (req, res) => {
    try {
        let { id } = req.params;
        
        // Step 1: Find the current listing
        let listing = await Listing.findById(id);
        if (!listing) {
            req.flash("error", "Listing not found!");
            return res.redirect("/listings");
        }

        // Step 2: Update basic listing data (title, description, price, etc.)
        listing = await Listing.findByIdAndUpdate(id, { ...req.body.listing }, { new: true });

        // Step 3: Handle image update (only if user uploaded a new image)
        if (req.file) {
            console.log("New image uploaded:", req.file.originalname);

            // Step 4: Delete old image from Cloudinary (if exists)
            if (listing.image && listing.image.filename) {
                try {
                    await cloudinary.uploader.destroy(listing.image.filename);
                    console.log("Old image deleted from Cloudinary:", listing.image.filename);
                } catch (error) {
                    console.log("Error deleting old image:", error);
                    // Continue even if deletion fails - don't stop the update process
                }
            }

            // Step 5: Upload new image to Cloudinary
            const uploadResult = await new Promise((resolve, reject) => {
                const uploadStream = cloudinary.uploader.upload_stream(
                    {
                        resource_type: "auto",
                        folder: "ResortWala"
                    },
                    (error, result) => {
                        if (error) {
                            console.log("Cloudinary upload error:", error);
                            reject(error);
                        } else {
                            console.log("New image uploaded successfully:", result.secure_url);
                            resolve(result);
                        }
                    }
                );

                // Convert buffer to stream and upload
                const bufferStream = new Readable();
                bufferStream.push(req.file.buffer);
                bufferStream.push(null);
                bufferStream.pipe(uploadStream);
            });

            // Step 6: Update listing with new image data
            listing.image = {
                url: uploadResult.secure_url,
                filename: uploadResult.public_id
            };

            // Step 7: Save the updated listing with new image
            await listing.save();
        }
        // If no new image uploaded, the listing keeps its existing image

        req.flash("success", "Listing updated successfully!");
        res.redirect(`/listings/${id}`);

    } catch (error) {
        console.error("Error updating listing:", error);
        req.flash("error", "Failed to update listing. Please try again.");
        res.redirect(`/listings/${id}/edit`);
    }
};



//delete route
module.exports.destroyListing=async(req,res)=>{
    let {id}=req.params;
    let deletedListing=await Listing.findByIdAndDelete(id);
    console.log(deletedListing);
    req.flash("success","Listing deleted successfully!");
    res.redirect("/listings");
}