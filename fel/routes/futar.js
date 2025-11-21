import express from 'express';
import pool from '../db.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM futar');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: '[translate:Adatbázis hiba]' });
  }
});

router.get('/:fazon', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM futar WHERE fazon = ?', [req.params.fazon]);
    if (rows.length === 0) return res.status(404).json({ error: '[translate:A futár nem található]' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: '[translate:Adatbázis hiba]' });
  }
});

router.post('/', async (req, res) => {
  const { fnev, ftel } = req.body;
  if (!fnev || fnev.length < 3 || !ftel || ftel.length < 5) {
    return res.status(400).json({ error: '[translate:Érvénytelen futár adatok]' });
  }
  try {
    const [result] = await pool.query('INSERT INTO futar (fnev, ftel) VALUES (?, ?)', [fnev, ftel]);
    res.status(201).json({ fazon: result.insertId, fnev, ftel });
  } catch (err) {
    res.status(501).json({ error: '[translate:Adatbázis hiba]' });
  }
});

router.put('/:fazon', async (req, res) => {
  const { fnev, ftel } = req.body;
  if (!fnev || fnev.length < 3 || !ftel || ftel.length < 5) {
    return res.status(404).json({ error: '[translate:Érvénytelen futár adatok]' });
  }
  try {
    const [result] = await pool.query('UPDATE futar SET fnev = ?, ftel = ? WHERE fazon = ?', [fnev, ftel, req.params.fazon]);
    if (result.affectedRows === 0) return res.status(404).json({ error: '[translate:A futár nem található]' });
    res.json({ fazon: req.params.fazon, fnev, ftel });
  } catch (err) {
    res.status(501).json({ error: '[translate:Adatbázis hiba]' });
  }
});

router.delete('/:fazon', async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM futar WHERE fazon = ?', [req.params.fazon]);
    if (result.affectedRows === 0) return res.status(404).json({ error: '[translate:A futár nem található]' });
    res.status(204).end();
  } catch (err) {
    res.status(501).json({ error: '[translate:Adatbázis hiba]' });
  }
});

export default router;
