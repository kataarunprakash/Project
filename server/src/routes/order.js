const util = require("util");
const express = require("express");

const router = express.Router();

const conn = require("../sql");
const query = util.promisify(conn.query).bind(conn);

router.post("/", async (req, res) => {
    try {
        if (!req.user)
            return res.status(422).send({ msg: "Unauthorized Access!" });

        if (req.user.user_type === "Manager")
            return res.status(422).send({ msg: "Unauthorized Access!" });

        const { table_id, items } = req.body;

        if (!table_id || !items || !Array.isArray(items) || items.length === 0)
            return res.status(422).send({ msg: "Invalid payload format!" });

        const tableResult = await query(
            `SELECT * FROM tables WHERE table_id = ? AND status = 'Open'`,
            [table_id]
        );

        if (tableResult.length === 0)
            return res.status(422).send({ msg: "Table is not available!" });

        let totalPrice = 0;

        for (const item of items) {
            const { item_id, quantity } = item;

            const itemResult = await query(
                `SELECT * FROM food_items WHERE item_id = ? AND is_available = true`,
                [item_id]
            );

            if (itemResult.length === 0)
                return res.status(422).send({ msg: `One or more items are not available!` });

            const { price } = itemResult[0];
            totalPrice += price * quantity;
        }

        const orderStatus = "In Progress";

        const orderInsertResult = await query(
            `INSERT INTO orders (table_id, waiter_id, order_time, status, total_price) VALUES (?, ?, ?, ?, ?)`,
            [table_id, req.user.user_id, new Date(), orderStatus, totalPrice]
        );

        const orderId = orderInsertResult.insertId;

        for (const item of items) {
            const { item_id, quantity } = item;

            const foodItemResult = await query(
                `SELECT item_name, price FROM food_items WHERE item_id = ?`,
                [item_id]
            );

            const { item_name, price } = foodItemResult[0];
            const subtotal = price * quantity;

            await query(
                `INSERT INTO order_items (order_id, item_id, item_name, quantity, subtotal, status) VALUES (?, ?, ?, ?, ?, ?)`,
                [orderId, item_id, item_name, quantity, subtotal, orderStatus]
            );
        }

        res.status(200).send({ msg: "Order created successfully!" });
    } catch (err) {
        console.error(err);
        return res.status(500).send({ msg: "Something went wrong!" });
    }
});


router.get("/:status", async (req, res) => {
    try {
        if (!req.user)
            return res.status(422).send({ msg: "Unauthorized Access!" });

        let sqlQuery = `
            SELECT o.*, t.table_name, u.username AS waiter_name, oi.order_item_id, 
            oi.item_name, oi.quantity, oi.subtotal, oi.status AS item_status
            FROM orders o
            JOIN tables t ON o.table_id = t.table_id
            JOIN users u ON o.waiter_id = u.user_id
            LEFT JOIN order_items oi ON o.order_id = oi.order_id
        `;

        const queryParams = [];

        if (req.user.user_type === "Waiter") {
            sqlQuery += " WHERE o.waiter_id = ?";
            queryParams.push(req.user.user_id);
        }

        let statusParam = req.params.status;

        statusParam = statusParam == "in_progress" ? "In Progress" : "Completed";

        if (req.user.user_type === "Manager") {
            sqlQuery += "WHERE o.status = ?";
            queryParams.push(statusParam);
        } else {
            sqlQuery += " AND o.status = ?";
            queryParams.push(statusParam);
        }
        
        const result = await query(sqlQuery, queryParams);

        const orders = [];
        let currentOrder = null;

        for (const row of result) {
            if (!currentOrder || currentOrder.order_id !== row.order_id) {
                currentOrder = {
                    order_id: row.order_id,
                    table_id: row.table_id,
                    waiter_id: row.waiter_id,
                    order_time: row.order_time,
                    status: row.status,
                    total_price: row.total_price,
                    table_name: row.table_name,
                    waiter_name: row.waiter_name,
                    items: [],
                };

                orders.push(currentOrder);
            }

            if (row.item_name) {
                currentOrder.items.push({
                    order_item_id: row.order_item_id,
                    item_name: row.item_name,
                    quantity: row.quantity,
                    subtotal: row.subtotal,
                    status: row.item_status
                });
            }
        }

        res.status(200).send({ data: orders });
    } catch (err) {
        console.error(err);
        return res.status(500).send({ msg: "Something went wrong!" });
    }
});

router.put("/item/complete/:order_item_id", async (req, res) => {
    try {
        if (!req.user)
            return res.status(422).send({ msg: "Unauthorized Access!" });

        if (req.user.user_type === "Waiter")
            return res.status(422).send({ msg: "Unauthorized Access!" });

        const { order_item_id } = req.params;

        const orderItemResult = await query(
            'SELECT * FROM order_items WHERE order_item_id = ?',
            [order_item_id]
        );

        if (orderItemResult.length === 0)
            return res.status(404).send({ msg: "Order Item not found!" });

        const orderItem = orderItemResult[0];

        if (orderItem.status === 'Completed')
            return res.status(422).send({ msg: "Order Item is already completed!" });

        await query(
            'UPDATE order_items SET status = ? WHERE order_item_id = ?',
            ['Completed', order_item_id]
        );

        res.status(200).send({ msg: 'Order Item updated to Completed!' });
    } catch (err) {
        return res.status(500).send({ msg: "Something went wrong!" });
    }
});

router.put("/complete/:order_id", async (req, res) => {
    try {
        if (!req.user)
            return res.status(422).send({ msg: "Unauthorized Access!" });

        if (req.user.user_type === "Waiter")
            return res.status(422).send({ msg: "Unauthorized Access!" });

        const { order_id } = req.params;

        const orderResult = await query(
            'SELECT * FROM orders WHERE order_id = ?',
            [order_id]
        );

        if (orderResult.length === 0)
            return res.status(404).send({ msg: "Order not found!" });

        const order = orderResult[0];

        if (order.status === 'Completed')
            return res.status(422).send({ msg: "Order is already completed!" });

        await query(
            'UPDATE orders SET status = ? WHERE order_id = ?',
            ['Completed', order_id]
        );

        await query(
            'UPDATE order_items SET status = ? WHERE order_id = ?',
            ['Completed', order_id]
        );

        res.status(200).send({ msg: 'Order updated to Completed!' });
    } catch (err) {
        console.error(err);
        return res.status(500).send({ msg: "Something went wrong!" });
    }
});



module.exports = router;
