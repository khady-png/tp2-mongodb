db = db.getSiblingDB("teranga");
function afficher(titre, pipeline) {
  print("== " + titre);
  db.commandes.aggregate(pipeline).forEach(d => print("  " + JSON.stringify(d)));
}
const livree = { statut: "livrée" };

// B5a : combien de clients ont au moins 30 commandes livrées ?
afficher("B5a", [
  { $match: livree },
  { $group: { _id: "$client.id", n: { $sum: 1 } } },
  { $match: { n: { $gte: 30 } } },
  { $count: "clients_fideles" }
]);

// B5b : les 5 meilleurs clients par chiffre d'affaires, avec leur nom
afficher("B5b", [
  { $match: livree },
  { $group: { _id: "$client.id", nom: { $first: "$client.nom" }, ca: { $sum: "$total" }, commandes: { $sum: 1 } } },
  { $sort: { ca: -1, _id: 1 } },
  { $limit: 5 }
]);

// B6 : répartition par tranche de montant
afficher("B6", [
  { $match: livree },
  { $bucket: { groupBy: "$total", boundaries: [0, 5000, 10000, 25000, 50000], default: "50000 et plus",
      output: { commandes: { $sum: 1 }, ca: { $sum: "$total" } } } }
]);

// B7 (bonus) : CA cumulé depuis janvier, mois par mois
afficher("B7", [
  { $match: { ...livree, date: { $gte: ISODate("2026-01-01T00:00:00Z"), $lt: ISODate("2027-01-01T00:00:00Z") } } },
  { $group: { _id: { $dateToString: { format: "%Y-%m", date: "$date" } }, ca: { $sum: "$total" } } },
  { $setWindowFields: { sortBy: { _id: 1 }, output: { cumul: { $sum: "$ca", window: { documents: ["unbounded", "current"] } } } } },
  { $sort: { _id: 1 } }
]);