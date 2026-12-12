# Short AWS demo deployment

The current demo plan uses one small Linux EC2 instance and Docker Compose to run the frontend, FastAPI backend, PostgreSQL, and hourly email automation together. A temporary Cloudflare Quick Tunnel provides HTTPS for the 1–2 day presentation without opening inbound app ports or adding a load balancer.

This uses AWS resources and any eligible account credits; it is not a promise of $0 usage. Check the AWS Billing dashboard before and after the demo. The tunnel is temporary and testing-only, so this deployment is not the permanent company AWS architecture.

See [`deploy/aws/README.md`](deploy/aws/README.md) for the host setup, environment values, admin bootstrap, email checklist, and shutdown steps.

## Application changes for this deployment

- The Docker image builds the Vite frontend and serves it from FastAPI on the same origin as the API.
- The frontend uses same-origin API requests in production builds; local Vite development continues to use `http://localhost:8000` by default.
- The AWS Compose stack keeps PostgreSQL and generated certificates in persistent Docker volumes and does not publish either database or API ports on the EC2 host.
- The Cloudflare Quick Tunnel exposes the demo via HTTPS. Set `FRONTEND_URL` to the generated tunnel URL so verification and password-reset emails link to the correct host.
- Gmail SMTP sends real email through the configured sender Gmail. Use an App Password in the server-only `.env`; never commit or share it.
