import express from "express";
import { sequelize } from "./config/database";
import bookRoutes from "./routes/bookRoutes";

const app = express();
const PORT = 3001;

app.use(express.json());
app.use("/api/books", bookRoutes);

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