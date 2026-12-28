// TP2, question A3 : la cliente 1024 (Awa Diop) déménage de Thiès à Dakar
// Commande : docker exec -it s5-client sh /scripts/rs.sh a3.js
db = db.getSiblingDB("teranga");

if (db.commandes_ref.countDocuments() === 0 || db.lignes.countDocuments() === 0) {
  print("Modèle référencé absent : lancez d'abord modele_reference.js");
  quit(1);
}

const debut = ISODate("2026-09-01T00:00:00Z"), fin = ISODate("2026-10-01T00:00:00Z");
const filtre = { statut: "livrée", date: { $gte: debut, $lt: fin } };
const somme = prefixe => ({ $group: { _id: null, ca: { $sum: {
  $multiply: ["$" + prefixe + ".prix", "$" + prefixe + ".qte"] } } } });
const valeur = r => (r.length ? r[0].ca : 0);

const caImbrique = ville => valeur(db.commandes.aggregate([
  { $match: { ...filtre, "client.ville": ville } },
  { $unwind: "$lignes" },
  somme("lignes")
]).toArray());

const caReference = ville => valeur(db.commandes_ref.aggregate([
  { $match: filtre },
  { $lookup: { from: "clients", localField: "client_id", foreignField: "_id", as: "c" } },
  { $unwind: "$c" },
  { $match: { "c.ville": ville } },
  { $lookup: { from: "lignes", localField: "_id", foreignField: "commande_id", as: "l" } },
  { $unwind: "$l" },
  somme("l")
]).toArray());

function afficher(titre) {
  ["Thiès", "Dakar"].forEach(v =>
    print(`${titre.padEnd(26)} ${v.padEnd(6)} imbriqué ${caImbrique(v)} | référencé ${caReference(v)}`));
}

try {
  afficher("AVANT");

  db.clients.updateOne({ _id: 1024 }, { $set: { ville: "Dakar" } });
  afficher("APRÈS (clients modifié)");

  const r = db.commandes.updateMany({ "client.id": 1024 }, { $set: { "client.ville": "Dakar" } });
  print(`imbriqué : ${r.modifiedCount} documents modifiés sur ${r.matchedCount}`);
  afficher("APRÈS (copies mises à jour)");
} finally {
  db.clients.updateOne({ _id: 1024 }, { $set: { ville: "Thiès" } });
  db.commandes.updateMany({ "client.id": 1024 }, { $set: { "client.ville": "Thiès" } });
  print("Données remises à l'état initial (Awa Diop à Thiès).");
}
