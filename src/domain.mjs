import {fail,required,number,id,now,words,similarity,completion} from './server.mjs';
export const serviceName="Insight Query";
export const operations=[
  {
    "path": "/api/import",
    "title": "Import records",
    "description": "Load structured amounts grouped by category and day.",
    "method": "POST",
    "example": {
      "rows": [
        {
          "category": "Software",
          "amount": 120,
          "day": "2026-12-01"
        },
        {
          "category": "Travel",
          "amount": 80,
          "day": "2026-12-02"
        },
        {
          "category": "Software",
          "amount": 50,
          "day": "2026-12-03"
        }
      ]
    }
  },
  {
    "path": "/api/query",
    "title": "Ask data",
    "description": "Natural language converted to a safe aggregation plan.",
    "method": "POST",
    "example": {
      "question": "Total amount by category"
    }
  },
  {
    "path": "/api/records",
    "title": "Data preview",
    "description": "Inspect first 100 rows.",
    "method": "GET",
    "example": {}
  },
  {
    "path": "/api/reports",
    "title": "Report history",
    "description": "Review previous aggregation plans.",
    "method": "GET",
    "example": {}
  }
];
export function setup(db){db.exec(`CREATE TABLE IF NOT EXISTS records(id TEXT PRIMARY KEY,category TEXT,amount REAL,day TEXT);CREATE TABLE IF NOT EXISTS reports(id TEXT PRIMARY KEY,question TEXT,plan TEXT,created TEXT);`);}
export const handlers={

 'POST /api/import':(d,b)=>{if(!Array.isArray(b.rows)||b.rows.length<1||b.rows.length>10000)fail('Provide 1–10,000 rows');const rows=b.rows.map(r=>{const day=required(r.day,'day');if(!/^\d{4}-\d{2}-\d{2}$/.test(day)||!Number.isFinite(Date.parse(day)))fail('day must be YYYY-MM-DD');return [id(),required(r.category,'category'),number(r.amount,'amount',-1e12),day];});d.exec('BEGIN');try{const add=d.prepare('INSERT INTO records VALUES(?,?,?,?)');rows.forEach(r=>add.run(...r));d.exec('COMMIT');}catch(e){d.exec('ROLLBACK');throw e;}return {imported:rows.length};},
 'POST /api/query':async(d,b)=>{const question=required(b.question,'question');let metric=/average|mean/i.test(question)?'average':/count|how many/i.test(question)?'count':'sum';let group=/day|date|daily/i.test(question)?'day':/category|group|by/i.test(question)?'category':'none';const answer=await completion([{role:'system',content:'Convert question to JSON only with metric (sum,average,count) and group (category,day,none). Never output SQL.'},{role:'user',content:question}]);if(answer){try{const p=JSON.parse(answer.content);if(['sum','average','count'].includes(p.metric)&&['category','day','none'].includes(p.group)){metric=p.metric;group=p.group;}}catch{}}
 const fn={sum:'SUM(amount)',average:'AVG(amount)',count:'COUNT(*)'}[metric],column={category:'category',day:'day'}[group];const sql=column?'SELECT '+column+' AS label, '+fn+' AS value FROM records GROUP BY '+column+' ORDER BY label':'SELECT '+fn+' AS value FROM records';const rows=d.prepare(sql).all(),plan={metric,group};d.prepare('INSERT INTO reports VALUES(?,?,?,?)').run(id(),question,JSON.stringify(plan),now());return {plan,sql,rows};},
 'GET /api/reports':d=>d.prepare('SELECT * FROM reports ORDER BY created DESC').all(),
 'GET /api/records':d=>d.prepare('SELECT * FROM records LIMIT 100').all()

};
