import { Shield, TrendingUp, Award } from "lucide-react";
import { useTranslation } from 'react-i18next';

interface BiosecurityScoreProps {
  score: number;
  trend: "up" | "down" | "stable";
  lastUpdated: string;
}

export function BiosecurityScore({ score, trend, lastUpdated }: BiosecurityScoreProps) {
  const { t } = useTranslation();
  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-success";
    if (score >= 60) return "text-warning";
    return "text-danger";
  };

  const getScoreBackground = (score: number) => {
    if (score >= 80) return "bg-gradient-success";
    if (score >= 60) return "bg-warning";
    return "bg-danger";
  };

  const getBadge = (score: number) => {
    if (score >= 90) return { text: t("gold_standard"), class: "badge-gold" };
    if (score >= 80) return { text: t("silver_level"), class: "badge-silver" };
    if (score >= 70) return { text: t("bronze_level"), class: "badge-bronze" };
    return { text: t("needs_improvement"), class: "bg-muted text-muted-foreground" };
  };

  const badge = getBadge(score);

  return (
    <div className="bg-card rounded-2xl p-6 shadow-lg border border-border">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="icon-primary">
            <Shield size={24} />
          </div>
          <div>
            <h3 className="heading-secondary">{t("biosecurity_score")}</h3>
            <p className="text-sm text-muted-foreground">{t("last_updated")}: {lastUpdated}</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          {trend === "up" && <TrendingUp size={20} className="text-success" />}
          {trend === "down" && <TrendingUp size={20} className="text-danger rotate-180" />}
          {trend === "stable" && <div className="w-5 h-5 bg-muted rounded-full" />}
        </div>
      </div>

      <div className="text-center mb-6">
        <div className={`text-6xl font-bold mb-2 ${getScoreColor(score)}`}>
          {score}
        </div>
        <div className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-medium ${badge.class}`}>
          <Award size={16} className="mr-2" />
          {badge.text}
        </div>
      </div>

      {/* Progress Ring */}
      <div className="relative w-24 h-24 mx-auto mb-4">
        <svg className="w-24 h-24 transform -rotate-90" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r="40"
            stroke="hsl(var(--muted))"
            strokeWidth="8"
            fill="none"
          />
          <circle
            cx="50"
            cy="50"
            r="40"
            stroke={score >= 80 ? "hsl(var(--success))" : score >= 60 ? "hsl(var(--warning))" : "hsl(var(--danger))"}
            strokeWidth="8"
            fill="none"
            strokeLinecap="round"
            strokeDasharray={`${score * 2.51} 251`}
            className="transition-all duration-1000 ease-out"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-sm font-semibold text-muted-foreground">{score}%</span>
        </div>
      </div>

      <div className="text-center">
        <p className="text-sm text-muted-foreground">
          {score >= 80 ? t("excellent_biosecurity_practices") : 
           score >= 60 ? t("good_progress_keep_improving") : 
           t("critical_areas_need_attention")}
        </p>
      </div>
    </div>
  );
}
