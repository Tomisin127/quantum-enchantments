import { useState, useCallback, memo } from "react";
import { parseDiracNotation, normalizeQuantumState, QuantumState } from "@/lib/diracParser";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AlertCircle, Copy, Check } from "lucide-react";

export interface DiracInputFieldProps {
  onStateChange: (state: QuantumState) => void;
  initialValue?: string;
}

const EXAMPLE_STATES = {
  "equal-superposition": {
    label: "Equal Superposition (|0⟩ + |1⟩)/√2",
    value: "(|0⟩ + |1⟩)/√2",
  },
  "state-0": {
    label: "Ground State |0⟩",
    value: "|0⟩",
  },
  "state-1": {
    label: "Excited State |1⟩",
    value: "|1⟩",
  },
  "phase-state": {
    label: "Phase State (|0⟩ + i|1⟩)/√2",
    value: "(|0⟩ + i|1⟩)/√2",
  },
  "skewed-state": {
    label: "Skewed State 0.8|0⟩ + 0.6|1⟩",
    value: "0.8|0⟩ + 0.6|1⟩",
  },
  "minus-state": {
    label: "Minus State (|0⟩ - |1⟩)/√2",
    value: "(|0⟩ - |1⟩)/√2",
  },
};

const DiracInputField = memo(
  ({ onStateChange, initialValue = "" }: DiracInputFieldProps) => {
    const [input, setInput] = useState(initialValue);
    const [copied, setCopied] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [lastValidState, setLastValidState] = useState<QuantumState | null>(
      null
    );

    const handleInputChange = useCallback(
      (value: string) => {
        setInput(value);

        const parsed = parseDiracNotation(value);

        if (parsed.error) {
          setError(parsed.error);
        } else {
          setError(null);
          // Normalize for physics validity
          const normalized = normalizeQuantumState(parsed);
          setLastValidState(normalized);
          onStateChange(normalized);
        }
      },
      [onStateChange]
    );

    const handleExampleSelect = useCallback(
      (key: string) => {
        const example = EXAMPLE_STATES[key as keyof typeof EXAMPLE_STATES];
        if (example) {
          handleInputChange(example.value);
        }
      },
      [handleInputChange]
    );

    const handleCopy = useCallback(() => {
      navigator.clipboard.writeText(input);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }, [input]);

    const handleClear = useCallback(() => {
      handleInputChange("");
    }, [handleInputChange]);

    return (
      <div className="w-full space-y-4">
        <div className="space-y-2">
          <Label htmlFor="dirac-input" className="text-sm font-medium">
            Quantum State (Dirac Notation)
          </Label>
          <div className="relative">
            <Input
              id="dirac-input"
              value={input}
              onChange={(e) => handleInputChange(e.target.value)}
              placeholder='e.g., (|0⟩ + |1⟩)/√2 or 0.8|0⟩ + 0.6|1⟩'
              className={`font-mono text-sm ${
                error ? "border-destructive focus-visible:ring-destructive" : ""
              }`}
            />
            {error && (
              <AlertCircle className="absolute right-3 top-2.5 h-5 w-5 text-destructive" />
            )}
          </div>
          {error && <p className="text-xs text-destructive">{error}</p>}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <div>
            <Label htmlFor="example-select" className="text-xs text-muted-foreground mb-2 block">
              Quick Examples
            </Label>
            <Select onValueChange={handleExampleSelect}>
              <SelectTrigger id="example-select" className="text-sm">
                <SelectValue placeholder="Choose an example..." />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(EXAMPLE_STATES).map(([key, { label }]) => (
                  <SelectItem key={key} value={key}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex gap-2">
            <Button
              onClick={handleCopy}
              variant="outline"
              size="sm"
              className="flex-1"
              disabled={!input}
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 mr-1" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 mr-1" />
                  Copy
                </>
              )}
            </Button>
            <Button
              onClick={handleClear}
              variant="outline"
              size="sm"
              className="flex-1"
            >
              Clear
            </Button>
          </div>
        </div>

        {lastValidState && !error && (
          <div className="text-xs text-muted-foreground bg-muted/20 p-3 rounded">
            <p className="font-mono">
              α = {lastValidState.amplitude0.real.toFixed(3)}
              {lastValidState.amplitude0.imag >= 0 ? "+" : ""}
              {lastValidState.amplitude0.imag.toFixed(3)}i
            </p>
            <p className="font-mono">
              β = {lastValidState.amplitude1.real.toFixed(3)}
              {lastValidState.amplitude1.imag >= 0 ? "+" : ""}
              {lastValidState.amplitude1.imag.toFixed(3)}i
            </p>
            <p className="mt-2">
              Normalized: {lastValidState.isNormalized ? "✓ Yes" : "✗ No"}
            </p>
          </div>
        )}
      </div>
    );
  }
);

DiracInputField.displayName = "DiracInputField";

export default DiracInputField;
