import express from 'express';
import pool from '../db.js';

const router = express.Router();


router.get('/:razon', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM tetel WHERE razon = ?', [req.params.razon]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: '[translate:Adatbázis hiba]' });
  }
});


router.post('/', async (req, res) => {
  const { razon, pazon, darabszam } = req.body;
  if (!razon || !pazon || darabszam == null || darabszam < 1 || darabszam > 20) {
    return res.status(400).json({ error: '[translate:Érvénytelen rendelési tétel adatok]' });
  }
  try {
    const [result] = await pool.query('INSERT INTO tetel (razon, pazon, darabszam) VALUES (?, ?, ?)', [razon, pazon, darabszam]);
    res.status(201).json({ id: result.insertId, razon, pazon, darabszam });
  } catch (err) {
    res.status(500).json({ error: '[translate:Adatbázis hiba]' });
  }
});


router.put('/:razon/:pazon', async (req, res) => {
  const { darabszam } = req.body;
  if (darabszam == null || darabszam < 1 || darabszam > 20) {
    return res.status(400).json({ error: '[translate:Érvénytelen darabszám]' });
  }
  try {
    const [result] = await pool.query('UPDATE tetel SET darabszam = ? WHERE razon = ? AND pazon = ?', [darabszam, req.params.razon, req.params.pazon]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: '[translate:A rendelési tétel nem található]' });
    }
    res.json({ razon: req.params.razon, pazon: req.params.pazon, darabszam });
  } catch (err) {
    res.status(500).json({ error: '[translate:Adatbázis hiba]' });
  }
});


router.delete('/:razon/:pazon', async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM tetel WHERE razon = ? AND pazon = ?', [req.params.razon, req.params.pazon]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: '[translate:A rendelési tétel nem található]' });
    }
    res.status(204).end();
  } catch (err) {
    res.status(500).json({ error: '[translate:Adatbázis hiba]' });
  }
});

export default router;
