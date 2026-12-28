// Labo S5 — TP2, partie C : deux nœuds sur trois arrêtés, plus de majorité
// À lancer sur le nœud restant, en connexion directe, par exemple :
// docker exec -it s5-client mongosh --quiet "mongodb://s5-mongo3:27017/?directConnection=true" /scripts/sans_majorite.js
db = db.getSiblingDB("teranga");
db.getMongo().setReadPref("secondaryPreferred");
const moi = db.hello();
print(`ce nœud : ${moi.me} ; primaire connu : ${moi.primary || "aucun"} ; écritures possibles : ${moi.isWritablePrimary}`);
rs.status().members.forEach(m => print(`  ${m.name.padEnd(16)} ${m.stateStr}`));
print(`lecture : ${db.commandes.countDocuments()} commandes, prix de P-778 = ${db.produits.findOne({ _id: "P-778" }).prix}`);
try {
  db.produits.updateOne({ _id: "P-778" }, { $set: { prix: 17000 } });
} catch (e) {
  print(`écriture refusée : ${e.codeName}`);
}
