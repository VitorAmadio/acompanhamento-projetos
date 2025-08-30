export type Milestone = {
    id: string;
    title: string;
    percent: number;    
    delivered: boolean;
    deliveredAt?: string;
    dueDate?: string;
};

export const milestones: Milestone[] = [
    { id: "m1", title: "Cadastro de propriedades", percent: 20, delivered: true, deliveredAt: "10/08/2025" },
    { id: "m2", title: "Cadastro de talhões", percent: 20, delivered: true, deliveredAt: "20/08/2025" },
    { id: "m4", title: "Módulo de mapas", percent: 30, delivered: true, deliveredAt: "31/08/2025" },
    { id: "m3", title: "Ordens de Serviço", percent: 15, delivered: false, dueDate: "30/10/2025" },
    { id: "m5", title: "Integração Contábil", percent: 15, delivered: false, dueDate: "30/11/2025" },
];
