import { useEffect, useMemo, useState } from 'react';
import { Cloud, CloudDrizzle, CloudFog, CloudLightning, CloudRain, CloudSnow, Droplets, Heart, LogOut, MapPin, Search, Sun, Thermometer, Wind } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { addFavorite, getCurrentEnvironment, getFavorites, removeFavorite, searchCities } from '../../services/environmentService';
import './Dashboard.css';

const indicators = [
    { key: 'temperature', label: 'Temperatura', unit: '°C', icon: Thermometer, tone: 'warm' },
    { key: 'humidity', label: 'Umidade relativa', unit: '%', icon: Droplets, tone: 'blue' },
    { key: 'windSpeed', label: 'Velocidade do vento', unit: 'km/h', icon: Wind, tone: 'green' },
    { key: 'pm25', label: 'Material particulado PM2.5', unit: 'µg/m³', icon: Cloud, tone: 'violet' },
];

const formatValue = (value) => value == null ? '—' : Number(value).toLocaleString('pt-BR', { maximumFractionDigits: 1 });
const sameCity = (a, b) => a && b && Number(a.latitude) === Number(b.latitude) && Number(a.longitude) === Number(b.longitude);

const getWeatherCondition = (code) => {
    if (code === 0) return { label: 'Céu limpo', Icon: Sun };
    if (code === 1) return { label: 'Predominantemente limpo', Icon: Sun };
    if (code === 2) return { label: 'Parcialmente nublado', Icon: Cloud };
    if (code === 3) return { label: 'Nublado', Icon: Cloud };
    if ([45, 48].includes(code)) return { label: 'Neblina', Icon: CloudFog };
    if ([51, 53, 55, 56, 57].includes(code)) return { label: 'Garoa', Icon: CloudDrizzle };
    if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return { label: 'Chuva', Icon: CloudRain };
    if ([71, 73, 75, 77, 85, 86].includes(code)) return { label: 'Neve', Icon: CloudSnow };
    if ([95, 96, 99].includes(code)) return { label: 'Trovoadas', Icon: CloudLightning };
    return { label: 'Condições variáveis', Icon: Cloud };
};

const formatForecastDate = (date, index) => index === 0
    ? 'Hoje'
    : new Intl.DateTimeFormat('pt-BR', { weekday: 'short', day: '2-digit', month: 'short' })
        .format(new Date(`${date}T12:00:00`)).replace('.', '');

function Home() {
    const { usuario, sair } = useAuth();
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const [suggestionsOpen, setSuggestionsOpen] = useState(false);
    const [selectionCommitted, setSelectionCommitted] = useState(false);
    const [selectedCity, setSelectedCity] = useState(null);
    const [environment, setEnvironment] = useState(null);
    const [favorites, setFavorites] = useState([]);
    const [loadingSearch, setLoadingSearch] = useState(false);
    const [loadingEnvironment, setLoadingEnvironment] = useState(false);
    const [savingFavorite, setSavingFavorite] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        getFavorites().then(setFavorites).catch(() => setError('Não foi possível carregar seus favoritos.'));
    }, []);

    const currentFavorite = useMemo(() =>
        favorites.find((favorite) => sameCity(favorite.city, selectedCity)), [favorites, selectedCity]);

    useEffect(() => {
        const searchTerm = query.trim();
        if (selectionCommitted || searchTerm.length < 2) return;

        const controller = new AbortController();
        const debounce = setTimeout(async () => {
            try {
                const cities = await searchCities(searchTerm, controller.signal);
                setResults(cities);
                setSuggestionsOpen(true);
            } catch (requestError) {
                if (!controller.signal.aborted) {
                    setResults([]);
                    setSuggestionsOpen(true);
                    setError(requestError.response?.data?.error || 'Não foi possível pesquisar cidades.');
                }
            } finally {
                if (!controller.signal.aborted) setLoadingSearch(false);
            }
        }, 350);

        return () => {
            clearTimeout(debounce);
            controller.abort();
        };
    }, [query, selectionCommitted]);

    const loadCity = async (city) => {
        setSelectionCommitted(true);
        setQuery([city.name, city.state].filter(Boolean).join(', '));
        setSelectedCity(city);
        setResults([]);
        setSuggestionsOpen(false);
        setLoadingSearch(false);
        setError('');
        setLoadingEnvironment(true);
        try {
            setEnvironment(await getCurrentEnvironment(city));
        } catch (requestError) {
            setEnvironment(null);
            setError(requestError.response?.data?.error || 'Não foi possível consultar os indicadores desta cidade.');
        } finally {
            setLoadingEnvironment(false);
        }
    };

    const toggleFavorite = async () => {
        if (!selectedCity) return;
        setSavingFavorite(true);
        setError('');
        try {
            if (currentFavorite) {
                await removeFavorite(currentFavorite.id);
                setFavorites((items) => items.filter((item) => item.id !== currentFavorite.id));
            } else {
                const favorite = await addFavorite(selectedCity);
                setFavorites((items) => [...items.filter((item) => item.id !== favorite.id), favorite]);
            }
        } catch (requestError) {
            setError(requestError.response?.data?.error || 'Não foi possível atualizar seus favoritos.');
        } finally {
            setSavingFavorite(false);
        }
    };

    const displayName = (city) => [city.name, city.state].filter(Boolean).join(', ');

    return (
        <main className="dashboard-page">
            <header className="dashboard-topbar">
                <a className="dashboard-brand" href="/" aria-label="EcoTrack início"><span className="dashboard-brand-mark">E</span><span>EcoTrack</span></a>
                <div className="dashboard-account">
                    {usuario?.foto && <img src={usuario.foto} alt="" className="dashboard-avatar" />}
                    <span>{usuario?.nome || 'Minha conta'}</span>
                    <button type="button" className="dashboard-logout" onClick={() => { sair(); window.location.assign('/login'); }} aria-label="Sair">
                        <LogOut size={17} /><span>Sair</span>
                    </button>
                </div>
            </header>

            <div className="dashboard-content">
                <section className="dashboard-intro">
                    <div>
                        <span className="dashboard-eyebrow">MONITORAMENTO AMBIENTAL</span>
                        <h1>Seu ambiente, em tempo real.</h1>
                        <p>Pesquise uma cidade para consultar os indicadores disponíveis.</p>
                    </div>
                </section>

                <section className="city-search-panel" aria-label="Pesquisa de cidades">
                    <form className="city-search-form" onSubmit={(event) => event.preventDefault()}>
                        <Search size={20} aria-hidden="true" />
                        <input value={query} onChange={(event) => { const value = event.target.value; setSelectionCommitted(false); setQuery(value); setResults([]); setSuggestionsOpen(false); setLoadingSearch(value.trim().length >= 2); setError(''); }} placeholder="Buscar cidade..." aria-label="Nome da cidade" autoComplete="off" />
                        {loadingSearch && <span className="search-status" role="status">Buscando...</span>}
                    </form>
                    {suggestionsOpen && results.length > 0 && (
                        <ul className="city-results" aria-label="Resultados da pesquisa">
                            {results.map((city, index) => (
                                <li key={`${city.name}-${city.latitude}-${city.longitude}-${index}`}>
                                    <button type="button" onClick={() => loadCity(city)}>
                                        <MapPin size={17} /><span>{displayName(city)}{city.country ? ` · ${city.country}` : ''}</span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                    {suggestionsOpen && results.length === 0 && !loadingSearch && !error && (
                        <p className="city-no-results">Nenhuma cidade encontrada para essa busca.</p>
                    )}
                </section>

                {error && <p className="dashboard-error" role="alert">{error}</p>}

                <div className="dashboard-main-grid">
                    <section className="dashboard-observation">
                        <div className="observation-heading">
                            <div>
                                <span className="dashboard-eyebrow">CIDADE SELECIONADA</span>
                                <h2>{selectedCity ? displayName(selectedCity) : 'Pesquise uma cidade'}</h2>
                            </div>
                            {selectedCity && <button type="button" className={`favorite-toggle ${currentFavorite ? 'is-favorite' : ''}`} onClick={toggleFavorite} disabled={savingFavorite}>
                                <Heart size={18} fill={currentFavorite ? 'currentColor' : 'none'} />
                                {savingFavorite ? 'Salvando...' : currentFavorite ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
                            </button>}
                        </div>

                        <div className="indicator-grid">
                            {indicators.map(({ key, label, unit, icon: Icon, tone }) => {
                                const indicator = environment?.indicators?.[key];
                                const unavailable = key === 'pm25' && indicator?.value == null && indicator?.unavailableReason;
                                return <article className="indicator-card" key={key}>
                                    <div className={`indicator-icon ${tone}`}><Icon size={20} aria-hidden="true" /></div>
                                    <span className="indicator-label">{label}</span>
                                    <strong className="indicator-value">{loadingEnvironment ? '…' : formatValue(indicator?.value)}<small>{indicator?.value == null ? '' : unit}</small></strong>
                                    {unavailable && <span className="indicator-note">{indicator.unavailableReason}</span>}
                                    {key === 'pm25' && indicator?.observedAt && <span className="indicator-note">{indicator.station ? `${indicator.station} · ` : ''}Leitura de {new Date(indicator.observedAt).toLocaleString('pt-BR')}</span>}
                                    {!selectedCity && <span className="indicator-note">Selecione uma cidade para consultar</span>}
                                </article>;
                            })}
                        </div>

                        <footer className="observation-footer">
                            <span>{environment?.updatedAt ? `Última atualização: ${new Date(environment.updatedAt).toLocaleString('pt-BR')}` : loadingEnvironment ? 'Atualizando indicadores…' : 'Aguardando consulta'}</span>
                            <span>Clima: Open-Meteo · Qualidade do ar: OpenAQ</span>
                        </footer>
                    </section>

                    <aside className="favorites-panel">
                        <div className="favorites-heading"><div><span className="dashboard-eyebrow">SUAS CIDADES</span><h2>Favoritos</h2></div><Heart size={19} /></div>
                        {favorites.length === 0 ? <p className="favorites-empty">As cidades que você favoritar aparecerão aqui.</p> : (
                            <ul className="favorites-list">
                                {favorites.map((favorite) => (
                                    <li key={favorite.id}>
                                        <button type="button" className={sameCity(favorite.city, selectedCity) ? 'selected' : ''} onClick={() => loadCity(favorite.city)}>
                                            <MapPin size={16} /><span>{displayName(favorite.city)}</span>
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </aside>
                </div>

                <section className="forecast-panel" aria-label="Previsão do tempo">
                    <header className="forecast-heading">
                        <div>
                            <span className="dashboard-eyebrow">PREVISÃO DO TEMPO</span>
                            <h2>{selectedCity ? `Próximos dias em ${selectedCity.name}` : 'Previsão para sua cidade'}</h2>
                        </div>
                        <span className="forecast-source">Open-Meteo</span>
                    </header>
                    {loadingEnvironment ? <p className="forecast-empty" role="status">Carregando previsão...</p> : !selectedCity ? (
                        <p className="forecast-empty">Pesquise e selecione uma cidade para consultar a previsão.</p>
                    ) : environment?.weatherForecast?.length ? (
                        <div className="forecast-grid">
                            {environment.weatherForecast.map((day, index) => {
                                const { label, Icon } = getWeatherCondition(day.weatherCode);
                                return (
                                    <article className="forecast-day" key={day.date}>
                                        <time dateTime={day.date}>{formatForecastDate(day.date, index)}</time>
                                        <Icon className="forecast-weather-icon" size={27} aria-hidden="true" />
                                        <span className="forecast-condition">{label}</span>
                                        <div className="forecast-temperatures">
                                            <strong>{formatValue(day.temperatureMax)}°</strong>
                                            <span>{formatValue(day.temperatureMin)}°</span>
                                        </div>
                                        <span className="forecast-rain">Chuva: {formatValue(day.precipitationProbability)}%</span>
                                    </article>
                                );
                            })}
                        </div>
                    ) : (
                        <p className="forecast-empty">A previsão não está disponível para esta cidade no momento.</p>
                    )}
                </section>

                <p className="dashboard-attribution">Informações fornecidas por <a href="https://open-meteo.com/" target="_blank" rel="noreferrer">Open-Meteo</a> e <a href="https://openaq.org/" target="_blank" rel="noreferrer">OpenAQ</a>.</p>
            </div>
        </main>
    );
}

export default Home;
