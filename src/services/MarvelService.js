class MarvelService {
    _apiBase = 'https://pokeapi.co/api/v2/';
    _baseOffset = 10;

    getResource = async (url) => {
        let res = await fetch(url);

        if (!res.ok) {
            throw new Error(`Could noot fetch ${url}, status: ${res.status}`);
        }

        return await res.json();
    }

    getAllCharacters = async (offset = this._baseOffset, limit = 9) => {
        const res = await this.getResource(`${this._apiBase}pokemon?limit=${limit}&offset=${offset}`);
        const detailed = await Promise.all(
            res.results.map(p => this.getResource(p.url))
        );
        return detailed.map(this._transformCharacter);
    }

    getCharacter = async (id) => {
        const res = await this.getResource(`${this._apiBase}pokemon/${id}?`);
        return this._transformCharacter(res);
    }

    _transformCharacter = (char) => {
        return {
            id: char.id,
            name: char.name,
            description: char.types ? 
                `Type: ${char.types.map(t => t.type.name).join(', ')}. Height: ${char.height/10}m. Weight: ${char.weight/10}kg.` 
                : 'There is no description for this character',
            thumbnail: char.sprites.other['official-artwork'].front_default || 
                char.sprites.front_default,
            homepage: `https://www.pokemon.com/us/pokedex/${char.name}`,
            wiki: `https://bulbapedia.bulbagarden.net/wiki/${char.name}`,
            moves: char.moves.slice(0, 10).map(m => ({ name: m.move.name }))
        }
    }
}

export default MarvelService;