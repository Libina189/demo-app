const initSqlJs = require('sql.js');
const path = require('path');
const fs = require('fs');

const DB_PATH = path.join(__dirname, 'data.db');

let db = null;

async function init() {
  const SQL = await initSqlJs();
  if (fs.existsSync(DB_PATH)) {
    const buffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(buffer);
  } else {
    db = new SQL.Database();
  }

  db.run(`
    CREATE TABLE IF NOT EXISTS items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Add new columns if they don't exist (migration for existing DBs)
  const columnsToAdd = [
    { name: 'father', type: 'TEXT' },
    { name: 'mother', type: 'TEXT' },
    { name: 'spouse', type: 'TEXT' },
  ];
  for (const col of columnsToAdd) {
    try {
      db.run(`ALTER TABLE items ADD COLUMN ${col.name} ${col.type}`);
      save();
    } catch (e) {
      // Column already exists, ignore
    }
  }

  return db;
}

function save() {
  if (db) {
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(DB_PATH, buffer);
  }
}

function rowToObject(columns, values) {
  return columns.reduce((obj, col, i) => {
    obj[col] = values[i];
    return obj;
  }, {});
}

const getAll = () => {
  const result = db.exec('SELECT * FROM items ORDER BY created_at DESC');
  if (!result.length || !result[0].values.length) return [];
  return result[0].values.map((row) => rowToObject(result[0].columns, row));
};

const getById = (id) => {
  const result = db.exec('SELECT * FROM items WHERE id = $id', { $id: id });
  if (!result.length || !result[0].values.length) return null;
  return rowToObject(result[0].columns, result[0].values[0]);
};

const create = (name, description, father, mother, spouse) => {
  db.run('INSERT INTO items (name, description, father, mother, spouse) VALUES (:name, :desc, :father, :mother, :spouse)', {
    ':name': name,
    ':father': father || '',
    ':mother': mother || '',
    ':spouse': spouse || '',
    ':desc': description || '',
  });
  const result = db.exec('SELECT last_insert_rowid() as id');
  const id = result[0].values[0][0];
  save();
  return getById(id);
};

const update = (id, name, description, father, mother, spouse) => {
  db.run('UPDATE items SET name = :name, description = :desc, father = :father, mother = :mother, spouse = :spouse WHERE id = :id', {
    ':name': name,
    ':desc': description || '',
    ':father': father || '',
    ':mother': mother || '',
    ':spouse': spouse || '',
    ':id': id,
  });
  save();
  return getById(id);
};

const remove = (id) => {
  db.run('DELETE FROM items WHERE id = :id', { ':id': id });
  save();
};

module.exports = { init, getAll, getById, create, update, remove };
