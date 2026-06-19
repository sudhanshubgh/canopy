const XLSX = require('xlsx');
const bcrypt = require('bcryptjs');
const path = require('path');
const fs = require('fs');

const DB_PATH = path.join(__dirname, '../data/canopy_db.xlsx');

function initDb() {
  if (fs.existsSync(DB_PATH)) return;

  const adminHash = bcrypt.hashSync('admin123', 10);

  const learners = [
    { id: 'admin', name: 'Admin', category: 'admin', pin_hash: adminHash, role: 'admin', created_at: new Date().toISOString() },
  ];

  const categories = [
    { id: 'qa', name: 'QA Automation', color: '#C99A3B' },
    { id: 'frontend', name: 'Frontend Dev', color: '#3E6E8E' },
    { id: 'backend', name: 'Backend Dev', color: '#B2543A' },
    { id: 'devops', name: 'DevOps & Cloud', color: '#6E8C5A' },
    { id: 'ai', name: 'AI & Automation', color: '#6B4E71' },
  ];

  const logs = [];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(learners), 'Learners');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(logs.length ? logs : [{ id: '', learner_id: '', date: '', topic: '', minutes: 0, confidence: 0, notes: '', resource: '', category: '', created_at: '', updated_at: '' }]), 'Logs');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(categories), 'Categories');

  XLSX.writeFile(wb, DB_PATH);
  console.log('✅ canopy_db.xlsx created at', DB_PATH);
}

module.exports = { initDb, DB_PATH };
