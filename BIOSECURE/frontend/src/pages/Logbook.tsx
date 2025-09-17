import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PlusCircle, Book, Trash2, Edit } from 'lucide-react';
import { getLogbookEntries, createLogbookEntry, updateLogbookEntry, deleteLogbookEntry } from '@/lib/api';
import { useTranslation } from 'react-i18next';

export default function Logbook() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editingLog, setEditingLog] = useState(null);

  const { data: logs, isLoading, isError } = useQuery({ queryKey: ['logbook'], queryFn: getLogbookEntries });

  const createMutation = useMutation({
    mutationFn: createLogbookEntry,
    onSuccess: () => {
      queryClient.invalidateQueries('logbook');
      setShowForm(false);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => updateLogbookEntry(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries('logbook');
      setShowForm(false);
      setEditingLog(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteLogbookEntry,
    onSuccess: () => {
      queryClient.invalidateQueries('logbook');
    },
  });

  const handleFormSubmit = (data) => {
    if (editingLog) {
      updateMutation.mutate({ id: editingLog._id, data });
    } else {
      createMutation.mutate(data);
    }
  };

  const handleEdit = (log) => {
    setEditingLog(log);
    setShowForm(true);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingLog(null);
  };

  return (
    <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center space-x-3">
          <Book size={32} className="text-primary" />
          <h1 className="text-3xl font-bold">{t("farm_logbook")}</h1>
        </div>
        <Button onClick={() => { setShowForm(!showForm); setEditingLog(null); }}>
          <PlusCircle className="mr-2" size={20} />
          {showForm && !editingLog ? t("cancel") : t("add_new_log")}
        </Button>
      </div>

      {showForm && (
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>{editingLog ? t("edit_log_entry") : t("add_a_new_log_entry")}</CardTitle>
          </CardHeader>
          <CardContent>
            <LogForm onSubmit={handleFormSubmit} initialData={editingLog} onCancel={handleCancel} />
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>{t("recent_log_entries")}</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading && <div>{t("loading_logs")}</div>}
          {isError && <div>{t("error_fetching_logs")}</div>}
          {logs && <LogList logs={logs.data} onEdit={handleEdit} onDelete={(id) => deleteMutation.mutate(id)} />}
        </CardContent>
      </Card>
    </div>
  );
}

function LogForm({ onSubmit, initialData, onCancel }) {
  const { t } = useTranslation();
  const [date, setDate] = useState(initialData?.date ? new Date(initialData.date).toISOString().split('T')[0] : new Date().toISOString().split('T')[0]);
  const [category, setCategory] = useState(initialData?.category || '');
  const [description, setDescription] = useState(initialData?.description || '');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ date, category, description });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="date">{t("date")}</Label>
          <Input id="date" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="category">{t("category")}</Label>
          <Select value={category} onValueChange={setCategory} required>
            <SelectTrigger id="category">
              <SelectValue placeholder={t("select_a_category")} />
            </SelectTrigger>
                        <SelectContent>
              <SelectItem value="Health">{t("health")}</SelectItem>
              <SelectItem value="Feeding">{t("feeding")}</SelectItem>
              <SelectItem value="Cleaning">{t("cleaning")}</SelectItem>
              <SelectItem value="Maintenance">{t("maintenance")}</SelectItem>
              <SelectItem value="Visitor">{t("visitor")}</SelectItem>
              <SelectItem value="Egg Collection">{t("egg_collection")}</SelectItem>
              <SelectItem value="Sales">{t("sales")}</SelectItem>
              <SelectItem value="Mortality">{t("mortality")}</SelectItem>
              <SelectItem value="Vaccination">{t("vaccination")}</SelectItem>
              <SelectItem value="Medication">{t("medication")}</SelectItem>
              <SelectItem value="Equipment">{t("equipment")}</SelectItem>
              <SelectItem value="Other">{t("other")}</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="description">{t("description")}</Label>
        <Textarea id="description" placeholder={t("enter_a_description")} value={description} onChange={(e) => setDescription(e.target.value)} required />
      </div>
      <div className="flex space-x-2">
        <Button type="submit">{initialData ? t("update") : t("save")} {t("log_entry")}</Button>
        <Button variant="outline" onClick={onCancel}>{t("cancel")}</Button>
      </div>
    </form>
  );
}

function LogList({ logs, onEdit, onDelete }) {
  const { t } = useTranslation();
  return (
    <div className="space-y-4">
      {logs.map(log => (
        <div key={log._id} className="p-4 border rounded-lg">
          <div className="flex items-center justify-between">
            <div className="font-semibold">{t(log.category.toLowerCase().replace(/ /g, '_'))}</div>
            <div className="text-sm text-muted-foreground">{new Date(log.date).toLocaleDateString()}</div>
          </div>
          <p className="text-muted-foreground mt-2">{log.description}</p>
          <div className="flex space-x-2 mt-4">
            <Button variant="outline" size="sm" onClick={() => onEdit(log)}><Edit className="mr-2" size={16} /> {t("edit")}</Button>
            <Button variant="destructive" size="sm" onClick={() => onDelete(log._id)}><Trash2 className="mr-2" size={16} /> {t("delete")}</Button>
          </div>
        </div>
      ))}
    </div>
  );
}