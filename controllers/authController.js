const { body, validationResult, matchedData } = require("express-validator");
const passport = require("../config/passport.config");
const { passwordErrors } = require("../utils/validationUtils");
const bcrypt = require("bcryptjs");
const userRepo = require("../repositories/user.repo");

const validateSignUp = [
  body("username")
    .trim()
    .custom(async (value) => {
      const user = await userRepo.findUserByUsername(value);
      if (user) throw new Error("This username is already taken.");
    })
    .isAlphanumeric("en-US")
    .withMessage(`Username ${passwordErrors.alphanumeric}`)
    .isLength({ max: 10 })
    .withMessage("Username cannot contain more than 10 characters."),
  body("email")
    .trim()
    .isEmail()
    .withMessage("Please enter a valid email address.")
    .normalizeEmail(),
  body("firstName")
    .trim()
    .isAlpha("en-US")
    .withMessage(`First name ${passwordErrors.alpha}`),
  body("surname")
    .trim()
    .isAlpha("en-US")
    .withMessage(`Surname ${passwordErrors.alpha}`),
  body("createPassword")
    .trim()
    .isLength({ min: 8, max: 64 })
    .withMessage("Password must be at least 8 characters long."),
  body("confirmPassword")
    .trim()
    .custom((value, { req }) => {
      if (value !== req.body.createPassword) {
        throw new Error("Passwords don't match.");
      }
      return true;
    }),
];

exports.getLogin = async (req, res) => {
  const messages = req.session.messages || [];
  const error = messages[messages.length - 1];
  const username = req.session.lastUsername || "";

  req.session.messages = [];
  delete req.session.lastUsername;

  res.render("access", {
    title: "Log in",
    route: "login",
    errors: error ? { msg: error } : {},
    values: { username },
  });
};

const authenticate = passport.authenticate("local", {
  successRedirect: "/",
  failureRedirect: "/login",
  failureMessage: true,
});

exports.postLogin = (req, res, next) => {
  req.session.lastUsername = req.body?.username || "";
  authenticate(req, res, next);
};

exports.getLogOut = async (req, res) => {
  req.logout((error) => {
    if (error) {
      return next(error);
    }
    res.redirect("/login");
  });
};

exports.getSignUp = async (req, res) => {
  res.render("access", {
    route: "sign-up",
    title: "Sign up",
    errors: {},
    values: {},
  });
};

exports.postSignUp = [
  validateSignUp,
  async (req, res) => {
    const errors = validationResult(req);

    const renderForm = (status, errs) => {
      res.status(status).render("access", {
        route: "sign-up",
        title: "Sign up",
        errors: errs,
        values: {
          username: req.body.username,
          email: req.body.email,
          firstName: req.body.firstName,
          surname: req.body.surname,
        },
      });
    };

    if (!errors.isEmpty()) {
      return renderForm(400, errors.mapped());
    }

    try {
      const { username, email, firstName, surname } = matchedData(req);

      const password = await bcrypt.hash(req.body.createPassword, 10);

      await userRepo.createUser({
        username,
        password,
        email,
        firstName,
        surname,
      });

      return res.redirect("/login");
    } catch (error) {
      if (error.code === "23505") {
        return renderForm(409, {
          username: { msg: "Username already taken." },
        });
      }
      console.error(error);
      return res.status(500).send("Something went wrong. Please try again.");
    }
  },
];
