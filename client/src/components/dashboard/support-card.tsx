import { ChartCard } from "@/components/dashboard/chart-card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MessageSquare, Phone, HelpCircle, Calendar } from "lucide-react";

interface SupportCardProps {
  relationshipManager?: {
    name: string;
    avatar: string;
    availability: string;
  };
}

export function SupportCard({ relationshipManager }: SupportCardProps) {
  const defaultManager = {
    name: "Sarah Thompson",
    avatar: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?ixlib=rb-1.2.1&auto=format&fit=crop&w=256&q=80",
    availability: "Available 9 AM - 6 PM"
  };

  const manager = relationshipManager || defaultManager;

  return (
    <ChartCard title="Need Help?">
      <div className="space-y-4">
        <p className="text-sm text-gray-600 dark:text-gray-300">
          Have questions or need assistance with your loans? Our support team is here to help.
        </p>
        
        <div className="mt-6 space-y-3">
          <Button className="w-full flex items-center justify-center">
            <MessageSquare className="mr-2 h-4 w-4" />
            <span>Live Chat</span>
          </Button>
          
          <Button variant="outline" className="w-full flex items-center justify-center">
            <Phone className="mr-2 h-4 w-4" />
            <span>Call Support</span>
          </Button>
          
          <Button variant="outline" className="w-full flex items-center justify-center">
            <HelpCircle className="mr-2 h-4 w-4" />
            <span>FAQs</span>
          </Button>
        </div>
        
        <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 mt-6">
          <h3 className="font-medium text-gray-900 dark:text-white text-sm">Your Relationship Manager</h3>
          <div className="mt-3 flex items-center">
            <Avatar>
              <AvatarImage src={manager.avatar} alt={manager.name} />
              <AvatarFallback>{manager.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
            </Avatar>
            <div className="ml-3">
              <p className="text-sm font-medium text-gray-900 dark:text-white">{manager.name}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400">{manager.availability}</p>
            </div>
          </div>
          <Button 
            variant="link" 
            className="mt-3 p-0 h-auto w-full text-xs text-primary hover:text-primary/80"
          >
            <Calendar className="mr-1 h-3 w-3" />
            Schedule a call
          </Button>
        </div>
      </div>
    </ChartCard>
  );
}
