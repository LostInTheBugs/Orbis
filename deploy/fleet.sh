#!/usr/bin/env bash
# Déploiement séquentiel depuis un poste Linux ayant les accès SSH de l'opérateur.
set -euo pipefail
cd "$(dirname "$0")/.."
mode=${1:-}
if [[ "$mode" != --check && "$mode" != --apply ]] || (( $# < 2 )); then
  echo "Utilisation : bash deploy/fleet.sh --check|--apply utilisateur@serveur [...]" >&2
  exit 2
fi
shift
opts=(-o BatchMode=yes -o StrictHostKeyChecking=yes -o ConnectTimeout=10)
work=$(mktemp -d)
trap 'rm -f -- "$work/release.tar.gz"; rmdir "$work"' EXIT
manifest=$(git show HEAD:version.json)
version=$(node -p "JSON.parse(process.argv[1]).version" "$manifest")
[[ $version =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]
git archive --prefix=orbis/ -o "$work/release.tar.gz" HEAD deploy access.cjs social.cjs viae.cjs terrarum.cjs colonia.cjs urbanus.js aetas.js anima.js archipelago.cjs atlas.cjs atlas.html civitas.js Apercu.png art.js engine.js historia.js career.js familia.js domus.js officina.js nundinae.js emporium.js culina.js hospitium.js fairview.js home.html index.html internet.cjs imperium.cjs militia.cjs league.cjs frontiers.cjs maris.js members.js mercatura.js industria.js pecunia.js aqua.js energia.js mobilitas.js exploratio.js religio.js justitia.js sanitas.js scientia.js cultura.js metrics.cjs dashboard.js network.js custos.cjs foedus.cjs passage.cjs mundus.cjs natura.js nexus.cjs nexus.html publisher.cjs render.js server.cjs terra.js version.json worlds.js
digest=$(sha256sum "$work/release.tar.gz" | cut -d' ' -f1)
for host in "$@"; do
  [[ $host =~ ^[a-zA-Z0-9_][a-zA-Z0-9_.@-]*$ ]] || exit 2
  echo "Vérification de $host · cible $version"
  ssh "${opts[@]}" "$host" 'set -e; test -f /etc/orbis/server.env; systemctl is-active --quiet orbis; curl -fsS http://127.0.0.1:8787/info; echo'
  current=$(ssh "${opts[@]}" "$host" 'cat /opt/orbis/current/version.json')
  node -e '
    const [target,current]=process.argv.slice(1).map(s=>JSON.parse(s))
    if(target.protocol!==current.protocol||target.saveFormat!==current.saveFormat)
      throw Error("Protocole ou sauvegarde incompatible")
    const v=s=>s.split(".").map(Number)
    const old=v(current.version)
    if((v(target.version).map((n,i)=>n-old[i]).find(n=>n!==0)||0)<0)throw Error("Version plus ancienne")
  ' "$manifest" "$current"
done
if [[ $mode == --check ]]; then exit 0; fi
for host in "$@"; do
  stage=$(ssh "${opts[@]}" "$host" 'mktemp -d /tmp/orbis-custos.XXXXXXXX')
  [[ $stage =~ ^/tmp/orbis-custos\.[a-zA-Z0-9]{8}$ ]]
  scp "${opts[@]}" "$work/release.tar.gz" "$host:$stage/release.tar.gz"
  ssh "${opts[@]}" "$host" bash -se -- "$stage" "$digest" "$version" <<'REMOTE'
set -euo pipefail
cd "$1"
echo "$2  release.tar.gz" | sha256sum -c -
tar xzf release.tar.gz
cmp orbis/deploy/orbis.nginx.conf /opt/orbis/current/orbis.nginx.conf
sudo -n bash orbis/deploy/install.sh
systemctl is-active --quiet orbis
curl -fsS http://127.0.0.1:8787/info | grep -F "\"version\":\"$3\""
REMOTE
  echo "$host · Orbis $version vérifié"
done
