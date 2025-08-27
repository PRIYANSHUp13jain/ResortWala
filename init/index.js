const mongoose=require("mongoose");
const initData=require("./data.js");
const Listing=require("../Models/listing.js");
const MONGO_URL="mongodb://127.0.0.1:27017/Resort";
async function main(){
    await mongoose.connect(MONGO_URL);
}
main()
.then((req,res)=>{
    console.log("Connected to db");
})
.catch((err)=>{
    console.log(err);
});
const initDB=async()=>{
    await Listing.deleteMany({});
    initData.data=initData.data.map((obj)=>{
        return {...obj,owner:'68a687679c8e1aa18880962a'}
    });
    await Listing.insertMany(initData.data);
    console.log("data was intialised");
};
initDB();