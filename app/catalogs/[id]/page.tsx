"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, ArrowLeft, Plus, Copy, CheckCircle2, ExternalLink, PackageOpen, Trash2, Power, ChevronLeft, ChevronRight, Share2 } from "lucide-react";
import Link from "next/link";
import Image from "next/image"; // <-- We imported Next.js Image Optimizer!

// ==========================================================================
// UPGRADE 2: NEXT.JS IMAGE OPTIMIZATION
// We replaced the old <img> tag with the <Image> component using the "fill" 
// layout. It automatically resizes and compresses the photo to WebP format.
// ==========================================================================
function ProductCardItem({ product, toggleStock, deleteProduct }: { product: any, toggleStock: any, deleteProduct: any }) {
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

  return (
    <Card className="overflow-hidden flex flex-col shadow-sm">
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
                  className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity z-10"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button 
                  onClick={nextImage}
                  className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 hover:bg-black/70 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition-opacity z-10"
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

        {!product.is_in_stock && (
          <div className="absolute top-2 right-2 bg-red-100 text-red-700 text-xs font-bold px-2 py-1 rounded shadow-sm z-10">
            Out of Stock
          </div>
        )}
      </div>
      
      <CardContent className="p-4 flex-1">
        <h3 className="font-bold text-lg line-clamp-1">{product.name}</h3>
        <p className="text-green-700 font-semibold mt-1">₦{product.price.toLocaleString()}</p>
      </CardContent>
      
      <div className="p-4 pt-0 flex items-center justify-between gap-2 border-t bg-zinc-50 mt-auto">
        <Button 
          variant="ghost" 
          size="sm" 
          className={product.is_in_stock ? "text-amber-600 hover:text-amber-700 hover:bg-amber-50" : "text-green-600 hover:text-green-700 hover:bg-green-50"}
          onClick={() => toggleStock(product.id, product.is_in_stock)}
        >
          <Power className="h-4 w-4 mr-2" />
          {product.is_in_stock ? "Mark Out" : "Mark In"}
        </Button>
        
        <Button 
          variant="ghost" 
          size="sm" 
          className="text-red-600 hover:text-red-700 hover:bg-red-50"
          onClick={() => deleteProduct(product.id)}
        >
          <Trash2 className="h-4 w-4" />
        </Button>
      </div>
    </Card>
  );
}

// ==========================================================================
// MAIN PAGE COMPONENT
// ==========================================================================
export default function CatalogDetailPage() {
  const params = useParams();
  const router = useRouter();
  
  const catalogId = params.id as string;
  
  const [isLoading, setIsLoading] = useState(true);
  const [catalog, setCatalog] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    const fetchCatalogAndProducts = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) {
          router.push("/login");
          return;
        }

        const { data: catalogData, error: catalogError } = await supabase
          .from("catalogs")
          .select("*")
          .eq("id", catalogId)
          .single();

        if (catalogError || !catalogData) throw new Error("Catalog not found");
        if (catalogData.profile_id !== session.user.id) {
          router.push("/dashboard");
          return;
        }

        setCatalog(catalogData);

        const { data: productsData } = await supabase
          .from("products")
          .select("*")
          .eq("catalog_id", catalogId)
          .order("created_at", { ascending: false });

        if (productsData) setProducts(productsData);
      } catch (error) {
        console.error(error);
        router.push("/dashboard");
      } finally {
        setIsLoading(false);
      }
    };

    if (catalogId) fetchCatalogAndProducts();
  }, [catalogId, router]);

  // ==========================================================================
  // UPGRADE 3: NATIVE WEB SHARE API
  // Checks if the user is on a mobile phone with a sharing menu. If yes, it 
  // opens the native OS share sheet. If on a desktop, it falls back to copying.
  // ==========================================================================
  const handleShareLink = async () => {
    if (!catalog) return;
    const shareableLink = `${window.location.origin}/shop/${catalog.slug}`;
    
    // Check if the browser supports Native Sharing (most modern mobile phones do)
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Shop at ${catalog.name}`,
          text: `Check out my products and order on WhatsApp!`,
          url: shareableLink,
        });
      } catch (err) {
        console.log("User canceled the share.", err);
      }
    } else {
      // Fallback for Desktop: Just copy to clipboard
      try {
        await navigator.clipboard.writeText(shareableLink);
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000); 
      } catch (err) {
        console.error("Failed to copy text: ", err);
      }
    }
  };

  const toggleStock = async (productId: string, currentStatus: boolean) => {
    const { error } = await supabase.from("products").update({ is_in_stock: !currentStatus }).eq("id", productId);
    if (!error) setProducts(products.map(p => p.id === productId ? { ...p, is_in_stock: !currentStatus } : p));
  };

  const deleteProduct = async (productId: string) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;
    const { error } = await supabase.from("products").delete().eq("id", productId);
    if (!error) setProducts(products.filter(p => p.id !== productId));
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50">
        <Loader2 className="h-8 w-8 animate-spin text-green-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 p-4 md:p-8">
      <div className="max-w-5xl mx-auto">
        
        <Link href="/dashboard" className="inline-flex items-center text-sm font-medium text-zinc-600 hover:text-zinc-900 mb-6">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Dashboard
        </Link>

        <div className="bg-white rounded-xl shadow-sm border p-6 mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-zinc-900">{catalog?.name}</h1>
            <p className="text-zinc-500 flex items-center mt-1">
              catalogpal.com/{catalog?.slug}
            </p>
          </div>
          
          <div className="flex items-center gap-3">
            <Button variant="outline" onClick={handleShareLink} className="bg-green-50 text-green-700 border-green-200 hover:bg-green-100">
              {isCopied ? <CheckCircle2 className="h-4 w-4 mr-2 text-green-600" /> : <Share2 className="h-4 w-4 mr-2" />}
              {isCopied ? "Copied!" : "Share Link"}
            </Button>
            <Link href={`/shop/${catalog?.slug}`} target="_blank">
              <Button variant="outline">
                <ExternalLink className="h-4 w-4 mr-2" />
                View Public
              </Button>
            </Link>
          </div>
        </div>

        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-zinc-900">Products ({products.length})</h2>
          <Link href={`/catalogs/${catalogId}/products/new`}>
            <Button className="bg-green-600 hover:bg-green-700">
              <Plus className="h-4 w-4 mr-2" />
              Add Product
            </Button>
          </Link>
        </div>

        {products.length === 0 ? (
          <Card className="flex flex-col items-center justify-center py-16 text-center border-dashed border-2 bg-zinc-50/50">
            <div className="h-12 w-12 bg-zinc-100 text-zinc-400 rounded-full flex items-center justify-center mb-4">
              <PackageOpen className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-zinc-900 mb-1">Your catalog is empty</h3>
            <p className="text-zinc-500 mb-6 max-w-sm">
              Add your first product, set a price, and upload an image so customers can start buying.
            </p>
            <Link href={`/catalogs/${catalogId}/products/new`}>
              <Button className="bg-green-600 hover:bg-green-700">Add First Product</Button>
            </Link>
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product) => (
              <ProductCardItem 
                key={product.id} 
                product={product} 
                toggleStock={toggleStock} 
                deleteProduct={deleteProduct} 
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}