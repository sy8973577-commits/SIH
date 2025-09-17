import { useState, useMemo } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getAnimalById, getHealthRecordsByAnimalId, addHealthRecord, updateHealthRecord, deleteHealthRecord, getAIPrescription } from "@/lib/api";
import { 
  Card, 
  CardContent, 
  CardHeader, 
  CardTitle,
  CardDescription
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { useToast } from "@/components/ui/use-toast";
import { format } from "date-fns";
import { PlusCircle, Edit, Trash2, ArrowLeft, Bot } from "lucide-react";
import { useTranslation } from 'react-i18next';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface HealthRecord {
  _id: string;
  animal: string; // Animal ID
  date: string;
  observationType: string;
  description?: string;
  symptoms?: string[];
  diagnosis?: string;
  treatment?: string;
  medication?: { name: string; dosage: string; frequency: string };
  parameters?: { weight?: number; temperature?: number; [key: string]: any };
  recordedBy?: string;
}

interface Animal {
  _id: string;
  animalId: string;
  type: string;
}

// AI Prescription state
interface AIPrescription {
  diagnosis: string;
  treatment: string;
  medication: { name: string; dosage: string; frequency: string };
}

const fetchAnimal = async (animalId: string): Promise<Animal> => {
  const { data } = await getAnimalById(animalId);
  return data;
};

const fetchHealthRecords = async (animalId: string): Promise<HealthRecord[]> => {
  const { data } = await getHealthRecordsByAnimalId(animalId);
  return data;
};

const _addHealthRecord = async (newRecord: Omit<HealthRecord, '_id'>): Promise<HealthRecord> => {
  const { data } = await addHealthRecord(newRecord);
  return data;
};

const _updateHealthRecord = async (updatedRecord: HealthRecord): Promise<HealthRecord> => {
  const { data } = await updateHealthRecord(updatedRecord.animal, updatedRecord._id, updatedRecord);
  return data;
};

const _deleteHealthRecord = async (animalId: string, recordId: string) => {
  await deleteHealthRecord(animalId, recordId);
};

const _getAIPrescription = async ({ animalId, symptoms }: { animalId: string; symptoms: string }): Promise<HealthRecord> => {
  const { data } = await getAIPrescription({ animalId, symptoms });
  return data;
};

export default function AnimalHealth() {
  const { t } = useTranslation();
  const { animalId } = useParams<{ animalId: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: animal, isLoading: isLoadingAnimal, error: errorAnimal } = useQuery<Animal, Error>({
    queryKey: ["animal", animalId],
    queryFn: () => fetchAnimal(animalId!),
    enabled: !!animalId, // Only run if animalId is available
  });

  const { data: records, isLoading: isLoadingRecords, error: errorRecords } = useQuery<HealthRecord[], Error>({
    queryKey: ["healthRecords", animalId],
    queryFn: () => fetchHealthRecords(animalId!),
    enabled: !!animalId, // Only run if animalId is available
  });

  console.log("Records:", records);

  const [newRecord, setNewRecord] = useState<Partial<HealthRecord>>({
    date: format(new Date(), 'yyyy-MM-dd'),
    observationType: '',
  });
  const [isEditing, setIsEditing] = useState(false);
  const [symptoms, setSymptoms] = useState('');
  const [aiPrescription, setAiPrescription] = useState<AIPrescription | null>(null);

  const chartData = useMemo(() => {
    const weightData: { date: string; weight: number }[] = [];
    const temperatureData: { date: string; temperature: number }[] = [];

    records?.forEach(record => {
      if (record.date && record.parameters?.weight) {
        weightData.push({ date: format(new Date(record.date), 'MMM dd'), weight: record.parameters.weight });
      }
      if (record.date && record.parameters?.temperature) {
        temperatureData.push({ date: format(new Date(record.date), 'MMM dd'), temperature: record.parameters.temperature });
      }
    });

    return { weightData, temperatureData };
  }, [records]);

  console.log("Chart Data:", chartData);

  const addRecordMutation = useMutation<HealthRecord, Error, Omit<HealthRecord, '_id'> >({
    mutationFn: _addHealthRecord,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["healthRecords", animalId] });
      toast({ title: t("health_record_added_successfully"), variant: "success" });
      setNewRecord({ date: format(new Date(), 'yyyy-MM-dd'), observationType: '', description: '', symptoms: [], diagnosis: '', treatment: '', medication: {}, parameters: {}, recordedBy: '' });
    },
    onError: (err) => {
      toast({ title: t("failed_to_add_health_record"), description: err.message, variant: "destructive" });
    },
  });

  const updateRecordMutation = useMutation<HealthRecord, Error, HealthRecord>({
    mutationFn: _updateHealthRecord,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["healthRecords", animalId] });
      toast({ title: t("health_record_updated_successfully"), variant: "success" });
      setNewRecord({ date: format(new Date(), 'yyyy-MM-dd'), observationType: '', description: '', symptoms: [], diagnosis: '', treatment: '', medication: {}, parameters: {}, recordedBy: '' });
      setIsEditing(false);
    },
    onError: (err) => {
      toast({ title: t("failed_to_update_health_record"), description: err.message, variant: "destructive" });
    },
  });

  const deleteRecordMutation = useMutation<void, Error, { animalId: string; recordId: string }>({
    mutationFn: ({ animalId, recordId }) => _deleteHealthRecord(animalId, recordId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["healthRecords", animalId] });
      toast({ title: t("health_record_deleted_successfully"), variant: "success" });
    },
    onError: (err) => {
      toast({ title: t("failed_to_delete_health_record"), description: err.message, variant: "destructive" });
    },
  });

  const aiPrescriptionMutation = useMutation<HealthRecord, Error, { animalId: string; symptoms: string }>({
    onMutate: () => {
      setAiPrescription(null);
    },
    mutationFn: _getAIPrescription,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["healthRecords", animalId] });
      setAiPrescription(data);
      toast({ title: t("ai_prescription_generated"), variant: "success" });
    },
    onError: (err) => {
      toast({ title: t("failed_to_get_ai_prescription"), description: err.message, variant: "destructive" });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (animalId) {
      if (isEditing && newRecord._id) {
        updateRecordMutation.mutate({ ...newRecord, animal: animalId } as HealthRecord);
      } else {
        addRecordMutation.mutate({ ...newRecord, animal: animalId } as Omit<HealthRecord, '_id'>);
      }
    }
  };

  const handleAiPrescription = (e: React.FormEvent) => {
    e.preventDefault();
    if (animalId && symptoms) {
      aiPrescriptionMutation.mutate({ animalId, symptoms });
    }
  };

  const handleEditClick = (record: HealthRecord) => {
    setNewRecord(record);
    setIsEditing(true);
  };

  if (isLoadingAnimal || isLoadingRecords) return <div>{t("loading_health_data")}</div>;
  if (errorAnimal) return <div>{t("error_fetching_animal_data")}: {errorAnimal.message}</div>;
  if (errorRecords) return <div>{t("error_fetching_health_records")}: {errorRecords.message}</div>;
  if (!animal) return <div>{t("animal_not_found")}</div>;

  return (
    <div className="container mx-auto p-4">
      <Button variant="outline" onClick={() => navigate(-1)} className="mb-4">
        <ArrowLeft className="mr-2 h-4 w-4" /> {t("back_to_animals")}
      </Button>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center"><Bot className="mr-2" /> {t('ai_vet_assistant')}</CardTitle>
          <CardDescription>{t('get_an_instant_ai_powered_prescription')}</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAiPrescription} className="grid grid-cols-1 gap-4">
            <div className="space-y-2">
              <Label htmlFor="symptoms">{t('symptoms')}</Label>
              <Textarea
                id="symptoms"
                value={symptoms}
                onChange={(e) => setSymptoms(e.target.value)}
                placeholder={t('enter_symptoms_like_coughing_limping')}
                required
              />
            </div>
            <Button type="submit" disabled={aiPrescriptionMutation.isPending}>
              {aiPrescriptionMutation.isPending ? t('generating') : t('get_ai_prescription')}
            </Button>
          </form>
          {aiPrescription && (
            <div className="mt-4 p-4 border rounded-lg">
              <h4 className="font-bold">{t('ai_diagnosis')}: {aiPrescription.diagnosis}</h4>
              <p><span className="font-semibold">{t('treatment')}:</span> {aiPrescription.treatment}</p>
              <p><span className="font-semibold">{t('medication')}:</span> {aiPrescription.medication.name} ({aiPrescription.medication.dosage}, {aiPrescription.medication.frequency})</p>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>{t("health_records_for")}: {animal.animalId} ({animal.type})</CardTitle>
          <CardDescription>{t("manage_individual_health_records")}</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="date">{t("date")}</Label>
              <Input 
                id="date" 
                type="date"
                value={newRecord.date}
                onChange={(e) => setNewRecord({ ...newRecord, date: e.target.value })}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="observationType">{t("observation_type")}</Label>
              <Select 
                value={newRecord.observationType}
                onValueChange={(value) => setNewRecord({ ...newRecord, observationType: value })}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder={t("select_observation_type")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="General Check">{t("general_check")}</SelectItem>
                  <SelectItem value="Symptom">{t("symptom")}</SelectItem>
                  <SelectItem value="Treatment">{t("treatment")}</SelectItem>
                  <SelectItem value="Medication">{t("medication")}</SelectItem>
                  <SelectItem value="Weight">{t("weight")}</SelectItem>
                  <SelectItem value="Temperature">{t("temperature")}</SelectItem>
                  <SelectItem value="Other">{t("other")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="description">{t("description")}</Label>
              <Textarea 
                id="description" 
                value={newRecord.description || ''}
                onChange={(e) => setNewRecord({ ...newRecord, description: e.target.value })}
                placeholder={t("enter_description_here")}
              />
            </div>
            {/* Dynamic fields based on observationType */}
            {newRecord.observationType === 'Symptom' && (
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="symptoms">{t("symptoms")}</Label>
                <Input 
                  id="symptoms" 
                  value={newRecord.symptoms?.join(', ') || ''}
                  onChange={(e) => setNewRecord({ ...newRecord, symptoms: e.target.value.split(',').map(s => s.trim()) })}
                  placeholder={t("comma_separated_symptoms")}
                />
              </div>
            )}
            {newRecord.observationType === 'Treatment' && (
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="treatment">{t("treatment")}</Label>
                <Input 
                  id="treatment" 
                  value={newRecord.treatment || ''}
                  onChange={(e) => setNewRecord({ ...newRecord, treatment: e.target.value })}
                  placeholder={t("enter_treatment_details")}
                />
              </div>
            )}
            {newRecord.observationType === 'Medication' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:col-span-2">
                <div className="space-y-2">
                  <Label htmlFor="medicationName">{t("medication_name")}</Label>
                  <Input 
                    id="medicationName" 
                    value={newRecord.medication?.name || ''}
                    onChange={(e) => setNewRecord({ ...newRecord, medication: { ...newRecord.medication, name: e.target.value } })}
                    placeholder={t("e_g_antibiotic")}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="medicationDosage">{t("dosage")}</Label>
                  <Input 
                    id="medicationDosage" 
                    value={newRecord.medication?.dosage || ''}
                    onChange={(e) => setNewRecord({ ...newRecord, medication: { ...newRecord.medication, dosage: e.target.value } })}
                    placeholder={t("e_g_500mg")}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="medicationFrequency">{t("frequency")}</Label>
                  <Input 
                    id="medicationFrequency" 
                    value={newRecord.medication?.frequency || ''}
                    onChange={(e) => setNewRecord({ ...newRecord, medication: { ...newRecord.medication, frequency: e.target.value } })}
                    placeholder={t("e_g_daily")}
                  />
                </div>
              </div>
            )}
            {(newRecord.observationType === 'Weight' || newRecord.observationType === 'Temperature') && (
              <div className="space-y-2">
                <Label htmlFor="parameterValue">{t("value")}</Label>
                <Input 
                  id="parameterValue" 
                  type="number"
                  value={newRecord.parameters?.value || ''}
                  onChange={(e) => setNewRecord({ ...newRecord, parameters: { ...newRecord.parameters, value: parseFloat(e.target.value) } })}
                  placeholder={t("enter_value")}
                />
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="recordedBy">{t("recorded_by")}</Label>
              <Input 
                id="recordedBy" 
                value={newRecord.recordedBy || ''}
                onChange={(e) => setNewRecord({ ...newRecord, recordedBy: e.target.value })}
                placeholder={t("e_g_farmer_vet")}
              />
            </div>
            <Button type="submit" className="md:col-span-2" disabled={addRecordMutation.isPending || updateRecordMutation.isPending}>
              {isEditing ? t("update_record") : t("add_record")}
            </Button>
            {isEditing && (
              <Button type="button" variant="outline" onClick={() => { setNewRecord({ date: format(new Date(), 'yyyy-MM-dd'), observationType: '', description: '', symptoms: [], diagnosis: '', treatment: '', medication: {}, parameters: {}, recordedBy: '' }); setIsEditing(false); }} className="md:col-span-2">
                {t("cancel_edit")}
              </Button>
            )}
          </form>
        </CardContent>
      </Card>

      {/* Health Trends Charts */}
      {records && records.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {chartData.weightData.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>{t("weight_trends")}</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={chartData.weightData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="weight" stroke="#8884d8" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}

          {chartData.temperatureData.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>{t("temperature_trends")}</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={200}>
                  <LineChart data={chartData.temperatureData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="temperature" stroke="#82ca9d" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>{t("record_history")}</CardTitle>
        </CardHeader>
        <CardContent>
          {records && records.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("date")}</TableHead>
                  <TableHead>{t("type")}</TableHead>
                  <TableHead>{t("description")}</TableHead>
                  <TableHead>{t("recorded_by")}</TableHead>
                  <TableHead className="text-right">{t("actions")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {records.map((record) => (
                  <TableRow key={record._id}>
                    <TableCell>{format(new Date(record.date), 'PPP')}</TableCell>
                    <TableCell>{t(record.observationType.toLowerCase().replace(/ /g, '_'))}</TableCell>
                    <TableCell>{record.description || record.symptoms?.join(', ') || record.treatment || record.medication?.name || record.parameters?.value || 'N/A'}</TableCell>
                    <TableCell>{record.recordedBy || 'N/A'}</TableCell>
                    <TableCell className="text-right">
                      <Button 
                        variant="ghost" 
                        size="sm" 
                        onClick={() => handleEditClick(record)}
                        className="mr-2"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="destructive" 
                        size="sm" 
                        onClick={() => deleteRecordMutation.mutate({ animalId: animalId!, recordId: record._id })}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <p className="text-center text-muted-foreground">{t("no_health_records_found")}</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}