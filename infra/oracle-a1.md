# Oracle Always Free A1 runbook (Phase 2 backend box)

Target shape (late-2026 Always Free limits): **VM.Standard.A1.Flex,
2 OCPUs, 12 GB RAM**, boot volume 100 GB (Always Free allowance).

## 1. Tenancy (owner, cloud.oracle.com)

Sign up for the Always Free tier. Note the reduced A1 allocation —
2 OCPUs / 12 GB, not the old 4 / 24 (D-02 amendment). No paid upgrade;
stay on the free tier.

## 2. Instance (owner, OCI console)

- Image: **Ubuntu 24.04 aarch64** (Canonical).
- Shape: VM.Standard.A1.Flex → 2 OCPU, 12 GB.
- Networking: keep the default VCN; open ingress **22 (SSH, your IP
  only), 80, 443** on the instance firewall later via the script —
  add matching ingress rules on the cloud security list.
- SSH: upload a fresh keypair (`ssh-keygen -t ed25519`), keep the
  private key on your machine only.

## 3. Baseline (owner, one SSH session)

```sh
scp infra/oracle-setup.sh ubuntu@<instance-ip>:~/
ssh ubuntu@<instance-ip> 'sudo bash ~/oracle-setup.sh'
```

The script is idempotent — safe to rerun. It installs uv + a Python
3.12 venv at `/srv/nilupul`, writes a `nilupul-backend` systemd
skeleton (placeholder entrypoint, replaced in Phase 2), and locks the
firewall to 22/80/443 with unattended security upgrades on.

## 4. Verify (owner)

```sh
ssh ubuntu@<instance-ip> 'systemctl is-enabled nilupul-backend; python3 --version; ls /srv/nilupul'
```

Expected: `enabled`, a 3.12.x interpreter owned by the venv, and the
directory present. The backend serves nothing yet — Phase 2 wires the
STT / LLM-proxy / TTS / RAG service into the placeholder.

## Budget note

Always Free A1 + Workers free tier + Groq free tier = LKR 0 recurring.
The LKR 1,000/month envelope stays untouched for Phase 2 surprises.
