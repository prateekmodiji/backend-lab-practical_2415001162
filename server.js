const express = require("express");
const session = require("express-session");
const cookieParser = require("cookie-parser");

const app = express();

app.use(express.json());
app.use(cookieParser());

app.use(
  session({
    secret: "secret-key",
    resave: false,
    saveUninitialized: true,
  })
);

function isLoggedIn(req, res, next) {
  if (req.session.user) return next();
  res.status(401).send("Please login first");
}

function isInstructor(req, res, next) {
  if (req.session.user && req.session.user.role === "instructor") return next();
  res.status(403).send("Access denied");
}

app.get("/", (req, res) => {
  if (!req.session.user && req.cookies.user) {
    return res.send(`Welcome back last time you logged in as ${req.cookies.user}`);
  }
  res.send("Welcome to Online Course Platform");
});

app.post("/login", (req, res) => {
  const { username, role } = req.body;

  if (!username || !role) {
    return res.status(400).send("Username and role required");
  }

  req.session.user = { username, role };
  res.cookie("user", username, { maxAge: 24 * 60 * 60 * 1000 });

  res.send(`Logged in as ${username} ${role}`);
});

app.get("/courses", isLoggedIn, (req, res) => {
  res.send("You can view courses");
});

app.get("/create-course", isLoggedIn, isInstructor, (req, res) => {
  res.send("Course created");
});

app.get("/profile", isLoggedIn, (req, res) => {
  const { username, role } = req.session.user;
  res.send(`Username: ${username}, Role: ${role}`);
});

app.get("/logout", (req, res) => {
  req.session.destroy(() => {
    res.clearCookie("connect.sid");
    res.clearCookie("user");
    res.send("Logged out");
  });
});

app.listen(3000);
