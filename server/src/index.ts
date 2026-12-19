import app from "./app.js";
import { createBootstrapAdmin } from "./services/bootstrapAdmin.js";

const PORT = 3000;

await createBootstrapAdmin();
app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
