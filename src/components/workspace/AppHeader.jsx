
import { Link } from "@tanstack/react-router";
import { FileCode2, GitBranch, LogOut, Sparkles } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function AppHeader({ repository, file, actions }) {
  const { user, logout } = useAuth();

  return (
    <header className="flex h-[52px] shrink-0 items-center gap-3 border-b border-border bg-card px-3 sm:px-4">
      <Link to="/" className="flex shrink-0 items-center gap-2">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-foreground text-background">
          <Sparkles className="h-3.5 w-3.5" strokeWidth={2.4} />
        </span>
        <span className="text-[14px] font-semibold tracking-tight">Bloat AI</span>
      </Link>

      {repository ? (
        <div className="ml-1 flex min-w-0 items-center gap-1.5 rounded-lg border border-border bg-background px-2 py-1 text-[12px] text-muted-foreground">
          <GitBranch className="h-3 w-3 shrink-0" />
          <span className="truncate font-medium text-foreground/80">
            {repository.owner}/{repository.name}
          </span>
          <span className="hidden shrink-0 text-border sm:inline">/</span>
          <span className="hidden shrink-0 font-mono sm:inline">{repository.branch}</span>
        </div>
      ) : null}

      {file ? (
        <span className="hidden min-w-0 truncate font-mono text-[11.5px] text-muted-foreground md:inline">
          {file.path}
        </span>
      ) : null}

      <div className="ml-auto flex shrink-0 items-center gap-1.5">
        {actions}
        {user ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="flex h-7 w-7 items-center justify-center rounded-full bg-secondary text-[11px] font-semibold uppercase text-foreground/70 transition-colors hover:bg-accent hover:text-accent-foreground"
              >
                {(user.full_name || user.email || "?").slice(0, 1)}
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              <div className="truncate px-2 py-1.5 text-[11px] text-muted-foreground">{user.email}</div>
              <DropdownMenuItem asChild>
                <Link to="/source" className="cursor-pointer">
                  <FileCode2 className="mr-2 h-3.5 w-3.5" /> Download source
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => logout()}>
                <LogOut className="mr-2 h-3.5 w-3.5" /> Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : null}
      </div>
    </header>
  );
}
