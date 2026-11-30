const { createServer } = require("./server");
const port = Number(process.env.PORT || 3000);
createServer().listen(port, () => console.log(`Sistema de tickets en http://localhost:${port}`));
