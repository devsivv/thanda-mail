const express = require('express');
const router = express.Router();
const supabase = require('../lib/supabase');

// GET all templates
router.get('/', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('templates')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET single template
router.get('/:id', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('templates')
      .select('*')
      .eq('id', req.params.id)
      .single();

    if (error) throw error;
    res.json({ success: true, data });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// POST create template
router.post('/', async (req, res) => {
  const { name, subject, body } = req.body;
  if (!name || !subject || !body) {
    return res.status(400).json({ success: false, message: 'Missing required fields' });
  }

  try {
    // Check for duplicate name (case-insensitive)
    const { data: existing } = await supabase
      .from('templates')
      .select('id')
      .ilike('name', name)
      .limit(1);

    if (existing && existing.length > 0) {
      return res.status(400).json({ success: false, message: 'Template already exists' });
    }

    const { data, error } = await supabase
      .from('templates')
      .insert([{ name, subject, body }])
      .select();

    if (error) throw error;
    res.json({ success: true, data: data[0] });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// PUT update template
router.put('/:id', async (req, res) => {
  const { name, subject, body } = req.body;

  try {
    const { data, error } = await supabase
      .from('templates')
      .update({ name, subject, body })
      .eq('id', req.params.id)
      .select();

    if (error) throw error;
    res.json({ success: true, data: data[0] });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// DELETE template
router.delete('/:id', async (req, res) => {
  try {
    const { error } = await supabase
      .from('templates')
      .delete()
      .eq('id', req.params.id);

    if (error) throw error;
    res.json({ success: true, message: 'Template deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
