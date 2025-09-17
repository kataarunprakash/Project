const cors = require("cors");
const express = require("express");

const accountRoutes = require("./src/routes/account");
const tableRoutes = require("./src/routes/table");
const foodItemRoutes = require("./src/routes/foodItem");
const orderRoutes = require("./src/routes/order");


const jwtAuth = require("./src/jwt");

const app = express();

app.use(cors());
app.use(express.json());

app.use('/account', accountRoutes);
app.use('/table', jwtAuth, tableRoutes);
app.use('/foodItem', jwtAuth, foodItemRoutes);
app.use('/order', jwtAuth, orderRoutes);

app.listen(4500, () => {
    console.log(`listening to port => 4500`);
});
