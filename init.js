const mongoose = require("mongoose");
const Chat = require("./models/chat.js");

main().then(()=>{console.log("connection successful");})
.catch(err => console.log(err));

async function main() {
  await mongoose.connect('mongodb://127.0.0.1:27017/fakewhatsapp');
}

let allChats = [
    {
        from:"neha",
        to:"preeti",
        message:"send me notes for the exam",
        created_at: new Date(),
    },
    {
        from:"prabhat",
        to:"saurav",
        message:"send me your mobile number",
        created_at: new Date(),
    },
    {
        from:"pooja",
        to:"priyanka",
        message:"where are you?",
        created_at: new Date(),
    },
    {
        from:"kundan",
        to:"ambika",
        message:"Hii, how are you!",
        created_at: new Date(),
    },
    {
        from:"prevesh",
        to:"gullu",
        message:"Hii gullu tell me about self",
        created_at: new Date(),
    }
]
Chat.insertMany(allChats);

