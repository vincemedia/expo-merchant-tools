import { Platform } from 'react-native'
import Constants from 'expo-constants'
import { makeClient, type TillSigner } from './transport'
export * from './transport'
export const chain = Constants.expoConfig?.extra?.network === 'mainnet' ? 'main' : 'test'
export function client(wallet: TillSigner, origin: string, network: string) {
  return makeClient(wallet, origin, network, chain, Platform.OS === 'ios' ? 'ios' : 'android')
}
