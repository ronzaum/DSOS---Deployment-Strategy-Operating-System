import { useState, type ReactNode, type FormEvent } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const STORAGE_KEY = "dsos-access";
const ACCESS_CODE = "complianceismypassion";

export function AccessGate({ children }: { children: ReactNode }) {
  const [granted, setGranted] = useState(
    () => sessionStorage.getItem(STORAGE_KEY) === "true"
  );
  const [value, setValue] = useState("");
  const [error, setError] = useState(false);

  if (granted) return <>{children}</>;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (value === ACCESS_CODE) {
      sessionStorage.setItem(STORAGE_KEY, "true");
      setGranted(true);
    } else {
      setError(true);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-primary dot-grid p-4">
      <div className="flex flex-col items-center gap-8">
        {/* DS-OS branding */}
        <div className="flex flex-col items-center gap-3 select-none">
          <div className="text-5xl font-bold tracking-tight text-white">
            DS<span className="text-white/50">—</span>OS
          </div>
          <div className="text-sm font-medium tracking-[0.25em] uppercase text-white/60">
            Deployment Strategy Operating System
          </div>
        </div>

        {/* Access card */}
        <div className="w-full max-w-sm bg-white rounded-lg shadow-2xl shadow-black/20 p-8">
          <div className="text-center mb-6">
            <h2 className="text-lg font-semibold text-gray-900">Enter access code</h2>
            <p className="text-sm text-gray-500 mt-1">Deployment runs through here.</p>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              type="password"
              placeholder="Access code"
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                setError(false);
              }}
              className="bg-gray-50 border-gray-200 text-gray-900 placeholder:text-gray-400"
              autoFocus
            />
            {error && (
              <p className="text-sm text-red-600">Incorrect access code.</p>
            )}
            <Button
              type="submit"
              className="w-full bg-primary text-white hover:bg-primary/90"
            >
              Enter
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
