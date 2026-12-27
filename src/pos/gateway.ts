import { Platform } from 'react-native'
import Constants from 'expo-constants'
import type { Signer } from '@bsv/expo-wallet-toolbox/core/pos/protocol'
import { makeClient } from './transport'
export * from './transport'
export const chain = Constants.expoConfig?.extra?.network === 'mainnet' ? 'main' : 'test'
export function client(wallet: Signer, origin: string, network: string) {
  return makeClient(wallet, origin, network, chain, Platform.OS === 'ios' ? 'ios' : 'android')
}
