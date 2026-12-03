const { Router } = require("express");
const authController = require("../controllers/authController");
const authRouter = Router();

function ensureAuth(req, res, next) {
  if (req.isAuthenticated()) return next();
  res.redirect("/login");
}

authRouter.get("/login", authController.getLogin);
authRouter.post("/login", authController.postLogin);
authRouter.get("/log-out", authController.getLogOut);

authRouter.get("/sign-up", authController.getSignUp);
authRouter.post("/sign-up", authController.postSignUp);

module.exports = { authRouter, ensureAuth };
