export const environment = {
  production: false,
  apiUrl: 'https://euevoapipv010.azure-api.net/cpmuia',
  apiUrl_can: 'https://euevoapipv010.azure-api.net/dmpuia',
  agGridLicenseKey:
    'CompanyName=CNH Industrial America LLC (Burr Ridge),LicensedGroup=Digital - DMP,LicenseType=MultipleApplications,LicensedConcurrentDeveloperCount=2,LicensedProductionInstancesCount=0,AssetReference=AG-034341,SupportServicesEnd=7_December_2023_[v2]_MTcwMTkwNzIwMDAwMA==ef2b5825855bd22acb4c1cbe173b09ad',

  auth: {
    clientId: 'D7Jp0t8cU7hPc9apn183SLoLstT1lkbS',
    domain: 'stg.identity.cnhind.com',
    audience: 'https://euevoapipv010.azure-api.net/dmp',
    redirectUri: window.location.origin,
    connection: 'STG-ADFS-CONN'
  },
  name: 'at'
};
