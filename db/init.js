const fs = require('fs');
const path = require('path');
const initSqlJs = require('sql.js');

const DB_PATH = path.join(__dirname, 'marketplace.db');

class Statement {
  constructor(db, sql) {
    this.db = db;
    this.sql = sql;
  }

  _run(params = []) {
    this.db.run(this.sql, params);
    const idResult = this.db.exec('SELECT last_insert_rowid() as id');
    const lastInsertRowid = idResult.length ? idResult[0].values[0][0] : 0;
    return {
      lastInsertRowid,
      changes: this.db.getRowsModified()
    };
  }

  get(...params) {
    const stmt = this.db.prepare(this.sql);
    stmt.bind(params);
    if (stmt.step()) {
      const row = stmt.getAsObject();
      stmt.free();
      return row;
    }
    stmt.free();
    return undefined;
  }

  all(...params) {
    const stmt = this.db.prepare(this.sql);
    stmt.bind(params);
    const results = [];
    while (stmt.step()) {
      results.push(stmt.getAsObject());
    }
    stmt.free();
    return results;
  }

  run(...params) {
    return this._run(params);
  }
}

function createDbWrapper(sqliteDb) {
  return {
    prepare(sql) {
      return new Statement(sqliteDb, sql);
    },
    exec(sql) {
      sqliteDb.exec(sql);
    },
    save() {
      const data = sqliteDb.export();
      fs.writeFileSync(DB_PATH, Buffer.from(data));
    }
  };
}

async function initDatabase() {
  const SQL = await initSqlJs();

  if (fs.existsSync(DB_PATH)) {
    fs.unlinkSync(DB_PATH);
  }

  const sqliteDb = new SQL.Database();

  const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  const seed = fs.readFileSync(path.join(__dirname, 'seed.sql'), 'utf8');

  sqliteDb.exec(schema);
  sqliteDb.exec(seed);

  const db = createDbWrapper(sqliteDb);
  db.save();

  return db;
}

module.exports = { initDatabase, DB_PATH };
