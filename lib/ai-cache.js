/**
 * Sistema de Cache para Assistente IA
 * Otimiza o desempenho ao reutilizar dados já processados
 */

class AICache {
  constructor(ttl = 60000) { // TTL padrão: 1 minuto
    this.cache = new Map();
    this.ttl = ttl;
  }

  /**
   * Gera uma chave de cache baseada no tipo de dados
   */
  generateKey(type, params = {}) {
    return `${type}:${JSON.stringify(params)}`;
  }

  /**
   * Armazena dados em cache
   */
  set(key, value) {
    this.cache.set(key, {
      value,
      timestamp: Date.now()
    });
  }

  /**
   * Recupera dados do cache se ainda forem válidos
   */
  get(key) {
    const item = this.cache.get(key);
    if (!item) return null;

    const age = Date.now() - item.timestamp;
    if (age > this.ttl) {
      this.cache.delete(key);
      return null;
    }

    return item.value;
  }

  /**
   * Limpa o cache completamente
   */
  clear() {
    this.cache.clear();
  }

  /**
   * Remove itens expirados
   */
  cleanup() {
    const now = Date.now();
    for (const [key, item] of this.cache.entries()) {
      if (now - item.timestamp > this.ttl) {
        this.cache.delete(key);
      }
    }
  }
}

export const aiCache = new AICache(60000); // Cache de 1 minuto
