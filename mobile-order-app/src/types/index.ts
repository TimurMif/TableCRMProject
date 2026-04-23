export interface Warehouse {
  id: number;
  name: string;
}
export interface Organization {
  id: number;
  full_name?: string;
}
export interface Paybox {
  id: number;
  name: string;
}
export interface PriceType {
  id: number;
  name: string;
}
export interface Nomenclature {
  id: number;
  name: string;
  price?: number;
  unit?: number;
}

export interface Contragent {
  id: number;
  name: string;
  phone?: string;
}

export interface CartItem {
  id: number;              
  name: string;
  price: number;
  quantity: number;
  unit: number;
  discount: number;
  sum_discounted: number;
}

export interface CreateSalePayload {
  priority?: number;
  dated: number;
  operation: string;
  tax_included?: boolean;
  comment?: string;
  tax_active?: boolean;
  goods: Array<{
    price_type: number;
    price: number;
    quantity: number;
    unit?: number;
    discount?: number;
    sum_discounted?: number;
    nomenclature: number;
    nomenclature_name?: string;
  }>;
  warehouse: number;
  contragent: number | null;
  organization: number;
  status: boolean;
  paid_doc: number;      
  paid_rubles: number;    
  paid_loyality: number;  
  sales_manager?: number;
  sum: number;
  nomenclature_count: number;
}