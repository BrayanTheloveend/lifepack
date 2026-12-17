import { SiteHeader } from "@/components/shop/SiteHeader";
import { SiteFooter } from "@/components/shop/SiteFooter";
import { CartDrawer } from "@/components/shop/CartDrawer";
import { PaymentNoticeModal } from "@/components/shop/PaymentNotice";

export default function ShopLayout({ children }) {
    return (<>
      <SiteHeader />
      <main>{children}</main>
      <SiteFooter />
      <CartDrawer />
      <PaymentNoticeModal />
    </>);
}
