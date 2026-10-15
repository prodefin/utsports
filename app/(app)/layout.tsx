import { CartStoreProvider } from "@/lib/store/cart-store-provider";


import { SanityLive } from "@/sanity/lib/live";
import { Toaster } from "@/components/ui/sonner";
import { Header } from "@/components/app/Header";
import { CartSheet } from "@/components/app/CartSheet";
import { AppShell } from "@/components/app/AppShell";

function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    
      <CartStoreProvider>
          <AppShell>
            <Header />
            <main>{children}</main>
          </AppShell>
          <CartSheet />
          <Toaster position="bottom-center" />
          <SanityLive />
      </CartStoreProvider>
   
  );
}

export default AppLayout;
