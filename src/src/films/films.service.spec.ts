import { FilmsService } from './films.service.js';
import { Film } from './entities/film.entity.js';

describe('FilmsService', () => {
  const repository = {
    find: vi.fn(),
    findOneBy: vi.fn(),
    create: vi.fn((film) => film as Film),
    save: vi.fn(),
    remove: vi.fn(),
  };
  const swapi = { getFilms: vi.fn() };
  let service: FilmsService;

  const localFilm: Film = {
    id: 1,
    swapiId: '1',
    title: 'A New Hope',
    episode_id: 4,
    opening_crawl: 'It is a period of civil war...',
    director: 'George Lucas',
    producer: 'Gary Kurtz, Rick McCallum',
    release_date: '1977-05-25',
    characters: [],
    planets: [],
    starships: [],
    vehicles: [],
    species: [],
  };

  beforeEach(() => {
    vi.clearAllMocks();
    service = new FilmsService(repository as never, swapi as never);
  });

  it('returns local films without requesting SWAPI when the database is not empty', async () => {
    repository.find.mockResolvedValue([localFilm]);

    await expect(service.findAll()).resolves.toEqual([localFilm]);

    expect(swapi.getFilms).not.toHaveBeenCalled();
  });

  it('fetches and stores films from SWAPI when the local list is empty', async () => {
    repository.find.mockResolvedValueOnce([]).mockResolvedValueOnce([localFilm]);
    repository.findOneBy.mockResolvedValue(null);
    repository.save.mockImplementation(async (film) => ({ ...film, id: 1 }));
    swapi.getFilms.mockResolvedValue({
      results: [{
        uid: '1',
        properties: {
          title: 'A New Hope',
          episode_id: 4,
          opening_crawl: 'It is a period of civil war...',
          director: 'George Lucas',
          producer: 'Gary Kurtz, Rick McCallum',
          release_date: '1977-05-25',
        },
      }],
    });

    await expect(service.findAll()).resolves.toEqual([localFilm]);

    expect(swapi.getFilms).toHaveBeenCalledOnce();
    expect(repository.save).toHaveBeenCalledWith(expect.objectContaining({
      swapiId: '1',
      title: 'A New Hope',
      episode_id: 4,
    }));
  });

  it('syncFilms fetches SWAPI and upserts returned films', async () => {
    repository.findOneBy.mockResolvedValue(localFilm);
    repository.save.mockImplementation(async (film) => film as Film);
    swapi.getFilms.mockResolvedValue({
      results: [{ uid: '1', properties: { title: 'A New Hope', episode_id: 4 } }],
    });

    const result = await service.syncFilms();

    expect(swapi.getFilms).toHaveBeenCalledOnce();
    expect(repository.findOneBy).toHaveBeenCalledWith({ swapiId: '1' });
    expect(repository.save).toHaveBeenCalledOnce();
    expect(result).toMatchObject({ count: 1, films: [expect.objectContaining({ id: 1, swapiId: '1' })] });
  });
});
