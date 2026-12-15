import { describe, expect, it } from 'vitest'
import { MetaEarthSDK } from '../src/sdk'
import { version } from '../package.json'

describe('MetaEarthSDK', () => {
  it('reports the package version', () => {
    expect(new MetaEarthSDK().getVersion()).toBe(version)
  })

  it('exposes the identity service', () => {
    const sdk = new MetaEarthSDK()

    expect(sdk.identity).toBeDefined()
  })

  it('should keep config network in sync after setNetwork', () => {
    const sdk = new MetaEarthSDK({
      config: {
        network: 'testnet',
      },
    })

    sdk.setNetwork('mainnet')

    expect(sdk.getCurrentNetwork()).toBe('mainnet')
    expect(sdk.getConfig().network).toBe('mainnet')
  })
})
