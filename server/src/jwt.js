const jwt = require("jsonwebtoken");

module.exports = (req, res, next) => {
    const { authorization } = req.headers;

    if (!authorization)
        return res.status(401).send({ msg: "Unauthorized Access!" });

    jwt.verify(authorization, "THIS_IS_JWT_SECRET", async (err, payload) => {
        if (err) {
            return res.status(401).send({ msg: "Unauthorized Access!" });
        }

        const { user } = payload;
        req.user = user;
        next();
    });
};
