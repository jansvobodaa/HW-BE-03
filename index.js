const express = require("express");
const app = express();
const shoppingListsRouter = require("./routes/shoppingLists");

app.use(express.json());
app.use("/lists", shoppingListsRouter);

const PORT = 8000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
