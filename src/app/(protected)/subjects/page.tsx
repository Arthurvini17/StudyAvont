"use client";

import { useEffect, useState } from "react";
import { useScheduleStore } from "@/store/schedule-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { toast } from "sonner";

export default function SubjectsPage() {
  const { exams, fetchExams, createExam, isLoading } = useScheduleStore();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [agency, setAgency] = useState("");
  const [subjects, setSubjects] = useState([
    { name: "", weight: 1 },
  ]);

  useEffect(() => {
    fetchExams();
  }, [fetchExams]);

  const addSubject = () => {
    setSubjects([...subjects, { name: "", weight: 1 }]);
  };

  const removeSubject = (index: number) => {
    if (subjects.length > 1) {
      setSubjects(subjects.filter((_, i) => i !== index));
    }
  };

  const updateSubject = (
    index: number,
    field: "name" | "weight",
    value: string | number
  ) => {
    const updated = [...subjects];
    updated[index] = { ...updated[index], [field]: value };
    setSubjects(updated);
  };

  const handleCreate = async () => {
    if (!title) {
      toast.error("Nome do exame é obrigatório");
      return;
    }

    const validSubjects = subjects.filter((s) => s.name.trim());
    if (validSubjects.length === 0) {
      toast.error("Adicione pelo menos uma matéria");
      return;
    }

    const success = await createExam({
      title,
      agency: agency || undefined,
      subjects: validSubjects,
    });

    if (success) {
      toast.success("Exame criado!");
      setOpen(false);
      setTitle("");
      setAgency("");
      setSubjects([{ name: "", weight: 1 }]);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Matérias & Exames</h1>
          <p className="text-sm text-muted-foreground">
            Cadastre exames e defina pesos por matéria
          </p>
        </div>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger
            render={
              <Button className="bg-gradient-to-r from-primary to-blue-700 shadow-lg shadow-primary/25" />
            }
          >
            <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
            </svg>
            Novo exame
          </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Criar Exame</DialogTitle>
            </DialogHeader>

            <div className="space-y-6 py-4">
              <div className="space-y-2">
                <Label htmlFor="exam-title">Nome do exame</Label>
                <Input
                  id="exam-title"
                  placeholder="Ex: TRT 15ª Região"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="exam-agency">Banca (opcional)</Label>
                <Input
                  id="exam-agency"
                  placeholder="Ex: FCC, CESPE, FGV"
                  value={agency}
                  onChange={(e) => setAgency(e.target.value)}
                />
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label>Matérias</Label>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={addSubject}
                  >
                    <svg className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                    </svg>
                    Adicionar
                  </Button>
                </div>

                {subjects.map((subject, index) => (
                  <div key={index} className="flex gap-2 items-end">
                    <div className="flex-1">
                      {index === 0 && (
                        <Label className="text-xs text-muted-foreground">
                          Nome
                        </Label>
                      )}
                      <Input
                        placeholder="Ex: Português"
                        value={subject.name}
                        onChange={(e) =>
                          updateSubject(index, "name", e.target.value)
                        }
                      />
                    </div>
                    <div className="w-20">
                      {index === 0 && (
                        <Label className="text-xs text-muted-foreground">
                          Peso
                        </Label>
                      )}
                      <Input
                        type="number"
                        min={1}
                        max={10}
                        value={subject.weight}
                        onChange={(e) =>
                          updateSubject(
                            index,
                            "weight",
                            parseInt(e.target.value) || 1
                          )
                        }
                      />
                    </div>
                    {subjects.length > 1 && (
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeSubject(index)}
                        className="shrink-0 text-destructive hover:text-destructive h-9 w-9"
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </Button>
                    )}
                  </div>
                ))}
              </div>

              <Button
                onClick={handleCreate}
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-primary to-blue-700"
              >
                {isLoading ? "Criando..." : "Criar Exame"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {exams.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-20 h-20 rounded-2xl bg-muted flex items-center justify-center mb-4">
            <svg className="w-10 h-10 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.331 0 4.512.89 6.138 2.376m0-16.334A8.966 8.966 0 0118 3.75c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.376m0-16.334v16.334" />
            </svg>
          </div>
          <h3 className="text-lg font-semibold mb-1">Nenhum exame cadastrado</h3>
          <p className="text-sm text-muted-foreground">
            Cadastre exames e matérias para gerar cronogramas
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {exams.map((exam) => (
            <Card key={exam.id} className="border-0 shadow-lg shadow-primary/5 animate-fade-in">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">{exam.title}</CardTitle>
                  {exam.agency && (
                    <Badge variant="secondary" className="text-xs">
                      {exam.agency}
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {exam.subjects.map((subject) => (
                    <div
                      key={subject.id}
                      className="flex items-center justify-between py-1.5 px-3 rounded-lg bg-muted/30"
                    >
                      <span className="text-sm">{subject.name}</span>
                      <Badge variant="outline" className="text-xs">
                        Peso {subject.weight}
                      </Badge>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground mt-3">
                  {exam.subjects.length} matéria{exam.subjects.length !== 1 ? "s" : ""}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
