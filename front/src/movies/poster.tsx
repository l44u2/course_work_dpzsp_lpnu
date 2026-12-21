import { useState } from 'react';
import { Film } from 'lucide-react';
import type { Movie } from './entities/movie.entity.ts';

const posters = new Map([
    ['whiplash', '7fn624j5lj3xTme2SgiLCeuedmO'],
    ['parasite', '7IiTTgloJzvGI1TAYymCfbfl3vT'],
    ['interstellar', 'gEU2QniE6E77NI6lCU6MxlNBvIx'],
    ['inception', 'oYuLEt3zVCKq57qu2F8dT7NIa6f'],
    ['dune', 'd5NXSklXo0qyIYkgV94XAgMIckC'],
    ['the dark knight', 'qJ2tW6WMUDux911r6m7haRef0WH'],
]);

export function Poster({ movie }: { movie: Pick<Movie, 'title' | 'posterUrl'> }) {
    const [failed, setFailed] = useState<string[]>([]);
    const path = posters.get(movie.title.trim().toLowerCase());
    const urls = [movie.posterUrl, path && `https://image.tmdb.org/t/p/w500/${path}.jpg`];
    const src = urls.find(url => url && !failed.includes(url));

    if (!src)
        return <div className="poster poster-empty" aria-hidden="true"><Film size={36} />{movie.title}</div>;

    return <img className="poster" src={src} alt={`${movie.title} poster`} onError={() => setFailed(prev => [...prev, src])} />;
}
