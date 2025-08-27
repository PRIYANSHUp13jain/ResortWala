const mongoose=require("mongoose");
const Schema=mongoose.Schema;

//yaha authentication purpose ke liye hum passport which is a library of node, isko hum use karte he it is library which 
//helps us to implement authentication.passport ko hum yaha as a plugin use karte he during creation of user schema

const passportLocalMongoose=require("passport-local-mongoose");


//kyoki hum passport-local-mongoose ko as a plugin use kar rahe he.To hume user schema me username aur password create karne ki jaruri nahi he kyoki
//passport automatically ye do feild username and password database ke ander create kar deta he.
const userSchema=new Schema({
    email:{
        type:String,
        required:true
    },
});

userSchema.plugin(passportLocalMongoose);

module.exports=mongoose.model("User",userSchema);