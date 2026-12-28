// Labo S5 — séquence 5, partie 4 : un pipeline d'agrégation, étape par étape (démo D3)
// Q6 de la S3 : chiffre d'affaires par catégorie et par mois, commandes livrées du 3e trimestre 2026
// Commande : docker exec -it s5-client sh /scripts/rs.sh pipeline.js
db = db.getSiblingDB("teranga");
const pipeline = [
  { $match: { statut: "livrée", date: { $gte: ISODate("2026-07-01T00:00:00Z"), $lt: ISODate("2026-10-01T00:00:00Z") } } },
  { $unwind: "$lignes" },
  { $group: { _id: { mois: { $dateToString: { format: "%Y-%m", date: "$date" } }, categorie: "$lignes.categorie" },
              ca: { $sum: { $multiply: ["$lignes.prix", "$lignes.qte"] } }, unites: { $sum: "$lignes.qte" } } },
  { $sort: { "_id.mois": 1, ca: -1 } }
];
// combien de documents sortent de chaque étape ?
print(`entrée          : ${db.commandes.countDocuments()} commandes`);
["$match", "$unwind", "$group", "$sort"].forEach((nom, i) => {
  const n = db.commandes.aggregate(pipeline.slice(0, i + 1).concat([{ $count: "n" }])).toArray()[0].n;
  print(`après ${nom.padEnd(9)} : ${n}`);
});
db.commandes.aggregate(pipeline).forEach(g =>
  print(`  ${g._id.mois}  ${g._id.categorie.padEnd(10)} ${String(g.ca).padStart(10)} FCFA  ${String(g.unites).padStart(6)} unités`));
