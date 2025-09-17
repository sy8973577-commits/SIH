
import { useQuery } from "@tanstack/react-query";
import { BiosecurityScore } from "@/components/ui/biosecurity-score";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Shield, 
  AlertTriangle, 
  BookOpen, 
  TrendingUp,
  Users,
  Calendar,
  Activity,
  ArrowRight,
  CheckCircle,
  Target,
  Award,
  Zap
} from "lucide-react";
import { Link } from "react-router-dom";
import { 
  getDashboardHeader, 
  getDashboardBiosecurity, 
  getDashboardRecentActivities, 
  getDashboardAchievements, 
  getDashboardFarmStats 
} from "@/lib/api";
import { useUser } from "../contexts/UserContext";
import { useTranslation } from 'react-i18next';
import RecentActivityFeed from '@/components/RecentActivityFeed'; // Import the new component

const quickActions = [
  {
    title: "Risk Assessment",
    description: "Evaluate your farm's biosecurity risks",
    icon: Shield,
    href: "/risk-assessment",
    color: "primary"
  },
  {
    title: "Log Entry",
    description: "Record daily farm activities",
    icon: BookOpen,
    href: "/logbook",
    color: "secondary"
  },
  {
    title: "View Alerts",
    description: "Check regional outbreak updates",
    icon: AlertTriangle,
    href: "/alerts",
    color: "warning"
  },
  {
    title: "Analytics",
    description: "Monitor performance trends",
    icon: TrendingUp,
    href: "/analytics",
    color: "success"
  }
];

export default function Dashboard() {
  const { user } = useUser();
  const { t } = useTranslation();
  const { data: headerData, isLoading: isLoadingHeader, isError: isErrorHeader } = useQuery({ queryKey: ['header'], queryFn: getDashboardHeader });
  const { data: biosecurityData, isLoading: isLoadingBiosecurity, isError: isErrorBiosecurity } = useQuery({ queryKey: ['biosecurity'], queryFn: getDashboardBiosecurity });
  const { data: recentActivitiesData, isLoading: isLoadingRecentActivities, isError: isErrorRecentActivities } = useQuery({ queryKey: ['recentActivities'], queryFn: getDashboardRecentActivities });
  const { data: achievementsData, isLoading: isLoadingAchievements, isError: isErrorAchievements } = useQuery({ queryKey: ['achievements'], queryFn: getDashboardAchievements });
  const { data: farmStatsData, isLoading: isLoadingFarmStats, isError: isErrorFarmStats } = useQuery({ queryKey: ['farmStats'], queryFn: getDashboardFarmStats });

  if (isLoadingHeader || isLoadingBiosecurity || isLoadingRecentActivities || isLoadingAchievements || isLoadingFarmStats) {
    return <div>Loading...</div>;
  }

  if (isErrorHeader || isErrorBiosecurity || isErrorRecentActivities || isErrorAchievements || isErrorFarmStats) {
    return <div>Error fetching data</div>;
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto">
        {/* Hero Section */}
        <section className="relative bg-gradient-farm text-white py-16 px-4 sm:px-6 lg:px-8 rounded-b-3xl">
          <div className="relative z-10">
            <div className="max-w-4xl mx-auto text-center">
              <h1 className="text-4xl md:text-6xl font-bold mb-6">
                {t("welcome_back")}, <span className="text-yellow-300">{user?.firstName || headerData?.data.username}!</span>
              </h1>
              <p className="text-xl md:text-2xl mb-8 text-white/90">
                {t("your_farms_biosecurity_is_looking_strong_today")}
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
                <Link to="/risk-assessment">
                  <Button size="lg" className="bg-white text-primary hover:bg-white/90 font-semibold px-8 py-4">
                    <Shield className="mr-2" size={20} />
                    {t("start_risk_assessment")}
                  </Button>
                </Link>
                <Link to="/knowledge">
                  <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10 px-8 py-4">
                    <BookOpen className="mr-2" size={20} />
                    {t("browse_resources")}
                  </Button>
                </Link>
              </div>

              {/* Quick Stats */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6">
                  <div className="flex items-center space-x-3 mb-2">
                    <Calendar size={24} />
                    <span className="text-lg font-semibold">{t("today")}</span>
                  </div>
                  <p className="text-white/80">{new Date().toLocaleDateString()}</p>
                  <p className="text-sm text-white/70">{headerData?.data.tasksPending} {t("tasks_pending")}</p>
                </div>
                
                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6">
                  <div className="flex items-center space-x-3 mb-2">
                    <Target size={24} />
                    <span className="text-lg font-semibold">{t("score")}</span>
                  </div>
                  <p className="text-2xl font-bold">{headerData?.data.biosecurityScore}%</p>
                  <p className="text-sm text-white/70">{headerData?.data.scoreChange} {t("this_week")}</p>
                </div>
                
                <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6">
                  <div className="flex items-center space-x-3 mb-2">
                    <Zap size={24} />
                    <span className="text-lg font-semibold">{t("status")}</span>
                  </div>
                  <p className="text-white/80">{headerData?.data.status}</p>
                  <p className="text-sm text-white/70">{headerData?.data.activeAlerts} {t("active_alerts")}</p>
                </div>
              </div>
            </div>
          </div>
          
          {/* Background Pattern */}
          <div className="absolute inset-0 opacity-10">
            <div className="absolute inset-0 bg-grid-pattern"></div>
          </div>
        </section>

        {/* Main Content */}
        <div className="px-4 sm:px-6 lg:px-8 py-12">
          {/* Biosecurity Score Section */}
          <section className="mb-16">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-foreground mb-4">{t("your_biosecurity_overview")}</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                {t("monitor_your_farms_biosecurity_performance")}
              </p>
            </div>
            
            <div className="max-w-lg mx-auto">
              <BiosecurityScore 
                score={biosecurityData?.data.score} 
                trend={biosecurityData?.data.trend} 
                lastUpdated={biosecurityData?.data.lastUpdated} 
              />
            </div>
          </section>

          {/* Quick Actions Section */}
          <section className="mb-16">
            <div className="text-center mb-8">
              <h2 className="text-3xl font-bold text-foreground mb-4">{t("quick_actions")}</h2>
              <p className="text-muted-foreground">
                {t("access_the_most_important_tools")}
              </p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {quickActions.map((action) => (
                <Link
                  key={action.title}
                  to={action.href}
                  className="group"
                >
                  <Card className="h-full hover:shadow-xl transition-all duration-300 group-hover:scale-105 border-0 shadow-lg">
                    <CardContent className="p-6 text-center">
                      <div className={`icon-${action.color} mx-auto mb-4 group-hover:scale-110 transition-transform duration-200`}>
                        <action.icon size={32} />
                      </div>
                      <h3 className="text-lg font-semibold text-foreground mb-2">{t(action.title.toLowerCase().replace(/ /g, '_'))}</h3>
                      <p className="text-muted-foreground text-sm mb-4">{t(action.description.toLowerCase().replace(/ /g, '_'))}</p>
                      <div className="flex items-center justify-center text-primary group-hover:translate-x-1 transition-transform duration-200">
                        <span className="text-sm font-medium mr-2">{t("get_started")}</span>
                        <ArrowRight size={16} />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </section>

          {/* Two Column Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
            {/* Recent Activities */}
            <section>
              <RecentActivityFeed />
            </section>

            {/* Achievements */}
            <section>
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-foreground">{t("achievements")}</h2>
                <span className="text-sm text-muted-foreground">{achievementsData?.data.filter(a => a.unlocked).length} {t("of")} {achievementsData?.data.length} {t("unlocked")}</span>
              </div>
              
              <div className="space-y-4">
                {achievementsData?.data.map((achievement, index) => (
                  <Card key={index} className={`${achievement.unlocked ? 'border-primary/20 bg-primary/5' : 'opacity-60'} hover:shadow-md transition-all duration-200`}>
                    <CardContent className="p-6">
                      <div className="flex items-center space-x-4">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                          achievement.unlocked 
                            ? `badge-${achievement.badge}` 
                            : 'bg-muted'
                        }`}>
                          <Award size={24} className={achievement.unlocked ? 'text-white' : 'text-muted-foreground'} />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-foreground mb-1">{achievement.title}</h3>
                          <p className="text-sm text-muted-foreground">{achievement.description}</p>
                        </div>
                        {achievement.unlocked && (
                          <CheckCircle size={20} className="text-success" />
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </section>
          </div>

          {/* Farm Stats Overview */}
          <section>
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-foreground mb-4">{t("farm_statistics")}</h2>
              <p className="text-muted-foreground">
                {t("key_metrics_for_your_farms_performance")}
              </p>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <Card>
                <CardContent className="p-6 text-center">
                  <div className="icon-primary mx-auto mb-3">
                    <Users size={24} />
                  </div>
                  <div className="text-3xl font-bold text-foreground mb-1">{farmStatsData?.data.visitorsToday}</div>
                  <div className="text-sm text-muted-foreground">{t("visitors_this_week")}</div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-6 text-center">
                  <div className="icon-success mx-auto mb-3">
                    <Shield size={24} />
                  </div>
                  <div className="text-3xl font-bold text-foreground mb-1">{farmStatsData?.data.daysSinceLastRisk}</div>
                  <div className="text-sm text-muted-foreground">{t("days_since_last_risk")}</div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-6 text-center">
                  <div className="icon-warning mx-auto mb-3">
                    <AlertTriangle size={24} />
                  </div>
                  <div className="text-3xl font-bold text-foreground mb-1">{farmStatsData?.data.activeAlerts}</div>
                  <div className="text-sm text-muted-foreground">{t("active_alerts")}</div>
                </CardContent>
              </Card>
              
              <Card>
                <CardContent className="p-6 text-center">
                  <div className="icon-secondary mx-auto mb-3">
                    <Activity size={24} />
                  </div>
                  <div className="text-3xl font-bold text-foreground mb-1">{farmStatsData?.data.healthRate}</div>
                  <div className="text-sm text-muted-foreground">{t("health_rate")}</div>
                </CardContent>
              </Card>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
