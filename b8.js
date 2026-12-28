db = db.getSiblingDB("teranga");
const pipelineQ6 = [
  { $match: { statut: "livrée", date: { $gte: ISODate("2026-07-01T00:00:00Z"), $lt: ISODate("2026-10-01T00:00:00Z") } } },
  { $unwind: "$lignes" },
  { $group: { _id: { mois: { $dateToString: { format: "%Y-%m", date: "$date" } }, categorie: "$lignes.categorie" }, ca: { $sum: { $multiply: ["$lignes.prix", "$lignes.qte"] } } } },
  { $sort: { "_id.mois": 1, ca: -1 } }
];
function mesure() {
  const x = db.commandes.explain("executionStats").aggregate(pipelineQ6);
  const es = x.executionStats || x.stages[0].$cursor.executionStats;
  const wp = x.queryPlanner ? x.queryPlanner.winningPlan : x.stages[0].$cursor.queryPlanner.winningPlan;
  const st = p => p.inputStage ? [p.stage].concat(st(p.inputStage)) : [p.stage];
  return { plan: (wp.queryPlan ? st(wp.queryPlan) : st(wp)).join(" > "), cles: es.totalKeysExamined, docs: es.totalDocsExamined, renvoyes: es.nReturned };
}
db.commandes.dropIndexes();
print("sans index          : " + JSON.stringify(mesure()));
db.commandes.createIndex({ statut: 1, date: 1 });
print("index statut + date : " + JSON.stringify(mesure()));
db.commandes.dropIndexes();