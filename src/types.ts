export type Categoria = "Hardware" | "Software"; //projeto antigo//
export type OrderStatus = "pending" | "paid" |  "canceled"
export type PaymentMethod = "card" | "boleto" |  "pix"

export class Product {
    public name: string;
    public price: number;
    public readonly id?: number;

    constructor(name: string, price: number, id?: number) {
        if (!name.trim()) {
            throw new Error("Nome do produto é obrigatório.");
        }

        if (Number.isNaN(price) || price <= 0) {
            throw new Error("Preço do produto deve ser maior que zero.");
        }

        this.name = name.trim();
        this.price = price;
        this.id = id;
    }

    public describe(): string {
        const prefixoId = this.id !== undefined ? `${this.id} - ` : "";
        return `${prefixoId}${this.name} | R$ ${this.price.toFixed(2)}`;
    }
}

export class Client {
    public name: string;
    public email: string;
    public readonly id?: number;

    constructor(name: string, email: string, id?: number) {
        if (!name.trim() || !email.trim()) {
            throw new Error("Nome e e-mail são obrigatórios.");
        }

        this.name = name.trim();
        this.email = email.trim();
        this.id = id;
    }

    public describe(): string {
        return `${this.id ?? "Sem ID"} - ${this.name} | ${this.email}`;
    }

    // public describe(): string {
    //     const idExibicao = this.id !== undefined ? this.id : "Novo";
    //     return `${idExibicao} - ${this.name} | ${this.email}`;
    // }
}

export interface InventoryItem {
    product_id: number;
    quantity: number;
}

export interface OrderItem {
    order_id: number;
    product_id: number;
    quantity: number;
    unit_price: string;     
}

export interface Order {
    order_id: number;
    client_id: number;
    order_date: Date;
    status: OrderStatus;
}

export interface Payment {
    payment_id: number;
    order_id: number;
    method: PaymentMethod;
    amount: string;        
    payment_date: Date;
}
export interface CreateOrderInput {
    client_id: number;
    items: Array<{
        product_id: number;
        quantity: number;
    }>;
}

export interface ClientRecord {
    client_id: number;
    name: string;
    email: string;
}

export interface ProductRecord {
    product_id: number;
    name: string;
    price: string;     
}

export interface InventoryRow {
    product_id: number;
    name: string;
    quantity: number;
}