import express from 'express';
import pool from '../db.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT r.*, SUM(t.darabszam * p.ar) AS osszeg
      FROM rendeles r
      LEFT JOIN tetel t ON r.razon = t.razon
      LEFT JOIN pizza p ON t.pazon = p.fazon
      GROUP BY r.razon
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: '[translate:Adatbázis hiba]' });
  }
});

router.get('/:razon', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM rendeles WHERE razon = ?', [req.params.razon]);
    if (rows.length === 0) return res.status(404).json({ error: '[translate:A rendelés nem található]' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: '[translate:Adatbázis hiba]' });
  }
});

router.post('/', async (req, res) => {
  const { vazon, fazon, idopont } = req.body;
  if (!vazon || !fazon || !idopont) {
    return res.status(400).json({ error: '[translate:Érvénytelen rendelés adatok]' });
  }
  try {
    const [result] = await pool.query('INSERT INTO rendeles (vazon, fazon, idopont) VALUES (?, ?, ?)', [vazon, fazon, idopont]);
    res.status(201).json({ razon: result.insertId, vazon, fazon, idopont });
  } catch (err) {
    res.status(500).json({ error: '[translate:Adatbázis hiba]' });
  }
});

router.delete('/:razon', async (req, res) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await conn.query('DELETE FROM tetel WHERE razon = ?', [req.params.razon]);
    const [result] = await conn.query('DELETE FROM rendeles WHERE razon = ?', [req.params.razon]);
    if (result.affectedRows === 0) {
      await conn.rollback();
      return res.status(404).json({ error: '[translate:A rendelés nem található]' });
    }
    await conn.commit();
    res.status(204).end();
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ error: '[translate:Adatbázis hiba]' });
  } finally {
    conn.release();
  }
});

export default router;
