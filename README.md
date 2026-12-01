# Meg Wah (`megwah.org`) — Payload CMS + Next.js + Microsoft Azure

Official website and content management platform for **Meg Wah (My Earth)**, a UNEP-accredited and UN ECOSOC Special Consultative environmental NGO headquartered in Buea, Cameroon.

## Stack & Architecture

- **CMS & Application Framework**: Payload CMS `3.94.x` embedded natively in **Next.js 16 (App Router)** + TypeScript (`src/payload-types.ts` centralized types)
- **Package Manager**: `pnpm`
- **Database**: MongoDB (`@payloadcms/db-mongodb`) — local Docker `mongo:7` in development, **Azure Cosmos DB for MongoDB (vCore)** in production
- **Media & PDF Storage**: `@payloadcms/storage-azure` (**Azure Blob Storage** with direct public blob URLs in production; `public/media` or Azurite locally)
- **Email Service**: **Azure Communication Services Email** (`src/utilities/azureEmailAdapter.ts`)
- **Design System**: _Canopy & Earth Editorial_ (Tailwind CSS v4, Radix UI, Lucide & Font Awesome 6 icons, `yet-another-react-lightbox`)

---

## Local Development Quickstart

1. **Start local MongoDB (and optional Azurite Blob emulator)**:

   ```cmd
   docker compose up -d mongo azurite
   ```

2. **Configure environment variables**:
   Copy `.env.example` to `.env` (already pre-configured for `mongodb://127.0.0.1:27017/megwah`).

3. **Start the development server**:

   ```cmd
   pnpm dev
   ```

   - Frontend: http://localhost:3000
   - Payload Admin Panel: http://localhost:3000/admin

4. **Import & Sync Live `megwah.org` Content, Media & 301 Redirects**:
   Either click **"Seed / Sync Meg Wah Content"** on the `/admin` dashboard or run from `cmd`:

   ```cmd
   pnpm migrate:wp
   ```

   This idempotently migrates all **11 Projects**, deduplicated **Gallery Albums**, **18 Blog Posts**, the **2023–2024 Activities Report PDF**, **8 Partners**, **2 Priority Funding Appeals**, **Contact & Volunteer Forms**, **Site Settings / Header / Footer**, and **legacy WordPress 301 redirects**.

---

## Microsoft Azure Production Hosting & Deployment Guide

All Azure infrastructure is codified in `infra/main.bicep`:

- **Azure Container Apps** (auto-scaled HTTPS container hosting `/api/health` probes)
- **Azure Container Registry (ACR)** (with passwordless Managed Identity `AcrPull`)
- **Azure Cosmos DB for MongoDB (vCore)**
- **Azure Storage Account** (`media` public-read Blob container)
- **Azure Communication Services** (transactional emails)

### Production Environment Reference

| Resource / Setting | Production Value |
| :--- | :--- |
| **Resource Group** | `megwah-prod-rg` |
| **Region** | `francecentral` |
| **Container App** | `megwah-prod-app` |
| **Container App Environment** | `megwah-prod-env` |
| **Container Registry (ACR)** | `megwahprodacrs7uafq5qrgyta` (`megwahprodacrs7uafq5qrgyta.azurecr.io`) |
| **Storage Account** | `megwahprodsts7uafq5qrgyt` (Blob container: `media`) |
| **Default App FQDN** | `megwah-prod-app.greensand-f8539789.francecentral.azurecontainerapps.io` |
| **Environment Static IP** | `4.211.218.156` |
| **Custom Domain Verification ID** | `2BA927B96D20D71F3789AD8389C068AC81902FC419760CD12D29DEA0A5EC3B69` |

---

### 1. Initial Infrastructure Provisioning (One-Time Setup)

```cmd
az group create --name megwah-prod-rg --location francecentral

az deployment group create ^
  --resource-group megwah-prod-rg ^
  --template-file infra/main.bicep ^
  --parameters infra/main.bicepparam ^
  --parameters payloadSecret="<STRONG_RANDOM_SECRET>" mongoAdminPassword="<STRONG_DB_PASSWORD>"
```

---

### 2. Deploy Updates in Azure Cloud Shell (Bash)

After pushing changes to `main` on GitHub, run this in **Azure Cloud Shell (Bash)** to build a new container image in ACR and deploy a new revision to `megwah-prod-app`.

> **Data Safety Note**: Deploying a new revision only updates the stateless Next.js/Payload web container. It **never** resets or deletes data in Azure Cosmos DB for MongoDB or files in Azure Blob Storage.

```bash
TAG="v$(date +%H%M%S)"

rm -rf ~/megwah.org
git clone https://github.com/christdevtech/megwah.org.git ~/megwah.org

az acr build \
  --registry megwahprodacrs7uafq5qrgyta \
  --image "megwah-org:$TAG" \
  --image "megwah-org:latest" \
  --build-arg NEXT_PUBLIC_SERVER_URL=https://megwah.org \
  ~/megwah.org

az containerapp update \
  --name megwah-prod-app \
  --resource-group megwah-prod-rg \
  --image "megwahprodacrs7uafq5qrgyta.azurecr.io/megwah-org:$TAG" \
  --revision-suffix "$TAG"
```

---

### 3. Routing Custom Domains (`megwah.org` & `www.megwah.org`)

#### Step A — Verify Container App Static IP & Verification ID (Reference Commands)

```bash
az containerapp show \
  --name megwah-prod-app \
  --resource-group megwah-prod-rg \
  --query "{fqdn:properties.configuration.ingress.fqdn, verificationId:properties.customDomainVerificationId}" -o json

az containerapp env show \
  --name megwah-prod-env \
  --resource-group megwah-prod-rg \
  --query "properties.staticIp" -o tsv
```

#### Step B — Configure DNS Records at Your Domain Registrar

Remove any legacy WordPress `A` or `CNAME` records for `@` and `www`, then configure:

| Type | Host / Name | Value / Target | Purpose |
| :--- | :--- | :--- | :--- |
| **`A`** | `@` | `4.211.218.156` | Routes apex domain `megwah.org` |
| **`TXT`** | `asuid` | `2BA927B96D20D71F3789AD8389C068AC81902FC419760CD12D29DEA0A5EC3B69` | Azure domain ownership verification for `megwah.org` |
| **`CNAME`** | `www` | `megwah-prod-app.greensand-f8539789.francecentral.azurecontainerapps.io` | Routes `www.megwah.org` |
| **`TXT`** | `asuid.www` | `2BA927B96D20D71F3789AD8389C068AC81902FC419760CD12D29DEA0A5EC3B69` | Azure domain ownership verification for `www.megwah.org` |

> If using Cloudflare DNS, keep the proxy set to **DNS Only (Grey Cloud)** until Azure finishes issuing the managed TLS certificates.

#### Step C — Bind Hostnames & Issue Free Azure-Managed SSL/TLS Certificates

Wait 2–10 minutes for DNS propagation, then run in **Azure Cloud Shell (Bash)**:

```bash
# 1. Bind apex domain megwah.org with free Azure-managed HTTPS certificate
az containerapp hostname add \
  --name megwah-prod-app \
  --resource-group megwah-prod-rg \
  --hostname megwah.org

az containerapp hostname bind \
  --name megwah-prod-app \
  --resource-group megwah-prod-rg \
  --hostname megwah.org \
  --environment megwah-prod-env \
  --validation-method HTTP

# 2. Bind www.megwah.org with free Azure-managed HTTPS certificate
az containerapp hostname add \
  --name megwah-prod-app \
  --resource-group megwah-prod-rg \
  --hostname www.megwah.org

az containerapp hostname bind \
  --name megwah-prod-app \
  --resource-group megwah-prod-rg \
  --hostname www.megwah.org \
  --environment megwah-prod-env \
  --validation-method CNAME
```

#### Step D — Update Runtime `NEXT_PUBLIC_SERVER_URL`

Once `https://megwah.org` loads with a valid HTTPS certificate, point the container's runtime URL to the custom domain so SEO canonical tags, WhatsApp/Telegram OpenGraph previews, CORS, and Payload Live Preview all use `https://megwah.org`:

```bash
az containerapp update \
  --name megwah-prod-app \
  --resource-group megwah-prod-rg \
  --set-env-vars NEXT_PUBLIC_SERVER_URL=https://megwah.org
```

---

### 4. Streaming Live Container Logs & Diagnostics

To monitor real-time stdout/stderr logs from the running `megwah-web` container in Azure Cloud Shell:

```bash
az containerapp logs show \
  --name megwah-prod-app \
  --resource-group megwah-prod-rg \
  --follow \
  --tail 100
```

You can also view logs in the Azure Portal under **Container Apps → `megwah-prod-app` → Monitoring → Log stream**.
