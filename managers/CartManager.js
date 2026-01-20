import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const cartsFilePath = path.join(__dirname, '../../data/carts.json');

export class CartManager {
  constructor() {
    this.path = cartsFilePath;
    this.carts = [];
    this.init();
  }

  async init() {
    try {
      if (!(await fs.stat(this.path).catch(() => false))) {
        await this.saveCarts([]);
      }
      this.carts = await this.getCarts();
    } catch (error) {
      console.error('Error inicializando carritos:', error);
    }
  }

  async getCarts() {
    try {
      const data = await fs.readFile(this.path, 'utf-8');
      return JSON.parse(data);
    } catch (error) {
      return [];
    }
  }

  async createCart() {
    const carts = await this.getCarts();
    
    const newId = carts.length > 0 
      ? Math.max(...carts.map(c => Number(c.id))) + 1 
      : 1;

    const newCart = {
      id: String(newId),
      products: []
    };

    carts.push(newCart);
    await this.saveCarts(carts);
    this.carts = carts;
    
    return newCart;
  }

  async getCartById(id) {
    const carts = await this.getCarts();
    return carts.find(c => c.id === id);
  }

  async addProductToCart(cartId, productId) {
    const carts = await this.getCarts();
    const cartIndex = carts.findIndex(c => c.id === cartId);
    
    if (cartIndex === -1) return null;

    const productIndex = carts[cartIndex].products.findIndex(
      p => p.product === productId
    );

    if (productIndex !== -1) {
      // Incrementar cantidad
      carts[cartIndex].products[productIndex].quantity += 1;
    } else {
      // Agregar nuevo producto
      carts[cartIndex].products.push({
        product: productId,
        quantity: 1
      });
    }

    await this.saveCarts(carts);
    this.carts = carts;
    
    return carts[cartIndex];
  }

  async saveCarts(carts) {
    await fs.writeFile(this.path, JSON.stringify(carts, null, 2));
  }
}