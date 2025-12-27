import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Map, ArrowRight, ShieldCheck } from "lucide-react";
import { Link } from "wouter";

export default function Landing() {
  const [userId, setUserId] = useState("");
  const [, setLocation] = useLocation();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (userId.trim()) {
      setLocation(`/user/${userId}`);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none">
        <div className="absolute top-[-20%] right-[-10%] w-[600px] h-[600px] bg-primary rounded-full blur-[100px]" />
        <div className="absolute bottom-[-20%] left-[-10%] w-[600px] h-[600px] bg-accent rounded-full blur-[100px]" />
      </div>

      <div className="w-full max-w-md px-6 z-10 text-center space-y-8">
        {/* Logo/Brand */}
        <div className="flex flex-col items-center gap-4">
          <div className="p-4 bg-primary/10 rounded-2xl shadow-lg shadow-primary/5 ring-1 ring-primary/20 backdrop-blur-sm">
            <Map className="w-10 h-10 text-primary" />
          </div>
          <h1 className="text-4xl md:text-5xl font-display font-extrabold text-foreground tracking-tight">
            Land<span className="text-primary">Tracker</span>
          </h1>
          <p className="text-lg text-muted-foreground font-medium max-w-[300px] mx-auto leading-relaxed">
            Access your land records, survey details, and boundaries in one place.
          </p>
        </div>

        {/* Search Form */}
        <div className="bg-card p-6 rounded-2xl border border-border/50 shadow-xl shadow-black/5">
          <form onSubmit={handleSearch} className="space-y-4">
            <div className="text-left">
              <label className="text-sm font-semibold text-foreground ml-1 mb-2 block">
                Enter Your Owner ID
              </label>
              <div className="relative">
                <Input
                  type="number"
                  placeholder="e.g. 1001"
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                  className="pl-4 py-6 text-lg bg-background shadow-inner border-border/60 focus:ring-primary/20"
                />
              </div>
            </div>
            
            <Button 
              type="submit" 
              className="w-full py-6 text-lg font-bold bg-primary hover:bg-primary/90 shadow-lg shadow-primary/25 transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              View My Lands
              <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </form>
        </div>

        {/* Footer Actions */}
        <div className="flex justify-center pt-8">
          <Link href="/admin/login" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-primary transition-colors px-4 py-2 rounded-lg hover:bg-primary/5">
            <ShieldCheck className="w-4 h-4 mr-2" />
            Admin Portal
          </Link>
        </div>
      </div>
    </div>
  );
}
