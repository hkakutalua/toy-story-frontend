export interface Product {
  id: string
  name: string
  description?: string
  price: number
  imageUrl?: string
  availableQuantity: number
}

export interface CartItem {
  product: Product
  quantity: number
}

export interface OrderItemRequest {
  productId: string
  productName: string
  quantity: number
  unitPrice: number
}

export interface PlaceOrderRequest {
  items: OrderItemRequest[]
  totalAmount: number
  creditCardLast4: string
}

export interface OrderItemResponse {
  productId: string
  productName: string
  quantity: number
  unitPrice: number
}

export interface DeliveryResponse {
  status: string
  estimatedDelivery?: string
  deliveredAt?: string
}

export interface Order {
  id: string
  nickname: string
  status: string
  totalAmount: number
  creditCardLast4: string
  createdAt: string
  items?: OrderItemResponse[]
  delivery?: DeliveryResponse
}

export interface CreditCard {
  last4: string
  label: string
}
