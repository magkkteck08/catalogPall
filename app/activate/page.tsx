"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, ArrowLeft, CheckCircle2, Crown, Copy, Check, MessageCircle } from "lucide-react";
import Link from "next/link";

export default function ActivatePage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [userEmail, setUserEmail] = useState("");
  const [isCopied, setIsCopied] = useState(false);

  // ==========================================================================
  // LEAD DEV COMMENTS: 
  // 1. We grab the user's email so we can automatically include it in the 
  //    WhatsApp message. This tells YOU exactly who to activate in Supabase!
  // 2. Change the ADMIN_WHATSAPP variable below to your actual phone number.
  // ==========================================================================
  
  // REPLACE THIS WITH YOUR REAL WHATSAPP NUMBER (Include country code, no + or spaces)
  const ADMIN_WHATSAPP = "2348000000000"; 

  useEffect(() => {
    const fetchUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        router.push("/login");
        return;
      }
      setUserEmail(session.user.email || "");
      setIsLoading(false);
    };
    fetchUser();
  }, [router]);

  const handleCopyAccount = async () => {
    try {
      // Put your actual account number here
      await navigator.clipboard.writeText("0123456789");
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.error("Failed to copy text: ", err);
    }
  };

  const handleWhatsAppNotify = () => {
    const message = `Hello CatalogPal Admin! 👋\n\nI just transferred ₦5,000 for the Lifetime Premium Activation.\n\nMy registered email is: *${userEmail}*\n\n(I will attach my payment receipt below)`;
    const waLink = `https://wa.me/${ADMIN_WHATSAPP}?text=${encodeURIComponent(message)}`;
    window.open(waLink, '_blank');
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50">
        <Loader2 className="h-8 w-8 animate-spin text-green-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 p-4 md:p-8 flex flex-col items-center justify-center pb-20">
      <div className="w-full max-w-4xl mx-auto">
        
        <Link href="/dashboard" className="inline-flex items-center text-sm font-medium text-zinc-600 hover:text-zinc-900 mb-6">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Dashboard
        </Link>

        <div className="text-center mb-10">
          <h1 className="text-3xl md:text-4xl font-extrabold text-zinc-900 mb-4">
            Grow your business with <span className="text-green-600">Premium</span>
          </h1>
          <p className="text-lg text-zinc-600 max-w-xl mx-auto">
            Remove limits and unlock everything you need to sell to hundreds of customers on WhatsApp.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl mx-auto">
          
          {/* Free Tier Card */}
          <Card className="border-zinc-200 shadow-sm opacity-70">
            <CardHeader>
              <CardTitle className="text-xl text-zinc-600">Free Plan</CardTitle>
              <CardDescription>Your current limit</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-3xl font-bold text-zinc-400 mb-6">₦0 <span className="text-sm font-normal">/forever</span></div>
              <ul className="space-y-3">
                <li className="flex items-center text-zinc-600">
                  <CheckCircle2 className="h-5 w-5 mr-3 text-zinc-400" />
                  1 Catalog Link
                </li>
                <li className="flex items-center text-zinc-600">
                  <CheckCircle2 className="h-5 w-5 mr-3 text-zinc-400" />
                  Up to 5 Products
                </li>
                <li className="flex items-center text-zinc-600">
                  <CheckCircle2 className="h-5 w-5 mr-3 text-zinc-400" />
                  Basic WhatsApp Ordering
                </li>
              </ul>
            </CardContent>
          </Card>

          {/* Premium Tier Card - Manual Bank Transfer */}
          <Card className="border-green-600 shadow-lg relative transform md:-translate-y-4">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-green-600 text-white px-4 py-1 rounded-full text-sm font-bold flex items-center shadow-md">
              <Crown className="h-4 w-4 mr-2" />
              RECOMMENDED
            </div>
            <CardHeader>
              <CardTitle className="text-2xl text-zinc-900">Lifetime Activation</CardTitle>
              <CardDescription>Pay once, use forever.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="text-4xl font-extrabold text-green-700">₦5,000 <span className="text-sm font-normal text-zinc-500">/one-time</span></div>
              
              {/* Payment Instructions Box */}
              <div className="bg-zinc-100 p-4 rounded-lg border border-zinc-200">
                <p className="text-sm font-bold text-zinc-800 mb-3 uppercase tracking-wider">How to activate:</p>
                <ol className="text-sm text-zinc-600 space-y-4">
                  <li>
                    <span className="font-bold text-zinc-900">1. Transfer exactly ₦5,000</span> to the account below:
                    <div className="mt-2 bg-white p-3 rounded border flex justify-between items-center">
                      <div>
                        <p className="font-bold text-zinc-900 text-lg">9073754047</p>
                        <p className="text-xs text-zinc-500">OPAY • MUIZ AYOLOLA</p>
                      </div>
                      <Button variant="outline" size="sm" onClick={handleCopyAccount} className="h-8">
                        {isCopied ? <Check className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4 text-zinc-500" />}
                      </Button>
                    </div>
                  </li>
                  <li>
                    <span className="font-bold text-zinc-900">2. Click the button below</span> to send your payment receipt to our WhatsApp Admin.
                  </li>
                  <li>
                    <span className="font-bold text-zinc-900">3. Your account will be upgraded</span> within 5 minutes!
                  </li>
                </ol>
              </div>

            </CardContent>
            
            <CardFooter>
              <Button 
                onClick={handleWhatsAppNotify}
                className="w-full bg-[#25D366] hover:bg-[#1DA851] text-white font-bold py-6 text-lg shadow-md transition-colors"
              >
                <MessageCircle className="mr-2 h-5 w-5 fill-current" />
                I have sent the money
              </Button>
            </CardFooter>
          </Card>

        </div>
      </div>
    </div>
  );
}