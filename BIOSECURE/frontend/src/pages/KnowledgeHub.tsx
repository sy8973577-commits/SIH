import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom"; // Import Link
import { 
  Search,
  BookOpen,
  Video,
  FileText,
  Award,
  Clock,
  Eye,
  Download,
  Star,
  Filter,
  Users,
  Play
} from "lucide-react";
import { getKnowledgeArticles } from "@/lib/api";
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

const getContentColor = (type: string) => {
  switch (type) {
    case "video": return "danger";
    case "article": return "primary";
    case "infographic": return "success";
    case "guideline": return "warning";
    default: return "muted";
  }
};

export default function KnowledgeHub() {
  const { t } = useTranslation();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const { data: knowledgeContent, isLoading, isError } = useQuery({ queryKey: ['knowledge'], queryFn: getKnowledgeArticles });

  const filteredContent = knowledgeContent?.data.filter(content => {
    const matchesSearch = content.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         content.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "All" || 
                           content.type === selectedCategory.toLowerCase();
    return matchesSearch && matchesCategory;
  }) || [];

  const featuredContent = knowledgeContent?.data.filter(content => content.featured) || [];

  const contentCategories = knowledgeContent?.data ? [
    { name: t("all"), count: knowledgeContent.data.length, active: true },
    { name: t("videos"), count: knowledgeContent.data.filter(c => c.type === 'video').length, active: false },
    { name: t("articles"), count: knowledgeContent.data.filter(c => c.type === 'article').length, active: false },
    { name: t("infographics"), count: knowledgeContent.data.filter(c => c.type === 'infographic').length, active: false },
    { name: t("guidelines"), count: knowledgeContent.data.filter(c => c.type === 'guideline').length, active: false }
  ] : [];

  if (isLoading) {
    return <div>{t("loading_content")}</div>;
  }

  if (isError) {
    return <div>{t("error_fetching_content")}</div>;
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="pt-8">
          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1 className="text-3xl font-bold text-foreground">{t("knowledge_hub")}</h1>
                <p className="text-muted-foreground">{t("explore_resources_to_enhance_your_farm_management")}</p>
              </div>
              <Button variant="outline" size="sm" onClick={() => {
                setSearchQuery("");
                setSelectedCategory("All");
              }}>
                <Filter size={16} className="mr-2" />
                {t("filter")}
              </Button>
            </div>
            
            {/* Search Bar */}
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" size={20} />
              <Input
                placeholder={t("search_articles_videos_guides")}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 h-12"
              />
            </div>
          </div>

          {/* Category Filters */}
          <div className="mb-8">
            <div className="flex flex-wrap gap-2">
              {contentCategories.map((category) => (
                <Button
                  key={category.name}
                  variant={selectedCategory === category.name ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory(category.name)}
                  className="flex items-center space-x-2"
                >
                  <span>{category.name}</span>
                  <Badge variant="secondary" className="text-xs">
                    {category.count}
                  </Badge>
                </Button>
              ))}
            </div>
          </div>

          {/* Featured Content */}
          {selectedCategory === t("all") && (
            <div className="mb-8">
              <h2 className="heading-secondary mb-4">{t("featured_content")}</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {featuredContent.map((content) => {
                  const IconComponent = getContentIcon(content.type);
                  const color = getContentColor(content.type);
                  
                  return (
                    <Link to={`/knowledge/${content._id}`} key={content._id}>
                      <Card className="overflow-hidden shadow-lg hover:shadow-xl transition-shadow duration-200 border-2 border-primary/20">
                        <div className="relative">
                          <div className="h-48 bg-gradient-farm flex items-center justify-center">
                            {content.type === "video" ? (
                              <div className="flex items-center justify-center w-16 h-16 bg-white/20 rounded-full backdrop-blur-sm">
                                <Play size={24} className="text-white ml-1" />
                              </div>
                            ) : (
                              <div className={`icon-${color} w-16 h-16`}>
                                <IconComponent size={32} />
                              </div>
                            )}
                          </div>
                          <Badge className="absolute top-3 left-3 bg-primary text-primary-foreground">
                            {t("featured")}
                          </Badge>
                          <Badge variant="secondary" className="absolute top-3 right-3 capitalize">
                            {t(content.type)}
                          </Badge>
                        </div>
                        
                        <CardContent className="p-6">
                          <div className="flex items-start justify-between mb-3">
                            <h3 className="font-semibold text-foreground text-lg leading-tight">
                              {content.title}
                            </h3>
                          </div>
                          
                          <p className="text-muted-foreground text-sm mb-4 line-clamp-2">
                            {content.description}
                          </p>
                          
                          <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
                            <div className="flex items-center space-x-2">
                              <Users size={14} />
                              <span>{content.author}</span>
                              {content.authorType === "Verified Vet" && (
                                <Badge variant="outline" className="text-xs">
                                  ✓ {t("vet")}
                                </Badge>
                              )}
                            </div>
                            <div className="flex items-center space-x-3">
                              <div className="flex items-center space-x-1">
                                <Eye size={14} />
                                <span>{content.views}</span>
                              </div>
                              {content.duration && (
                                <div className="flex items-center space-x-1">
                                  <Clock size={14} />
                                  <span>{content.duration}</span>
                                </div>
                              )}
                              {content.readTime && (
                                <div className="flex items-center space-x-1">
                                  <Clock size={14} />
                                  <span>{content.readTime}</span>
                                </div>
                              )}
                            </div>
                          </div>
                          
                          <div className="flex items-center justify-between">
                            <Badge variant="outline">
                              {content.category}
                            </Badge>
                            <Link to={`/knowledge/${content._id}`}>
                              <Button size="sm" className="btn-primary">
                                {content.type === "video" ? t("watch") : t("read")}
                              </Button>
                            </Link>
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}

          {/* All Content */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="heading-secondary">
                {selectedCategory === t("all") ? t("all_resources") : selectedCategory}
              </h2>
              <span className="text-sm text-muted-foreground">
                {filteredContent.length} {t("resources_found")}
              </span>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredContent.map((content) => {
                const IconComponent = getContentIcon(content.type);
                const color = getContentColor(content.type);
                
                return (
                  <Link to={`/knowledge/${content._id}`} key={content._id}>
                    <Card key={content._id} className="card-interactive">
                      <CardContent className="p-4">
                        <div className="flex items-start space-x-3 mb-3">
                          <div className={`icon-${color} flex-shrink-0`}>
                            <IconComponent size={20} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="font-medium text-foreground text-sm leading-tight mb-1">
                              {content.title}
                            </h3>
                            <p className="text-xs text-muted-foreground line-clamp-2">
                              {content.description}
                            </p>
                          </div>
                        </div>
                        
                        <div className="flex items-center justify-between text-xs text-muted-foreground mb-3">
                          <div className="flex items-center space-x-2">
                            <span>{content.author}</span>
                            {content.authorType === "Verified Vet" && (
                              <Badge variant="outline" className="text-xs h-4 px-1">
                                ✓
                              </Badge>
                            )}
                          </div>
                          <div className="flex items-center space-x-2">
                            <div className="flex items-center space-x-1">
                              <Eye size={12} />
                              <span>{content.views}</span>
                            </div>
                            {content.duration && (
                              <div className="flex items-center space-x-1">
                                <Clock size={12} />
                                <span>{content.duration}</span>
                              </div>
                            )}
                            {content.readTime && (
                              <div className="flex items-center space-x-1">
                                <Clock size={12} />
                                <span>{content.readTime}</span>
                              </div>
                            )}
                          </div>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <Badge variant="outline" className="text-xs">
                            {content.category}
                          </Badge>
                          <div className="flex space-x-1">
                            <Button size="sm" variant="outline" className="h-7 px-2">
                              <Download size={12} />
                            </Button>
                            <Link to={`/knowledge/${content._id}`}>
                              <Button size="sm" className="h-7 px-3 text-xs">
                                {t("view")}
                              </Button>
                            </Link>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </Link>
                );
              })}
            </div>
          </section>

          {/* No Results */}
          {filteredContent.length === 0 && (
            <div className="text-center py-12">
              <BookOpen size={48} className="mx-auto text-muted-foreground mb-4" />
              <h3 className="text-lg font-medium text-foreground mb-2">{t("no_content_found")}</h3>
              <p className="text-muted-foreground mb-4">
                {t("try_adjusting_your_search_or_filter_criteria")}
              </p>
              <Button variant="outline" onClick={() => {
                setSearchQuery("");
                setSelectedCategory(t("all"));
              }}>
                {t("clear_filters")}
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}