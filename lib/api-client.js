/**
 * Cliente API para comunicação com o backend FastAPI
 * Gerencia autenticação e requisições HTTP
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "/api"

class ApiClient {
  baseUrl
  token = null

  constructor(baseUrl) {
    this.baseUrl = baseUrl
    if (typeof window !== "undefined") {
      this.token = localStorage.getItem("auth_token")
    }
  }

  setToken(token) {
    this.token = token
    if (typeof window !== "undefined") {
      localStorage.setItem("auth_token", token)
    }
  }

  clearToken() {
    this.token = null
    if (typeof window !== "undefined") {
      localStorage.removeItem("auth_token")
    }
  }

  getToken() {
    return this.token
  }

  async request(endpoint, options = {}) {
    const headers = {
      "Content-Type": "application/json",
      ...options.headers,
    }

    if (this.token) {
      headers["Authorization"] = `Bearer ${this.token}`
    }

    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers,
    })

    if (!response.ok) {
      throw new Error(`API Error: ${response.statusText}`)
    }

    return response.json()
  }

  // Auth endpoints
  async login(username, password) {
    const response = await this.request("/auth/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    })
    this.setToken(response.access_token)
    return response
  }

  async getCurrentUser() {
    return this.request("/auth/me")
  }

  // Dashboard endpoints
  async getDashboardStats() {
    return this.request("/dashboard/stats")
  }

  // Machines endpoints
  async getMachines() {
    return this.request("/machines")
  }

  async getMachine(id) {
    return this.request(`/machines/${id}`)
  }

  async createMachine(data) {
    return this.request("/machines", {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  // Sensor readings endpoints
  async getMachineReadings(machineId, limit = 50) {
    return this.request(`/machines/${machineId}/readings?limit=${limit}`)
  }

  // Alerts endpoints
  async getAlerts(status, severity) {
    const params = new URLSearchParams()
    if (status) params.append("status", status)
    if (severity) params.append("severity", severity)
    const query = params.toString() ? `?${params}` : ""
    return this.request(`/alerts${query}`)
  }

  async updateAlert(id, status) {
    return this.request(`/alerts/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    })
  }

  // Users endpoints
  async getUsers() {
    return this.request("/users")
  }

  // Reports endpoints
  async getPerformanceReport() {
    return this.request("/reports/performance")
  }

  async getAlertsReport() {
    return this.request("/reports/alerts")
  }

  // History endpoints
  async getActivityHistory(type) {
    const params = new URLSearchParams()
    if (type && type !== "all") params.append("type", type)
    const query = params.toString() ? `?${params}` : ""
    return this.request(`/history${query}`)
  }

  // AI endpoints
  async sendAIMessage(message) {
    return this.request("/ai/chat", {
      method: "POST",
      body: JSON.stringify({ message }),
    })
  }

  // Messages endpoints
  async getMessages() {
    return this.request("/messages")
  }

  async sendMessage(content, urgent = false) {
    return this.request("/messages", {
      method: "POST",
      body: JSON.stringify({ content, urgent }),
    })
  }
}

export const apiClient = new ApiClient(API_BASE_URL)
export { ApiClient }
