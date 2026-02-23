"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { supabase } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, MessageCircle, PackageOpen, ChevronLeft, ChevronRight, Store } from "lucide-react";
import Image from "next/image";

// ==========================================================================
// LEAD DEV COMMENTS: 
// 1. Image Optimization: We use <Image fill /> to lazy-load photos and 
//    compress them on the fly, saving massive data for mobile users.
// 2. WhatsApp Generator: Strips symbols from the phone number and encodes 
//    a beautiful, pre-filled message for the vendor.
// ==========================================================================

function PublicProductCard({ product, shopName, whatsappNumber }: { product: any, shopName: string, whatsappNumber: string }) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  
  const images = product.image_url ? product.image_url.split(',') : [];
  const hasImages = images.length > 0;
  const hasMultipleImages = images.length > 1;

  const nextImage = (e: React.MouseEvent) => {
    e.preventDefault();
    setCurrentImageIndex((prev) => (prev + 1) % images.length);
  };

  const prevImage = (e: React.MouseEvent) => {
    e.preventDefault();
    setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleWhatsAppClick = () => {
    if (!whatsappNumber) {
      alert("This shop hasn't added their WhatsApp number yet!");
      return;
    }
    // Strip out any spaces or symbols from the phone number
    const cleanNumber = whatsappNumber.replace(/\D/g, '');
    
    // Create the exact message the vendor will receive
    const message = `Hello ${shopName}! 👋\n\nI would like to order:\n\n*${product.name}*\nPrice: ₦${product.price.toLocaleString()}\n\nIs this available?`;
    
    // Encode it so it works perfectly in a URL
    const waLink = `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
    
    // Open WhatsApp in a new tab/app
    window.open(waLink, '_blank');
  };

  return (
    <Card className="overflow-hidden flex flex-col border-zinc-200 shadow-sm hover:shadow-md transition-shadow">
      <div className="aspect-square bg-zinc-100 relative flex items-center justify-center border-b group">
        
        {hasImages ? (
          <>
            <Image 
              src={images[currentImageIndex]} 
              alt={`${product.name} - Image ${currentImageIndex + 1}`} 
              fill
              className="object-cover transition-all duration-300"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
            
            {hasMultipleImages && (
              <>
                <button 
                  onClick={prevImage}
                  className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-zinc-900 p-2 rounded-full shadow-sm transition-all z-10"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button 
                  onClick={nextImage}
                  className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-zinc-900 p-2 rounded-full shadow-sm transition-all z-10"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
                <div className="absolute bottom-2 right-2 bg-black/60 text-white text-[10px] font-medium px-2 py-1 rounded-md z-10">
                  {currentImageIndex + 1} / {images.length}
                </div>
              </>
            )}
          </>
        ) : (
          <PackageOpen className="h-10 w-10 text-zinc-300" />
        )}

        {/* Gray out the image slightly if out of stock */}
        {!product.is_in_stock && (
          <div className="absolute inset-0 bg-white/50 backdrop-blur-[1px] flex items-center justify-center z-20">
            <span className="bg-zinc-900 text-white font-bold px-4 py-2 rounded-md shadow-lg tracking-wide uppercase text-sm">
              Out of Stock
            </span>
          </div>
        )}
      </div>
      
      <CardContent className="p-5 flex-1 flex flex-col">
        <h3 className="font-bold text-lg text-zinc-900 line-clamp-2">{product.name}</h3>
        <p className="text-green-700 font-extrabold text-xl mt-2 mb-3">₦{product.price.toLocaleString()}</p>
        
        {product.description && (
          <p className="text-zinc-600 text-sm mb-4 line-clamp-3">{product.description}</p>
        )}
        
        <div className="mt-auto pt-2">
          <Button 
            className="w-full bg-[#25D366] hover:bg-[#1DA851] text-white font-bold text-md py-6 shadow-sm"
            onClick={handleWhatsAppClick}
            disabled={!product.is_in_stock}
          >
            <MessageCircle className="h-5 w-5 mr-2 fill-current" />
            Order on WhatsApp
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

// ==========================================================================
// MAIN PUBLIC PAGE
// ==========================================================================
export default function PublicShopPage() {
  const params = useParams();
  const shopSlug = params.slug as string;
  
  const [isLoading, setIsLoading] = useState(true);
  const [catalog, setCatalog] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);

  useEffect(() => {
    const fetchPublicData = async () => {
      try {
        // 1. Find the catalog by its slug
        const { data: catalogData, error: catalogError } = await supabase
          .from("catalogs")
          .select("*")
          .eq("slug", shopSlug)
          .single();

        if (catalogError || !catalogData) throw new Error("Shop not found");
        setCatalog(catalogData);

        // 2. Fetch the shop owner's profile
        const { data: profileData } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", catalogData.profile_id)
          .single();
          
        setProfile(profileData);

        // 3. Fetch all products for this catalog
        const { data: productsData } = await supabase
          .from("products")
          .select("*")
          .eq("catalog_id", catalogData.id)
          .order("created_at", { ascending: false });

        if (productsData) setProducts(productsData);

      } catch (error) {
        console.error("Error loading shop:", error);
      } finally {
        setIsLoading(false);
      }
    };

    if (shopSlug) fetchPublicData();
  }, [shopSlug]);

  const handleGeneralInquiry = () => {
    if (!profile?.whatsapp_number) return;
    const cleanNumber = profile.whatsapp_number.replace(/\D/g, '');
    const message = `Hello ${catalog.name}! 👋\n\nI am browsing your catalog and have a question.`;
    window.open(`https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`, '_blank');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50">
        <Loader2 className="h-8 w-8 animate-spin text-green-600" />
      </div>
    );
  }

  // Edge Case: 404 Page if someone types the wrong URL
  if (!catalog) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-zinc-50 p-4 text-center">
        <Store className="h-16 w-16 text-zinc-300 mb-4" />
        <h1 className="text-2xl font-bold text-zinc-900 mb-2">Shop Not Found</h1>
        <p className="text-zinc-600 mb-6">The link you clicked might be broken or the shop no longer exists.</p>
        <Button onClick={() => window.location.href = '/'}>Go to CatalogPal</Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 pb-24 relative">
      {/* Public Shop Header */}
      <header className="bg-white border-b sticky top-0 z-40 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 py-4 md:py-6 flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold text-zinc-900">{catalog.name}</h1>
            <p className="text-sm text-zinc-500 mt-1">Powered by CatalogPal</p>
          </div>
          
          {profile?.whatsapp_number && (
            <div className="bg-green-50 text-green-800 text-sm font-medium px-4 py-2 rounded-full flex items-center border border-green-200">
              <MessageCircle className="h-4 w-4 mr-2 text-green-600" />
              Replies within minutes
            </div>
          )}
        </div>
      </header>

      {/* Product Grid */}
      <main className="max-w-5xl mx-auto px-4 py-8">
        {products.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border p-12 text-center">
            <PackageOpen className="h-12 w-12 text-zinc-300 mx-auto mb-4" />
            <h2 className="text-xl font-bold text-zinc-900 mb-2">No products yet</h2>
            <p className="text-zinc-500">This shop is currently setting up their inventory. Check back soon!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {products.map((product) => (
              <PublicProductCard 
                key={product.id} 
                product={product} 
                shopName={catalog.name}
                whatsappNumber={profile?.whatsapp_number || ""}
              />
            ))}
          </div>
        )}
      </main>

      {/* ====================================================================== */}
      {/* FLOATING ACTION BUTTON (MOBILE-FRIENDLY UX) */}
      {/* This ensures they can contact the vendor even if they scroll way down. */}
      {/* ====================================================================== */}
      {profile?.whatsapp_number && (
        <div className="fixed bottom-6 right-6 z-50 md:hidden">
          <Button 
            className="rounded-full h-14 w-14 shadow-2xl bg-[#25D366] hover:bg-[#1DA851] text-white p-0 flex items-center justify-center border-4 border-white"
            onClick={handleGeneralInquiry}
          >
            <MessageCircle className="h-6 w-6 fill-current" />
          </Button>
        </div>
      )}
    </div>
  );
}