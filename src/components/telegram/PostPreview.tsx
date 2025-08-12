'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Smartphone, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PostPreviewProps {
  content: string;
  className?: string;
  onClear?: () => void;
}

export function PostPreview({ content, className, onClear }: PostPreviewProps) {
  if (!content) return null;

  return (
    <Card className={cn('overflow-hidden', className)}>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-lg flex items-center gap-2">
          <Smartphone className="h-5 w-5 text-muted-foreground" />
          پیش‌نمایش پست
        </CardTitle>
        {onClear && (
          <Button 
            variant="ghost" 
            size="icon" 
            className="h-8 w-8"
            onClick={onClear}
          >
            <X className="h-4 w-4" />
          </Button>
        )}
      </CardHeader>
      <CardContent>
        <div className="bg-background rounded-lg border p-4 shadow-sm">
          <div className="flex items-start space-x-3 rtl:space-x-reverse">
            <div className="h-10 w-10 rounded-full bg-muted flex-shrink-0" />
            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-1 rtl:space-x-reverse mb-1">
                <span className="font-medium">کانال شما</span>
                <span className="text-muted-foreground text-sm">@channel_username</span>
                <span className="text-muted-foreground text-xs">· اکنون</span>
              </div>
              <p className="whitespace-pre-line">{content}</p>
              <div className="flex justify-between items-center mt-3 pt-2 border-t border-muted">
                <div className="flex items-center text-muted-foreground text-sm">
                  <span className="ml-4">👏 0</span>
                  <span className="ml-4">💬 0</span>
                  <span className="ml-4">🔄 0</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
