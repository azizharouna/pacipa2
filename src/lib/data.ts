/**
 * PACIPA Dashboard Data
 */

export interface Region {
    name: string;
    count: number;
    agents: number;
    color: string;
}

export interface Agent {
    name: string;
    region: string;
    collectes: number;
    pending: number;
    status: 'active' | 'pending' | 'offline';
}

export interface FeedItem {
    type: string;
    agent: string;
    region: string;
    time: string;
    color: string;
}

export const REGIONS: Region[] = [
    { name: 'Agadez', count: 312, agents: 8, color: '#1B4332' },
    { name: 'Tahoua', count: 247, agents: 6, color: '#2D6A4F' },
    { name: 'Zinder', count: 198, agents: 7, color: '#40916C' },
    { name: 'Maradi', count: 187, agents: 5, color: '#52B788' },
    { name: 'Dosso', count: 134, agents: 5, color: '#74C69D' },
    { name: 'Tillabéri', count: 89, agents: 4, color: '#95D5B2' },
    { name: 'Diffa', count: 36, agents: 3, color: '#B7E4C7' },
];

export const AGENTS: Agent[] = [
    { name: 'Mariama Harouna', region: 'Agadez', collectes: 47, pending: 0, status: 'active' },
    { name: 'Amadou Maïga', region: 'Tahoua', collectes: 38, pending: 2, status: 'active' },
    { name: 'Fatouma Ousmane', region: 'Zinder', collectes: 34, pending: 0, status: 'active' },
    { name: 'Ibrahim Moussa', region: 'Maradi', collectes: 29, pending: 8, status: 'pending' },
    { name: 'Halima Zakari', region: 'Dosso', collectes: 22, pending: 0, status: 'active' },
    { name: 'Sani Abdou', region: 'Diffa', collectes: 11, pending: 33, status: 'offline' },
    { name: 'Rakia Issa', region: 'Agadez', collectes: 44, pending: 0, status: 'active' },
];

export const FEED: FeedItem[] = [
    { type: 'Bénéficiaire', agent: 'Mariama H.', region: 'Agadez', time: 'Il y a 2 min', color: '#2D6A4F' },
    { type: 'Périmètre irrigué', agent: 'Fatouma O.', region: 'Zinder', time: 'Il y a 8 min', color: '#40916C' },
    { type: 'Élevage', agent: 'Amadou M.', region: 'Tahoua', time: 'Il y a 15 min', color: '#F4A261' },
    { type: 'Bénéficiaire', agent: 'Halima Z.', region: 'Dosso', time: 'Il y a 22 min', color: '#2D6A4F' },
    { type: 'Marché agricole', agent: 'Rakia I.', region: 'Agadez', time: 'Il y a 35 min', color: '#8B4513' },
    { type: 'Bénéficiaire', agent: 'Mariama H.', region: 'Agadez', time: 'Il y a 41 min', color: '#2D6A4F' },
];
