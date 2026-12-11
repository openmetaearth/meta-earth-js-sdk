import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { HttpClient } from '../src/utils/http-client'
import { GovernanceApi } from '../src/api/governance'
import { StakingApi } from '../src/api/staking'
import { TransactionApi } from '../src/api/transaction'

vi.mock('../src/me-client-ts/cosmos.gov.v1beta1/module', () => ({
  txClient: () => ({
    sendMsgSubmitProposal: vi.fn().mockResolvedValue({ tx_bytes: 'proposal-bytes' }),
    sendMsgVote: vi.fn().mockResolvedValue({ tx_bytes: 'vote-bytes' }),
  }),
}))

vi.mock('../src/me-client-ts/cosmos.staking.v1beta1/module', () => ({
  txClient: () => ({
    sendMsgUndelegate: vi.fn().mockResolvedValue({ tx_bytes: 'undelegate-bytes' }),
  }),
}))

vi.mock('../src/me-client-ts/metaearth.wstaking/module', () => ({
  txClient: () => ({
    sendMsgWithdrawDelegatorReward: vi.fn().mockResolvedValue({ tx_bytes: 'reward-bytes' }),
  }),
}))

describe('API layer propagation', () => {
  const signer = {
    getAccounts: vi.fn().mockResolvedValue([{ address: 'me1test' }]),
  } as any

  let httpClient: HttpClient

  beforeEach(() => {
    httpClient = {
      get: vi.fn(),
      post: vi.fn(),
      setLayer: vi.fn(),
      setNetworkConfig: vi.fn(),
    } as any

    vi.spyOn(TransactionApi.prototype, 'sendTransaction').mockResolvedValue({
      tx_response: { txhash: '0xhash' },
    } as any)
  })

  it.each(['rollup', 'rollapp'])('rejects legacy target %s before signing', async (layer) => {
    const api = new TransactionApi(httpClient)
    await expect(api.sendTransfer({
      fromAddress: 'me1sender',
      toAddress: 'me1receiver',
      amount: [{ denom: 'umec', amount: '1' }],
      // JavaScript callers can still pass values excluded by the current TypeScript type.
      layer: layer as 'hub',
    }, signer)).rejects.toThrow('Unsupported network layer')
    expect(signer.getAccounts).not.toHaveBeenCalled()
    expect(TransactionApi.prototype.sendTransaction).not.toHaveBeenCalled()
  })

  it('should pass proposal layer to transaction broadcast', async () => {
    const api = new GovernanceApi(httpClient)

    await api.createSoftwareUpgradeProposal(
      {
        proposer: 'me1proposer',
        initialDeposit: [{ amount: '1000', denom: 'umec' }],
        content: {
          title: 'Upgrade',
          description: 'Upgrade network',
          plan: {
            name: 'v2',
            height: '100',
          },
        },
        layer: 'hub',
      },
      signer,
    )

    expect(TransactionApi.prototype.sendTransaction).toHaveBeenCalledWith(
      'proposal-bytes',
      'hub',
    )
  })

  it('should pass vote layer to transaction broadcast', async () => {
    const api = new GovernanceApi(httpClient)

    await api.voteProposal(
      {
        proposalId: 1,
        voter: 'me1voter',
        option: 'yes',
        layer: 'hub',
      },
      signer,
    )

    expect(TransactionApi.prototype.sendTransaction).toHaveBeenCalledWith(
      'vote-bytes',
      'hub',
    )
  })

  it('should pass undelegation layer to transaction broadcast', async () => {
    const api = new StakingApi(httpClient)

    await api.createUndelegation('me1delegator', { amount: '10', denom: 'umec' }, 'hub', signer)

    expect(TransactionApi.prototype.sendTransaction).toHaveBeenCalledWith(
      'undelegate-bytes',
      'hub',
    )
  })

  it('should pass reward claim layer to transaction broadcast', async () => {
    const api = new StakingApi(httpClient)

    await api.createWithdrawDelegatorReward('me1delegator', 'hub', signer)

    expect(TransactionApi.prototype.sendTransaction).toHaveBeenCalledWith(
      'reward-bytes',
      'hub',
    )
  })
})
