import { useNavigate } from 'react-router-dom';
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { 
  Shield, 
  CheckCircle, 
  AlertTriangle, 
  ArrowRight,
  ArrowLeft,
  Users,
  Truck,
  Droplets,
  Building
} from "lucide-react";
import { useTranslation } from 'react-i18next';

const riskCategories = [
  {
    id: "visitors",
    title: "Visitor Management",
    icon: Users,
    color: "primary",
    questions: [
      {
        id: "visitor_log",
        question: "Do you maintain a visitor log?",
        type: "yes_no"
      },
      {
        id: "visitor_ppe",
        question: "Do visitors wear protective equipment?",
        type: "yes_no"
      },
      {
        id: "visitor_disinfection",
        question: "Are visitors required to disinfect before entry?",
        type: "yes_no"
      }
    ]
  },
  {
    id: "vehicles",
    title: "Vehicle Controls",
    icon: Truck,
    color: "secondary",
    questions: [
      {
        id: "vehicle_cleaning",
        question: "Are vehicles cleaned before entering?",
        type: "yes_no"
      },
      {
        id: "vehicle_log",
        question: "Do you log all vehicle entries?",
        type: "yes_no"
      }
    ]
  },
  {
    id: "hygiene",
    title: "Hygiene Practices",
    icon: Droplets,
    color: "success",
    questions: [
      {
        id: "hand_washing",
        question: "Are hand washing stations available?",
        type: "yes_no"
      },
      {
        id: "staff_training",
        question: "Is staff trained on biosecurity?",
        type: "yes_no"
      }
    ]
  },
  {
    id: "facilities",
    title: "Facility Security",
    icon: Building,
    color: "warning",
    questions: [
      {
        id: "perimeter_fence",
        question: "Is the perimeter properly fenced?",
        type: "yes_no"
      },
      {
        id: "access_control",
        question: "Are entry points controlled?",
        type: "yes_no"
      }
    ]
  }
];

export default function RiskAssessment() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [currentCategory, setCurrentCategory] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<string, boolean>>({});
  const [isComplete, setIsComplete] = useState(false);

  const totalQuestions = riskCategories.reduce((sum, category) => sum + category.questions.length, 0);
  const answeredQuestions = Object.keys(answers).length;
  const progress = (answeredQuestions / totalQuestions) * 100;

  const currentCat = riskCategories[currentCategory];
  const currentQ = currentCat?.questions[currentQuestion];

  const handleAnswer = (answer: boolean) => {
    if (!currentQ) return;
    
    setAnswers(prev => ({ ...prev, [currentQ.id]: answer }));
    
    // Move to next question
    if (currentQuestion < currentCat.questions.length - 1) {
      setCurrentQuestion(prev => prev + 1);
    } else if (currentCategory < riskCategories.length - 1) {
      setCurrentCategory(prev => prev + 1);
      setCurrentQuestion(0);
    } else {
      setIsComplete(true);
    }
  };

  const goBack = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(prev => prev - 1);
    } else if (currentCategory > 0) {
      setCurrentCategory(prev => prev - 1);
      setCurrentQuestion(riskCategories[currentCategory - 1].questions.length - 1);
    }
  };

  const calculateScore = () => {
    const yesAnswers = Object.values(answers).filter(answer => answer).length;
    return Math.round((yesAnswers / totalQuestions) * 100);
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "success";
    if (score >= 60) return "warning";
    return "danger";
  };

  if (isComplete) {
    const score = calculateScore();
    const scoreColor = getScoreColor(score);
    
  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-2xl mx-auto px-4 py-6">
        <div className="pt-8">
            <Card className="text-center shadow-2xl">
              <CardHeader>
                <div className={`w-20 h-20 mx-auto rounded-full bg-${scoreColor} flex items-center justify-center mb-4`}>
                  <Shield size={40} className="text-white" />
                </div>
                <CardTitle className="text-3xl mb-2">{t("assessment_complete")}</CardTitle>
                <p className="text-muted-foreground">{t("your_biosecurity_risk_assessment_is_finished")}</p>
              </CardHeader>
              
              <CardContent className="space-y-6">
                <div>
                  <div className={`text-6xl font-bold text-${scoreColor} mb-2`}>{score}%</div>
                  <p className="text-lg text-muted-foreground mb-4">{t("biosecurity_score")}</p>
                  <div className="progress-bar">
                    <div 
                      className="progress-fill" 
                      style={{ width: `${score}%` }}
                    />
                  </div>
                </div>
                
                <div className={`status-${scoreColor} text-left`}>
                  <h3 className="font-semibold mb-2">
                    {score >= 80 ? t("excellent_biosecurity") : 
                     score >= 60 ? t("good_progress") : 
                     t("needs_improvement")}
                  </h3>
                  <p className="text-sm">
                    {score >= 80 ? t("your_farm_has_strong_biosecurity_measures_in_place") : 
                     score >= 60 ? t("youre_on_the_right_track_focus_on_improving_weak_areas") : 
                     t("several_critical_areas_need_immediate_attention")}
                  </p>
                </div>
                
                <div className="space-y-3">
                  <Button className="btn-primary w-full" onClick={() => navigate('/analytics')}>
                    {t("view_detailed_report")}
                  </Button>
                  <Button variant="outline" className="w-full" onClick={() => {
                    setCurrentCategory(0);
                    setCurrentQuestion(0);
                    setAnswers({});
                    setIsComplete(false);
                  }}>
                    {t("retake_assessment")}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-2xl mx-auto px-4 py-6">
          <div className="pt-8">
          {/* Header */}
          <div className="mb-6">
            <div className="flex items-center space-x-3 mb-4">
              <div className={`icon-${currentCat?.color}`}>
                {currentCat && <currentCat.icon size={24} />}
              </div>
              <div>
                <h1 className="text-2xl font-bold">{t("risk_assessment")}</h1>
                <p className="text-muted-foreground">{t(currentCat?.title.toLowerCase().replace(/ /g, '_'))}</p>
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between text-sm text-muted-foreground">
                <span>{t("progress")}</span>
                <span>{answeredQuestions} {t("of")} {totalQuestions}</span>
              </div>
              <Progress value={progress} className="h-2" />
            </div>
          </div>

          {/* Question Card */}
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="text-xl">
                {t("question")} {answeredQuestions + 1} {t("of")} {totalQuestions}
              </CardTitle>
            </CardHeader>
            
            <CardContent className="space-y-6">
              <div className="text-center">
                <p className="text-lg text-foreground mb-6">
                  {t(currentQ?.question.toLowerCase().replace(/ /g, '_').replace(/\?/g, ''))}
                </p>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <Button
                  onClick={() => handleAnswer(true)}
                  className="btn-success h-16 text-lg flex items-center justify-center space-x-2"
                >
                  <CheckCircle size={24} />
                  <span>{t("yes")}</span>
                </Button>
                
                <Button
                  onClick={() => handleAnswer(false)}
                  variant="destructive"
                  className="h-16 text-lg flex items-center justify-center space-x-2"
                >
                  <AlertTriangle size={24} />
                  <span>{t("no")}</span>
                </Button>
              </div>
              
              <div className="flex justify-between pt-4">
                <Button
                  variant="outline"
                  onClick={goBack}
                  disabled={currentCategory === 0 && currentQuestion === 0}
                  className="flex items-center space-x-2"
                >
                  <ArrowLeft size={16} />
                  <span>{t("back")}</span>
                </Button>
                
                <Button
                  variant="outline"
                  className="flex items-center space-x-2"
                  disabled
                >
                  <span>{t("skip")}</span>
                  <ArrowRight size={16} />
                </Button>
              </div>
            </CardContent>
          </Card>
          
          {/* Category Progress */}
          <div className="mt-6">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium">{t("categories")}</span>
              <span className="text-sm text-muted-foreground">
                {currentCategory + 1} {t("of")} {riskCategories.length}
              </span>
            </div>
            <div className="flex space-x-2">
              {riskCategories.map((category, index) => (
                <div
                  key={category.id}
                  className={`flex-1 h-2 rounded-full ${
                    index < currentCategory ? 'bg-success' :
                    index === currentCategory ? 'bg-primary' :
                    'bg-muted'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
