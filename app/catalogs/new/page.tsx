"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, ArrowLeft, Link as LinkIcon } from "lucide-react";
import Link from "next/link";

export default function NewCatalogPage() {
  const router = useRouter();
  
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ==========================================================================
  // LEAD DEV COMMENTS: 
  // 1. Auto-Slug Generation: As the user types their shop name, we instantly 
  //    generate a clean URL for them. We strip out spaces, emojis, and symbols.
  // 2. Edge Case: What if someone already claimed "amakafashion"? We handle 
  //    that Supabase database error gracefully below.
  // ==========================================================================

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newName = e.target.value;
    setName(newName);
    
    // Convert "Amaka's Fashion! 🚀" to "amakas-fashion"
    const autoSlug = newName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-") // Replace non-alphanumeric chars with hyphens
      .replace(/^-+|-+$/g, "");    // Remove leading/trailing hyphens
    
    setSlug(autoSlug);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      // 1. Double check the user is logged in
      const { data: { session }, error: authError } = await supabase.auth.getSession();
      if (authError || !session) throw new Error("You must be logged in.");

      const userId = session.user.id;

      // 2. Freemium Edge Case: Verify they haven't exceeded the 1 catalog limit
      const { data: profile } = await supabase
        .from("profiles")
        .select("is_activated")
        .eq("id", userId)
        .single();

      if (!profile?.is_activated) {
        const { count } = await supabase
          .from("catalogs")
          .select("*", { count: 'exact', head: true })
          .eq("profile_id", userId);

        if (count && count >= 1) {
          throw new Error("Free accounts are limited to 1 catalog. Please upgrade to create more.");
        }
      }

      // 3. Ensure slug is valid (no weird spaces right before submit)
      if (!/^[a-z0-9-]+$/.test(slug)) {
        throw new Error("Link URL can only contain lowercase letters, numbers, and hyphens.");
      }

      // 4. Save to Database
      const { data: newCatalog, error: insertError } = await supabase
        .from("catalogs")
        .insert([
          {
            profile_id: userId,
            name: name,
            slug: slug,
          }
        ])
        .select()
        .single();

      // Catch the exact PostgreSQL error code for "Unique Constraint Violation" 
      // which means someone else already took this URL.
      if (insertError) {
        if (insertError.code === '23505') {
          throw new Error(`The link "catalogpal.com/${slug}" is already taken. Try adding a number or city (e.g., ${slug}-lagos).`);
        }
        throw insertError;
      }

      // Success! Route them to their new catalog's management page
      if (newCatalog) {
        router.push(`/catalogs/${newCatalog.id}`);
      }

    } catch (err: any) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-50 p-4 md:p-8">
      <div className="max-w-xl mx-auto">
        <Link href="/dashboard" className="inline-flex items-center text-sm font-medium text-zinc-600 hover:text-zinc-900 mb-6">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Dashboard
        </Link>

        <Card>
          <CardHeader>
            <CardTitle className="text-2xl font-bold">Create New Catalog</CardTitle>
            <CardDescription>
              Give your shop a name and claim your unique WhatsApp sharing link.
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-6">
              {error && (
                <div className="p-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md">
                  {error}
                </div>
              )}

              <div className="space-y-2">
                <Label htmlFor="name">Shop Name</Label>
                <Input
                  id="name"
                  placeholder="e.g. Amaka's Fashion"
                  value={name}
                  onChange={handleNameChange}
                  disabled={isLoading}
                  required
                  maxLength={50}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="slug">Your Custom Link</Label>
                <div className="flex rounded-md shadow-sm">
                  <span className="inline-flex items-center rounded-l-md border border-r-0 border-zinc-200 bg-zinc-100 px-3 text-zinc-500 text-sm">
                    catalogpal.com/
                  </span>
                  <Input
                    id="slug"
                    className="rounded-l-none"
                    placeholder="amakas-fashion"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value.toLowerCase())}
                    disabled={isLoading}
                    required
                    pattern="[a-z0-9-]+"
                    title="Only lowercase letters, numbers, and hyphens allowed."
                  />
                </div>
                <p className="text-xs text-zinc-500 flex items-center mt-1">
                  <LinkIcon className="h-3 w-3 mr-1" />
                  This is the link you will share with your customers.
                </p>
              </div>
            </CardContent>
            <CardFooter>
              <Button type="submit" className="w-full bg-green-600 hover:bg-green-700" disabled={isLoading || !name || !slug}>
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Create Catalog"}
              </Button>
            </CardFooter>
          </form>
        </Card>
      </div>
    </div>
  );
}