import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getVaccinations, addVaccination } from "@/lib/api";
import { format } from "date-fns";
import { useTranslation } from 'react-i18next';

const vaccineTypes = [
  "Tetanus",
  "Rabies",
  "Clostridial (general)",
  "Influenza",
  "Leptospirosis",
  "BVD",
  "IBR",
  "PI3",
  "BRSV",
  "Campylobacter",
  "Equine Herpesvirus",
  "West Nile Virus",
  "Strangles",
  "Enterotoxemia",
  "Chlamydophila",
];

const vaccineInfo = [
  { type: "Tetanus", description: "Prevents tetanus, a severe bacterial disease causing muscle spasms and paralysis." },
  { type: "Rabies", description: "Prevents rabies, a fatal viral disease affecting the nervous system." },
  { type: "Clostridial (general)", description: "Protects against various clostridial diseases like blackleg, malignant edema, and enterotoxemia, which cause sudden death." },
  { type: "Influenza", description: "Prevents influenza (flu) infections, typically respiratory diseases." },
  { type: "Leptospirosis", description: "Prevents leptospirosis, a bacterial disease causing reproductive problems and kidney damage." },
  { type: "BVD", description: "Prevents Bovine Viral Diarrhea, a viral disease causing respiratory, reproductive, and digestive issues in cattle." },
  { type: "IBR", description: "Prevents Infectious Bovine Rhinotracheitis, a viral respiratory disease in cattle." },
  { type: "PI3", description: "Prevents Parainfluenza-3 virus, a common cause of respiratory disease in cattle." },
  { type: "BRSV", description: "Prevents Bovine Respiratory Syncytial Virus, a significant cause of respiratory disease in young cattle." },
  { type: "Campylobacter", description: "Prevents campylobacteriosis, a bacterial infection causing reproductive issues and diarrhea." },
  { type: "Equine Herpesvirus", description: "Prevents Equine Herpesvirus (EHV-1 and EHV-4), causing respiratory disease, abortion, and neurological issues in horses." },
  { type: "West Nile Virus", description: "Prevents West Nile Virus, a mosquito-borne viral disease causing neurological symptoms in horses." },
  { type: "Strangles", description: "Prevents Strangles, a highly contagious bacterial respiratory disease in horses." },
  { type: "Enterotoxemia", description: "Prevents enterotoxemia (overeating disease), a sudden and often fatal disease caused by toxins from Clostridium bacteria." },
  { type: "Chlamydophila", description: "Prevents Chlamydophila infections, often associated with reproductive problems in sheep and goats." },
];

export default function Vaccination() {
  const [vaccinations, setVaccinations] = useState([]);
  const [animalId, setAnimalId] = useState("");
  const [vaccineType, setVaccineType] = useState("");
  const [date, setDate] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const { t } = useTranslation();

  useEffect(() => {
    fetchVaccinations();
  }, []);

  const fetchVaccinations = async () => {
    try {
      const response = await getVaccinations();
      setVaccinations(response.data);
    } catch (error) {
      console.error("Error fetching vaccinations", error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await addVaccination({ animalId, vaccineType, date, notes });
      setAnimalId("");
      setVaccineType("");
      setDate("");
      setNotes("");
      fetchVaccinations();
    } catch (error) {
      console.error("Error adding vaccination", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-6">{t("vaccination_records")}</h1>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle>{t("add_new_vaccination")}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="animalId">{t("animal_id")}</Label>
                <Input
                  id="animalId"
                  type="text"
                  placeholder={t("enter_animal_id")}
                  value={animalId}
                  onChange={(e) => setAnimalId(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="vaccineType">{t("vaccine_type")}</Label>
                <Select onValueChange={setVaccineType} value={vaccineType}>
                  <SelectTrigger>
                    <SelectValue placeholder={t("select_a_vaccine_type")} />
                  </SelectTrigger>
                  <SelectContent>
                    {vaccineTypes.map((type) => (
                      <SelectItem key={type} value={type}>
                        {type}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="date">{t("date")}</Label>
                <Input
                  id="date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="notes">{t("notes")}</Label>
                <Input
                  id="notes"
                  type="text"
                  placeholder={t("any_additional_notes")}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
              <div className="md:col-span-2">
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? t("adding") : t("add_vaccination")}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle>{t("vaccine_information")}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {vaccineInfo.map((info) => (
                <div key={info.type}>
                  <h3 className="font-semibold text-foreground">{info.type}</h3>
                  <p className="text-muted-foreground text-sm">{t(`vaccine_info.${info.type}`)}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t("existing_vaccinations")}</CardTitle>
          </CardHeader>
          <CardContent>
            {vaccinations.length === 0 ? (
              <p>{t("no_vaccination_records_found")}</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t("animal_id")}</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t("vaccine_type")}</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t("date")}</th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t("notes")}</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {vaccinations.map((vaccination) => (
                      <tr key={vaccination._id}>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{vaccination.animalId}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{vaccination.vaccineType}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{format(new Date(vaccination.date), 'PPP')}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{vaccination.notes}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
