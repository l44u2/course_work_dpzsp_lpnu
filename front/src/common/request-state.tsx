export function RequestState({ loading, error }: { loading: boolean; error: string }) {
    if (error)
        return <p className="error">{error}</p>;
    if (loading)
        return <p className="muted">Loading…</p>;
    return null;
}
