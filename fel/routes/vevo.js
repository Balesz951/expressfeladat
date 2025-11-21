import express from 'express';
import pool from '../db.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM vevo');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: '[translate:Adatbázis hiba]' });
  }
});

router.get('/:vazon', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM vevo WHERE vazon = ?', [req.params.vazon]);
    if (rows.length === 0) return res.status(404).json({ error: '[translate:A vevő nem található]' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: '[translate:Adatbázis hiba]' });
  }
});

router.post('/', async (req, res) => {
  const { nev, cim } = req.body;
  if (!nev || nev.length < 3 || !cim || cim.length < 5) {
    return res.status(400).json({ error: '[translate:Érvénytelen vevő adatok]' });
  }
  try {
    const [result] = await pool.query('INSERT INTO vevo (nev, cim) VALUES (?, ?)', [nev, cim]);
    res.status(201).json({ vazon: result.insertId, nev, cim });
  } catch (err) {
    res.status(500).json({ error: '[translate:Adatbázis hiba]' });
  }
});

router.put('/:vazon', async (req, res) => {
  const { nev, cim } = req.body;
  if (!nev || nev.length < 3 || !cim || cim.length < 5) {
    return res.status(400).json({ error: '[translate:Érvénytelen vevő adatok]' });
  }
  try {
    const [result] = await pool.query('UPDATE vevo SET nev = ?, cim = ? WHERE vazon = ?', [nev, cim, req.params.vazon]);
    if (result.affectedRows === 0) return res.status(404).json({ error: '[translate:A vevő nem található]' });
    res.json({ vazon: req.params.vazon, nev, cim });
  } catch (err) {
    res.status(500).json({ error: '[translate:Adatbázis hiba]' });
  }
});

router.delete('/:vazon', async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM vevo WHERE vazon = ?', [req.params.vazon]);
    if (result.affectedRows === 0) return res.status(404).json({ error: '[translate:A vevő nem található]' });
    res.status(204).end();
  } catch (err) {
    res.status(500).json({ error: '[translate:Adatbázis hiba]' });
  }
});

export default router;
