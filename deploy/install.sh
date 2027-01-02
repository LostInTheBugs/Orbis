#!/usr/bin/env bash
# Déployer le contenu de cette version depuis un répertoire de confiance.
set -Eeuo pipefail
umask 022
cd "$(dirname "$0")/.."
[[ $EUID = 0 ]] || { echo "Exécuter avec sudo." >&2; exit 1; }
node_bin=/usr/bin/node
if [[ -x /opt/orbis/runtime/bin/node ]]; then node_bin=/opt/orbis/runtime/bin/node; fi
for tool in systemctl curl install flock "$node_bin"; do command -v "$tool" >/dev/null; done
"$node_bin" -e 'if(parseInt(process.versions.node)<22)throw Error("Node 22+ requis")'
version=$("$node_bin" -p "require('./version.json').version")
[[ $version =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]
root=/opt/orbis
state=/var/lib/orbis
unit=/etc/systemd/system/orbis.service
install -d -m 755 "$root/releases" /etc/orbis
exec 9>/run/orbis-deploy.lock
flock -n 9
if [[ ! -f /etc/orbis/server.env ]]; then
    origin=${1:-}
    [[ $origin =~ ^https://[a-zA-Z0-9.-]+$ ]] || { echo "Indiquer une origine HTTPS sans barre finale."; exit 1; }
    printf 'ORBIS_HOST=127.0.0.1\nORBIS_PORT=8787\nORBIS_DATA=/var/lib/orbis\nORBIS_PUBLIC_ORIGIN=%s\n' "$origin" >/etc/orbis/server.env
    chmod 600 /etc/orbis/server.env
fi
if ! id orbis >/dev/null 2>&1; then
    useradd --system --user-group --home-dir "$state" --shell /usr/sbin/nologin orbis
fi
[[ $(id -u orbis) != 0 ]]
stamp=$(date -u +%Y%m%dT%H%M%SZ)
release="$root/releases/$version-$stamp"
mkdir "$release"
install -m 644 access.cjs social.cjs viae.cjs terrarum.cjs colonia.cjs urbanus.js aetas.js anima.js archipelago.cjs atlas.cjs atlas.html civitas.js Apercu.png art.js engine.js historia.js career.js familia.js domus.js officina.js nundinae.js emporium.js culina.js hospitium.js fairview.js home.html index.html internet.cjs imperium.cjs militia.cjs league.cjs frontiers.cjs maris.js members.js mercatura.js industria.js pecunia.js aqua.js energia.js mobilitas.js exploratio.js religio.js justitia.js sanitas.js scientia.js cultura.js metrics.cjs dashboard.js network.js custos.cjs foedus.cjs passage.cjs mundus.cjs natura.js nexus.cjs nexus.html publisher.cjs render.js server.cjs terra.js version.json worlds.js "$release/"
install -m 644 deploy/orbis.service deploy/orbis.nginx.conf "$release/"
sed -i "s|^ExecStart=/usr/bin/node |ExecStart=$node_bin |" "$release/orbis.service"
previous=$(readlink -f "$root/current" || true)
if [[ -L $root/current ]]; then
    [[ $previous == "$root"/releases/* && -f $previous/orbis.service ]]
    install -d -m 700 /var/backups/orbis
    systemctl stop orbis.service
    tar -C /var/lib -czf "/var/backups/orbis/$stamp.tar.gz" orbis || { systemctl start orbis.service; exit 1; }
    echo "Copie des données /var/backups/orbis/$stamp.tar.gz"
elif [[ -e $root/current || -e $unit ]]; then
    echo "Installation existante non reconnue. Arrêt sans remplacement." >&2
    exit 1
else
    previous=''
fi
activate() {
    ln -s "$1" "$root/next-$stamp"
    mv -Tf "$root/next-$stamp" "$root/current"
    install -m 644 "$1/orbis.service" "$unit"
    systemctl daemon-reload
    systemctl enable --now orbis.service
}
rollback() {
    trap - ERR
    systemctl stop orbis.service || true
    if [[ -n $previous ]]; then
        echo "Retour à $previous" >&2
        if [[ -d $state ]]; then mv "$state" "$state.failed-$stamp"; fi
        tar -C /var/lib -xzf "/var/backups/orbis/$stamp.tar.gz"
        activate "$previous"
    fi
    exit 1
}
trap rollback ERR
activate "$release"
curl -fsS --retry 8 --retry-connrefused --retry-delay 1 --max-time 3 http://127.0.0.1:8787/solo |
    grep -F "name=\"orbis-version\" content=\"$version\"" >/dev/null
curl -fsS http://127.0.0.1:8787/info >/dev/null
curl -fsS http://127.0.0.1:8787/v1/servers >/dev/null
for page in nexus monde; do
    curl -fsS "http://127.0.0.1:8787/$page" >/dev/null
done
trap - ERR
echo "Orbis $version prêt sur 127.0.0.1:8787. Vérifier le vhost Nginx avant publication."
echo "Accès distincts /nexus et /monde. Clés privées dans $state/nexus.key et $state/monde.key."
