// Labo S5 — création du replica set rs-s5 (une seule fois, après le premier démarrage)
// Commande : docker exec s5-mongo1 mongosh --quiet /scripts/init-rs.js
// s5-mongo1 a la priorité 2 : il est élu primaire quand il est disponible.
const r = rs.initiate({ _id: "rs-s5", members: [
  { _id: 0, host: "s5-mongo1:27017", priority: 2 },
  { _id: 1, host: "s5-mongo2:27017", priority: 1 },
  { _id: 2, host: "s5-mongo3:27017", priority: 1 }
] });
print("rs.initiate : " + (r.ok === 1 ? "ok" : r.codeName));
while (!db.hello().isWritablePrimary) sleep(500);       // attendre l'élection
rs.status().members.forEach(m => print(`  ${m.name}  ${m.stateStr}`));
