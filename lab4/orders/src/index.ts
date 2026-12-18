import express from "express";
import { sequelize } from "./config/database";
import orderRoutes from "./routes/orderRoutes";

const app = express();
const PORT = 3003;

app.use(express.json());
app.use("/api/orders", orderRoutes);

async function start() {
  try {
    await sequelize.authenticate();
    await sequelize.sync();
    console.log("Połączono z bazą danych");

    app.listen(PORT, () => {
      console.log(`Serwer działa na http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Błąd uruchamiania:", error);
    process.exit(1);
  }
}

start();