/** Chain ID */
export const CHAIN_ID: string = 'me-chain'
/** Gas limit */
export const gas_limit = 500000 // 2e5
/** Gas price */
export const gas_price = 0.02

/** Max gas set */
export const gas_max_set = `500000`
/** Gas adjustment */
export const gas_adj = 2.2
/** Gas float value */
export const gas_floatValue = 7000

/** Min gas fee */
export const gas_min_fee = +gas_max_set * gas_price

/** Chain ID name */
export const chainIdName = `me-chain`

/** Gas fee */
export const gas_fee = gas_limit * gas_price

/** Address prefix */
export const PREFIX: string = 'me'

/**
 * Network Configuration Interface
 */
export interface INetwork {
  name: Readonly<string>
  /** Optional EVM JSON-RPC endpoint for this network. */
  evmRpcUrl?: string
  /** Expected EVM chain ID for endpoint validation. */
  evmChainId?: number
  hub: {
    restfulUrl: string
    rpcUrl: string
    grpcUrl: string
  }
}

/**
 * Testnet Configuration
 */
export const TEST_NET_CONFIG: INetwork = {
  name: 'TestNet',
  evmRpcUrl: `https://beta-hub-8545.explorer-testnet.me`,
  evmChainId: 400,
  hub: {
    restfulUrl: `https://beta-hub-1317.explorer-testnet.me`,
    rpcUrl: `https://beta-hub-26657.explorer-testnet.me`,
    grpcUrl: `https://beta-da-9090.explorer-testnet.me:9090`,
  },
}

/**
 * Mainnet Configuration
 */
export const MAIN_NET_CONFIG: INetwork = {
  name: 'MainNet',
  evmRpcUrl: `https://hub-json-rpc.me-network.me`,
  evmChainId: 2404,
  hub: {
    restfulUrl: `https://hub-api.me-network.me`,
    rpcUrl: `https://hub-rpc.me-network.me`,
    grpcUrl: `https://hub-grpc.me-network.me`,
  },
}
/**
 * Unified Network Configuration Map
 * Get corresponding configuration based on network name (testnet/mainnet)
 */
export const NETWORK_CONFIGS: Record<string, INetwork> = {
  testnet: TEST_NET_CONFIG,
  mainnet: MAIN_NET_CONFIG,
}

/**
 * Get network configuration by network name
 */
export function getNetworkConfig(network: string): INetwork {
  const config = NETWORK_CONFIGS[network]
  if (!config) {
    throw new Error(`Network configuration not found for: ${network}`)
  }
  return config
}
