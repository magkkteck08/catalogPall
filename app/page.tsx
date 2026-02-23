import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Store, Share2, MessageCircle, Smartphone } from "lucide-react";

export default function LandingPage() {
  // ==========================================================================
  // LEAD DEV COMMENTS: 
  // This is a static marketing page (Server Component by default in Next.js).
  // We use mobile-first Tailwind classes (e.g., flex-col md:flex-row) because 
  // 90%+ of your vendors will open this on their Android or iPhone.
  // ==========================================================================

  return (
    <div className="min-h-screen bg-zinc-50 flex flex-col">
      {/* Navbar */}
      <header className="px-6 py-4 flex items-center justify-between bg-white border-b">
        <div className="flex items-center gap-2 font-bold text-xl tracking-tight text-zinc-900">
          <Store className="h-6 w-6 text-green-600" />
          CatalogPal
        </div>
        <Link href="/login">
          <Button variant="outline" className="font-semibold">Sign In</Button>
        </Link>
      </header>

      {/* Hero Section */}
      <main className="flex-1 flex flex-col items-center justify-center text-center px-6 py-20">
        <div className="inline-flex items-center rounded-full border border-green-200 bg-green-50 px-3 py-1 text-sm font-medium text-green-800 mb-8">
          🚀 Built for Market Traders & Vendors
        </div>
        
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-zinc-900 max-w-3xl mb-6">
          Create your WhatsApp catalog in <span className="text-green-600">2 minutes.</span>
        </h1>
        
        <p className="text-lg md:text-xl text-zinc-600 max-w-2xl mb-10">
          No app to download. No confusing setup. Just add your products, get a beautiful link, and start receiving orders directly on WhatsApp.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
          <Link href="/login" className="w-full sm:w-auto">
            <Button size="lg" className="w-full sm:w-auto text-lg px-8 bg-green-600 hover:bg-green-700">
              Create Free Catalog
            </Button>
          </Link>
          <Link href="#features" className="w-full sm:w-auto">
            <Button size="lg" variant="outline" className="w-full sm:w-auto text-lg px-8">
              See How It Works
            </Button>
          </Link>
        </div>
      </main>

      {/* Features Section */}
      <section id="features" className="bg-white py-20 px-6 border-t">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">Why vendors choose CatalogPal</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex flex-col items-center text-center p-6 bg-zinc-50 rounded-2xl border">
              <div className="h-12 w-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-4">
                <Smartphone className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold mb-2">Zero Downloads</h3>
              <p className="text-zinc-600">Customers don't need to install any app. Your catalog opens instantly in any phone browser.</p>
            </div>

            <div className="flex flex-col items-center text-center p-6 bg-zinc-50 rounded-2xl border">
              <div className="h-12 w-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-4">
                <Share2 className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold mb-2">Easy Sharing</h3>
              <p className="text-zinc-600">Copy your unique shop link and paste it on WhatsApp, Instagram, or Facebook in one tap.</p>
            </div>

            <div className="flex flex-col items-center text-center p-6 bg-zinc-50 rounded-2xl border">
              <div className="h-12 w-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-4">
                <MessageCircle className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold mb-2">WhatsApp Orders</h3>
              <p className="text-zinc-600">Customers browse, tap "Order", and send a pre-filled message straight to your WhatsApp DM.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-zinc-900 text-zinc-400 py-8 text-center border-t border-zinc-800">
        <p>© {new Date().getFullYear()} CatalogPal. Built for Nigerian Businesses.</p>
      </footer>
    </div>
  );
}