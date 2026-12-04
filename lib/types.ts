export type GiftStatus = "available" | "reserved" | "gifted";

export type GiftCategory = {
  id: string;
  name: string;
  created_at?: string;
};

export type GiftItem = {
  id: string;
  title: string;
  description: string | null;
  image_url: string | null;
  category: string | null;
  price_estimate: number | null;
  status: GiftStatus;
  created_at?: string;
};

export type CashGiftStatus = "pending" | "confirmed";

export type CashGift = {
  id: string;
  giver_name: string;
  giver_phone: string;
  giver_email: string | null;
  amount: number;
  message: string | null;
  proof_url: string | null;
  status: CashGiftStatus;
  admin_note: string | null;
  confirmed_at: string | null;
  thanked: boolean;
  created_at: string;
};

export type PledgeStatus = "promised" | "received" | "cancelled";
export type DeliveryMethod = "bring" | "deliver";

export type GiftReservation = {
  id: string;
  item_id: string;
  giver_name: string;
  giver_phone: string;
  giver_email: string | null;
  delivery_method: DeliveryMethod;
  note: string | null;
  status: PledgeStatus;
  admin_note: string | null;
  received_at: string | null;
  thanked: boolean;
  created_at: string;
  gift_items?: Pick<
    GiftItem,
    "id" | "title" | "image_url" | "category" | "price_estimate" | "status"
  > | null;
};
