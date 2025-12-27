import { useState } from "react";
import { useRoute, Link } from "wouter";
import { useOwnerLands } from "@/hooks/use-lands";
import { MapView } from "@/components/Map";
import { LandCard } from "@/components/LandCard";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Loader2, ArrowLeft, Maximize, RefreshCw } from "lucide-react";
import type { Land } from "@shared/schema";

export default function UserDashboard() {
  const [, params] = useRoute("/user/:id");
  const ownerId = params ? parseInt(params.id) : undefined;
  
  const { data: lands, isLoading, error, refetch } = useOwnerLands(ownerId);
  const [selectedLandId, setSelectedLandId] = useState<number | null>(null);
  const [highlightAll, setHighlightAll] = useState(false);

  const handleLandClick = (landId: number) => {
    setHighlightAll(false);
    setSelectedLandId(landId);
  };

  const handleShowAll = () => {
    setSelectedLandId(null);
    setHighlightAll(true);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <Loader2 className="w-10 h-10 animate-spin text-primary mx-auto" />
          <p className="text-muted-foreground font-medium">Loading land records...</p>
        </div>
      </div>
    );
  }

  if (error || !ownerId) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4">
        <h2 className="text-2xl font-bold text-destructive mb-2">Could not fetch records</h2>
        <p className="text-muted-foreground mb-6">Invalid Owner ID or server error.</p>
        <Link href="/">
          <Button variant="outline"><ArrowLeft className="mr-2 w-4 h-4" /> Go Back</Button>
        </Link>
      </div>
    );
  }

  const hasLands = lands && lands.length > 0;

  return (
    <div className="h-screen flex flex-col bg-background">
      {/* Header */}
      <header className="flex-none h-16 border-b border-border bg-card/50 backdrop-blur-md flex items-center px-4 justify-between z-20">
        <div className="flex items-center gap-4">
          <Link href="/">
            <Button variant="ghost" size="icon" className="rounded-full hover:bg-primary/10">
              <ArrowLeft className="w-5 h-5 text-primary" />
            </Button>
          </Link>
          <div>
            <h1 className="text-xl font-display font-bold text-foreground">My Lands</h1>
            <p className="text-xs text-muted-foreground">Owner ID: {ownerId} • {lands?.length || 0} Records Found</p>
          </div>
        </div>
        
        <Button 
          variant="outline" 
          size="sm" 
          className="gap-2 hidden md:flex"
          onClick={handleShowAll}
        >
          <Maximize className="w-4 h-4" />
          Highlight All
        </Button>
      </header>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden flex flex-col md:flex-row">
        
        {/* LIST VIEW (Left Panel / Bottom on Mobile) */}
        <div className="w-full md:w-1/3 lg:w-[400px] flex flex-col border-r border-border bg-card z-10 shadow-xl order-2 md:order-1 h-[40vh] md:h-full">
          <div className="p-4 border-b border-border bg-muted/20 flex justify-between items-center">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Survey List</span>
            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => refetch()}>
              <RefreshCw className="w-3 h-3" />
            </Button>
          </div>
          
          <ScrollArea className="flex-1 p-4">
            {!hasLands ? (
              <div className="text-center py-10 opacity-60">
                <p>No land records found for this ID.</p>
              </div>
            ) : (
              <div className="space-y-4 pb-20 md:pb-0">
                {lands.map((land) => (
                  <LandCard
                    key={land.id}
                    land={land}
                    isActive={selectedLandId === land.id || highlightAll}
                    onClick={() => handleLandClick(land.id)}
                    showOwners={true}
                  />
                ))}
              </div>
            )}
          </ScrollArea>
        </div>

        {/* MAP VIEW (Right Panel / Top on Mobile) */}
        <div className="flex-1 relative order-1 md:order-2 h-[60vh] md:h-full bg-muted">
          <MapView 
            lands={lands || []}
            highlightedLandId={selectedLandId}
            onLandClick={(land) => handleLandClick(land.id)}
            highlightAll={highlightAll}
          />
          
          {/* Mobile FAB to reset view */}
          <div className="absolute bottom-4 right-4 md:hidden z-[400]">
            <Button 
              size="icon" 
              className="rounded-full shadow-lg bg-primary text-primary-foreground"
              onClick={handleShowAll}
            >
              <Maximize className="w-5 h-5" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
