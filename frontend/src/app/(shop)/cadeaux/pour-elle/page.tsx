import type { Metadata } from "next";
import { GIFTS, GiftPage } from "@/components/shop/gift-page";

export const metadata: Metadata = {
  title: GIFTS.women.title,
  description: GIFTS.women.description,
  alternates: { canonical: GIFTS.women.href },
};

export default function CadeauxPourEllePage(props: PageProps<"/cadeaux/pour-elle">) {
  return <GiftPage gender="women" searchParams={props.searchParams} />;
}
