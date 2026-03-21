import { createContext, useContext, ReactNode } from "react";

interface WorkspaceContextType {
  workspaceId: string;
}

const WorkspaceContext = createContext<WorkspaceContextType | null>(null);

export const useWorkspaceContext = (): WorkspaceContextType => {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error("useWorkspaceContext must be used within WorkspaceProvider (inside AppLayout)");
  }
  return ctx;
};

export const WorkspaceProvider = ({
  workspaceId,
  children,
}: {
  workspaceId: string;
  children: ReactNode;
}) => (
  <WorkspaceContext.Provider value={{ workspaceId }}>
    {children}
  </WorkspaceContext.Provider>
);
