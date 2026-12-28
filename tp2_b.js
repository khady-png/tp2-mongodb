// Labo S5 — TP2, partie B : vos pipelines d'agrégation (à compléter)
// Commande : docker exec -it s5-client sh /scripts/rs.sh tp2_b.js     (le fichier est en lecture seule dans
// le conteneur : copiez-le dans un dossier à vous, complétez-le, et collez vos pipelines dans mongosh)
db = db.getSiblingDB("teranga");
function afficher(titre, pipeline, coll = "commandes") {
  print("== " + titre);
  if (pipeline.length === 0) { print("  (à compléter)"); return; }
  db.getCollection(coll).aggregate(pipeline).forEach(d => print("  " + JSON.stringify(d)));
}
// B1 — Chiffre d'affaires et nombre de commandes livrées, par mois (2026), dans l'ordre des mois.
afficher("B1", []);
// B2 — Chiffre d'affaires par catégorie de produits, commandes livrées du 3e trimestre (juillet à septembre).
afficher("B2", []);
// B3 — Par ville : nombre de commandes livrées et panier moyen (arrondi au franc), du plus grand panier au plus petit.
afficher("B3", []);
// B4 — Les 3 produits les plus vendus (en unités) de chaque catégorie, toutes commandes livrées.
afficher("B4", []);
// B5 — Combien de clients ont au moins 30 commandes livrées ? Puis les 5 meilleurs clients par chiffre d'affaires, avec leur nom.
afficher("B5", []);
// B6 — Répartition des commandes livrées par tranche de montant : [0 ; 5 000[, [5 000 ; 10 000[, [10 000 ; 25 000[,
//      [25 000 ; 50 000[, 50 000 et plus.
afficher("B6", []);
// B7 (bonus) — Chiffre d'affaires cumulé depuis janvier, mois par mois ($setWindowFields).
afficher("B7", []);
