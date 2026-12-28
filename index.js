// Labo S5 — séquence 5, partie 3 : l'ordre des champs d'un index composé (démo D2)
// « Les 10 plus grosses commandes livrées depuis le 1er octobre 2026 »
// Commande : docker exec -it s5-client sh /scripts/rs.sh index.js
db = db.getSiblingDB("teranga");
const filtre = { statut: "livrée", date: { $gte: ISODate("2026-10-01T00:00:00Z") } };
const index = [
  { date: 1, statut: 1 },              // plage d'abord
  { statut: 1, date: 1 },              // égalité, puis plage
  { statut: 1, total: -1, date: 1 }    // égalité, tri, plage : la règle ESR
];
db.commandes.dropIndexes();
index.forEach(i => db.commandes.createIndex(i));
function etapes(p) { return p.inputStage ? etapes(p.inputStage).concat([p.stage]) : [p.stage]; }
function essai(nom, hint) {
  const c = db.commandes.find(filtre).sort({ total: -1 }).limit(10);
  const e = (hint ? c.hint(hint) : c).explain("executionStats");
  const s = e.executionStats;
  print(`${nom.padEnd(34)} ${etapes(e.queryPlanner.winningPlan).join(" > ").padEnd(32)}`
        + ` clés ${String(s.totalKeysExamined).padStart(5)}  documents ${String(s.totalDocsExamined).padStart(5)}  renvoyés ${s.nReturned}`);
}
essai("sans index (parcours complet)", { $natural: 1 });
index.forEach(i => essai(JSON.stringify(i), i));
const choix = db.commandes.find(filtre).sort({ total: -1 }).limit(10).explain().queryPlanner.winningPlan;
print("index choisi par MongoDB : " + JSON.stringify((function f(p) { return p.keyPattern || f(p.inputStage); })(choix)));
const top = db.commandes.find(filtre, { _id: 1, total: 1, "client.nom": 1 }).sort({ total: -1 }).limit(3).toArray();
top.forEach(c => print(`  ${c._id}  ${c.total} FCFA  ${c.client.nom}`));
