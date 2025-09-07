'use client';

import { Anchor, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t bg-muted/50">
      <div className="container px-4 py-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Brand and Description */}
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Anchor className="h-4 w-4 text-blue-600" />
            <span>
              OffshoreMATE © {currentYear} - Built for offshore workers
            </span>
          </div>

          {/* Links */}
          <div className="flex items-center gap-4 text-sm">
            <Button 
              variant="ghost" 
              size="sm" 
              className="h-auto p-0 text-muted-foreground hover:text-foreground"
              onClick={() => window.open('https://github.com', '_blank')}
            >
              GitHub
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              className="h-auto p-0 text-muted-foreground hover:text-foreground"
              onClick={() => {
                const subject = 'OffshoreMATE Feedback';
                const body = 'Hi! I have some feedback about OffshoreMATE...';
                window.location.href = `mailto:support@offshoremate.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
              }}
            >
              Feedback
            </Button>
          </div>
        </div>

        {/* Bottom message */}
        <div className="mt-4 pt-4 border-t text-center text-xs text-muted-foreground">
          <div className="flex items-center justify-center gap-1">
            Made with <Heart className="h-3 w-3 text-red-500 fill-current" /> for offshore workers worldwide
          </div>
        </div>
      </div>
    </footer>
  );
}