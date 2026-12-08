
export interface Task {
    id: number;
    title: string;
    description: string | null;   
    status: "offen" | "erledigt";
    created_at: string;           
}


