import { useQuery } from '@tanstack/react-query';
import { useEffect, useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  AlertTriangle, 
  MapPin, 
  Clock, 
  Shield,
  Info,
  CheckCircle,
  Eye,
  Bell,
  Newspaper
} from "lucide-react";
import { getAlerts } from '@/lib/api';
import { socket } from '@/lib/socket';
import { useTranslation } from 'react-i18next';

const getSeverityConfig = (index: number) => {
  if (index < 3) {
    return {
      color: "danger",
      bgColor: "bg-danger-light",
      borderColor: "border-l-danger",
      icon: AlertTriangle,
      text: "critical"
    };
  }
  if (index < 7) {
    return {
      color: "warning",
      bgColor: "bg-warning-light",
      borderColor: "border-l-warning",
      icon: Shield,
      text: "important"
    };
  }
  return {
    color: "primary",
    bgColor: "bg-blue-50",
    borderColor: "border-l-primary",
    icon: Info,
    text: "advisory"
  };
};

export default function Alerts() {
  const { t } = useTranslation();
  const { data: alerts, isLoading, isError } = useQuery({ queryKey: ['alerts'], queryFn: getAlerts });
  const [liveAlerts, setLiveAlerts] = useState<any[]>([]);

  const combinedAlerts = useMemo(() => {
    const base = alerts?.data?.data || [];
    // Prepend live alerts to the top, avoid duplicates by link
    const seen = new Set<string>();
    const merged: any[] = [];
    for (const a of liveAlerts) {
      const key = a.link || a.title;
      if (key && !seen.has(key)) {
        seen.add(key);
        merged.push(a);
      }
    }
    for (const a of base) {
      const key = a.link || a.title;
      if (!key || !seen.has(key)) {
        seen.add(key);
        merged.push(a);
      }
    }
    return merged;
  }, [alerts, liveAlerts]);

  useEffect(() => {
    const handler = (incoming: any) => {
      setLiveAlerts((prev) => {
        const key = incoming?.link || incoming?.title;
        if (!key) return prev;
        if (prev.some(a => (a.link || a.title) === key)) return prev;
        return [incoming, ...prev].slice(0, 50);
      });
    };
    socket.on('new-alert', handler);
    return () => {
      socket.off('new-alert', handler);
    };
  }, []);

  if (isLoading) {
    return <div>{t("loading_alerts")}</div>;
  }

  if (isError) {
    return <div>{t("error_fetching_alerts")}</div>;
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="pt-8">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1 className="text-3xl font-bold text-foreground">{t("real_time_alerts")}</h1>
                <p className="text-muted-foreground">{t("latest_news_on_animal_disease_outbreaks")}</p>
              </div>
              <div className="relative">
                <Bell size={24} className="text-muted-foreground" />
                {combinedAlerts.length > 0 && (
                  <div className="absolute -top-1 -right-1 w-5 h-5 bg-danger rounded-full flex items-center justify-center">
                    <span className="text-xs font-bold text-white">{combinedAlerts.length}</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Alerts */}
          <div className="space-y-4">
            {combinedAlerts && combinedAlerts.length > 0 ? (
              combinedAlerts.map((alert, index) => {
                const config = getSeverityConfig(index);
                const IconComponent = config.icon;
              
                return (
                  <a href={alert.link} target="_blank" rel="noopener noreferrer" key={index}>
                    <Card className={`${config.bgColor} border-l-4 ${config.borderColor} shadow-lg hover:shadow-xl transition-shadow duration-200`}>
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-start space-x-3">
                            <div className={`icon-${config.color} flex-shrink-0 mt-1`}>
                              <IconComponent size={20} />
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center space-x-2 mb-2">
                                <h3 className="font-semibold text-foreground">{alert.title}</h3>
                                <Badge variant={index < 3 ? "destructive" : "secondary"}>
                                  {t(config.text)}
                                </Badge>
                              </div>
                              <p className="text-foreground mb-3">{alert.description}</p>
                              
                              <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                                <div className="flex items-center space-x-1">
                                  <Newspaper size={14} />
                                  <span>{alert.source}</span>
                                </div>
                                <div className="flex items-center space-x-1">
                                  <Clock size={14} />
                                  <span>{new Date(alert.publishedAt).toLocaleDateString()}</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </a>
                );
              })
            ) : (
              <p className="text-center text-muted-foreground">{t("no_alerts_found")}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}