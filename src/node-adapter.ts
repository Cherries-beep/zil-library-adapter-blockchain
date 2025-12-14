// src/node-adapter.ts
import axios, { AxiosResponse } from 'axios';
import { ec as EC } from 'elliptic';
import { keccak256 } from 'keccak';
import * as bip39 from 'bip39';
import * as bip32 from 'bip32';

export interface UTXOParameters {
  txid: string;
  vout: number;
  value: string;
}

export interface AddressCreateResult {
  address: string;
  privateKey: string;
  publicKey: string;
}

export interface AddressValidateResult {
  valid: boolean;
}

export interface TxSignResult {
  rawTx: string;
}

export class BaseNodeAdapter {
  public url: string;

  constructor(url: string) {
    this.url = url;
  }

  // ====== Поллинг ======
  public async getHeight(): Promise<number> {
    const response = await axios.get(`${this.url}/status`);
    return response.data?.blockHeight ?? 0;
  }

  public async getBlock(ticker: string, blockNumber: number): Promise<any> {
    const response = await axios.get(`${this.url}/block/${blockNumber}`);
    return response.data ?? null;
  }

  public async txByHash(ticker: string, hash: string): Promise<any> {
    const response = await axios.get(`${this.url}/tx/${hash}`);
    return response.data ?? null;
  }

  public async balanceByAddress(ticker: string, address: string): Promise<string> {
    const response = await axios.get(`${this.url}/address/${address}/balance`);
    return response.data?.balance ?? '0';
  }

  // ====== Адрес ======
  public async addressCreate(ticker: string): Promise<AddressCreateResult> {
    const mnemonic = bip39.generateMnemonic();
    const seed = bip39.mnemonicToSeedSync(mnemonic);
    const node = bip32.fromSeed(seed);
    const keyPair = node.deriv