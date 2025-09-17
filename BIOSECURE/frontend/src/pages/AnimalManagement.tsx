import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/use-toast";
import { format } from "date-fns";
import { PlusCircle, Edit, Trash2, Save, X, ListPlus, Repeat, HeartPulse } from "lucide-react";
import { useTranslation } from 'react-i18next';
import { useNavigate } from "react-router-dom";

interface Animal {
  _id: string;
  animalId: string;
  type: string;
  status: 'Alive' | 'Sold';
  dateOfBirth?: string;
  dateOfDeath?: string; // New field
  dateOfPurchase?: string; // New field
  gender?: string;
  breed?: string;
}

const fetchAnimals = async (): Promise<Animal[]> => {
  const { data } = await axios.get("http://localhost:5000/api/animals", {
    headers: {
      "Authorization": `Bearer ${localStorage.getItem("token")}`,
    },
  });
  return data;
};

const addAnimal = async (newAnimal: Omit<Animal, '_id'>): Promise<Animal> => {
  const { data } = await axios.post("http://localhost:5000/api/animals", newAnimal, {
    headers: {
      "Authorization": `Bearer ${localStorage.getItem("token")}`,
    },
  });
  return data;
};

const addBulkAnimals = async (bulkData: any): Promise<any> => {
  const { data } = await axios.post("http://localhost:5000/api/animals/bulk", bulkData, {
    headers: {
      "Authorization": `Bearer ${localStorage.getItem("token")}`,
    },
  });
  return data;
};

const updateAnimal = async (updatedAnimal: Animal): Promise<Animal> => {
  const { data } = await axios.put(`http://localhost:5000/api/animals/${updatedAnimal._id}`, updatedAnimal, {
    headers: {
      "Authorization": `Bearer ${localStorage.getItem("token")}`,
    },
  });
  return data;
};

const updateBulkStatus = async (bulkData: any): Promise<any> => {
  const { data } = await axios.put("http://localhost:5000/api/animals/bulk-status", bulkData, {
    headers: {
      "Authorization": `Bearer ${localStorage.getItem("token")}`,
    },
  });
  return data;
};

const deleteAnimal = async (animalId: string) => {
  await axios.delete(`http://localhost:5000/api/animals/${animalId}`, {
    headers: {
      "Authorization": `Bearer ${localStorage.getItem("token")}`,
    },
  });
};

export default function AnimalManagement() {
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const { toast } = useToast();

  const { data: animals, isLoading, error } = useQuery<Animal[], Error>({
    queryKey: ["animals"],
    queryFn: fetchAnimals,
  });

  const [mode, setMode] = useState<'single' | 'bulkAdd' | 'bulkUpdate'>('single');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [currentAnimal, setCurrentAnimal] = useState<Partial<Animal> | null>(null);

  // Bulk Add State
  const [bulkAddData, setBulkAddData] = useState({
    type: '',
    startId: '',
    endId: '',
    prefix: '',
    dateOfPurchase: '', // Changed from dateOfBirth
    gender: '',
    breed: '',
    status: 'Alive',
  });

  // Bulk Update State
  const [bulkUpdateData, setBulkUpdateData] = useState({
    type: '',
    startId: '',
    endId: '',
    prefix: '',
    newStatus: '',
    dateOfDeath: '',
  });

  const addAnimalMutation = useMutation<Animal, Error, Omit<Animal, '_id'> >({
    mutationFn: addAnimal,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["animals"] });
      queryClient.invalidateQueries({ queryKey: ["analyticsData"] });
      toast({ title: t("animal_added_successfully"), variant: "success" });
      setIsDialogOpen(false);
      setCurrentAnimal(null);
    },
    onError: (err) => {
      toast({ title: t("failed_to_add_animal"), description: err.message, variant: "destructive" });
    },
  });

  const addBulkAnimalsMutation = useMutation<any, Error, any>({
    mutationFn: addBulkAnimals,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["animals"] });
      queryClient.invalidateQueries({ queryKey: ["analyticsData"] });
      toast({ title: t("bulk_add_success"), description: `${data.insertedCount} ${t("animals_added")}`, variant: "success" });
      setBulkAddData({ type: '', startId: '', endId: '', prefix: '', dateOfBirth: '', gender: '', breed: '', status: 'Alive' });
    },
    onError: (err) => {
      toast({ title: t("bulk_add_failed"), description: err.message, variant: "destructive" });
    },
  });

  const updateAnimalMutation = useMutation<Animal, Error, Animal>({
    mutationFn: updateAnimal,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["animals"] });
      queryClient.invalidateQueries({ queryKey: ["analyticsData"] });
      toast({ title: t("animal_updated_successfully"), variant: "success" });
      setIsDialogOpen(false);
      setCurrentAnimal(null);
    },
    onError: (err) => {
      toast({ title: t("failed_to_update_animal"), description: err.message, variant: "destructive" });
    },
  });

  const updateBulkStatusMutation = useMutation<any, Error, any>({
    mutationFn: updateBulkStatus,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["animals"] });
      queryClient.invalidateQueries({ queryKey: ["analyticsData"] });
      toast({ title: t("bulk_update_success"), description: `${data.modifiedCount} ${t("animals_updated")}`, variant: "success" });
      setBulkUpdateData({ type: '', startId: '', endId: '', prefix: '', newStatus: '', dateOfDeath: '' });
    },
    onError: (err) => {
      toast({ title: t("bulk_update_failed"), description: err.message, variant: "destructive" });
    },
  });

  const deleteAnimalMutation = useMutation<void, Error, string>({ // Moved here
    mutationFn: deleteAnimal,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["animals"] });
      queryClient.invalidateQueries({ queryKey: ["analyticsData"] }); // Invalidate analytics to update animal counts
      toast({ title: t("animal_deleted_successfully"), variant: "success" });
    },
    onError: (err) => {
      toast({ title: t("failed_to_delete_animal"), description: err.message, variant: "destructive" });
    },
  });

  const handleSingleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentAnimal?._id) {
      updateAnimalMutation.mutate(currentAnimal as Animal);
    } else {
      addAnimalMutation.mutate(currentAnimal as Omit<Animal, '_id'>);
    }
  };

  const handleBulkAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    addBulkAnimalsMutation.mutate({
      ...bulkAddData,
      startId: parseInt(bulkAddData.startId),
      endId: parseInt(bulkAddData.endId),
    });
  };

  const handleBulkUpdateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateBulkStatusMutation.mutate({
      ...bulkUpdateData,
      startId: parseInt(bulkUpdateData.startId),
      endId: parseInt(bulkUpdateData.endId),
    });
  };

  if (isLoading) return <div>{t("loading_animals")}</div>;
  if (error) return <div>{t("error")}: {error.message}</div>;

  return (
    <div className="container mx-auto p-4">
      <Card className="mb-6">
        <CardHeader className="flex flex-row justify-between items-center">
          <CardTitle>{t("animal_management")}</CardTitle>
          <div className="flex space-x-2">
            <Button onClick={() => { setMode('single'); setCurrentAnimal({}); setIsDialogOpen(true); }}>
              <PlusCircle className="mr-2 h-4 w-4" /> {t("add_single_animal")}
            </Button>
            <Button onClick={() => setMode('bulkAdd')} variant={mode === 'bulkAdd' ? 'default' : 'outline'}>
              <ListPlus className="mr-2 h-4 w-4" /> {t("bulk_add")}
            </Button>
            <Button onClick={() => setMode('bulkUpdate')} variant={mode === 'bulkUpdate' ? 'default' : 'outline'}>
              <Repeat className="mr-2 h-4 w-4" /> {t("bulk_update_status")}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {mode === 'single' && (
            <>
              {animals && animals.length > 0 ? (
                <Table>
                  <TableHeader><TableRow><TableHead>{t("animal_id")}</TableHead><TableHead>{t("type")}</TableHead><TableHead>{t("status")}</TableHead><TableHead>{t("date_of_birth")}</TableHead><TableHead>{t("date_of_purchase")}</TableHead><TableHead className="whitespace-nowrap">{t("date_of_death")}</TableHead><TableHead>{t("gender")}</TableHead><TableHead>{t("breed")}</TableHead><TableHead className="text-right">{t("actions")}</TableHead></TableRow></TableHeader>
                  <TableBody>
                    {animals.map((animal) => (
                      <TableRow key={animal._id}><TableCell className="font-medium">{animal.animalId}</TableCell><TableCell>{animal.type}</TableCell><TableCell>{t(animal.status.toLowerCase())}</TableCell><TableCell>{animal.dateOfBirth ? format(new Date(animal.dateOfBirth), 'PPP') : 'N/A'}</TableCell><TableCell>{animal.dateOfPurchase ? format(new Date(animal.dateOfPurchase), 'PPP') : 'N/A'}</TableCell><TableCell className="whitespace-nowrap">{animal.dateOfDeath ? format(new Date(animal.dateOfDeath), 'PPP') : 'N/A'}</TableCell><TableCell>{animal.gender || 'N/A'}</TableCell><TableCell>{animal.breed || 'N/A'}</TableCell><TableCell className="text-right"><Button variant="ghost" size="sm" onClick={() => navigate(`/animals/${animal._id}/health`)} className="mr-2"><HeartPulse className="h-4 w-4" /></Button><Button variant="ghost" size="sm" onClick={() => { setCurrentAnimal(animal); setIsDialogOpen(true); }} className="mr-2"><Edit className="h-4 w-4" /></Button><Button variant="destructive" size="sm" onClick={() => deleteAnimalMutation.mutate(animal._id)}><Trash2 className="h-4 w-4" /></Button></TableCell></TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <p className="text-center text-muted-foreground">{t("no_animals_found_add_one_above")}</p>
              )}
            </>
          )}

          {mode === 'bulkAdd' && (
            <form onSubmit={handleBulkAddSubmit} className="grid gap-4 py-4">
              <CardTitle className="mb-4">{t("bulk_add_animals")}</CardTitle>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="bulkType" className="text-right">{t("type")}</Label>
                <Select 
                  value={bulkAddData.type} 
                  onValueChange={(value) => setBulkAddData({ ...bulkAddData, type: value })}
                  required
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder={t("select_animal_type")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Cattle">{t("cattle")}</SelectItem>
                    <SelectItem value="Poultry">{t("poultry")}</SelectItem>
                    <SelectItem value="Sheep">{t("sheep")}</SelectItem>
                    <SelectItem value="Goat">{t("goat")}</SelectItem>
                    <SelectItem value="Pig">{t("pig")}</SelectItem>
                    <SelectItem value="Other">{t("other")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="bulkPrefix" className="text-right">{t("prefix")}</Label>
                <Input 
                  id="bulkPrefix" 
                  value={bulkAddData.prefix} 
                  onChange={(e) => setBulkAddData({ ...bulkAddData, prefix: e.target.value })} 
                  className="col-span-3"
                  placeholder="e.g., Cattle_"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="bulkStartId" className="text-right">{t("start_id")}</Label>
                <Input 
                  id="bulkStartId" 
                  type="number"
                  value={bulkAddData.startId} 
                  onChange={(e) => setBulkAddData({ ...bulkAddData, startId: e.target.value })} 
                  className="col-span-3"
                  required
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="bulkEndId" className="text-right">{t("end_id")}</Label>
                <Input 
                  id="bulkEndId" 
                  type="number"
                  value={bulkAddData.endId} 
                  onChange={(e) => setBulkAddData({ ...bulkAddData, endId: e.target.value })} 
                  className="col-span-3"
                  required
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="bulkStatus" className="text-right">{t("status")}</Label>
                <Select 
                  value={bulkAddData.status} 
                  onValueChange={(value) => setBulkAddData({ ...bulkAddData, status: value as Animal['status'] })}
                  required
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder={t("select_status")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Alive">{t("alive")}</SelectItem>
                    <SelectItem value="Sold">{t("sold")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="bulkDateOfPurchase" className="text-right">{t("date_of_purchase")}</Label>
                <Input 
                  id="bulkDateOfPurchase" 
                  type="date"
                  value={bulkAddData.dateOfPurchase} 
                  onChange={(e) => setBulkAddData({ ...bulkAddData, dateOfPurchase: e.target.value })} 
                  className="col-span-3"
                />
              </div>
              
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="bulkGender" className="text-right">{t("gender")}</Label>
                <Select 
                  value={bulkAddData.gender} 
                  onValueChange={(value) => setBulkAddData({ ...bulkAddData, gender: value })}
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder={t("select_gender")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Male">{t("male")}</SelectItem>
                    <SelectItem value="Female">{t("female")}</SelectItem>
                    <SelectItem value="Unknown">{t("unknown")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="bulkBreed" className="text-right">{t("breed")}</Label>
                <Input 
                  id="bulkBreed" 
                  value={bulkAddData.breed} 
                  onChange={(e) => setBulkAddData({ ...bulkAddData, breed: e.target.value })} 
                  className="col-span-3"
                />
              </div>
              <Button type="submit" disabled={addBulkAnimalsMutation.isPending}>
                <Save className="mr-2 h-4 w-4" /> {t("add_animals_in_bulk")}
              </Button>
            </form>
          )}

          {mode === 'bulkUpdate' && (
            <form onSubmit={handleBulkUpdateSubmit} className="grid gap-4 py-4">
              <CardTitle className="mb-4">{t("bulk_update_animal_status")}</CardTitle>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="bulkUpdateType" className="text-right">{t("type")}</Label>
                <Select 
                  value={bulkUpdateData.type} 
                  onValueChange={(value) => setBulkUpdateData({ ...bulkUpdateData, type: value })}
                  required
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder={t("select_animal_type")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Cattle">{t("cattle")}</SelectItem>
                    <SelectItem value="Poultry">{t("poultry")}</SelectItem>
                    <SelectItem value="Sheep">{t("sheep")}</SelectItem>
                    <SelectItem value="Goat">{t("goat")}</SelectItem>
                    <SelectItem value="Pig">{t("pig")}</SelectItem>
                    <SelectItem value="Other">{t("other")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="bulkUpdatePrefix" className="text-right">{t("prefix")}</Label>
                <Input 
                  id="bulkUpdatePrefix" 
                  value={bulkUpdateData.prefix} 
                  onChange={(e) => setBulkUpdateData({ ...bulkUpdateData, prefix: e.target.value })} 
                  className="col-span-3"
                  placeholder="e.g., Cattle_"
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="bulkUpdateStartId" className="text-right">{t("start_id")}</Label>
                <Input 
                  id="bulkUpdateStartId" 
                  type="number"
                  value={bulkUpdateData.startId} 
                  onChange={(e) => setBulkUpdateData({ ...bulkUpdateData, startId: e.target.value })} 
                  className="col-span-3"
                  required
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="bulkUpdateEndId" className="text-right">{t("end_id")}</Label>
                <Input 
                  id="bulkUpdateEndId" 
                  type="number"
                  value={bulkUpdateData.endId} 
                  onChange={(e) => setBulkUpdateData({ ...bulkUpdateData, endId: e.target.value })} 
                  className="col-span-3"
                  required
                />
              </div>
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="bulkUpdateStatus" className="text-right">{t("new_status")}</Label>
                <Select 
                  value={bulkUpdateData.newStatus} 
                  onValueChange={(value) => setBulkUpdateData({ ...bulkUpdateData, newStatus: value as Animal['status'] })}
                  required
                >
                  <SelectTrigger className="col-span-3">
                    <SelectValue placeholder={t("select_new_status")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Alive">{t("alive")}</SelectItem>
                    <SelectItem value="Sold">{t("sold")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {bulkUpdateData.newStatus === 'Dead' && (
                <div className="grid grid-cols-4 items-center gap-4">
                  <Label htmlFor="bulkUpdateDateOfDeath" className="text-right">{t("date_of_death")}</Label>
                  <Input 
                    id="bulkUpdateDateOfDeath" 
                    type="date"
                    value={bulkUpdateData.dateOfDeath} 
                    onChange={(e) => setBulkUpdateData({ ...bulkUpdateData, dateOfDeath: e.target.value })} 
                    className="col-span-3"
                    required
                  />
                </div>
              )}
              <Button type="submit" disabled={updateBulkStatusMutation.isPending}>
                <Save className="mr-2 h-4 w-4" /> {t("update_status_in_bulk")}
              </Button>
            </form>
          )}
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{currentAnimal?._id ? t("edit_animal") : t("add_animal")}</DialogTitle>
            <DialogDescription>
              {t("enter_animal_details_here")}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSingleFormSubmit} className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="animalId" className="text-right">{t("animal_id")}</Label>
              <Input 
                id="animalId" 
                value={currentAnimal?.animalId || ''} 
                onChange={(e) => setCurrentAnimal({ ...currentAnimal, animalId: e.target.value })} 
                className="col-span-3"
                required
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="type" className="text-right">{t("type")}</Label>
              <Select 
                value={currentAnimal?.type || ''} 
                onValueChange={(value) => setCurrentAnimal({ ...currentAnimal, type: value as Animal['type'] })}
                required
              >
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder={t("select_animal_type")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Cattle">{t("cattle")}</SelectItem>
                  <SelectItem value="Poultry">{t("poultry")}</SelectItem>
                  <SelectItem value="Sheep">{t("sheep")}</SelectItem>
                  <SelectItem value="Goat">{t("goat")}</SelectItem>
                  <SelectItem value="Pig">{t("pig")}</SelectItem>
                  <SelectItem value="Other">{t("other")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="status" className="text-right">{t("status")}</Label>
              <Select 
                value={currentAnimal?.status || 'Alive'} 
                onValueChange={(value) => setCurrentAnimal({ ...currentAnimal, status: value as Animal['status'] })}
                required
              >
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder={t("select_status")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Alive">{t("alive")}</SelectItem>
                  <SelectItem value="Sold">{t("sold")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="dateOfBirth" className="text-right">{t("date_of_birth")}</Label>
              <Input 
                id="dateOfBirth" 
                type="date"
                value={currentAnimal?.dateOfBirth ? format(new Date(currentAnimal.dateOfBirth), 'yyyy-MM-dd') : ''} 
                onChange={(e) => setCurrentAnimal({ ...currentAnimal, dateOfBirth: e.target.value })} 
                className="col-span-3"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="dateOfPurchase" className="text-right">{t("date_of_purchase")}</Label>
              <Input 
                id="dateOfPurchase" 
                type="date"
                value={currentAnimal?.dateOfPurchase ? format(new Date(currentAnimal.dateOfPurchase), 'yyyy-MM-dd') : ''} 
                onChange={(e) => setCurrentAnimal({ ...currentAnimal, dateOfPurchase: e.target.value })} 
                className="col-span-3"
              />
            </div>
            
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="gender" className="text-right">{t("gender")}</Label>
              <Select 
                value={currentAnimal?.gender || ''} 
                onValueChange={(value) => setCurrentAnimal({ ...currentAnimal, gender: value })}
              >
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder={t("select_gender")} />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Male">{t("male")}</SelectItem>
                  <SelectItem value="Female">{t("female")}</SelectItem>
                  <SelectItem value="Unknown">{t("unknown")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="breed" className="text-right">{t("breed")}</Label>
              <Input 
                id="breed" 
                value={currentAnimal?.breed || ''} 
                onChange={(e) => setCurrentAnimal({ ...currentAnimal, breed: e.target.value })} 
                className="col-span-3"
              />
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                <X className="mr-2 h-4 w-4" /> {t("cancel")}
              </Button>
              <Button type="submit" disabled={addAnimalMutation.isPending || updateAnimalMutation.isPending}>
                <Save className="mr-2 h-4 w-4" /> {currentAnimal?._id ? t("save_changes") : t("add_animal")}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}