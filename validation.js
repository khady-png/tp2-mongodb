// Labo S5 — séquence 5, partie 2 : un schéma flexible, mais validé (démo D1)
// Commande : docker exec -it s5-client sh /scripts/rs.sh validation.js
db = db.getSiblingDB("teranga");
db.runCommand({ collMod: "commandes", validationLevel: "strict", validationAction: "error", validator: { $jsonSchema: {
  bsonType: "object",
  required: ["client", "date", "statut", "lignes", "total"],
  properties: {
    client: { bsonType: "object", required: ["id", "nom", "ville"] },
    date:   { bsonType: "date" },
    statut: { enum: ["en_attente", "expédiée", "livrée", "annulée"] },
    lignes: { bsonType: "array", minItems: 1, maxItems: 50 },
    total:  { bsonType: "int", minimum: 0 }
  }
} } });
try {
  db.commandes.insertOne({ _id: "CMD-TEST", client: { id: 1024, nom: "Awa Diop", ville: "Thiès" },
                           date: new Date(), statut: "payée", lignes: [], total: 0 });
} catch (e) {
  print("refusé : " + e.errmsg);
  e.errInfo.details.schemaRulesNotSatisfied.forEach(r =>
    (r.propertiesNotSatisfied || []).forEach(p => print(`  propriété ${p.propertyName} : ${p.details[0].operatorName}`)));
}
const ok = db.commandes.insertOne({ _id: "CMD-TEST", client: { id: 1024, nom: "Awa Diop", ville: "Thiès" },
                                   date: new Date(), statut: "en_attente",
                                   lignes: [{ produit: "P-205", nom: "Sucre 1 kg", categorie: "Épicerie", prix: 1000, qte: 1 }],
                                   total: 1000 });
print("accepté : " + ok.insertedId);
db.commandes.deleteOne({ _id: "CMD-TEST" });
