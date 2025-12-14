import { BaseNodeAdapter, AddressCreateResult } from '../src/node-adapter';

const NODE_URL = 'http://localhost:3000'; // замени на реальный URL твоего тестового нода

describe('BaseNodeAdapter', () => {
  let adapter: BaseNodeAdapter;

  beforeAll(() => {
    adapter = new BaseNodeAdapter(NODE_URL);
  });

  it('should get blockchain height', async () => {
    const height = await adapter.getHeight();
    console.log('Height:', height);
    expect(typeof height).toBe('number');
  });

  it('should get block by number', async () => {
    const block = await adapter.getBlock('xxx', 1);
    console.log('Block:', block);
    expect(block).not.toBeNull();
  });

  it('should get transaction by hash', async () => {
    const tx = await adapter.txByHash('xxx', 'sample_hash');
    console.log('Transaction:', tx);
  });

  it('should get balance by address', async () => {
    const balance = await adapter.balanceByAddress('xxx', '0x0000000000000000000000000000000000000000');
    console.log('Balance:', balance);
  });

  it('should create and validate address', async () => {
    const addr: AddressCreateResult = await adapter.addressCreate('xxx');
    console.log('Created address:', addr);

    const validation = await adapter.addressValidate('xxx', addr.address, addr.privateKey, addr.publicKey);
    console.log('Validation:', validation);
    expect(validation.valid).toBe(true);
  });
});
