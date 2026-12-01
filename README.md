# MegWah (`megwah.org`) — Payload CMS + Next.js + Microsoft Azure

Official website and content management platform for **MegWah (My Earth)**, a UNEP-accredited and UN ECOSOC Special Consultative environmental NGO headquartered in Buea, Cameroon.

## Stack & Architecture

- **CMS & Application Framework**: Payload CMS `3.94.x` embedded natively in **Next.js 16 (App Router)** + TypeScript (`src/payload-types.ts` centralized types)
- **Package Manager**: `pnpm`
- **Database**: MongoDB (`@payloadcms/db-mongodb`) — local Docker `mongo:7` in development, **Azure Cosmos DB for MongoDB (vCore)** in production
- **Media & PDF Storage**: `@payloadcms/storage-azure` (**Azure Blob Storage** in production; `public/media` or Azurite locally)
- **Email Service**: **Azure Communication Services Email** (`src/utilities/azureEmailAdapter.ts`)
- **Design System**: _Canopy & Earth Editorial_ (Tailwind CSS v4, Radix UI, Lucide icons, `yet-another-react-lightbox`)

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

4. **Import & Sync All Live `megwah.org` Content, Media & 301 Redirects**:
   Either click **"Seed your database"** on the `/admin` dashboard or run from `cmd`:
   ```cmd
   pnpm migrate:wp
   ```
   This idempotently migrates all **11 Projects**, deduplicated **Gallery Albums**, **18 Blog Posts**, the **2023–2024 Activities Report PDF**, **8 Partners**, **2 Priority Funding Appeals**, **Contact & Volunteer Forms**, **Site Settings / Header / Footer**, and **legacy WordPress 301 redirects**.

---

## Microsoft Azure Deployment Guide

All Azure infrastructure is codified in `infra/main.bicep`:

- **Azure Container Apps** (auto-scaled HTTPS container hosting `/api/health` probes)
- **Azure Container Registry (ACR)** (with passwordless Managed Identity `AcrPull`)
- **Azure Cosmos DB for MongoDB (vCore)**
- **Azure Storage Account** (`media` public-read Blob container)
- **Azure Communication Services** (transactional emails)

### 1. Provision Azure Resources

```cmd
az group create --name rg-megwah-prod --location westeurope

az deployment group create ^
  --resource-group rg-megwah-prod ^
  --template-file infra/main.bicep ^
  --parameters infra/main.bicepparam ^
  --parameters payloadSecret="<STRONG_RANDOM_SECRET>" mongoAdminPassword="<STRONG_DB_PASSWORD>"
```

### 2. Build & Push Initial Container Image

```cmd
az acr login --name <ACR_NAME>
docker build -t <ACR_LOGIN_SERVER>/megwah-org:latest .
docker push <ACR_LOGIN_SERVER>/megwah-org:latest
```

### 3. Run Production Content Migration & Bind Custom Domain

Point `DATABASE_URL` and `AZURE_STORAGE_CONNECTION_STRING` temporarily to your Azure resources (or run inside an Azure Container Apps job) and execute:

```cmd
pnpm migrate:wp
```

Then bind `megwah.org` and `www.megwah.org` under **Azure Container Apps → Custom Domains** with Azure-managed free TLS certificates.

Deploy in cloud bash after push to remote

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
