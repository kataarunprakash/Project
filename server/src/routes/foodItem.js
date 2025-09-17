const util = require("util");
const express = require("express");

const router = express.Router();

const conn = require("../sql");
const query = util.promisify(conn.query).bind(conn);

router.post("/", async (req, res) => {
    try {
        if(!req.user)
            return res.status(422).send({ msg: "Unauthorized Access!" });

        if(req.user.user_type == "Waiter")
            return res.status(422).send({ msg: "Unauthorized Access!" });


        const { itemName, price, description } = req.body;

        if (!itemName || !price || !description)
            return res.status(422).send({ msg: "All fields are required!" });

        await query(
            `INSERT INTO food_items VALUES (?, ?, ?, ?, ?)`,
            [null, itemName, price, description, true]
        );

        res.status(200).send({ msg: "Food Item Added Successfully!" });
    } catch (err) {
        return res.status(500).send({ msg: "Something went wrong!" });
    }
});

router.get("/", async (req, res) => {
    try {
        if(!req.user)
            return res.status(422).send({ msg: "Unauthorized Access!" });


        let sqlQuery = "SELECT * FROM food_items";

        if(req.user.user_type == "Waiter")
            sqlQuery += " WHERE is_available=1"


        const foodItems = await query(sqlQuery);

        res.status(200).send({ data: foodItems });
    } catch (err) {
        return res.status(500).send({ msg: "Something went wrong!" });
    }
});

router.put("/:id/:is_available", async (req, res) => {
    try {
        if(!req.user)
            return res.status(422).send({ msg: "Unauthorized Access!" });

        if(req.user.user_type == "Waiter")
            return res.status(422).send({ msg: "Unauthorized Access!" });


        let { id, is_available } = req.params;

        is_available = is_available == "1" ? true : false;

        await query(
            'UPDATE food_items SET is_available = ? WHERE item_id = ?',
            [is_available, id]
        );

        res.status(200).send({ msg: 'Food Item Updated Successfully!' });
    } catch (err) {
        return res.status(500).send({ msg: "Something went wrong!" });
    }
});

router.delete("/:id", async (req, res) => {
    try {
        if(!req.user)
            return res.status(422).send({ msg: "Unauthorized Access!" });

        if(req.user.user_type == "Waiter")
            return res.status(422).send({ msg: "Unauthorized Access!" });

        const { id } = req.params;

        await query(
            `DELETE FROM food_items WHERE item_id = ?`, [id]
        );

        res.status(200).send({ msg: 'Food Item Deleted Successfully!' });
    } catch (err) {
        return res.status(500).send({ msg: "Something went wrong!" });
    }
});

module.exports = router;
