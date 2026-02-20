import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("helvetica.db");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    id TEXT PRIMARY KEY,
    name TEXT,
    type TEXT,
    style TEXT,
    materials TEXT,
    colors TEXT,
    seasonality TEXT,
    usage TEXT,
    status TEXT DEFAULT 'draft',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS images (
    id TEXT PRIMARY KEY,
    product_id TEXT,
    url TEXT,
    is_primary INTEGER DEFAULT 0,
    FOREIGN KEY(product_id) REFERENCES products(id)
  );

  CREATE TABLE IF NOT EXISTS generated_content (
    id TEXT PRIMARY KEY,
    product_id TEXT,
    type TEXT, -- 'ecommerce' or 'lookbook'
    content TEXT, -- JSON string
    status TEXT DEFAULT 'draft',
    FOREIGN KEY(product_id) REFERENCES products(id)
  );

  CREATE TABLE IF NOT EXISTS presets (
    id TEXT PRIMARY KEY,
    name TEXT,
    description TEXT,
    config TEXT, -- JSON string containing styles, icons, etc.
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '50mb' }));

  // API Routes
  app.get("/api/products", (req, res) => {
    const products = db.prepare("SELECT * FROM products ORDER BY created_at DESC").all();
    const productsWithImages = products.map(p => {
      const images = db.prepare("SELECT * FROM images WHERE product_id = ?").all(p.id);
      return { ...p, images };
    });
    res.json(productsWithImages);
  });

  app.post("/api/products", (req, res) => {
    const { id, name, type, style, materials, colors, seasonality, usage, images } = req.body;
    
    const insertProduct = db.prepare(`
      INSERT INTO products (id, name, type, style, materials, colors, seasonality, usage)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    const insertImage = db.prepare(`
      INSERT INTO images (id, product_id, url, is_primary)
      VALUES (?, ?, ?, ?)
    `);

    const transaction = db.transaction(() => {
      insertProduct.run(id, name, type, style, materials, colors, seasonality, usage);
      images.forEach((img: any, index: number) => {
        insertImage.run(img.id, id, img.url, index === 0 ? 1 : 0);
      });
    });

    transaction();
    res.json({ success: true });
  });

  app.get("/api/products/:id", (req, res) => {
    const product = db.prepare("SELECT * FROM products WHERE id = ?").get(req.params.id);
    if (!product) return res.status(404).json({ error: "Not found" });
    const images = db.prepare("SELECT * FROM images WHERE product_id = ?").all(product.id);
    const content = db.prepare("SELECT * FROM generated_content WHERE product_id = ?").all(product.id);
    res.json({ ...product, images, content });
  });

  app.patch("/api/products/:id", (req, res) => {
    const { name, type, style, materials, colors, seasonality, usage, status } = req.body;
    const product = db.prepare("SELECT * FROM products WHERE id = ?").get(req.params.id);
    if (!product) return res.status(404).json({ error: "Not found" });

    const updates = [];
    const params = [];

    if (name !== undefined) { updates.push("name = ?"); params.push(name); }
    if (type !== undefined) { updates.push("type = ?"); params.push(type); }
    if (style !== undefined) { updates.push("style = ?"); params.push(style); }
    if (materials !== undefined) { updates.push("materials = ?"); params.push(materials); }
    if (colors !== undefined) { updates.push("colors = ?"); params.push(colors); }
    if (seasonality !== undefined) { updates.push("seasonality = ?"); params.push(seasonality); }
    if (usage !== undefined) { updates.push("usage = ?"); params.push(usage); }
    if (status !== undefined) { updates.push("status = ?"); params.push(status); }

    if (updates.length > 0) {
      params.push(req.params.id);
      db.prepare(`UPDATE products SET ${updates.join(", ")} WHERE id = ?`).run(...params);
    }

    res.json({ success: true });
  });

  app.post("/api/generated-content", (req, res) => {
    const { id, product_id, type, content } = req.body;
    const upsert = db.prepare(`
      INSERT INTO generated_content (id, product_id, type, content)
      VALUES (?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET content = excluded.content
    `);
    upsert.run(id, product_id, type, JSON.stringify(content));
    res.json({ success: true });
  });

  // Presets API
  app.get("/api/presets", (req, res) => {
    const presets = db.prepare("SELECT * FROM presets ORDER BY created_at DESC").all();
    res.json(presets.map(p => ({ ...p, config: JSON.parse(p.config) })));
  });

  app.post("/api/presets", (req, res) => {
    const { id, name, description, config } = req.body;
    const upsert = db.prepare(`
      INSERT INTO presets (id, name, description, config)
      VALUES (?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET name = excluded.name, description = excluded.description, config = excluded.config
    `);
    upsert.run(id, name, description, JSON.stringify(config));
    res.json({ success: true });
  });

  app.delete("/api/presets/:id", (req, res) => {
    db.prepare("DELETE FROM presets WHERE id = ?").run(req.params.id);
    res.json({ success: true });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
