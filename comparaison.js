// Labo S5 — TP2, partie A : la même question posée aux deux modèles
// « Chiffre d'affaires par ville et par catégorie, commandes livrées en septembre 2026 »
// Commande : docker exec -it s5-client sh /scripts/rs.sh comparaison.js
db = db.getSiblingDB("teranga");
const debut = ISODate("2026-09-01T00:00:00Z"), fin = ISODate("2026-10-01T00:00:00Z");
const tri = { $sort: { ca: -1, "_id.ville": 1, "_id.categorie": 1 } };

const imbrique = [
  { $match: { statut: "livrée", date: { $gte: debut, $lt: fin } } },
  { $unwind: "$lignes" },
  { $group: { _id: { ville: "$client.ville", categorie: "$lignes.categorie" },
              ca: { $sum: { $multiply: ["$lignes.prix", "$lignes.qte"] } } } },
  tri
];
const reference = [
  { $match: { statut: "livrée", date: { $gte: debut, $lt: fin } } },
  { $lookup: { from: "clients", localField: "client_id", foreignField: "_id", as: "client" } },
  { $unwind: "$client" },
  { $lookup: { from: "lignes", localField: "_id", foreignField: "commande_id", as: "lignes" } },
  { $unwind: "$lignes" },
  { $lookup: { from: "produits", localField: "lignes.produit_id", foreignField: "_id", as: "produit" } },
  { $unwind: "$produit" },
  { $group: { _id: { ville: "$client.ville", categorie: "$produit.categorie" },
              ca: { $sum: { $multiply: ["$lignes.prix", "$lignes.qte"] } } } },
  tri
];
function mesurer(coll, pipeline) {          // meilleure de 3 exécutions
  let meilleur = Infinity, res;
  for (let i = 0; i < 3; i++) {
    const t0 = Date.now();
    res = db.getCollection(coll).aggregate(pipeline).toArray();
    meilleur = Math.min(meilleur, Date.now() - t0);
  }
  return [res, meilleur];
}
const [ra, ta] = mesurer("commandes", imbrique);
const [rb, tb] = mesurer("commandes_ref", reference);
print(`modèle imbriqué  : ${imbrique.length} étapes, ${ra.length} groupes, ${ta} ms`);
print(`modèle référencé : ${reference.length} étapes dont 3 $lookup, ${rb.length} groupes, ${tb} ms`);
print(`résultats identiques : ${JSON.stringify(ra) === JSON.stringify(rb)}`);
print("Les 5 premiers groupes :");
ra.slice(0, 5).forEach(g => print(`  ${g._id.ville.padEnd(12)} ${g._id.categorie.padEnd(12)} ${String(g.ca).padStart(9)} FCFA`));
