const util = require("util");
const express = require("express");
const jwt = require("jsonwebtoken");

const router = express.Router();

const dbConn = require("../sql");
const query = util.promisify(dbConn.query).bind(dbConn);


router.post("/login", async (req, res) => {
    try {
        const { username, password, userType } = req.body;

        if (!username || !password || ! userType)
            return res.status(422).send({ msg: "All fields are required!" });

        const users = await query(
            `SELECT * FROM users WHERE username = ? AND password = ? AND user_type = ?;`, [username, password, userType]
        );

        if (!users.length)
            return res.status(422).send({ msg: "Wrong username or password!" });

        const user = users[0];

        delete user['password'];

        const payload = { user: user };
        const secretKey = "THIS_IS_JWT_SECRET";
        const expiresIn = 60 * 60 * 24;

        const token = jwt.sign(payload, secretKey, { expiresIn });

        res.status(200).send({ data: user, token });
    } catch (err) {
        return res.status(500).send({ msg: err });
    }
});

module.exports = router;
