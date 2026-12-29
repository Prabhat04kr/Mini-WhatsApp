const express = require("express");
const app = express();
const mongoose = require("mongoose");
const path = require("path");
const Chat = require("./models/chat.js");
const methodOverride = require("method-override");
const ExpressError = require("./EcpressError.js");


app.set("views", path.join(__dirname,"views"));
app.set("views engine", "ejs");
app.use(express.static(path.join(__dirname,"public")));
app.use(express.urlencoded({extended : true}));
app.use(methodOverride("_method"));

main().then(()=>{console.log("connection successful");})
.catch(err => console.log(err));

async function main() {
  await mongoose.connect('mongodb://127.0.0.1:27017/fakewhatsapp');
}
//Index routing
app.get("/chats", async (req,res) => {
    try{
        let chats  = await Chat.find();
        res.render("index.ejs", {chats});
    }catch (err){
        next(err);
    }
    
})
//new routing
app.get("/chats/new", (req,res) => {
    res.render("new.ejs");
});
//creat routing
app.post("/chats",asyncWrap(async (req,res,next) =>{
        let {from, to, message} = req.body;
        let newChat = new Chat({
            from : from,
            to : to,
            message: message,
            created_at: new Date(),
        });
        await newChat.save();
        res.redirect("/chats");
}));
function asyncWrap(fn){
    return function(req,res,next){
        fn(req,res,next).catch((err)=>{next(err)});
    }
}
//new-SHOW ROUTING
app.get("/chats/:id",asyncWrap(async (req,res,next) => {
        let {id}= req.params;
        let chat = await Chat.findById(id);
        if(!chat){
            next(new ExpressError(404,"chat not found"));
        }
        res.render("edit.ejs", {chat});
}));

//edit routing
app.get("/chats/:id/edit",asyncWrap(async (req,res) =>{
        let {id} = req.params;
        let chat = await Chat.findById(id);
        res.render("edit.ejs", {chat});
}));
//update
app.put("/chats/:id",asyncWrap(async (req,res) => {
        let {id} = req.params;
        let {message : newMsg} = req.body;
        let updateChat = await Chat.findByIdAndUpdate(
            id,
            {message : newMsg},
            {runValidators:true, new:true}
        );
        console.log(updateChat);
        res.redirect("/chats");
}));

//delete routing
app.delete("/chats/:id",asyncWrap(async (req,res)=>{
        let {id}  = req.params;
        let deletedChat = await Chat.findByIdAndDelete(id);
        console.log(deletedChat);
        res.redirect("/chats");
}));
app.get("/", (req,res)=>{
    res.send("root is working");
});

const handleValidation = (err) => {
    console.log("This was a Validation error. Please follow rules");
    console.dir(err.message);
    return err;
};

app.use((err,req,res,next) => {
    console.log(err.name);
    if(err.name==="ValidationError"){
        err=handleValidation(err);
    }
    next(err);
})
//Error handling middleware
app.use((err,req,res,next)=>{
    let {status=500,message="Some error occured"}=err;
    res.status(status).send(message);
})
app.listen(8080, ()=>{
    console.log("server is listen");
});