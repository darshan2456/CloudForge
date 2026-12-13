import "dotenv/config";
import app from "./app.js";

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log("====================================");
    console.log("       CloudForge Backend");
    console.log("====================================");
    console.log(`Server: http://localhost:${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV}`);
    console.log("====================================");
});
