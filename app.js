require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const session = require("express-session");
const { MongoStore } = require("connect-mongo");
const app = express();
mongoose.connect(process.env.MONGODB_PASSW);
app.set("view engine", "ejs");
app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({mongoUrl: process.env.SESSION_MONGO_URI, collectionName: "sessions"})
}));
app.use((req, res, next) => {
    res.locals.user = req.session.user;
    res.locals.message = req.session.message || "";
    req.session.message = "";
    res.locals.success = req.session.success || "";
    req.session.success = "";
    next();
});
app.use("/", require("./routes/mainRouter"));
app.use("/", require("./routes/dataRouter"));
app.use((req, res) => {
    res.status(404).render("hiba", {
        cim: "Az oldal nem található",
        szoveg: "A keresett oldal nem létezik. Ellenőrizze a címet, vagy térjen vissza a főoldalra."
    });
});
app.use((err, req, res, next) => {
    console.error(err);
    if (res.headersSent) { return next(err); }
    res.status(500).render("hiba", {
        user: req.session ? req.session.user : undefined,
        message: "",
        success: "",
        cim: "Hiba történt",
        szoveg: "Váratlan hiba történt. Kérjük, próbálja újra később."
    });
});
const port = 3000;
app.listen(port, () => {console.log(`Server: http://localhost:${port}`);});