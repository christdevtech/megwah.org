using './main.bicep'

param appPrefix = 'megwah'
param environmentName = 'prod'
param publicServerUrl = 'https://megwah.org'
param notificationToEmail = 'info@megwah.org'
param payloadSecret = readEnvironmentVariable('PAYLOAD_SECRET')
param mongoAdminPassword = readEnvironmentVariable('MONGO_ADMIN_PASSWORD')
