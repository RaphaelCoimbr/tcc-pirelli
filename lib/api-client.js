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
      localStorage.removeItem("is_impersonated")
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
      const errorData = await response.json().catch(() => ({}))
      throw new Error(errorData.detail || errorData.error || `API Error: ${response.statusText}`)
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

  async impersonate(targetUserId, requesterId) {
    const response = await this.request("/auth/login", {
      method: "POST",
      body: JSON.stringify({ 
        action: "impersonate", 
        targetUserId, 
        requesterId 
      }),
    })
    this.setToken(response.access_token)
    if (typeof window !== "undefined") {
      localStorage.setItem("is_impersonated", "true")
    }
    return response
  }

  async adminRealLogin(emailOrUsername, password, requesterId) {
    const response = await this.request("/auth/login", {
      method: "POST",
      body: JSON.stringify({ 
        action: "admin_real_login", 
        email: emailOrUsername.includes("@") ? emailOrUsername : undefined,
        username: !emailOrUsername.includes("@") ? emailOrUsername : undefined,
        password,
        requesterId 
      }),
    })
    this.setToken(response.access_token)
    if (typeof window !== "undefined") {
      localStorage.setItem("is_impersonated", "true")
    }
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

  // Users endpoints (Master Admin)
  async getUsers() {
    return this.request("/users")
  }



  async updateUser(id, updates, requesterId, requesterUsername) {
    return this.request("/users", {
      method: "PATCH",
      body: JSON.stringify({ id, ...updates, requesterId, requesterUsername }),
    })
  }

  async deleteUser(id, requesterId, requesterUsername, adminPassword) {
    return this.request(`/users?id=${id}&requesterId=${requesterId}&requesterUsername=${encodeURIComponent(requesterUsername)}&adminPassword=${encodeURIComponent(adminPassword)}`, {
      method: "DELETE",
    })
  }

  async createUser(userData, requesterId, requesterUsername, adminPassword) {
    return this.request("/users", {
      method: "POST",
      body: JSON.stringify({ ...userData, requesterId, requesterUsername, adminPassword }),
    })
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

  // Maintenance endpoints
  async getMaintenanceTickets() {
    return this.request("/maintenance")
  }

  async createMaintenanceTicket(data) {
    return this.request("/maintenance", {
      method: "POST",
      body: JSON.stringify(data),
    })
  }

  async updateMaintenanceTicket(id, action, data = {}) {
    return this.request("/maintenance", {
      method: "PATCH",
      body: JSON.stringify({ id, action, ...data }),
    })
  }

  async getMaintenanceHistory() {
    return this.request("/maintenance/history")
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
