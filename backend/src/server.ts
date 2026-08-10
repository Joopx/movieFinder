import "dotenv/config"
import app from "./index";


app.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`);
});