// Labo S5 — données de Teranga Shop, modèle IMBRIQUÉ : 60 produits, 2 000 clients, 40 000 commandes
// Commande : docker exec -it s5-client sh /scripts/rs.sh donnees.js   (environ 20 secondes)
// Générateur déterministe : tout le monde obtient exactement les mêmes données.
// Aucun index secondaire n'est créé : ils sont l'objet de la démo D2 et du TP2.
db = db.getSiblingDB("teranga");

function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const alea = mulberry32(2025);

// ---- produits : le catalogue de tous les labos
const catalogue = [["P-778", "Riz parfumé 25 kg", "Épicerie", 18500], ["P-112", "Huile 5 L", "Épicerie", 6500], ["P-205", "Sucre 1 kg", "Épicerie", 1000], ["P-340", "Café Touba 500 g", "Boissons", 3000], ["P-520", "Thé vert 200 g", "Boissons", 2500], ["P-610", "Lait en poudre 400 g", "Épicerie", 2750], ["P-1001", "Savon (petit format)", "Entretien", 500], ["P-1002", "Lait concentré (petit format)", "Épicerie", 850], ["P-1003", "Farine (petit format)", "Épicerie", 1200], ["P-1004", "Pâtes (petit format)", "Épicerie", 1550], ["P-1005", "Tomate concentrée (petit format)", "Épicerie", 1900], ["P-1006", "Bouillon (petit format)", "Épicerie", 2250], ["P-1007", "Mil (petit format)", "Épicerie", 2600], ["P-1008", "Maïs (petit format)", "Épicerie", 2950], ["P-1009", "Arachide (petit format)", "Épicerie", 3300], ["P-1010", "Oignons (petit format)", "Épicerie", 3650], ["P-1011", "Pommes de terre (petit format)", "Épicerie", 4000], ["P-1012", "Lessive (petit format)", "Entretien", 4350], ["P-1013", "Eau minérale (petit format)", "Boissons", 4700], ["P-1014", "Jus de bissap (petit format)", "Boissons", 5050], ["P-1015", "Jus de bouye (petit format)", "Boissons", 5400], ["P-1016", "Biscuits (petit format)", "Épicerie", 5750], ["P-1017", "Sardines (petit format)", "Épicerie", 6100], ["P-1018", "Thon (petit format)", "Épicerie", 6450], ["P-1019", "Vinaigre (petit format)", "Épicerie", 6800], ["P-1020", "Moutarde (petit format)", "Épicerie", 7150], ["P-1021", "Mayonnaise (petit format)", "Épicerie", 7500], ["P-1022", "Poivre (petit format)", "Épicerie", 7850], ["P-1023", "Sel iodé (petit format)", "Épicerie", 8200], ["P-1024", "Couscous (petit format)", "Épicerie", 8550], ["P-1025", "Fonio (petit format)", "Épicerie", 8900], ["P-1026", "Niébé (petit format)", "Épicerie", 9250], ["P-1027", "Dattes (petit format)", "Épicerie", 600], ["P-1028", "Savon (grand format)", "Entretien", 950], ["P-1029", "Lait concentré (grand format)", "Épicerie", 1300], ["P-1030", "Farine (grand format)", "Épicerie", 1650], ["P-1031", "Pâtes (grand format)", "Épicerie", 2000], ["P-1032", "Tomate concentrée (grand format)", "Épicerie", 2350], ["P-1033", "Bouillon (grand format)", "Épicerie", 2700], ["P-1034", "Mil (grand format)", "Épicerie", 3050], ["P-1035", "Maïs (grand format)", "Épicerie", 3400], ["P-1036", "Arachide (grand format)", "Épicerie", 3750], ["P-1037", "Oignons (grand format)", "Épicerie", 4100], ["P-1038", "Pommes de terre (grand format)", "Épicerie", 4450], ["P-1039", "Lessive (grand format)", "Entretien", 4800], ["P-1040", "Eau minérale (grand format)", "Boissons", 5150], ["P-1041", "Jus de bissap (grand format)", "Boissons", 5500], ["P-1042", "Jus de bouye (grand format)", "Boissons", 5850], ["P-1043", "Biscuits (grand format)", "Épicerie", 6200], ["P-1044", "Sardines (grand format)", "Épicerie", 6550], ["P-1045", "Thon (grand format)", "Épicerie", 6900], ["P-1046", "Vinaigre (grand format)", "Épicerie", 7250], ["P-1047", "Moutarde (grand format)", "Épicerie", 7600], ["P-1048", "Mayonnaise (grand format)", "Épicerie", 7950], ["P-1049", "Poivre (grand format)", "Épicerie", 8300], ["P-1050", "Sel iodé (grand format)", "Épicerie", 8650], ["P-1051", "Couscous (grand format)", "Épicerie", 9000], ["P-1052", "Fonio (grand format)", "Épicerie", 9350], ["P-1053", "Niébé (grand format)", "Épicerie", 700], ["P-1054", "Dattes (grand format)", "Épicerie", 1050]];
const produits = catalogue.map(([id, nom, categorie, prix]) => ({ _id: id, nom, categorie, prix }));
const P = Object.fromEntries(produits.map(p => [p._id, p]));
db.produits.drop();
db.produits.insertMany(produits);

// ---- clients : les 9 de référence, puis 1 991 clients générés (identifiants 10001 à 11991)
const villes = ["Dakar", "Thiès", "Touba", "Saint-Louis", "Kaolack", "Mbour", "Ziguinchor", "Louga", "Kolda"];
const poidsVilles = [0.34, 0.14, 0.12, 0.09, 0.08, 0.08, 0.06, 0.05, 0.04];
const prenoms = ["Aïssatou", "Mamadou", "Ndeye", "Ibrahima", "Coumba", "Abdoulaye", "Fatoumata", "Modou", "Astou",
                 "Babacar", "Rokhaya", "Alioune", "Mariama", "Cheikh", "Khady", "Ousmane", "Awa", "Pape"];
const noms = ["Diop", "Ndiaye", "Fall", "Sarr", "Ba", "Sow", "Gueye", "Faye", "Diallo", "Mbaye", "Seck", "Cissé",
              "Kane", "Thiam", "Niang", "Diouf"];
function tirer(liste, poids) {
  let x = alea(), cumul = 0;
  for (let i = 0; i < liste.length; i++) { cumul += poids[i]; if (x < cumul) return liste[i]; }
  return liste[liste.length - 1];
}
const reference = [[1024, "Awa Diop", "Thiès"], [1025, "Ibou Sarr", "Dakar"], [2051, "Fatou Ndiaye", "Saint-Louis"], [2052, "Moussa Fall", "Kaolack"], [3310, "Aminata Ba", "Ziguinchor"], [3311, "Cheikh Diallo", "Kolda"], [4100, "Mariama Sow", "Touba"], [4101, "Ousmane Gueye", "Mbour"], [5200, "Khady Faye", "Louga"]];
const clients = reference.map(([id, nom, ville]) => ({ _id: id, nom, ville, inscription: new Date(Date.UTC(2024, 0, 15)) }));
for (let id = 10001; id <= 11991; id++) {
  clients.push({
    _id: id,
    nom: prenoms[Math.floor(alea() * prenoms.length)] + " " + noms[Math.floor(alea() * noms.length)],
    ville: tirer(villes, poidsVilles),
    inscription: new Date(Date.UTC(2023, 0, 1) + Math.floor(alea() * 1095) * 86400000)
  });
}
db.clients.drop();
db.clients.insertMany(clients);

// ---- commandes : document = la commande ENTIÈRE (lignes imbriquées, référence étendue au client)
const ids = catalogue.map(p => p[0]);
const poidsProduits = ids.map((_, i) => 1 / (i + 1));               // loi de Zipf : le riz d'abord
const somme = poidsProduits.reduce((a, b) => a + b, 0);
const poidsNorm = poidsProduits.map(x => x / somme);
function lignes(paires) {
  return paires.map(([pid, qte]) => ({ produit: pid, nom: P[pid].nom, categorie: P[pid].categorie, prix: P[pid].prix, qte }));
}
function commande(id, client, date, statut, paires) {
  const l = lignes(paires);
  return { _id: id, client: { id: client._id, nom: client.nom, ville: client.ville },   // référence étendue
           date, statut, lignes: l, total: l.reduce((s, x) => s + x.prix * x.qte, 0) };
}
const C = Object.fromEntries(clients.map(c => [c._id, c]));
const commandes = [["CMD-0244", 3310, "2026-08-30T15:20:00Z", "livrée", [["P-778", 1], ["P-112", 1], ["P-205", 2]]], ["CMD-0302", 1024, "2026-09-14T11:00:00Z", "livrée", [["P-340", 2], ["P-205", 2]]], ["CMD-0312", 1025, "2026-09-16T09:30:00Z", "livrée", [["P-778", 1], ["P-112", 1], ["P-610", 2]]], ["CMD-0355", 2052, "2026-09-25T17:10:00Z", "livrée", [["P-778", 1], ["P-205", 3]]], ["CMD-0391", 1024, "2026-10-02T16:40:00Z", "livrée", [["P-112", 2], ["P-205", 2]]], ["CMD-0410", 3311, "2026-10-07T13:45:00Z", "livrée", [["P-778", 1], ["P-520", 2], ["P-610", 1]]], ["CMD-0428", 4100, "2026-10-11T10:05:00Z", "livrée", [["P-112", 1], ["P-340", 1]]], ["CMD-0436", 4101, "2026-10-13T18:20:00Z", "livrée", [["P-778", 1], ["P-112", 1], ["P-340", 1], ["P-610", 1]]], ["CMD-0449", 5200, "2026-10-16T11:50:00Z", "livrée", [["P-205", 2], ["P-520", 1]]], ["CMD-0457", 1024, "2026-10-19T10:15:00Z", "livrée", [["P-778", 2], ["P-112", 1]]], ["CMD-0466", 2051, "2026-10-21T08:05:00Z", "expédiée", [["P-340", 4]]], ["CMD-0471", 3310, "2026-10-23T12:30:00Z", "en_attente", [["P-520", 1], ["P-340", 1]]], ["CMD-0480", 1024, "2026-10-24T09:12:00Z", "en_attente", [["P-778", 1], ["P-520", 1]]]].map(([id, cid, d, statut, paires]) => commande(id, C[cid], new Date(d), statut, paires));

const N = 40000 - commandes.length;                                  // 39 987 commandes générées
const debut = Date.UTC(2026, 0, 1), duree = Date.UTC(2026, 10, 1) - debut;   // 01/01 au 31/10/2026
const dates = [];
for (let i = 0; i < N; i++) dates.push(debut + Math.floor(alea() * duree / 60000) * 60000);
dates.sort((a, b) => a - b);
const generes = clients.slice(9);
for (let i = 0; i < N; i++) {
  // 15 % des commandes viennent de 50 boutiques revendeuses (clients 10001 à 10050), le reste de tous les clients
  const client = alea() < 0.15 ? generes[Math.floor(alea() * 50)] : generes[Math.floor(alea() * generes.length)];
  const date = new Date(dates[i]);
  let statut;
  if (date < new Date("2026-10-20T00:00:00Z")) statut = alea() < 0.92 ? "livrée" : "annulée";
  else { const x = alea(); statut = x < 0.5 ? "livrée" : x < 0.8 ? "expédiée" : "en_attente"; }
  const n = 1 + Math.floor(Math.pow(alea(), 1.5) * 4);              // 1 à 4 produits différents
  const paires = [];
  while (paires.length < n) {
    const pid = tirer(ids, poidsNorm);
    if (!paires.some(p => p[0] === pid)) paires.push([pid, 1 + Math.floor(alea() * 3)]);
  }
  commandes.push(commande("CMD-" + (20001 + i), client, date, statut, paires));
}
db.commandes.drop();
for (let i = 0; i < commandes.length; i += 5000) db.commandes.insertMany(commandes.slice(i, i + 5000));

print(`produits : ${db.produits.countDocuments()} ; clients : ${db.clients.countDocuments()} ; commandes : ${db.commandes.countDocuments()}`);
print(`lignes de commande imbriquées : ${db.commandes.aggregate([{ $group: { _id: null, n: { $sum: { $size: "$lignes" } } } }]).toArray()[0].n}`);
printjson(db.commandes.findOne({ _id: "CMD-0457" }));
