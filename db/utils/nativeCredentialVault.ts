import { randomUUID } from 'expo-crypto'
import { getItem, getItemAsync, setItemAsync } from 'expo-secure-store'

import { CredentialVault } from './credentialVault'

const options = { keychainService: 'com.bez.ai.assistant.credentials.v1', requireAuthentication: false }

export const credentialVault = new CredentialVault(
  {
    set: (name, value) => setItemAsync(name, value, options),
    get: name => getItemAsync(name, options),
    getSync: name => getItem(name, options)
  },
  randomUUID
)
