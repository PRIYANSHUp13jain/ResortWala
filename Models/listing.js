const mongoose=require("mongoose");
const Schema=mongoose.Schema;
//in total sabhi fields ke liye to humne if(!req.body.listing) likha tha par 
//agar jo user ne agar kuch field miss kar di to ya  to hume hume hur individual field
//ke liye if(!listing.description) ye likh kar check karna hoga hya hum 
//directly ek functionality ka use kar sakte he which is JOI ->this is ued to 
//validate our schema

const listingSchema=new Schema(
    {
        title:{
            type:String,
            required:true
        },
        description:String,
        
        image:{
           url:String,
           filename:String
        },  
        price:Number,
        location:String,
        country:String,
        reviews:[
            {
                type:Schema.Types.ObjectId,
                ref:"Review"
            }
        ],
        owner:{
            type:Schema.Types.ObjectId,
            ref:"User"
        },
        geometry: {
           type: {
           type: String,
           enum: ['Point'],
           required: true
        },
        coordinates: {
        type: [Number],
        required: true
        }
}
    });

//Ye isiliye kiya gaya he kyoki jab bhi koi listing hi delete kar di jaye usse corresponding sare ke sare reviews bhi delete ho jayenge
const Review=require("./review.js");
listingSchema.post("findOneAndDelete",async(listing)=>{
    if(listing){
    await Review.deleteMany({_id:{$in:listing.reviews}});
    }
});

const Listing=mongoose.model("Listing",listingSchema);
module.exports=Listing;
