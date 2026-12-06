#!/usr/bin/env bash
# Baseline for the Oracle Always Free A1 box (Ubuntu 24.04 aarch64).
# Idempotent: safe to rerun. Run with sudo over SSH, once per instance.
set -euo pipefail

APP_DIR=/srv/nilupul
APP_USER=ubuntu

apt-get update
apt-get install -y --no-install-recommends \
  ca-certificates curl git ufw unattended-upgrades

# --- uv (Python toolchain) ---
if ! command -v uv >/dev/null 2>&1; then
  curl -LsSf https://astral.sh/uv/install.sh | sh
fi
export PATH="$HOME/.local/bin:$PATH"

# --- app venv: Python 3.12 (3.14 wheel risk, see AGENTS.md) ---
mkdir -p "$APP_DIR"
if [ ! -x "$APP_DIR/.venv/bin/python" ]; then
  uv venv --python 3.12 "$APP_DIR/.venv"
fi
chown -R "$APP_USER:$APP_USER" "$APP_DIR"
"$APP_DIR/.venv/bin/python" --version

# --- backend service skeleton (Phase 2 replaces the entrypoint) ---
cat > /etc/systemd/system/nilupul-backend.service <<'UNIT'
[Unit]
Description=Nilupul portfolio avatar backend (Phase 2)
After=network-online.target
Wants=network-online.target

[Service]
User=ubuntu
WorkingDirectory=/srv/nilupul
Environment=PATH=/srv/nilupul/.venv/bin:/usr/bin:/bin
# Phase 2 replaces this placeholder with the real entrypoint.
ExecStart=/bin/true
Restart=on-failure
RestartSec=5
NoNewPrivileges=true

[Install]
WantedBy=multi-user.target
UNIT
systemctl daemon-reload
systemctl enable nilupul-backend.service

# --- firewall: SSH + web only ---
ufw --force reset >/dev/null
ufw default deny incoming
ufw default allow outgoing
ufw allow 22/tcp
ufw allow 80/tcp
ufw allow 443/tcp
ufw --force enable

# --- security updates on their own ---
systemctl enable unattended-upgrades.service || true

echo "baseline ok: $(ls "$APP_DIR")"
