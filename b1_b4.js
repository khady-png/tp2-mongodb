db = db.getSiblingDB("teranga");
function afficher(titre, pipeline) {
  print("== " + titre);
  db.commandes.aggregate(pipeline).forEach(d => print("  " + JSON.stringify(d)));
}
const livree = { statut: "livrée" };

// B1 : CA et nombre de commandes livrées par mois (2026)
afficher("B1", [
  { $match: { ...livree, date: { $gte: ISODate("2026-01-01T00:00:00Z"), $lt: ISODate("2027-01-01T00:00:00Z") } } },
  { $group: { _id: { $dateToString: { format: "%Y-%m", date: "$date" } }, ca: { $sum: "$total" }, commandes: { $sum: 1 } } },
  { $sort: { _id: 1 } }
]);

// B2 : CA par catégorie, 3e trimestre
afficher("B2", [
  { $match: { ...livree, date: { $gte: ISODate("2026-07-01T00:00:00Z"), $lt: ISODate("2026-10-01T00:00:00Z") } } },
  { $unwind: "$lignes" },
  { $group: { _id: "$lignes.categorie", ca: { $sum: { $multiply: ["$lignes.prix", "$lignes.qte"] } } } },
  { $sort: { ca: -1 } }
]);

// B3 : par ville, nombre de commandes et panier moyen arrondi, du plus grand au plus petit
afficher("B3", [
  { $match: livree },
  { $group: { _id: "$client.ville", commandes: { $sum: 1 }, panier_moyen: { $avg: "$total" } } },
  { $set: { panier_moyen: { $round: ["$panier_moyen", 0] } } },
  { $sort: { panier_moyen: -1, _id: 1 } }
]);

// B4 : les 3 produits les plus vendus (en unités) de chaque catégorie
afficher("B4", [
  { $match: livree },
  { $unwind: "$lignes" },
  { $group: { _id: { categorie: "$lignes.categorie", produit: "$lignes.produit", nom: "$lignes.nom" }, unites: { $sum: "$lignes.qte" } } },
  { $sort: { "_id.categorie": 1, unites: -1, "_id.produit": 1 } },
  { $group: { _id: "$_id.categorie", top3: { $push: { produit: "$_id.produit", nom: "$_id.nom", unites: "$unites" } } } },
  { $set: { top3: { $slice: ["$top3", 3] } } },
  { $sort: { _id: 1 } }
]);