const express = require("express");
const bodyParser = require("body-parser");
const path = require("path");

/* Task 6 Packages */

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

/* Task 7 Package */

const rateLimit = require("express-rate-limit");

/* Task 8 Packages */

const morgan = require("morgan");
const NodeCache = require("node-cache");

const app = express();

const PORT = 3000;

/* =========================
   MIDDLEWARE
========================= */

/* Form Data */

app.use(
    bodyParser.urlencoded({
        extended:true
    })
);

/* JSON Data */

app.use(
    bodyParser.json()
);

/* Static Files */

app.use(
    express.static(
        path.join(__dirname,"public")
    )
);

/* =========================
   LOGGER
========================= */

app.use(
    morgan("dev")
);

/* =========================
   RATE LIMITER
========================= */

const limiter =
rateLimit({

    windowMs:15 * 60 * 1000,

    max:100,

    message:
    "Too many requests from this IP. Please try again later."

});

app.use(limiter);

/* =========================
   CACHE SYSTEM
========================= */

const cache =
new NodeCache({

    stdTTL:300

});

/* =========================
   DATABASE CONNECTION
========================= */

mongoose.connect(
"mongodb://127.0.0.1:27017/futuretechDB"
)

.then(()=>{

    console.log("MongoDB Connected");

})

.catch((err)=>{

    console.log(err);

});

/* =========================
   VIEW ENGINE
========================= */

app.set("view engine","ejs");

/* =========================
   TEMP STORAGE
========================= */

/* Registration Users */

const users = [];

/* API Users */

let apiUsers = [];

/* =========================
   USER SCHEMA
========================= */

const userSchema =
new mongoose.Schema({

    name:String,

    email:String,

    password:String

});

const User =
mongoose.model(
    "User",
    userSchema
);

/* =========================
   HOME ROUTE
========================= */

app.get("/", (req,res)=>{

    res.render("index");

});

/* =========================
   REGISTRATION FORM
========================= */

app.post("/submit", (req,res)=>{

    const {

        name,
        email,
        password,
        age

    } = req.body;

    /* Validation */

    if(
        !name ||
        !email ||
        !password ||
        !age
    ){

        return res.send(
        "All fields are required!"
        );
    }

    /* Password Validation */

    const strongPassword =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/;

    if(
        !strongPassword.test(password)
    ){

        return res.send(
        "Password must contain uppercase, lowercase, number and special character"
        );
    }

    /* Age Validation */

    if(age < 18){

        return res.send(
        "Age must be 18 or above"
        );
    }

    /* Store User */

    users.push({

        name,
        email,
        password,
        age

    });

    console.log(users);

    /* Success Page */

    res.render("success",{

        name,
        email,
        age

    });

});

/* =========================
   API ROUTES
========================= */

/* GET USERS */

app.get("/api/users", (req,res)=>{

    res.json(apiUsers);

});

/* ADD USER */

app.post("/api/users", (req,res)=>{

    const {

        name,
        email

    } = req.body;

    if(!name || !email){

        return res.status(400).json({

            message:"Name and Email are required"

        });
    }

    const newUser = {

        id:Date.now(),

        name,
        email
    };

    apiUsers.push(newUser);

    res.status(201).json({

        message:"User Added Successfully",

        user:newUser
    });

});

/* DELETE USER */

app.delete("/api/users/:id", (req,res)=>{

    const id =
    parseInt(req.params.id);

    apiUsers =
    apiUsers.filter(
        user => user.id !== id
    );

    res.json({

        message:"User Deleted Successfully"

    });

});

/* =========================
   AUTH REGISTER
========================= */

app.post("/auth/register", async (req,res)=>{

    try{

        const {

            name,
            email,
            password

        } = req.body;

        /* Existing User Check */

        const existingUser =
        await User.findOne({ email });

        if(existingUser){

            return res.json({

                message:"User already exists"
            });
        }

        /* Hash Password */

        const hashedPassword =
        await bcrypt.hash(password,10);

        /* Create User */

        const newUser =
        new User({

            name,
            email,
            password:hashedPassword
        });

        await newUser.save();

        res.json({

            message:"Registration Successful"
        });

    }

    catch(err){

        console.log(err);

        res.status(500).json({

            message:"Server Error"
        });
    }

});

/* =========================
   LOGIN
========================= */

app.post("/auth/login", async (req,res)=>{

    try{

        const {

            email,
            password

        } = req.body;

        /* Find User */

        const user =
        await User.findOne({ email });

        if(!user){

            return res.json({

                message:"User not found"
            });
        }

        /* Compare Password */

        const isMatch =
        await bcrypt.compare(
            password,
            user.password
        );

        if(!isMatch){

            return res.json({

                message:"Invalid Credentials"
            });
        }

        /* Generate JWT */

        const token =
        jwt.sign(

            {

                id:user._id

            },

            "SECRETKEY",

            {

                expiresIn:"1h"
            }
        );

        res.json({

            message:"Login Successful",

            token
        });

    }

    catch(err){

        console.log(err);

        res.status(500).json({

            message:"Server Error"
        });
    }

});


/* =========================
   BACKGROUND TASK
========================= */

setInterval(()=>{

    console.log(

    "Background Task Running..."

    );

},10000);

/* =========================
   SERVER
========================= */

app.listen(PORT, ()=>{

    console.log(
    `Server running on http://localhost:${PORT}`
    );

});