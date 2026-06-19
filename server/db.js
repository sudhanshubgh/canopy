const XLSX = require('xlsx');
const { DB_PATH } = require('./initDb');

function readDb() {
  const wb = XLSX.readFile(DB_PATH);
  const learners = XLSX.utils.sheet_to_json(wb.Sheets['Learners'] || {});
  const logs = XLSX.utils.sheet_to_json(wb.Sheets['Logs'] || {});
  const categories = XLSX.utils.sheet_to_json(wb.Sheets['Categories'] || {});
  return { learners, logs: logs.filter(l => l.id), categories };
}

function writeDb({ learners, logs, categories }) {
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(learners.length ? learners : [{ id: '', name: '', category: '', pin_hash: '', role: '', created_at: '' }]), 'Learners');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(logs.length ? logs : [{ id: '', learner_id: '', date: '', topic: '', minutes: 0, confidence: 0, notes: '', resource: '', category: '', created_at: '', updated_at: '' }]), 'Logs');
  XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(categories.length ? categories : [{ id: '', name: '', color: '' }]), 'Categories');
  XLSX.writeFile(wb, DB_PATH);
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

module.exports = { readDb, writeDb, generateId };
