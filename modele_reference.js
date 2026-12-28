// Labo S5 — le MÊME contenu en modèle RÉFÉRENCÉ (à la manière des tables relationnelles)
//   commandes_ref : { _id, client_id, date, statut }       lignes : { commande_id, produit_id, qte, prix }
//   les noms et catégories restent dans produits, la ville dans clients.
// Commande : docker exec -it s5-client sh /scripts/rs.sh modele_reference.js
db = db.getSiblingDB("teranga");
db.commandes_ref.drop();
db.lignes.drop();
db.commandes.aggregate([{ $project: { client_id: "$client.id", date: 1, statut: 1 } }, { $out: "commandes_ref" }]);
db.commandes.aggregate([
  { $unwind: "$lignes" },
  { $project: { _id: 0, commande_id: "$_id", produit_id: "$lignes.produit", qte: "$lignes.qte", prix: "$lignes.prix" } },
  { $out: "lignes" }
]);
db.lignes.createIndex({ commande_id: 1 });     // sans cet index, chaque $lookup parcourrait toutes les lignes
const taille = c => (db.getCollection(c).stats().size / 1048576).toFixed(1) + " Mo";
print(`modèle imbriqué  : commandes ${db.commandes.countDocuments()} documents, ${taille("commandes")}`);
print(`modèle référencé : commandes_ref ${db.commandes_ref.countDocuments()} documents, ${taille("commandes_ref")} ;`
      + ` lignes ${db.lignes.countDocuments()} documents, ${taille("lignes")}`);
printjson(db.commandes_ref.findOne({ _id: "CMD-0457" }));
printjson(db.lignes.find({ commande_id: "CMD-0457" }, { _id: 0 }).toArray());
