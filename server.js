const express = require("express");
const app = express();
app.use(express.json());

const shoppingListRoutes = require("./routes/shoppingLists");
app.use("/lists", shoppingListRoutes);

app.listen(3000, () => {
  console.log("Server běží na portu 3000");
});
