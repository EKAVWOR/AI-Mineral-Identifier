const express = require("express");
const app = express();
const PORT = 5000;

app.use(express.static("public"));

app.listen(PORT, () =>
  console.log(`\n🪨  Mineral Identifier → http://localhost:${PORT}\n`)
);