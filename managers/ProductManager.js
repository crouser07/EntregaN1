import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const productsFilePath = path.join(__dirname, '../../data/products.json');

export class ProductManager {
  constructor() {
    this.path = productsFilePath;
    this.products = [];
    this.init();
  }

  async init() {
    try {
      if (!(await fs.stat(this.path).catch(() => false))) {
        await this.saveProducts([]);
      }
      this.products = await this.getProducts();
    } catch (error) {
      console.error('Error inicializando productos:', error);
    }
  }

  async getProducts() {
    try {
      const data = await fs.readFile(this.path, 'utf-8');
      return JSON.parse(data);
    } catch (error) {
      return [];
    }
  }

  async getProductById(id) {
    const products = await this.getProducts();
    return products.find(p => p.id === id);
  }

  async addProduct(product) {
    if (!this.validateProduct(product)) {
      throw new Error('Faltan campos obligatorios o datos inválidos');
    }

    const products = await this.getProducts();
    
    // ID autoincremental (o uuid si prefieres)
    const newId = products.length > 0 
      ? Math.max(...products.map(p => Number(p.id))) + 1 
      : 1;

    const newProduct = {
      id: String(newId), // lo guardamos como string para consistencia
      status: product.status ?? true,
      thumbnails: product.thumbnails ?? [],
      ...product
    };

    products.push(newProduct);
    await this.saveProducts(products);
    
    this.products = products;
    return newProduct;
  }

  async updateProduct(id, fieldsToUpdate) {
    const products = await this.getProducts();
    const productIndex = products.findIndex(p => p.id === id);
    
    if (productIndex === -1) return null;

    // Nunca permitimos modificar el id
    const { id: _, ...updates } = fieldsToUpdate;

    products[productIndex] = {
      ...products[productIndex],
      ...updates
    };

    await this.saveProducts(products);
    this.products = products;
    
    return products[productIndex];
  }

  async deleteProduct(id) {
    const products = await this.getProducts();
    const newProducts = products.filter(p => p.id !== id);
    
    if (newProducts.length === products.length) return false;

    await this.saveProducts(newProducts);
    this.products = newProducts;
    
    return true;
  }

  async saveProducts(products) {
    await fs.writeFile(this.path, JSON.stringify(products, null, 2));
  }

  validateProduct(product) {
    return (
      product.title?.trim() &&
      product.description?.trim() &&
      product.code?.trim() &&
      typeof product.price === 'number' && product.price > 0 &&
      typeof product.stock === 'number' && product.stock >= 0 &&
      product.category?.trim()
    );
  }
}