// Labo S5 — état du replica set : rôle, santé et retard de chaque membre
// Commande : docker exec -it s5-client sh /scripts/rs.sh etat.js
const st = rs.status();
const prio = {};
rs.conf().members.forEach(m => { prio[m.host] = m.priority; });
const prim = st.members.find(m => m.stateStr === "PRIMARY");
st.members.forEach(m => {
  const retard = prim && m.optimeDate && m.stateStr === "SECONDARY"
    ? `retard ${(prim.optimeDate - m.optimeDate) / 1000} s` : "";
  print(`${m.name.padEnd(16)} ${m.stateStr.padEnd(24)} priorité ${prio[m.name]}  santé ${m.health}  ${retard}`);
});
print(`primaire : ${prim ? prim.name : "AUCUN"} ; terme d'élection : ${st.term}`);
