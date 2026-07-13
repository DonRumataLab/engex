# UltraVDS Deployment

Target: Ubuntu VPS with nginx, systemd, Node.js 20+.

## 1. Server Packages

```bash
sudo apt update
sudo apt install -y nginx git curl ca-certificates
```

Install Node.js 20+ using the method you prefer for the server.

## 2. App User And Folders

```bash
sudo useradd --system --create-home --shell /usr/sbin/nologin engex
sudo mkdir -p /opt/engex/current /opt/engex/shared
sudo chown -R engex:engex /opt/engex
```

## 3. Upload App

Clone or copy the project into:

```text
/opt/engex/current
```

For a git-based deploy:

```bash
sudo git clone <repo-url> /opt/engex/current
sudo chown -R engex:engex /opt/engex/current
```

## 4. Environment

Copy `deploy/ultravds/.env.production.example` to:

```text
/opt/engex/shared/.env
```

Then set:

```env
HOST=127.0.0.1
PORT=5173
PUBLIC_URL=https://your-domain
```

For GigaChat:

```env
AI_PROVIDER=gigachat
GIGACHAT_AUTH_KEY=...
GIGACHAT_SCOPE=GIGACHAT_API_PERS
GIGACHAT_MODEL=GigaChat-2
GIGACHAT_VERIFY_SSL=true
```

For DeepSeek:

```env
AI_PROVIDER=deepseek
DEEPSEEK_API_KEY=...
DEEPSEEK_MODEL=deepseek-v4-flash
```

## 5. systemd

```bash
sudo cp /opt/engex/current/deploy/ultravds/engex.service /etc/systemd/system/engex.service
sudo systemctl daemon-reload
sudo systemctl enable --now engex
sudo systemctl status engex
```

Health check:

```bash
curl http://127.0.0.1:5173/api/health
```

## 6. nginx

Copy `deploy/ultravds/nginx.engex.conf`:

```bash
sudo cp /opt/engex/current/deploy/ultravds/nginx.engex.conf /etc/nginx/sites-available/engex
sudo ln -s /etc/nginx/sites-available/engex /etc/nginx/sites-enabled/engex
sudo nginx -t
sudo systemctl reload nginx
```

Replace `engex.example.com` with the real domain.

## 7. HTTPS

After DNS points to UltraVDS, install a certificate:

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain
```

## Updating

```bash
cd /opt/engex/current
sudo git pull
sudo systemctl restart engex
curl http://127.0.0.1:5173/api/health
```
