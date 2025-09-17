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


        const { tableName, noOfChairs } = req.body;

        if (!tableName || !noOfChairs)
            return res.status(422).send({ msg: "All fields are required!" });

        await query(
            `INSERT INTO tables VALUES (?, ?, ?, ?)`,
            [null, tableName, noOfChairs, "Open"]
        );

        res.status(200).send({ msg: "Table Added Successfully!" });
    } catch (err) {
        return res.status(500).send({ msg: "Something went wrong!" });
    }
});

router.get("/", async (req, res) => {
    try {
        if(!req.user)
            return res.status(422).send({ msg: "Unauthorized Access!" });


        let sqlQuery = "SELECT * FROM tables";

        if(req.user.user_type == "Waiter")
            sqlQuery += " WHERE status='Open'"


        const tables = await query(sqlQuery);

        res.status(200).send({ data: tables });
    } catch (err) {
        return res.status(500).send({ msg: "Something went wrong!" });
    }
});

router.put("/:id/:status", async (req, res) => {
    try {
        if(!req.user)
            return res.status(422).send({ msg: "Unauthorized Access!" });

        if(req.user.user_type == "Waiter")
            return res.status(422).send({ msg: "Unauthorized Access!" });


        const { id, status } = req.params;

        await query(
            'UPDATE tables SET status = ? WHERE table_id = ?',
            [status, id]
        );

        res.status(200).send({ msg: 'Table Updated Successfully!' });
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


        const tables = await query("SELECT * FROM orders WHERE table_id=?", [id]);

        if(tables.length > 0)
            return res.status(422).send({ msg: "Delete operation not allowed!" });

            
        await query(
            `DELETE FROM tables WHERE table_id = ?`, [id]
        );

        res.status(200).send({ msg: 'Table Deleted Successfully!' });
    } catch (err) {
        return res.status(500).send({ msg: "Something went wrong!" });
    }
});

module.exports = router;
