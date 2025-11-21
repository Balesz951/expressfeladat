import express from 'express';
import pool from '../db.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM pizza');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: '[translate:Adatbázis hiba]' });
  }
});

router.get('/:pazon', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM pizza WHERE fazon = ?', [req.params.pazon]);
    if (rows.length === 0) return res.status(404).json({ error: '[translate:A pizza nem található]' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: '[translate:Adatbázis hiba]' });
  }
});

router.post('/', async (req, res) => {
  const { nev, ar } = req.body;
  if (!nev || nev.length < 3 || !ar || ar < 100) {
    return res.status(400).json({ error: '[translate:Érvénytelen pizza adatok]' });
  }
  try {
    const [result] = await pool.query('INSERT INTO pizza (nev, ar) VALUES (?, ?)', [nev, ar]);
    res.status(201).json({ fazon: result.insertId, nev, ar });
  } catch (err) {
    res.status(500).json({ error: '[translate:Adatbázis hiba]' });
  }
});

router.put('/:pazon', async (req, res) => {
  const { nev, ar } = req.body;
  if (!nev || nev.length < 3 || !ar || ar < 100) {
    return res.status(400).json({ error: '[translate:Érvénytelen pizza adatok]' });
  }
  try {
    const [result] = await pool.query('UPDATE pizza SET nev = ?, ar = ? WHERE fazon = ?', [nev, ar, req.params.pazon]);
    if (result.affectedRows === 0) return res.status(404).json({ error: '[translate:A pizza nem található]' });
    res.json({ fazon: req.params.pazon, nev, ar });
  } catch (err) {
    res.status(500).json({ error: '[translate:Adatbázis hiba]' });
  }
});

router.delete('/:pazon', async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM pizza WHERE fazon = ?', [req.params.pazon]);
    if (result.affectedRows === 0) return res.status(404).json({ error: '[translate:A pizza nem található]' });
    res.status(204).end();
  } catch (err) {
    res.status(500).json({ error: '[translate:Adatbázis hiba]' });
  }
});

export default router;
