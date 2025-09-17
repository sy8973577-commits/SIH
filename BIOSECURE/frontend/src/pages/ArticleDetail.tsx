
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import ReactMarkdown from 'react-markdown';
import { getKnowledgeArticleById } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Users, Clock, Star, BookOpen, Video, FileText, Award, Eye } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const getContentIcon = (type: string) => {
  switch (type) {
    case "video": return Video;
    case "article": return FileText;
    case "infographic": return BookOpen;
    case "guideline": return Award;
    default: return FileText;
  }
};

export default function ArticleDetail() {
  const { id } = useParams();
  const { t } = useTranslation();
  const { data: article, isLoading, isError } = useQuery({ queryKey: ['knowledgeArticle', id], queryFn: () => getKnowledgeArticleById(id) });

  if (isLoading) {
    return <div>{t("loading_article")}</div>;
  }

  if (isError) {
    return <div>{t("error_fetching_article")}</div>;
  }

  const IconComponent = getContentIcon(article?.data.type);

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 py-6">
        <div className="pt-8">
          <Card>
            <CardHeader>
              <div className="flex items-center space-x-3 mb-2">
                <IconComponent size={24} className="text-primary" />
                <CardTitle className="text-3xl font-bold">{article?.data.title}</CardTitle>
              </div>
              <p className="text-muted-foreground text-lg">{article?.data.description}</p>
              <div className="flex flex-wrap gap-2 mt-4">
                <Badge variant="outline">{article?.data.category}</Badge>
                <Badge variant="secondary">{article?.data.type}</Badge>
                {article?.data.featured && <Badge>{t("featured")}</Badge>}
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between text-sm text-muted-foreground mb-6">
                <div className="flex items-center space-x-2">
                  <Users size={16} />
                  <span>{article?.data.author}</span>
                  {article?.data.authorType === "Verified Vet" && (
                    <Badge variant="outline" className="text-xs">
                      ✓ {t("vet")}
                    </Badge>
                  )}
                </div>
                <div className="flex items-center space-x-3">
                  {article?.data.views && (
                    <div className="flex items-center space-x-1">
                      <Eye size={16} />
                      <span>{article?.data.views}</span>
                    </div>
                  )}
                  {article?.data.rating && (
                    <div className="flex items-center space-x-1">
                      <Star size={16} className="fill-current text-warning" />
                      <span>{article?.data.rating}</span>
                    </div>
                  )}
                  {article?.data.duration && (
                    <div className="flex items-center space-x-1">
                      <Clock size={16} />
                      <span>{article?.data.duration}</span>
                    </div>
                  )}
                  {article?.data.readTime && (
                    <div className="flex items-center space-x-1">
                      <Clock size={16} />
                      <span>{article?.data.readTime}</span>
                    </div>
                  )}
                </div>
              </div>

              

              

              {article?.data.fileUrl && !article?.data.videoUrl && (
                <div className="mb-6">
                  <a href={article.data.fileUrl} target="_blank" rel="noopener noreferrer">
                    <Button className="w-full">
                      <FileText className="mr-2" /> {t("view_document")}
                    </Button>
                  </a>
                </div>
              )}

              <div className="prose prose-lg dark:prose-invert max-w-none">
                <ReactMarkdown>{article?.data.content}</ReactMarkdown>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
