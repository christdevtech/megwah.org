using './main.bicep'

param appPrefix = 'megwah'
param environmentName = 'prod'
param publicServerUrl = 'https://megwah.org'
param notificationToEmail = 'info@megwah.org'
// Pass sensitive parameters at deploy time via CLI or GitHub Environment Secrets:
// --parameters payloadSecret='...' mongoAdminPassword='...'
