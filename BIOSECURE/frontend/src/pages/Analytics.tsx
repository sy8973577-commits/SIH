import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown,
  Activity,
  Calendar,
  Download,
  Filter,
  AlertTriangle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from 'react-i18next';
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getAnalyticsData } from "@/lib/api";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';
import { useEffect } from "react";
import io from "socket.io-client";

const fetchAnalyticsData = async () => {
  const { data } = await getAnalyticsData();
  return data;
};

export default function Analytics() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { data, isLoading, error } = useQuery({
    queryKey: ["analyticsData"],
    queryFn: fetchAnalyticsData,
  });

  useEffect(() => {
    const socket = io("http://localhost:5000");

    socket.on("logbook_updated", () => {
      queryClient.invalidateQueries({ queryKey: ["analyticsData"] });
    });

    return () => {
      socket.disconnect();
    };
  }, [queryClient]);

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (error) {
    return <div>Error fetching data</div>;
  }

  const { kpi, mortalityTrends, biosecurityHistory, riskFactorAnalysis, recommendedActions, animalStats } = data;

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="pt-8">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1 className="text-3xl font-bold text-foreground">{t("analytics_dashboard")}</h1>
                <p className="text-muted-foreground">{t("monitor_your_farms_biosecurity_performance")}</p>
              </div>
              <div className="flex space-x-2">
                <Button variant="outline" size="sm">
                  <Filter size={16} className="mr-2" />
                  {t("filter")}
                </Button>
                <Button variant="outline" size="sm">
                  <Download size={16} className="mr-2" />
                  {t("export")}
                </Button>
              </div>
            </div>
            
            <div className="flex items-center space-x-4 text-sm text-muted-foreground">
              <div className="flex items-center space-x-1">
                <Calendar size={16} />
                <span>{t("last_6_months")}</span>
              </div>
            </div>
          </div>

          {/* KPI Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {Object.entries(kpi).map(([key, card]: [string, any]) => (
              <Card key={key}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className={`icon-blue w-8 h-8`}>
                      <BarChart3 size={16} />
                    </div>
                    <div className={`flex items-center text-sm ${
                      card.trend === 'up' ? 'text-success' : 'text-danger'
                    }`}>
                      {card.trend === 'up' ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                      <span className="ml-1">{card.change}</span>
                    </div>
                  </div>
                  <div className="text-2xl font-bold text-foreground mb-1">{card.value}</div>
                  <div className="text-sm text-muted-foreground">{t(key.toLowerCase().replace(/ /g, '_'))}</div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Animal Statistics */}
          <div className="mb-8">
            <h2 className="text-2xl font-bold text-foreground mb-4">{t("animal_statistics")}</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card>
                <CardHeader>
                  <CardTitle>{t("total_animals")}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{animalStats.totalAnimals}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>{t("live_animals")}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold">{animalStats.liveAnimals}</div>
                </CardContent>
              </Card>
              
            </div>
            
            <Card className="mt-4">
              <CardHeader>
                <CardTitle>{t("animals_by_type")}</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={animalStats.animalsByType}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="_id" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="count" fill="#82ca9d" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            

            {/* Biosecurity Score History */}
            <Card>
              <CardHeader>
                <CardTitle>{t("biosecurity_score_history")}</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={biosecurityHistory}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="score" stroke="#8884d8" activeDot={{ r: 8 }} />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Risk Analysis */}
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>{t("risk_factor_analysis")}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h3 className="font-semibold text-foreground mb-3">{t("high_risk_areas")}</h3>
                  {riskFactorAnalysis.highRisk.map((item, index) => (
                    <div key={index} className="status-danger">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium">{t(item.name.toLowerCase().replace(/ /g, '_'))}</span>
                        <span className="text-sm">{item.compliance}% {t("compliance")}</span>
                      </div>
                      <div className="progress-bar">
                        <div className="h-full bg-danger" style={{ width: `${item.compliance}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
                
                <div className="space-y-4">
                  <h3 className="font-semibold text-foreground mb-3">{t("strong_areas")}</h3>
                  {riskFactorAnalysis.strongAreas.map((item, index) => (
                  <div key={index} className="status-success">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium">{t(item.name.toLowerCase().replace(/ /g, '_'))}</span>
                      <span className="text-sm">{item.compliance}% {t("compliance")}</span>
                    </div>
                    <div className="progress-bar">
                      <div className="h-full bg-success" style={{ width: `${item.compliance}%` }} />
                    </div>
                  </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Action Items */}
          <Card>
            <CardHeader>
              <CardTitle>{t("recommended_actions")}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recommendedActions.map(action => (
                  <div key={action.id} className={`flex items-center space-x-3 p-3 bg-${action.priority === 'high' ? 'danger' : 'warning'}-light rounded-lg`}>
                    <AlertTriangle size={20} className={`text-${action.priority === 'high' ? 'danger' : 'warning'} flex-shrink-0`} />
                    <div className="flex-1">
                      <h4 className="font-medium text-foreground">{t(action.title.toLowerCase().replace(/ /g, '_'))}</h4>
                      <p className="text-sm text-muted-foreground">{t(action.description.toLowerCase().replace(/ /g, '_'))}</p>
                    </div>
                    <Button size="sm" className={`btn-${action.priority === 'high' ? 'danger' : 'warning'}`}>
                      {t("act_now")}
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}