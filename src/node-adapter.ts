// src/node-adapter.ts
import axios from 'axios';
import { ec as EC } from 'elliptic';
import keccak from 'keccak';
import * as bip39 from 'bip39';
import * as ecc from 'tiny-secp256k1';
import BIP32Factory from 'bip32';
const bip32 = BIP32Factory(ecc);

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
  public type?: string;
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

    const keyPair = node.derivePath("m/44'/60'/0'/0/0");
    const privateKey = Buffer.from(keyPair.privateKey!).toString('hex');

    const ec = new EC('secp256k1');
    const key = ec.keyFromPrivate(privateKey);
    const publicKey = key.getPublic(false, 'hex');

    const address =
      '0x' +
      keccak('keccak256')
        .update(Buffer.from(publicKey.slice(2), 'hex'))
        .digest('hex')
        .slice(-40);

    return { address, privateKey, publicKey };
  }
}
export class XxxNodeAdapter extends BaseNodeAdapter {
  public type: AdapterType; // <- сюда
  public name: string;
  public network: string;

  constructor(name: string, url: string, confirmationLimit: number) {
    super(url);
    this.name = name;
    this.type = 'zil'; // <- сюда
    this.network = 'mainnet';
  }

  public async txBroadcast(ticker: string, tx: TxSignResult): Promise<any> {
    // Здесь код отправки транзакции
  }

  public async request(endpoint: string): Promise<any> {
    return axios.get(`${this.url}/${endpoint}`).then(r => r.data ?? null);
  }
}
