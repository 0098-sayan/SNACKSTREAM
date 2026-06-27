const express = require("express");
const cookieParser = require("cookie-parser");
const authRoutes = require("./routes/auth.routes");
const foodRoutes = require("./routes/food.routes");
const foodPartnerRoutes = require("./routes/food-partner.route");
const cors = require('cors');

const app = express();
app.use(cors({
    origin: true, // Allow any origin for development
    credentials: true
}));
app.use(express.json());
app.use(cookieParser());

app.get("/", (req, res) => {
  res.send("hello world");
});

app.use("/api/auth", authRoutes);
app.use("/api/food", foodRoutes);
app.use('/api/food-partner', foodPartnerRoutes);

module.exports = app;
