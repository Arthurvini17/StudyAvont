"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

interface ProgressCardProps {
  progress: number;
  completedSessions: number;
  totalSessions: number;
}

export function ProgressCard({ progress, completedSessions, totalSessions }: ProgressCardProps) {
  return (
    <Card className="border-0 shadow-lg shadow-primary/5 overflow-hidden animate-fade-in">
      <CardContent className="pt-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/20 to-blue-500/20 flex items-center justify-center">
              <svg className="w-5 h-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z" />
              </svg>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Progresso Total</p>
              <p className="text-3xl font-bold text-foreground">{progress}%</p>
            </div>
          </div>
        </div>
        <Progress value={progress} className="h-3 rounded-full" />
        <p className="text-xs text-muted-foreground mt-2">
          {completedSessions} de {totalSessions} sessões concluídas
        </p>
      </CardContent>
    </Card>
  );
}
