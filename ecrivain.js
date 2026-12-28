// Labo S5 — TP2, partie C : une application qui écrit pendant la bascule
// Une écriture (w: "majority") toutes les 0,5 s, 120 écritures. Pendant ce temps, dans un autre terminal :
//   vers 10 s : docker kill s5-mongo1    (arrêt brutal du primaire)
//   vers 35 s : docker start s5-mongo1   (retour de l'ancien primaire)
// Comme une vraie application, le script réessaie une écriture refusée jusqu'à ce qu'elle passe ;
// l'identifiant fixe (_id = numéro) rend le nouvel essai sans danger : jamais de doublon.
// Commande : docker exec -it s5-client sh /scripts/rs.sh ecrivain.js
db = db.getSiblingDB("teranga");
db.battements.drop();
const debut = Date.now(), N = 120;
const t = () => ((Date.now() - debut) / 1000).toFixed(1).padStart(5) + " s";
function primaire() { try { return db.hello().primary; } catch (e) { return "inconnu"; } }
let precedent = null, plusLongue = 0;
for (let i = 1; i <= N; i++) {
  const t0 = Date.now();
  let essais = 0;
  while (true) {
    try {
      db.battements.insertOne({ _id: i, t: new Date() }, { writeConcern: { w: "majority", wtimeout: 5000 } });
      break;
    } catch (e) {
      if (e.code === 11000) { print(`${t()}  écriture ${i} déjà enregistrée : le premier essai avait abouti`); break; }
      if (essais === 0) print(`${t()}  écriture ${String(i).padStart(3)} refusée (${e.codeName || e.name}) : on réessaie`);
      essais++;
      sleep(500);
    }
  }
  const dt = Date.now() - t0;
  plusLongue = Math.max(plusLongue, dt);
  const prim = primaire();
  if (prim !== precedent || essais > 0) {
    print(`${t()}  écriture ${String(i).padStart(3)} confirmée en ${String(dt).padStart(5)} ms (${essais} nouvel(s) essai(s)) ; primaire ${prim}`);
    precedent = prim;
  }
  sleep(500);
}
print(`${N} écritures confirmées ; documents dans battements : ${db.battements.countDocuments()}`);
print(`plus longue attente d'une écriture : ${plusLongue} ms`);
