import { useState } from 'react';
import { RefreshCw, ShieldCheck } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

type Props = {
  value: string;
  onChange: (value: string) => void;
  question: string;
  onRefresh: () => void;
  error?: boolean;
  disabled?: boolean;
};

export function Captcha({ value, onChange, question, onRefresh, error, disabled }: Props) {
  return (
    <div className="relative rounded-2xl border-2 border-primary/25 bg-primary/[0.06] p-4 shadow-lg ring-2 ring-primary/5 -mt-0.5">
      {/* Peeping tab */}
      <div className="absolute -top-px left-6 h-1.5 w-12 rounded-b-md bg-primary/20" aria-hidden />
      <div className="mb-3 flex items-center gap-2">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/15 text-primary shadow-sm">
          <ShieldCheck className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm font-semibold text-foreground">Security check</p>
          <p className="text-xs text-muted-foreground">Verify you&apos;re not a robot</p>
        </div>
      </div>
      <p className="mb-3 text-sm text-foreground">
        What is <span className="font-bold text-primary">{question}</span> ?
      </p>
      <div className="flex gap-2">
        <Input
          type="number"
          inputMode="numeric"
          placeholder="Enter answer"
          value={value}
          onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, 3))}
          className={`flex-1 font-medium ${error ? 'border-destructive ring-1 ring-destructive' : ''}`}
          disabled={disabled}
          aria-label={`Answer: what is ${question}?`}
        />
        <Button type="button" variant="outline" size="icon" onClick={onRefresh} title="Get new question" aria-label="Refresh captcha" className="shrink-0">
          <RefreshCw className="h-4 w-4" />
        </Button>
      </div>
      {error && (
        <p className="mt-2 text-xs font-medium text-destructive">Incorrect answer. Please try again or refresh for a new question.</p>
      )}
    </div>
  );
}

export function useCaptchaState() {
  const [a, setA] = useState(() => randomInt(1, 12));
  const [b, setB] = useState(() => randomInt(1, 12));
  const question = `${a} + ${b}`;
  const answer = a + b;
  const refresh = () => {
    setA(randomInt(1, 12));
    setB(randomInt(1, 12));
  };
  return { question, answer, refresh };
}
