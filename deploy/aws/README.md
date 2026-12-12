# Short AWS demo deployment

This Compose stack runs the Vite frontend, FastAPI API, PostgreSQL, and hourly email automations on one small Linux EC2 instance. It uses persistent Docker volumes for PostgreSQL and generated certificates. PostgreSQL and the API are not published on EC2 host ports; a temporary Cloudflare Quick Tunnel exposes the web app over HTTPS.

This is intended for a 1–2 day demonstration. Cloudflare Quick Tunnels are testing-only: the hostname is temporary, changes when a new tunnel is started, and has no uptime guarantee. Anyone who has the URL can visit the app. Do not use this setup for real student data or a permanent public launch.

## AWS resource choice

If reusing an existing instance, confirm it is in a region where your organization allows EC2 access and has enough free disk space. For a new demo host, use a small Linux x86_64 instance (2 GiB RAM is recommended for the Docker image build), a modest encrypted EBS root volume, and one public IPv4 address. Avoid RDS, load balancers, NAT gateways, and Elastic IPs for this short demo. AWS credit coverage and pricing depend on the account and region; check Billing after the demo.

For the security group, allow SSH (TCP 22) only from your current public IP. Do not open 5432, 8000, 80, or 443: the tunnel connects outbound. Keep the default outbound access needed for package downloads, Cloudflare Tunnel, and Gmail SMTP on port 587. Use the EC2 key pair or an organization-approved session method; never copy private keys into the repository.

## Prepare the EC2 host

Use an Ubuntu 24.04 LTS x86_64 AMI. Install Docker Engine and the Docker Compose plugin using Docker's official Ubuntu instructions. Then clone the repository to the host, change to `deploy/aws`, and create the environment file:

```sh
cp .env.example .env
chmod 600 .env
```

Edit `.env` on the EC2 host. Set a unique PostgreSQL password made of letters and digits, two distinct random secrets of at least 32 characters, the Gmail sender address, and a Gmail App Password. Set `VITE_GOOGLE_MAPS_API_KEY` before building because the event editor requires Google Places to select a venue; restrict the browser key to the demo's `https://*.trycloudflare.com/*` referrer. The portal admin password is separate from the Gmail App Password. Do not paste Gmail credentials into chat or commit `.env`.

Start PostgreSQL and the API first:

```sh
docker compose up -d --build db api
docker compose ps
```

Start the temporary HTTPS tunnel and read its generated URL:

```sh
docker compose up -d tunnel
docker compose logs --no-color tunnel
```

Copy the `https://….trycloudflare.com` URL from the tunnel output into `FRONTEND_URL` in `.env`. Then restart the API so verification and password-reset emails link to the public demo URL, and start the hourly automation worker:

```sh
docker compose up -d --force-recreate api
docker compose up -d automation
docker compose ps
```

The API container applies Alembic migrations before starting. Check `https://YOUR-TUNNEL-URL/health` for `{"status":"ok"}`. If you set a Google Maps key after the first image build, run `docker compose up -d --build --force-recreate api` to include it.

Create the admin account interactively on the host (use the sender Gmail as the admin email if that is the chosen arrangement):

```sh
docker compose exec api python -m app.bootstrap_admin --name "Portal Admin" --email admin@example.com
```

Use a unique portal password at the prompt. Never share it with the sender app password.

## Demo email behavior

- Signup sends account-verification mail; students must verify before RSVP.
- First successful student login sends one welcome email.
- RSVP and waitlist events send the relevant workshop/location email.
- The automation worker checks hourly for reminders and feedback requests.
- Admins upload a single-page PDF template per event, click the preview to place the sample name, approve the sample, and send personalized PDF attachments to checked-in students after the event ends. Generated certificate files use the persistent `certificates` volume; the template PDF is stored in PostgreSQL.

Test with an account/mailbox you control before inviting reviewers. Gmail SMTP uses STARTTLS on port 587. If Gmail blocks sign-in, verify that 2-Step Verification and the App Password are configured for the sender account.

## Stop after the presentation

Stop the app services when the demo is over:

```sh
docker compose down
```

This keeps the PostgreSQL and certificate volumes on disk. To permanently remove the demo data, after backing up anything you need, run `docker compose down --volumes`; this cannot be undone. Stop the EC2 instance in the AWS Console to stop compute charges. EBS storage can continue to incur charges while the instance is stopped; terminate the demo instance and remove retained volumes only when you are sure the data is no longer needed.
