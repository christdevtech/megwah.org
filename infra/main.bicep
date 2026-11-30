@description('Deployment location for all regional Azure resources.')
param location string = resourceGroup().location

@description('Base prefix for MegWah Azure resource names.')
param appPrefix string = 'megwah'

@description('Environment suffix (e.g. prod, staging).')
param environmentName string = 'prod'

@description('Container image tag to deploy from Azure Container Registry.')
param imageTag string = 'latest'

@description('Public canonical URL of the site (no trailing slash).')
param publicServerUrl string = 'https://megwah.org'

@secure()
@description('Strong Payload CMS JWT & encryption secret.')
param payloadSecret string

@secure()
@description('Administrator username for Azure Cosmos DB for MongoDB vCore.')
param mongoAdminLogin string = 'megwahadmin'

@secure()
@description('Administrator password for Azure Cosmos DB for MongoDB vCore.')
param mongoAdminPassword string

@description('Recipient email for Contact & Volunteer form notifications.')
param notificationToEmail string = 'info@megwah.org'

var uniqueSuffix = uniqueString(resourceGroup().id)
var acrName = take('${replace(appPrefix, '-', '')}${environmentName}acr${uniqueSuffix}', 50)
var storageAccountName = take('${replace(appPrefix, '-', '')}${environmentName}st${uniqueSuffix}', 24)
var cosmosClusterName = '${appPrefix}-${environmentName}-mongo'
var containerAppEnvName = '${appPrefix}-${environmentName}-env'
var containerAppName = '${appPrefix}-${environmentName}-app'
var logAnalyticsName = '${appPrefix}-${environmentName}-logs'
var identityName = '${appPrefix}-${environmentName}-id'
var acsName = '${appPrefix}-${environmentName}-acs'

// 1. User-Assigned Managed Identity (Passwordless ACR Pull)
resource managedIdentity 'Microsoft.ManagedIdentity/userAssignedIdentities@2023-01-31' = {
  name: identityName
  location: location
}

// 2. Azure Container Registry (ACR)
resource acr 'Microsoft.ContainerRegistry/registries@2023-07-01' = {
  name: acrName
  location: location
  sku: {
    name: 'Basic'
  }
  properties: {
    adminUserEnabled: false
  }
}

var acrPullRoleDefinitionId = subscriptionResourceId(
  'Microsoft.Authorization/roleDefinitions',
  '7f951dda-4ed3-4680-a7ca-43fe172d538d'
)

resource acrPullRole 'Microsoft.Authorization/roleAssignments@2022-04-01' = {
  name: guid(acr.id, managedIdentity.id, acrPullRoleDefinitionId)
  scope: acr
  properties: {
    principalId: managedIdentity.properties.principalId
    principalType: 'ServicePrincipal'
    roleDefinitionId: acrPullRoleDefinitionId
  }
}

// 3. Azure Storage Account (Blob Storage for @payloadcms/storage-azure)
resource storageAccount 'Microsoft.Storage/storageAccounts@2023-05-01' = {
  name: storageAccountName
  location: location
  kind: 'StorageV2'
  sku: {
    name: 'Standard_LRS'
  }
  properties: {
    allowBlobPublicAccess: true
    minimumTlsVersion: 'TLS1_2'
    supportsHttpsTrafficOnly: true
  }
}

resource blobServices 'Microsoft.Storage/storageAccounts/blobServices@2023-05-01' = {
  parent: storageAccount
  name: 'default'
}

resource mediaContainer 'Microsoft.Storage/storageAccounts/blobServices/containers@2023-05-01' = {
  parent: blobServices
  name: 'media'
  properties: {
    publicAccess: 'Blob'
  }
}

var storageAccountKey = storageAccount.listKeys().keys[0].value
var storageConnectionString = 'DefaultEndpointsProtocol=https;AccountName=${storageAccount.name};AccountKey=${storageAccountKey};EndpointSuffix=${environment().suffixes.storage}'
var storageBaseUrl = 'https://${storageAccount.name}.blob.${environment().suffixes.storage}'

// 4. Azure Cosmos DB for MongoDB (vCore)
resource mongoCluster 'Microsoft.DocumentDB/mongoClusters@2024-02-15-preview' = {
  name: cosmosClusterName
  location: location
  properties: {
    administratorLogin: mongoAdminLogin
    administratorLoginPassword: mongoAdminPassword
    serverVersion: '7.0'
    nodeGroupSpecs: [
      {
        kind: 'Shard'
        nodeCount: 1
        sku: 'M25'
        diskSizeGB: 32
        enableHa: false
      }
    ]
  }
}

resource mongoAllowAzureIps 'Microsoft.DocumentDB/mongoClusters/firewallRules@2024-02-15-preview' = {
  parent: mongoCluster
  name: 'AllowAzureServices'
  properties: {
    startIpAddress: '0.0.0.0'
    endIpAddress: '0.0.0.0'
  }
}

var mongoConnectionString = 'mongodb+srv://${uriComponent(mongoAdminLogin)}:${uriComponent(mongoAdminPassword)}@${mongoCluster.name}.mongocluster.cosmos.azure.com/megwah?tls=true&authMechanism=SCRAM-SHA-256&retrywrites=false&maxIdleTimeMS=120000'

// 5. Azure Communication Services (Email)
resource acs 'Microsoft.Communication/communicationServices@2023-04-01' = {
  name: acsName
  location: 'global'
  properties: {
    dataLocation: 'Europe'
  }
}

var acsConnectionString = acs.listKeys().primaryConnectionString

// 6. Log Analytics & Azure Container Apps Environment
resource logAnalytics 'Microsoft.OperationalInsights/workspaces@2023-09-01' = {
  name: logAnalyticsName
  location: location
  properties: {
    sku: {
      name: 'PerGB2018'
    }
    retentionInDays: 30
  }
}

resource containerAppEnv 'Microsoft.App/managedEnvironments@2024-03-01' = {
  name: containerAppEnvName
  location: location
  properties: {
    appLogsConfiguration: {
      destination: 'log-analytics'
      logAnalyticsConfiguration: {
        customerId: logAnalytics.properties.customerId
        sharedKey: logAnalytics.listKeys().primarySharedKey
      }
    }
  }
}

// 7. Azure Container App (Next.js + Payload CMS 3.x)
resource containerApp 'Microsoft.App/containerApps@2024-03-01' = {
  name: containerAppName
  location: location
  identity: {
    type: 'UserAssigned'
    userAssignedIdentities: {
      '${managedIdentity.id}': {}
    }
  }
  dependsOn: [
    acrPullRole
  ]
  properties: {
    managedEnvironmentId: containerAppEnv.id
    configuration: {
      activeRevisionsMode: 'Single'
      ingress: {
        external: true
        targetPort: 3000
        transport: 'auto'
        allowInsecure: false
      }
      registries: [
        {
          server: acr.properties.loginServer
          identity: managedIdentity.id
        }
      ]
      secrets: [
        {
          name: 'database-url'
          value: mongoConnectionString
        }
        {
          name: 'payload-secret'
          value: payloadSecret
        }
        {
          name: 'azure-storage-conn'
          value: storageConnectionString
        }
        {
          name: 'acs-conn'
          value: acsConnectionString
        }
      ]
    }
    template: {
      containers: [
        {
          name: 'megwah-web'
          image: '${acr.properties.loginServer}/megwah-org:${imageTag}'
          resources: {
            cpu: json('0.5')
            memory: '1Gi'
          }
          env: [
            {
              name: 'NODE_ENV'
              value: 'production'
            }
            {
              name: 'NEXT_PUBLIC_SERVER_URL'
              value: publicServerUrl
            }
            {
              name: 'DATABASE_URL'
              secretRef: 'database-url'
            }
            {
              name: 'PAYLOAD_SECRET'
              secretRef: 'payload-secret'
            }
            {
              name: 'AZURE_STORAGE_CONNECTION_STRING'
              secretRef: 'azure-storage-conn'
            }
            {
              name: 'AZURE_STORAGE_CONTAINER_NAME'
              value: 'media'
            }
            {
              name: 'AZURE_STORAGE_ACCOUNT_BASEURL'
              value: storageBaseUrl
            }
            {
              name: 'AZURE_STORAGE_ALLOW_CONTAINER_CREATE'
              value: 'false'
            }
            {
              name: 'ACS_CONNECTION_STRING'
              secretRef: 'acs-conn'
            }
            {
              name: 'NOTIFICATION_TO_EMAIL'
              value: notificationToEmail
            }
          ]
          probes: [
            {
              type: 'Liveness'
              httpGet: {
                path: '/api/health'
                port: 3000
              }
              initialDelaySeconds: 15
              periodSeconds: 30
            }
            {
              type: 'Readiness'
              httpGet: {
                path: '/api/health'
                port: 3000
              }
              initialDelaySeconds: 10
              periodSeconds: 15
            }
          ]
        }
      ]
      scale: {
        minReplicas: 1
        maxReplicas: 3
      }
    }
  }
}

output containerAppFqdn string = containerApp.properties.configuration.ingress.fqdn
output acrLoginServer string = acr.properties.loginServer
output storageBlobBaseUrl string = storageBaseUrl
