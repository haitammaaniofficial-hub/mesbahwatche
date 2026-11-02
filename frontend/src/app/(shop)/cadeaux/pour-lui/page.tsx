import type { Metadata } from "next";
import { GIFTS, GiftPage } from "@/components/shop/gift-page";

export const metadata: Metadata = {
  title: GIFTS.men.title,
  description: GIFTS.men.description,
  alternates: { canonical: GIFTS.men.href },
};

export default function CadeauxPourLuiPage(props: PageProps<"/cadeaux/pour-lui">) {
  return <GiftPage gender="men" searchParams={props.searchParams} />;
}
