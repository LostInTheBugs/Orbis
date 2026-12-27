#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
echo "Orbis Custos · Assistant de création d’un serveur Internet"
if [[ -f /etc/orbis/server.env ]]; then
  echo "Installation existante. Utilisez deploy/install.sh pour une mise à jour."
  exit 1
fi
read -r -p "Adresse HTTPS publique du serveur : " origin
origin=${origin%/}
[[ $origin =~ ^https://[a-zA-Z0-9.-]+(:[0-9]+)?$ ]] || { echo "Adresse HTTPS incorrecte."; exit 2; }
echo "Le service local écoutera sur 127.0.0.1:8787. Le certificat HTTPS et le site Nginx restent sous votre contrôle."
read -r -p "Installer Orbis pour $origin ? [oui/N] " answer
[[ $answer == oui ]] || exit 0
sudo bash deploy/install.sh "$origin"
echo "Dans le bloc HTTPS du site, inclure /opt/orbis/current/orbis.nginx.conf puis vérifier Nginx."
echo "Clés locales : /var/lib/orbis/nexus.key et /var/lib/orbis/monde.key"
echo "Activer Foedus sur $origin/monde puis ouvrir Configurer un nœud sur $origin/nexus."
