import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './auth/auth.provider.tsx';
import { LoginPage } from './auth/login.page.tsx';
import { RequireAuth } from './auth/require-auth.tsx';
import { Layout } from './common/layout.tsx';
import { MoviesPage } from './movies/movies.page.tsx';
import { MoviesAdmin } from './movies/movies.admin.tsx';
import { ScreeningPage } from './screenings/screening.page.tsx';
import { ScreeningsAdmin } from './screenings/screenings.admin.tsx';
import { ReservationsPage } from './reservations/reservations.page.tsx';
import { ReservationPage } from './reservations/reservation.page.tsx';
import { TicketsPage } from './tickets/tickets.page.tsx';
import { TicketPage } from './tickets/ticket.page.tsx';
import { HallsAdmin } from './halls/halls.admin.tsx';
import { SeatsAdmin } from './seats/seats.admin.tsx';
import { ReportsAdmin } from './reports/reports.admin.tsx';
import { AdminLayout } from './admin/admin.layout.tsx';

function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <Layout>
                    <Routes>
                        <Route path="/" element={<MoviesPage />} />
                        <Route path="/login" element={<LoginPage />} />
                        <Route path="/screenings/:id" element={<ScreeningPage />} />
                        <Route element={<RequireAuth />}>
                            <Route path="/reservations" element={<ReservationsPage />} />
                            <Route path="/reservations/:id" element={<ReservationPage />} />
                            <Route path="/tickets" element={<TicketsPage />} />
                            <Route path="/tickets/:id" element={<TicketPage />} />
                        </Route>
                        <Route path="/admin" element={<AdminLayout />}>
                            <Route index element={<Navigate to="movies" replace />} />
                            <Route path="movies" element={<MoviesAdmin />} />
                            <Route path="screenings" element={<ScreeningsAdmin />} />
                            <Route path="halls" element={<HallsAdmin />} />
                            <Route path="seats" element={<SeatsAdmin />} />
                            <Route path="reports" element={<ReportsAdmin />} />
                        </Route>
                        <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                </Layout>
            </AuthProvider>
        </BrowserRouter>
    );
}

export default App;
