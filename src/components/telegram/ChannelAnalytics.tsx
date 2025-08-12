"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Bar, Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  ChartData,
  ChartOptions,
  TooltipItem,
} from "chart.js";
import { useEffect, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";

type AnalyticsData = {
  membersGrowth: {
    labels: string[];
    data: number[];
  };
  engagement: {
    labels: string[];
    views: number[];
    likes: number[];
    shares: number[];
  };
};

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend
);

interface ChannelAnalyticsProps {
  channelId: string;
}

export function ChannelAnalytics({ channelId }: ChannelAnalyticsProps) {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      if (!channelId) return;

      try {
        setLoading(true);

        // Fetch analytics data from our API route
        const response = await fetch(
          `/api/telegram/analytics?channelId=${channelId}&limit=5`
        );

        if (!response.ok) {
          throw new Error("Failed to fetch analytics");
        }

        const data = await response.json();
      
        setAnalytics(data);
      } catch (error) {
        console.error("Error fetching analytics:", error);
        // Fallback to sample data if API fails
        setAnalytics({
          membersGrowth: {
            labels: ["فروردین", "اردیبهشت", "خرداد", "تیر", "مرداد", "شهریور"],
            data: [120, 190, 300, 500, 800, 1200],
          },
          engagement: {
            labels: ["پست ۱", "پست ۲", "پست ۳", "پست ۴", "پست ۵"],
            views: [1200, 1900, 1500, 2500, 2200],
            likes: [120, 190, 150, 250, 220],
            shares: [30, 45, 60, 80, 70],
          },
        });
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, [channelId]);

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-full" />
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-8 w-full mt-8" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        اطلاعات آماری در دسترس نیست
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <Card>
        <CardHeader>
          <CardTitle>رشد اعضای کانال</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            <Line
              data={{
                labels: analytics.membersGrowth.labels,
                datasets: [
                  {
                    label: "تعداد اعضا",
                    data: analytics.membersGrowth.data,
                    borderColor: "rgb(59, 130, 246)",
                    backgroundColor: "rgba(59, 130, 246, 0.5)",
                    tension: 0.3,
                    fill: true,
                  },
                ],
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: "top" as const,
                    rtl: true,
                  },
                  title: {
                    display: true,
                    text: "تغییرات تعداد اعضا در ماه‌های اخیر",
                    // rtl: true
                  },
                },
                scales: {
                  y: {
                    beginAtZero: true,
                    grid: {
                      display: true,
                    },
                    ticks: {
                      callback: (value: string | number) => {
                        if (typeof value === "number") {
                          return value.toLocaleString("fa-IR");
                        }
                        return value;
                      },
                    },
                  },
                  x: {
                    grid: {
                      display: false,
                    },
                  },
                },
                // rtl: true
              }}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>تحلیل تعاملات پست‌ها</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            <Bar
              data={{
                labels: analytics.engagement.labels,
                datasets: [
                  {
                    label: "بازدید",
                    data: analytics.engagement.views,
                    backgroundColor: "rgba(59, 130, 246, 0.7)",
                    stack: "Stack 0",
                  },
                  {
                    label: "لایک",
                    data: analytics.engagement.likes,
                    backgroundColor: "rgba(16, 185, 129, 0.7)",
                    stack: "Stack 1",
                  },
                  {
                    label: "اشتراک‌گذاری",
                    data: analytics.engagement.shares,
                    backgroundColor: "rgba(245, 158, 11, 0.7)",
                    stack: "Stack 2",
                  },
                ],
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: "top" as const,
                    rtl: true,
                  },
                  title: {
                    display: true,
                    text: "میزان تعامل در پست‌های اخیر",
                    // rtl: true
                  },
                  tooltip: {
                    callbacks: {
                      label: (context: TooltipItem<"bar">) => {
                        const label = context.dataset.label || "";
                        const value =
                          typeof context.parsed.y === "number"
                            ? context.parsed.y.toLocaleString("fa-IR")
                            : String(context.parsed.y || "");
                        return `${label}: ${value}`;
                      },
                    },
                  },
                },
                scales: {
                  x: {
                    grid: {
                      display: false,
                    },
                  },
                  y: {
                    beginAtZero: true,
                    ticks: {
                      callback: (value: string | number) => {
                        if (typeof value === "number") {
                          return value.toLocaleString("fa-IR");
                        }
                        return value;
                      },
                    },
                  },
                },
                indexAxis: "x" as const,
                // rtl: true
              }}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
