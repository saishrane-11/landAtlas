import type { Land } from "@shared/schema";
import { MapPin, Ruler, FileText, User } from "lucide-react";

interface LandCardProps {
  land: Land;
  isActive: boolean;
  onClick: () => void;
  showOwners?: boolean;
}

export function LandCard({ land, isActive, onClick, showOwners = false }: LandCardProps) {
  return (
    <div 
      onClick={onClick}
      className={`
        p-4 rounded-xl cursor-pointer transition-all duration-300 border
        hover:shadow-lg hover:-translate-y-0.5
        ${isActive 
          ? "bg-primary/5 border-primary shadow-md ring-1 ring-primary/20" 
          : "bg-card border-border shadow-sm"}
      `}
    >
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="font-display font-bold text-lg text-foreground flex items-center gap-2">
            <FileText className="w-4 h-4 text-primary" />
            Survey No. {land.surveyNumber}
          </h3>
          <p className="text-sm text-muted-foreground font-medium">{land.village}, {land.district}</p>
        </div>
        <span className="px-3 py-1 bg-secondary text-secondary-foreground text-xs font-bold rounded-full">
          {land.area}
        </span>
      </div>

      <div className="space-y-2 text-sm text-foreground/80">
        <div className="flex items-center gap-2">
          <MapPin className="w-4 h-4 text-accent" />
          <span>{land.centerLat.toFixed(4)}, {land.centerLng.toFixed(4)}</span>
        </div>
        
        {showOwners && (
          <div className="flex items-center gap-2 mt-2 pt-2 border-t border-border/50">
            <User className="w-4 h-4 text-primary/70" />
            <span>{land.landOwners.length} Owner(s)</span>
          </div>
        )}
      </div>
    </div>
  );
}
