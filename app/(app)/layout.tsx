
import { CartStoreProvider } from "@/lib/store/cart-store-provider";
import { SanityLive } from "@/sanity/lib/live";
import { Toaster } from "@/components/ui/sonner";
import { Header } from "@/components/app/Header";
import { CartSheet } from "@/components/app/CartSheet";
import { AppShell } from "@/components/app/AppShell";
import { client } from "@/sanity/lib/client";
import { HEADER_CATEGORIES_QUERY } from "@/lib/sanity/queries/categories";

async function AppLayout({ children }: { children: React.ReactNode }) {
  const headerCategories = await client.fetch(HEADER_CATEGORIES_QUERY);

  return (
    <CartStoreProvider>
      <AppShell>
        <Header categories={headerCategories ?? []} />
        <main>{children}</main>
      </AppShell>
      <CartSheet />
      <Toaster position="bottom-center" />
      <SanityLive />
    </CartStoreProvider>
  );
}

export default AppLayout;
