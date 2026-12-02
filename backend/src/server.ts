import "dotenv/config"
import app from "./index";

const PORT = process.env.PORT || 3000

app.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`);
});