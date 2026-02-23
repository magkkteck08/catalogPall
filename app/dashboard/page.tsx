"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Store, Plus, Package, Eye, LogOut, Loader2, AlertCircle, Settings } from "lucide-react";
import Link from "next/link";

export default function DashboardPage() {
  const router = useRouter();
  
  // State for our data
  const [isLoading, setIsLoading] = useState(true);
  const [profile, setProfile] = useState<any>(null);
  const [catalogs, setCatalogs] = useState<any[]>([]);
  
  // ==========================================================================
  // LEAD DEV COMMENTS: 
  // We use useEffect to check the user's session the moment this page loads.
  // If they aren't logged in, we push them to /login.
  // If they are, we fetch their profile and catalogs.
  // ==========================================================================
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // 1. Check Auth Session
        const { data: { session }, error: authError } = await supabase.auth.getSession();
        
        if (authError || !session) {
          router.push("/login");
          return;
        }

        const userId = session.user.id;

        // 2. Fetch Profile (Edge Case: If no profile exists yet, create an empty one)
        let { data: profileData } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", userId)
          .single();

        if (!profileData) {
          // Auto-create profile for new signups
          const { data: newProfile, error: insertError } = await supabase
            .from("profiles")
            .insert([{ id: userId }])
            .select()
            .single();
            
          if (!insertError) profileData = newProfile;
        }
        
        setProfile(profileData);

        // 3. Fetch their Catalogs
        const { data: catalogData } = await supabase
          .from("catalogs")
          .select("*")
          .eq("profile_id", userId)
          .order("created_at", { ascending: false });

        if (catalogData) {
          setCatalogs(catalogData);
        }

      } catch (error) {
        console.error("Dashboard error:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboardData();
  }, [router]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/");
  };

  // Loading State UI
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50">
        <Loader2 className="h-8 w-8 animate-spin text-green-600" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50">
      {/* Top Navigation */}
      <header className="bg-white border-b px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2 font-bold text-xl tracking-tight text-zinc-900">
          <Store className="h-6 w-6 text-green-600" />
          CatalogPal
        </div>
        
        {/* WE ADDED THE SETTINGS BUTTON HERE */}
        <div className="flex items-center gap-2">
          <Link href="/profile">
            <Button variant="outline" size="sm" className="text-zinc-600">
              <Settings className="h-4 w-4 mr-2" />
              Settings
            </Button>
          </Link>
          <Button variant="ghost" size="sm" onClick={handleLogout} className="text-zinc-600">
            <LogOut className="h-4 w-4 mr-2" />
            Logout
          </Button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        {/* Welcome & Upgrade Banner */}
        <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-zinc-900">
              Welcome back{profile?.shop_name ? `, ${profile.shop_name}` : ""}!
            </h1>
            <p className="text-zinc-600 mt-1">Manage your catalogs and track your views.</p>
          </div>
          
          {/* Activation Check: Prompt free users to upgrade */}
          {!profile?.is_activated && (
            <div className="flex items-center gap-3 bg-amber-50 border border-amber-200 p-3 rounded-lg">
              <AlertCircle className="h-5 w-5 text-amber-600" />
              <div className="text-sm">
                <p className="font-semibold text-amber-900">Free Plan</p>
                <p className="text-amber-700">Limit: 1 Catalog, 5 Products</p>
              </div>
              <Link href="/activate">
                <Button size="sm" className="bg-amber-600 hover:bg-amber-700 text-white ml-2">
                  Upgrade Now
                </Button>
              </Link>
            </div>
          )}
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-zinc-600">Total Catalogs</CardTitle>
              <Store className="h-4 w-4 text-zinc-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{catalogs.length}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-zinc-600">Total Views</CardTitle>
              <Eye className="h-4 w-4 text-zinc-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {catalogs.reduce((sum, cat) => sum + (cat.view_count || 0), 0)}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Catalogs Section */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-zinc-900">Your Catalogs</h2>
          
          {/* Disable creation if free user already has 1 catalog */}
          <Link href={!profile?.is_activated && catalogs.length >= 1 ? "#" : "/catalogs/new"}>
            <Button 
              className="bg-green-600 hover:bg-green-700"
              disabled={!profile?.is_activated && catalogs.length >= 1}
            >
              <Plus className="h-4 w-4 mr-2" />
              New Catalog
            </Button>
          </Link>
        </div>

        {catalogs.length === 0 ? (
          // Empty State
          <Card className="flex flex-col items-center justify-center py-12 text-center border-dashed border-2">
            <div className="h-12 w-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-4">
              <Package className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-zinc-900 mb-1">No catalogs yet</h3>
            <p className="text-zinc-600 mb-6 max-w-sm">
              Create your first catalog, add products, and start sharing on WhatsApp today.
            </p>
            <Link href="/catalogs/new">
              <Button className="bg-green-600 hover:bg-green-700">Create Catalog</Button>
            </Link>
          </Card>
        ) : (
          // List of Catalogs
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {catalogs.map((catalog) => (
              <Card key={catalog.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <CardTitle className="text-lg">{catalog.name}</CardTitle>
                  <CardDescription>catalogpal.com/{catalog.slug}</CardDescription>
                </CardHeader>
                <CardContent className="flex items-center justify-between text-sm text-zinc-600">
                  <div className="flex items-center">
                    <Eye className="h-4 w-4 mr-1" />
                    {catalog.view_count || 0} views
                  </div>
                </CardContent>
                <div className="px-6 pb-6 pt-0">
                  <Link href={`/catalogs/${catalog.id}`}>
                    <Button variant="outline" className="w-full">Manage Products</Button>
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}