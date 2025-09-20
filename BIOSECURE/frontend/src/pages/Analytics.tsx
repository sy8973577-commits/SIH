import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, TrendingUp, ShieldCheck, Users, Activity, AlertTriangle } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line } from 'recharts';
import {
  getAnalyticsKpis,
  getAnalyticsMortalityTrends,
  getAnalyticsBiosecurityHistory,
  getAnalyticsData,
} from '@/lib/api';
import { useTranslation } from 'react-i18next';

// Helper function to convert JSON to CSV and download
const exportToCsv = (filename: string, data: any[]) => {
  if (!data || data.length === 0) {
    console.warn("No data to export.");
    return;
  }

  const headers = Object.keys(data[0]);
  const csv = [
    headers.join(','), // CSV Header
    ...data.map(row => headers.map(fieldName => JSON.stringify(row[fieldName])).join(','))
  ].join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  if (link.download !== undefined) {
    link.setAttribute('href', URL.createObjectURL(blob));
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};

export default function Analytics() {
  const { t } = useTranslation();

  const { data: kpis, isLoading: isLoadingKpis, isError: isErrorKpis } = useQuery({ queryKey: ['analyticsKpis'], queryFn: getAnalyticsKpis });
  const { data: mortalityTrends, isLoading: isLoadingMortalityTrends, isError: isErrorMortalityTrends } = useQuery({ queryKey: ['analyticsMortalityTrends'], queryFn: getAnalyticsMortalityTrends });
  const { data: biosecurityHistory, isLoading: isLoadingBiosecurityHistory, isError: isErrorBiosecurityHistory } = useQuery({ queryKey: ['analyticsBiosecurityHistory'], queryFn: getAnalyticsBiosecurityHistory });
  const { data: analyticsData, isLoading: isLoadingAnalyticsData, isError: isErrorAnalyticsData } = useQuery({ queryKey: ['analyticsData'], queryFn: getAnalyticsData });

  const handleExport = () => {
    if (analyticsData?.data && analyticsData.data.length > 0) {
      exportToCsv('analytics_report.csv', analyticsData.data);
    } else {
      console.warn("No analytics data available to export.");
    }
  };

  const isLoading = isLoadingKpis || isLoadingMortalityTrends || isLoadingBiosecurityHistory || isLoadingAnalyticsData;
  const isError = isErrorKpis || isErrorMortalityTrends || isErrorBiosecurityHistory || isErrorAnalyticsData;

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-background">
        <p className="text-lg text-muted-foreground">{t("loading_content")}</p>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex flex-col justify-center items-center min-h-screen bg-background text-danger">
        <AlertTriangle size={48} className="mb-4" />
        <p className="text-lg">{t("error_fetching_analytics_data")}</p>
        <p className="text-sm text-muted-foreground">{t("please_check_backend_connection")}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-10">
          <div>
            <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">{t("analytics_dashboard")}</h1>
            <p className="text-lg text-gray-600 mt-2">{t("monitor_your_farms_biosecurity_performance")}</p>
          </div>
          <Button onClick={handleExport} className="bg-primary hover:bg-primary-dark text-white shadow-lg transition-all duration-300">
            <Download size={20} className="mr-2" />
            {t("export_report")}
          </Button>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300 bg-white rounded-xl overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">{t("total_animals")}</CardTitle>
              <Users className="h-5 w-5 text-gray-400" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-gray-900">{kpis?.data?.totalAnimals || '0'}</div>
              <p className="text-xs text-gray-500 mt-1">{t("last_6_months")}</p>
            </CardContent>
          </Card>
          <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300 bg-white rounded-xl overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">{t("live_animals")}</CardTitle>
              <ShieldCheck className="h-5 w-5 text-gray-400" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-600">{kpis?.data?.liveAnimals || '0'}</div>
              <p className="text-xs text-gray-500 mt-1">{t("healthy_population")}</p>
            </CardContent>
          </Card>
          
          <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300 bg-white rounded-xl overflow-hidden">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-gray-500">{t("health_rate")}</CardTitle>
              <TrendingUp className="h-5 w-5 text-gray-400" />
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-600">{kpis?.data?.healthRate || 'N/A'}</div>
              <p className="text-xs text-gray-500 mt-1">{t("overall_farm_health")}</p>
            </CardContent>
          </Card>
        </div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-10">
          <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300 bg-white rounded-xl overflow-hidden">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-gray-800">{t("biosecurity_score_history")}</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={biosecurityHistory?.data}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="score" stroke="#8884d8" activeDot={{ r: 8 }} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300 bg-white rounded-xl overflow-hidden">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-gray-800">{t("mortality_trends")}</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={mortalityTrends?.data}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="count" stroke="#82ca9d" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
          
        </div>

        {/* Risk Factor Analysis */}
        <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300 bg-white rounded-xl overflow-hidden mb-10">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-gray-800">{t("risk_factor_analysis")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold text-gray-700 mb-3">{t("high_risk_areas")}</h3>
                <ul className="list-disc pl-5 text-red-500 space-y-2">
                  <li>{t("visitor_management_protocol")} : {t("needs_improvement")}</li>
                  <li>{t("equipment_sanitization")} : {t("inconsistent")}</li>
                  {/* Add more dynamic high risk areas here */}
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-gray-700 mb-3">{t("strong_areas")}</h3>
                <ul className="list-disc pl-5 text-green-500 space-y-2">
                  <li>{t("animal_health_monitoring")} : {t("excellent")}</li>
                  <li>{t("feed_storage_practices")} : {t("compliant")}</li>
                  {/* Add more dynamic strong areas here */}
                </ul>
              </div>
            </div>
            <div className="mt-8">
              <h3 className="font-semibold text-gray-700 mb-3">{t("recommended_actions")} :</h3>
              <ul className="list-disc pl-5 text-gray-600 space-y-2">
                <li>{t("implement_visitor_log_system_action")} : {t("review_and_update_visitor_entry_procedures")}</li>
                <li>{t("regular_equipment_disinfection_action")} : {t("establish_a_daily_cleaning_schedule")}</li>
                {/* Add more dynamic recommended actions here */}
              </ul>
              <Button className="mt-6 bg-blue-600 hover:bg-blue-700 text-white shadow-md transition-all duration-300">
                {t("act_now")}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Animals by Type */}
        <Card className="shadow-lg hover:shadow-xl transition-shadow duration-300 bg-white rounded-xl overflow-hidden">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-gray-800">{t("animals_by_type")}</CardTitle>
          </CardHeader>
          <CardContent>
            {/* Placeholder for Animals by Type Chart */}
            <div className="h-64 bg-gray-100 rounded-md flex items-center justify-center text-gray-500">
              {analyticsData?.data?.animalsByType && Object.keys(analyticsData.data.animalsByType).length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={Object.entries(analyticsData.data.animalsByType).map(([type, count]) => ({ name: type, count }))}
                    margin={{
                      top: 20, right: 30, left: 20, bottom: 5,
                    }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="count" fill="#8884d8" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <p>{t("no_animals_by_type_data_available")}</p>
              )}
            </div>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}