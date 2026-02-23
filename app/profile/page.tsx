"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, ArrowLeft, Save, Phone, Store, FileText } from "lucide-react";
import Link from "next/link";

export default function ProfilePage() {
  const router = useRouter();
  
  // Form State
  const [shopName, setShopName] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [description, setDescription] = useState("");
  
  // UI State
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error", text: string } | null>(null);

  // ==========================================================================
  // LEAD DEV COMMENTS: 
  // 1. Data Fetching: We grab the user's profile as soon as the page loads 
  //    so the form is pre-filled with whatever they already saved.
  // 2. Phone Number Edge Case: WhatsApp links work best with country codes. 
  //    We add a helper text to remind Nigerian vendors to use +234 or 234.
  // ==========================================================================

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const { data: { session }, error: authError } = await supabase.auth.getSession();
        if (authError || !session) {
          router.push("/login");
          return;
        }

        const { data: profileData, error: profileError } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", session.user.id)
          .single();

        if (profileError) throw profileError;

        if (profileData) {
          setShopName(profileData.shop_name || "");
          setWhatsappNumber(profileData.whatsapp_number || "");
          setDescription(profileData.description || "");
        }
      } catch (error) {
        console.error("Error fetching profile:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, [router]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setMessage(null);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) throw new Error("Session expired. Please log in again.");

      // Clean the phone number (remove spaces, dashes)
      const cleanNumber = whatsappNumber.replace(/[\s-]/g, '');

      // Edge case: Warn them if the number looks too short
      if (cleanNumber && cleanNumber.length < 10) {
        throw new Error("Please enter a valid phone number including the country code (e.g., 2348012345678).");
      }

      const { error } = await supabase
        .from("profiles")
        .update({
          shop_name: shopName.trim(),
          whatsapp_number: cleanNumber,
          description: description.trim(),
        })
        .eq("id", session.user.id);

      if (error) throw error;

      setMessage({ type: "success", text: "Profile updated successfully! Your WhatsApp button is now active." });
      
      // Clear the success message after 4 seconds
      setTimeout(() => setMessage(null), 4000);

    } catch (err: any) {
      setMessage({ type: "error", text: err.message || "Failed to update profile." });
    } finally {
      setIsSaving(false);
    }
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
      <div className="max-w-2xl mx-auto">
        
        <Link href="/dashboard" className="inline-flex items-center text-sm font-medium text-zinc-600 hover:text-zinc-900 mb-6">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Dashboard
        </Link>

        <Card>
          <CardHeader>
            <CardTitle className="text-2xl font-bold">Shop Profile</CardTitle>
            <CardDescription>
              Update your shop details and connect your WhatsApp to receive orders.
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleSave}>
            <CardContent className="space-y-6">
              
              {/* Alert Message Box */}
              {message && (
                <div className={`p-4 text-sm rounded-md border ${
                  message.type === "success" 
                    ? "bg-green-50 text-green-800 border-green-200" 
                    : "bg-red-50 text-red-800 border-red-200"
                }`}>
                  {message.text}
                </div>
              )}

              {/* Shop Name */}
              <div className="space-y-2">
                <Label htmlFor="shopName" className="flex items-center">
                  <Store className="h-4 w-4 mr-2 text-zinc-500" />
                  Business / Shop Name
                </Label>
                <Input
                  id="shopName"
                  placeholder="e.g. Amaka's Fashion"
                  value={shopName}
                  onChange={(e) => setShopName(e.target.value)}
                  disabled={isSaving}
                />
              </div>

              {/* WhatsApp Number */}
              <div className="space-y-2">
                <Label htmlFor="whatsapp" className="flex items-center text-green-700 font-semibold">
                  <Phone className="h-4 w-4 mr-2" />
                  WhatsApp Order Number
                </Label>
                <Input
                  id="whatsapp"
                  type="tel"
                  placeholder="e.g. 2348012345678"
                  value={whatsappNumber}
                  onChange={(e) => setWhatsappNumber(e.target.value)}
                  disabled={isSaving}
                  required
                />
                <p className="text-xs text-zinc-500 mt-1">
                  Include your country code without the '+' sign (e.g., <strong>234</strong> for Nigeria).
                </p>
              </div>

              {/* Business Description */}
              <div className="space-y-2">
                <Label htmlFor="description" className="flex items-center">
                  <FileText className="h-4 w-4 mr-2 text-zinc-500" />
                  Short Description (Optional)
                </Label>
                <textarea
                  id="description"
                  placeholder="What do you sell? Where are you located?"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  disabled={isSaving}
                  className="flex min-h-[100px] w-full rounded-md border border-zinc-200 bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-950 disabled:cursor-not-allowed disabled:opacity-50"
                />
              </div>

            </CardContent>
            <CardFooter>
              <Button 
                type="submit" 
                className="w-full bg-green-600 hover:bg-green-700 text-white font-bold" 
                disabled={isSaving || !whatsappNumber}
              >
                {isSaving ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Save className="mr-2 h-4 w-4" />
                )}
                Save Settings
              </Button>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  );
}