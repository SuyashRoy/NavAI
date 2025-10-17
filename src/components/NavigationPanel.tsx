import { Card } from "@/components/ui/card";
import { Navigation, MapPin, AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface NavigationInfo {
  instruction: string;
  distance: string;
  hazards: string[];
}

interface NavigationPanelProps {
  navigationInfo?: NavigationInfo;
}

export const NavigationPanel = ({ navigationInfo }: NavigationPanelProps) => {
  if (!navigationInfo) {
    return (
      <Card className="p-8 bg-card/50 backdrop-blur-sm border-2">
        <div className="flex flex-col items-center gap-4 text-muted-foreground">
          <Navigation className="h-12 w-12" />
          <p className="text-lg text-center">Navigation will appear here when active</p>
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-8 bg-gradient-primary text-primary-foreground border-2 border-primary-glow">
      <div className="space-y-6">
        <div className="flex items-start gap-4">
          <Navigation className="h-8 w-8 mt-1 shrink-0" />
          <div className="flex-1">
            <h3 className="text-2xl font-bold mb-2">Next Instruction</h3>
            <p className="text-xl">{navigationInfo.instruction}</p>
          </div>
        </div>

        <div className="flex items-center gap-3 text-lg">
          <MapPin className="h-6 w-6" />
          <span className="font-semibold">{navigationInfo.distance}</span>
        </div>

        {navigationInfo.hazards.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-accent">
              <AlertCircle className="h-6 w-6" />
              <span className="font-semibold text-lg">Hazards Detected</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {navigationInfo.hazards.map((hazard, index) => (
                <Badge
                  key={index}
                  variant="secondary"
                  className="text-base px-4 py-2 bg-accent text-accent-foreground"
                >
                  {hazard}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </div>
    </Card>
  );
};
