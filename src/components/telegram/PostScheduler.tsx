'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { CalendarIcon, Clock, X } from 'lucide-react';
import { format, addDays } from 'date-fns';
import { faIR } from 'date-fns/locale/fa-IR';
import { cn } from '@/lib/utils';

interface PostSchedulerProps {
  onSchedule: (post: { content: string; scheduledFor: Date }) => void;
  isScheduling?: boolean;
}

export function PostScheduler({ onSchedule, isScheduling = false }: PostSchedulerProps) {
  const [content, setContent] = useState('');
  const [date, setDate] = useState<Date | undefined>(addDays(new Date(), 1));
  const [time, setTime] = useState('12:00');
  const [showCalendar, setShowCalendar] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!content || !date) return;

    const [hours, minutes] = time.split(':').map(Number);
    const scheduledDate = new Date(date);
    scheduledDate.setHours(hours, minutes, 0, 0);

    onSchedule({
      content,
      scheduledFor: scheduledDate
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>زمان‌بندی ارسال پست</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="post-content" className="block text-sm font-medium mb-1">
              متن پست
            </label>
            <Textarea
              id="post-content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="متن پست خود را اینجا بنویسید..."
              className="min-h-[120px]"
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">تاریخ انتشار</label>
              <Popover open={showCalendar} onOpenChange={setShowCalendar}>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      'w-full justify-start text-right font-normal',
                      !date && 'text-muted-foreground'
                    )}
                  >
                    <CalendarIcon className="ml-2 h-4 w-4" />
                    {date ? (
                      format(date, 'PPP', { locale: faIR })
                    ) : (
                      <span>انتخاب تاریخ</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="end">
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={(selectedDate) => {
                      setDate(selectedDate);
                      setShowCalendar(false);
                    }}
                    disabled={(date) => date < new Date()}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div>
              <label htmlFor="time" className="block text-sm font-medium mb-1">
                زمان انتشار
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </div>
                <Input
                  type="time"
                  id="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="pl-10"
                  required
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <Button type="submit" disabled={isScheduling || !content || !date || !time}>
              {isScheduling ? 'در حال ثبت زمان‌بندی...' : 'ثبت زمان‌بندی'}
            </Button>
          </div>
        </form>

        {date && (
          <div className="mt-4 p-3 bg-muted/50 rounded-md text-sm">
            <p>پست برای تاریخ {format(date, 'PPPP', { locale: faIR })} ساعت {time} تنظیم شد.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
