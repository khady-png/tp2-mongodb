// Labo S5 — TP2, partie C : une lecture sur un secondaire peut être périmée
// Un secondaire est gelé (fsyncLock : il n'applique plus le journal d'opérations), puis on change un prix.
// Commande : docker exec -it s5-client sh /scripts/rs.sh lecture_secondaire.js
db = db.getSiblingDB("teranga");
const membres = rs.status().members;
const primaire = membres.find(m => m.stateStr === "PRIMARY").name;
const secondaires = membres.filter(m => m.stateStr === "SECONDARY").map(m => m.name).sort();
const gele = secondaires[secondaires.length - 1], vivant = secondaires[0];
const direct = h => new Mongo(`mongodb://${h}/?directConnection=true&readPreference=secondaryPreferred`).getDB("teranga");
const prix = h => direct(h).produits.findOne({ _id: "P-778" }).prix;

print(`primaire ${primaire} ; secondaire gelé ${gele} ; autre secondaire ${vivant}`);
direct(gele).getSiblingDB("admin").runCommand({ fsync: 1, lock: true });
const t0 = Date.now();
db.produits.updateOne({ _id: "P-778" }, { $set: { prix: 17900 } }, { writeConcern: { w: "majority", wtimeout: 5000 } });
print(`écriture prix = 17900 avec w: "majority" confirmée en ${Date.now() - t0} ms (primaire + ${vivant})`);
print(`lecture sur le primaire     ${primaire} : ${prix(primaire)}`);
print(`lecture sur le secondaire   ${vivant} : ${prix(vivant)}`);
print(`lecture sur le secondaire   ${gele} : ${prix(gele)}   <- périmée`);
sleep(3000);
print(`3 s plus tard sur ${gele} : ${prix(gele)}   (toujours gelé)`);
direct(gele).getSiblingDB("admin").runCommand({ fsyncUnlock: 1 });
sleep(1000);
print(`après fsyncUnlock, sur ${gele} : ${prix(gele)}`);
db.produits.updateOne({ _id: "P-778" }, { $set: { prix: 18500 } }, { writeConcern: { w: "majority" } });
print("prix remis à 18500");
