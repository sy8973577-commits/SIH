import React, { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { io } from 'socket.io-client';
import { getRecentActivities } from '@/lib/api'; // We'll create this API function next
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { ScrollArea } from './ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { formatDistanceToNow } from 'date-fns'; // You might need to install date-fns
import { useTranslation } from 'react-i18next';

// Define a type for your activity log
interface Activity {
  _id: string;
  userId?: { _id: string; name?: string; email?: string };
  activityType: string;
  description: string;
  relatedEntityId?: { _id: string; title?: string; name?: string }; // Adjust based on your populated data
  relatedEntityType?: string;
  timestamp: string;
}

const socket = io('http://localhost:5000'); // Connect to your backend Socket.IO server

export default function RecentActivityFeed() {
  const { t } = useTranslation();
  const [activities, setActivities] = useState<Activity[]>([]);

  // Fetch initial activities
  const { data: initialActivities, isLoading, isError } = useQuery<Activity[]> ({
    queryKey: ['recentActivities'],
    queryFn: getRecentActivities, // This function needs to be created in frontend/src/lib/api.ts
  });

  useEffect(() => {
    if (initialActivities && Array.isArray(initialActivities.data)) {
      setActivities(initialActivities.data);
    }
  }, [initialActivities]);

  useEffect(() => {
    socket.on('newActivity', (newActivity: Activity) => {
      console.log('Received new activity via Socket.IO:', newActivity);
      setActivities((prevActivities) => [newActivity, ...prevActivities].slice(0, 20)); // Keep only the latest 20
    });

    return () => {
      socket.off('newActivity');
    };
  }, []);

  if (isLoading) {
    return <div>{t('loading_activities')}</div>;
  }

  if (isError) {
    return <div>{t('error_fetching_activities')}</div>;
  }

  return (
    <Card className="h-full flex flex-col">
      <CardHeader>
        <CardTitle>{t('recent_activity')}</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 p-0">
        <ScrollArea className="h-[calc(100vh-200px)]"> {/* Adjust height as needed */}
          {activities.length === 0 ? (
            <p className="p-4 text-muted-foreground">{t('no_recent_activity')}</p>
          ) : (
            <div className="divide-y divide-border">
              {activities.map((activity, index) => (
                <div key={`${activity._id}-${index}`} className="flex items-start space-x-4 p-4 hover:bg-muted/50 transition-colors">
                  <Avatar>
                    <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${activity.userId?.name || activity.userId?.email || 'Guest'}`} />
                    <AvatarFallback>{(activity.userId?.name || 'G').substring(0, 1)}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <p className="text-sm font-medium leading-none">
                      {activity.userId?.name || activity.userId?.email || t('guest_user')}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {activity.description}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {activity.timestamp && !isNaN(new Date(activity.timestamp).getTime())
                        ? formatDistanceToNow(new Date(activity.timestamp), { addSuffix: true, includeSeconds: true })
                        : t('time_unavailable')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}