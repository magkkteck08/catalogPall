"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, ArrowLeft, Image as ImageIcon, X } from "lucide-react";
import Link from "next/link";

export default function NewProductPage() {
  const params = useParams();
  const router = useRouter();
  const catalogId = params.id as string;

  // Form State
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");
  
  // Image Upload State (Updated for multiple images)
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  
  // UI State
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ==========================================================================
  // LEAD DEV COMMENTS: 
  // We now accept an array of files (up to 3). 
  // We upload them one by one in a loop, grab all their public URLs, 
  // and join them together with commas to save in our existing database column!
  // ==========================================================================

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    
    // Convert FileList to Array
    const selectedFiles = Array.from(e.target.files);
    
    // Edge Case: Check if adding these exceeds our max of 3
    if (imageFiles.length + selectedFiles.length > 3) {
      setError("You can only upload a maximum of 3 images per product.");
      return;
    }

    // Edge Case: Check file sizes (5MB max per image)
    const validFiles = selectedFiles.filter(file => {
      if (file.size > 5 * 1024 * 1024) {
        setError("One or more images are larger than 5MB and were skipped.");
        return false;
      }
      return true;
    });

    // Update state with new files and create preview URLs
    setImageFiles(prev => [...prev, ...validFiles]);
    
    const newPreviews = validFiles.map(file => URL.createObjectURL(file));
    setImagePreviews(prev => [...prev, ...newPreviews]);
    
    // Clear error if successful
    if (validFiles.length > 0) setError(null);
  };

  const removeImage = (indexToRemove: number) => {
    setImageFiles(prev => prev.filter((_, index) => index !== indexToRemove));
    setImagePreviews(prev => prev.filter((_, index) => index !== indexToRemove));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      // 1. Get current user
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error("You must be logged in.");
      const userId = session.user.id;

      // 2. Validate inputs
      if (!name.trim()) throw new Error("Please type a product name.");
      
      const numericPrice = parseFloat(price.replace(/,/g, ''));
      if (isNaN(numericPrice) || numericPrice < 0) {
        throw new Error("Please enter a valid price.");
      }

      const uploadedUrls: string[] = [];

      // 3. Upload Images (if any were selected)
      if (imageFiles.length > 0) {
        for (const file of imageFiles) {
          // Generate a highly unique name so files don't overwrite each other
          const fileExt = file.name.split('.').pop();
          const fileName = `${userId}-${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
          const filePath = `${catalogId}/${fileName}`;

          const { error: uploadError } = await supabase.storage
            .from('product-images')
            .upload(filePath, file);

          if (uploadError) throw new Error("Failed to upload an image. Please try again.");

          // Get the public URL
          const { data: { publicUrl } } = supabase.storage
            .from('product-images')
            .getPublicUrl(filePath);

          uploadedUrls.push(publicUrl);
        }
      }

      // Join the URLs with a comma so it fits in our single text column
      const finalImageString = uploadedUrls.length > 0 ? uploadedUrls.join(',') : null;

      // 4. Save Product to Database
      const { error: dbError } = await supabase
        .from('products')
        .insert([{
          profile_id: userId,
          catalog_id: catalogId,
          name: name.trim(),
          price: numericPrice,
          description: description.trim(),
          image_url: finalImageString,
          is_in_stock: true
        }]);

      if (dbError) throw dbError;

      // Success! Send them back to the catalog manager
      router.push(`/catalogs/${catalogId}`);

    } catch (err: any) {
      setError(err.message || "Something went wrong.");
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 p-4 md:p-8">
      <div className="max-w-xl mx-auto">
        <Link href={`/catalogs/${catalogId}`} className="inline-flex items-center text-sm font-medium text-zinc-600 hover:text-zinc-900 mb-6">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Catalog
        </Link>

        <Card>
          <CardHeader>
            <CardTitle className="text-2xl font-bold">Add New Product</CardTitle>
            <CardDescription>
              Upload up to 3 images, set a price, and start selling.
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-6">
              {error && (
                <div className="p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md">
                  {error}
                </div>
              )}

              {/* Multi-Image Uploader */}
              <div className="space-y-3">
                <Label>Product Images (Max 3)</Label>
                
                {/* Previews Grid */}
                {imagePreviews.length > 0 && (
                  <div className="grid grid-cols-3 gap-3 mb-3">
                    {imagePreviews.map((preview, index) => (
                      <div key={index} className="relative aspect-square rounded-md overflow-hidden border border-zinc-200 shadow-sm group">
                        <img src={preview} alt={`Preview ${index + 1}`} className="object-cover w-full h-full" />
                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Upload Button (Hides if they hit the max of 3) */}
                {imageFiles.length < 3 && (
                  <div className="relative flex flex-col items-center justify-center border-2 border-dashed border-zinc-300 rounded-lg p-6 bg-zinc-50 hover:bg-zinc-100 transition-colors">
                    <div className="flex flex-col items-center text-zinc-500 text-center">
                      <ImageIcon className="h-8 w-8 mb-2 text-zinc-400" />
                      <span className="text-sm font-medium">Click to upload photos</span>
                      <span className="text-xs mt-1">Add {3 - imageFiles.length} more (PNG, JPG)</span>
                    </div>
                    <Input 
                      type="file" 
                      accept="image/*" 
                      multiple // This allows selecting multiple files at once!
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      onChange={handleImageChange}
                      disabled={isLoading}
                    />
                  </div>
                )}
              </div>

              {/* Product Details */}
              <div className="space-y-2">
                <Label htmlFor="name">Product Name</Label>
                <Input
                  id="name"
                  placeholder="e.g. Red Ankara Dress"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={isLoading}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="price">Price (₦)</Label>
                <Input
                  id="price"
                  type="number"
                  placeholder="e.g. 15000"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  disabled={isLoading}
                  required
                  min="0"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description (Optional)</Label>
                <textarea
                  id="description"
                  placeholder="Tell customers about the fabric, size, or fit..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  disabled={isLoading}
                  className="flex min-h-[100px] w-full rounded-md border border-zinc-200 bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-950 disabled:cursor-not-allowed disabled:opacity-50"
                />
              </div>

            </CardContent>
            <CardFooter>
              <Button type="submit" className="w-full bg-green-600 hover:bg-green-700" disabled={isLoading || !name.trim() || !price}>
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Save Product"}
              </Button>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  );
}