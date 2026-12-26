const { pool } = require('../config/db');
const { parseJsonColumn } = require('../services/storeService');

const ALLOWED_PRIORITIES = new Set(['Low', 'Medium', 'High']);
const ALLOWED_CATEGORIES = new Set([
  'Fashion',
  'Elektronik',
  'Beauty',
  'Hobi',
  'Lainnya',
]);

function normalizePriority(priority) {
  if (ALLOWED_PRIORITIES.has(priority)) return priority;
  return 'Medium';
}

function normalizeCategory(category) {
  if (ALLOWED_CATEGORIES.has(category)) return category;
  return 'Lainnya';
}

function serializeRow(row) {
  return {
    id: row.id,
    user_id: row.user_id,
    name: row.name,
    category: row.category || 'Lainnya',
    priority: row.priority || 'Medium',
    estimated_price: Number(row.estimated_price) || 0,
    image_url: row.image_url || '',
    is_purchased: Boolean(row.is_purchased),
    online_stores: parseJsonColumn(row.online_stores, []),
    offline_stores: parseJsonColumn(row.offline_stores, []),
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

async function getWishlist(req, res, next) {
  try {
    const [rows] = await pool.execute(
      `SELECT id, user_id, name, category, priority, estimated_price,
              image_url, is_purchased, online_stores, offline_stores,
              created_at, updated_at
       FROM wishlist_items
       WHERE user_id = ?
       ORDER BY created_at DESC, id DESC`,
      [req.user.id]
    );

    return res.json({ items: rows.map(serializeRow) });
  } catch (err) {
    return next(err);
  }
}

async function createItem(req, res, next) {
  try {
    const {
      name,
      category,
      priority,
      estimated_price,
      image_url,
      is_purchased,
      online_stores,
      offline_stores,
    } = req.body || {};

    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Nama barang wajib diisi.' });
    }

    const cleanName = name.trim().slice(0, 200);
    const cleanCategory = normalizeCategory(category);
    const cleanPriority = normalizePriority(priority);
    const cleanPrice = Math.max(0, Number(estimated_price) || 0);
    const cleanImage = image_url ? String(image_url).trim() : null;
    const cleanPurchased = Boolean(is_purchased);
    const cleanOnline = Array.isArray(online_stores) ? online_stores : [];
    const cleanOffline = Array.isArray(offline_stores) ? offline_stores : [];

    const [result] = await pool.execute(
      `INSERT INTO wishlist_items
         (user_id, name, category, priority, estimated_price, image_url, is_purchased, online_stores, offline_stores)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        req.user.id,
        cleanName,
        cleanCategory,
        cleanPriority,
        cleanPrice,
        cleanImage,
        cleanPurchased ? 1 : 0,
        JSON.stringify(cleanOnline),
        JSON.stringify(cleanOffline),
      ]
    );

    const [rows] = await pool.execute(
      'SELECT * FROM wishlist_items WHERE id = ? AND user_id = ? LIMIT 1',
      [result.insertId, req.user.id]
    );

    return res.status(201).json({
      message: 'Barang berhasil di-pin.',
      item: serializeRow(rows[0]),
    });
  } catch (err) {
    return next(err);
  }
}

async function syncItems(req, res, next) {
  const { items } = req.body || {};
  if (!Array.isArray(items) || items.length === 0) {
    return res.json({ message: 'Tidak ada item tamu untuk disinkronkan.', syncedCount: 0, items: [] });
  }

  let connection;
  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();

    let syncedCount = 0;
    for (const item of items) {
      if (!item || !item.name || !String(item.name).trim()) continue;

      await connection.execute(
        `INSERT INTO wishlist_items
           (user_id, name, category, priority, estimated_price, image_url, is_purchased, online_stores, offline_stores)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          req.user.id,
          String(item.name).trim().slice(0, 200),
          normalizeCategory(item.category),
          normalizePriority(item.priority),
          Math.max(0, Number(item.estimated_price) || 0),
          item.image_url ? String(item.image_url).trim() : null,
          item.is_purchased ? 1 : 0,
          JSON.stringify(Array.isArray(item.online_stores) ? item.online_stores : []),
          JSON.stringify(Array.isArray(item.offline_stores) ? item.offline_stores : []),
        ]
      );
      syncedCount += 1;
    }

    await connection.commit();

    const [rows] = await pool.execute(
      `SELECT id, user_id, name, category, priority, estimated_price,
              image_url, is_purchased, online_stores, offline_stores,
              created_at, updated_at
       FROM wishlist_items
       WHERE user_id = ?
       ORDER BY created_at DESC, id DESC`,
      [req.user.id]
    );

    return res.status(201).json({
      message: `${syncedCount} pin dari Mode Tamu berhasil disinkronkan.`,
      syncedCount,
      items: rows.map(serializeRow),
    });
  } catch (err) {
    if (connection) {
      await connection.rollback();
    }
    return next(err);
  } finally {
    if (connection) connection.release();
  }
}

async function updateItem(req, res, next) {
  try {
    const itemId = Number(req.params.id);
    if (!Number.isInteger(itemId) || itemId <= 0) {
      return res.status(400).json({ error: 'ID item tidak valid.' });
    }

    const [existingRows] = await pool.execute(
      'SELECT * FROM wishlist_items WHERE id = ? AND user_id = ? LIMIT 1',
      [itemId, req.user.id]
    );
    if (existingRows.length === 0) {
      return res.status(404).json({ error: 'Item wishlist tidak ditemukan.' });
    }

    const current = existingRows[0];
    const body = req.body || {};

    const updatedName =
      body.name !== undefined ? String(body.name).trim().slice(0, 200) : current.name;
    if (!updatedName) {
      return res.status(400).json({ error: 'Nama barang tidak boleh kosong.' });
    }

    const updatedCategory =
      body.category !== undefined ? normalizeCategory(body.category) : current.category;
    const updatedPriority =
      body.priority !== undefined ? normalizePriority(body.priority) : current.priority;
    const updatedPrice =
      body.estimated_price !== undefined
        ? Math.max(0, Number(body.estimated_price) || 0)
        : Number(current.estimated_price) || 0;
    const updatedImage =
      body.image_url !== undefined
        ? body.image_url
          ? String(body.image_url).trim()
          : null
        : current.image_url;
    const updatedPurchased =
      body.is_purchased !== undefined ? (body.is_purchased ? 1 : 0) : current.is_purchased;
    const updatedOnline =
      body.online_stores !== undefined
        ? JSON.stringify(Array.isArray(body.online_stores) ? body.online_stores : [])
        : typeof current.online_stores === 'string'
        ? current.online_stores
        : JSON.stringify(current.online_stores || []);
    const updatedOffline =
      body.offline_stores !== undefined
        ? JSON.stringify(Array.isArray(body.offline_stores) ? body.offline_stores : [])
        : typeof current.offline_stores === 'string'
        ? current.offline_stores
        : JSON.stringify(current.offline_stores || []);

    await pool.execute(
      `UPDATE wishlist_items
       SET name = ?, category = ?, priority = ?, estimated_price = ?,
           image_url = ?, is_purchased = ?, online_stores = ?, offline_stores = ?
       WHERE id = ? AND user_id = ?`,
      [
        updatedName,
        updatedCategory,
        updatedPriority,
        updatedPrice,
        updatedImage,
        updatedPurchased,
        updatedOnline,
        updatedOffline,
        itemId,
        req.user.id,
      ]
    );

    const [rows] = await pool.execute(
      'SELECT * FROM wishlist_items WHERE id = ? AND user_id = ? LIMIT 1',
      [itemId, req.user.id]
    );

    return res.json({
      message: 'Pin berhasil diperbarui.',
      item: serializeRow(rows[0]),
    });
  } catch (err) {
    return next(err);
  }
}

async function deleteItem(req, res, next) {
  try {
    const itemId = Number(req.params.id);
    if (!Number.isInteger(itemId) || itemId <= 0) {
      return res.status(400).json({ error: 'ID item tidak valid.' });
    }

    const [result] = await pool.execute(
      'DELETE FROM wishlist_items WHERE id = ? AND user_id = ?',
      [itemId, req.user.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Item wishlist tidak ditemukan.' });
    }

    return res.json({ message: 'Pin berhasil dihapus.', deletedId: itemId });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getWishlist,
  createItem,
  syncItems,
  updateItem,
  deleteItem,
};
