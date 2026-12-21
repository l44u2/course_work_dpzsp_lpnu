export interface TicketsSold {
    from: string;
    to: string;
    ticketsSold: number;
}

export interface ScreeningRevenue {
    screeningId: number;
    movie: string;
    hall: string;
    startsAt: string;
    ticketsSold: number;
    revenue: number;
}

export interface HallOccupancy {
    date: string;
    hallId: number;
    hall: string;
    ticketsSold: number;
    capacity: number;
    occupancyPercent: number;
}
