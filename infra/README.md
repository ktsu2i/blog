# infra

Terraform for Cloudflare settings that live outside the Worker (`cloudflare.config.ts` only covers the Worker).

- `waf.tf`: a WAF custom rule on `ktsu2i.dev` that blocks requests from vulnerability scanners (`.env`, `.git`, `.php`, backups, SSRF probes).

## Usage

Terraform is pinned in `aqua.yaml` (`aqua i -l`).

Create an API token in the Cloudflare dashboard with `Zone > Zone WAF > Edit` on `ktsu2i.dev` only, and export it:

```bash
export CLOUDFLARE_API_TOKEN=...
cd infra
terraform init
terraform plan
terraform apply
```

State is kept locally in `infra/terraform.tfstate` (gitignored). Do not delete it; without it Terraform tries to create the ruleset again and fails because the zone already has one for this phase.
