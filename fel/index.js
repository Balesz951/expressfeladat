import express from 'express';
import cors from 'cors';
import pool from './db.js';
import vevoRoutes from './routes/vevo.js';
import rendelesRoutes from './routes/rendeles.js';
import tetelRoutes from './routes/tetel.js';

const app = express();  

app.use(cors());
app.use(express.json());

app.use('/api/vevo', vevoRoutes);
app.use('/api/rendeles', rendelesRoutes);
app.use('/api/tetel', tetelRoutes);

app.get('/api/pizza', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM pizza');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Adatbázis hiba' });
  }
});

app.get('/api/futar', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM futar');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Adatbázis hiba' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Szerver fut a "http://localhost:${PORT}" címen`);
});
