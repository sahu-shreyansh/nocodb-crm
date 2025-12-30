/**
 * NocoDB REST API Client
 * Documentation: https://docs.nocodb.com/developer-resources/rest-apis
 */

interface NocoDBConfig {
  apiUrl: string
  apiToken: string
  projectId: string
  tableId: string
}

interface NocoDBRecord {
  Id?: number
  [key: string]: any
}

class NocoDBClient {
  private config: NocoDBConfig

  constructor() {
    this.config = {
      apiUrl: process.env.NOCODB_API_URL || "",
      apiToken: process.env.NOCODB_API_TOKEN || "",
      projectId: process.env.NOCODB_PROJECT_ID || "",
      tableId: process.env.NOCODB_TABLE_ID || "",
    }

    if (!this.config.apiUrl || !this.config.apiToken) {
      throw new Error(
        "NocoDB configuration missing. Please set NOCODB_API_URL and NOCODB_API_TOKEN environment variables."
      )
    }
  }

  private getHeaders() {
    return {
      "Content-Type": "application/json",
      "xc-token": this.config.apiToken,
    }
  }

  private getBaseUrl() {
    return `${this.config.apiUrl}/api/v1/db/data/noco/${this.config.projectId}/${this.config.tableId}`
  }

  /**
   * Get all records from NocoDB table
   */
  async getAllRecords(params?: {
    limit?: number
    offset?: number
    where?: string
    sort?: string
  }): Promise<NocoDBRecord[]> {
    const queryParams = new URLSearchParams()
    if (params?.limit) queryParams.append("limit", params.limit.toString())
    if (params?.offset) queryParams.append("offset", params.offset.toString())
    if (params?.where) queryParams.append("where", params.where)
    if (params?.sort) queryParams.append("sort", params.sort)

    const url = `${this.getBaseUrl()}${queryParams.toString() ? `?${queryParams.toString()}` : ""}`

    const response = await fetch(url, {
      method: "GET",
      headers: this.getHeaders(),
      cache: "no-store",
    })

    if (!response.ok) {
      const error = await response.text()
      throw new Error(`NocoDB API error: ${response.status} - ${error}`)
    }

    const data = await response.json()
    return data.list || []
  }

  /**
   * Create a new record in NocoDB
   */
  async createRecord(record: Record<string, any>): Promise<NocoDBRecord> {
    const response = await fetch(this.getBaseUrl(), {
      method: "POST",
      headers: this.getHeaders(),
      body: JSON.stringify(record),
    })

    if (!response.ok) {
      const error = await response.text()
      throw new Error(`NocoDB API error: ${response.status} - ${error}`)
    }

    return await response.json()
  }

  /**
   * Create multiple records in NocoDB
   */
  async createRecords(records: Record<string, any>[]): Promise<NocoDBRecord[]> {
    const results: NocoDBRecord[] = []
    for (const record of records) {
      try {
        const created = await this.createRecord(record)
        results.push(created)
      } catch (error: any) {
        console.error(`Failed to create record:`, error.message)
        // Continue with other records
      }
    }
    return results
  }

  /**
   * Update a record by ID
   */
  async updateRecord(
    recordId: number,
    record: Record<string, any>
  ): Promise<NocoDBRecord> {
    const url = `${this.getBaseUrl()}/${recordId}`

    const response = await fetch(url, {
      method: "PATCH",
      headers: this.getHeaders(),
      body: JSON.stringify(record),
    })

    if (!response.ok) {
      const error = await response.text()
      throw new Error(`NocoDB API error: ${response.status} - ${error}`)
    }

    return await response.json()
  }

  /**
   * Delete a record by ID
   */
  async deleteRecord(recordId: number): Promise<void> {
    const url = `${this.getBaseUrl()}/${recordId}`

    const response = await fetch(url, {
      method: "DELETE",
      headers: this.getHeaders(),
    })

    if (!response.ok) {
      const error = await response.text()
      throw new Error(`NocoDB API error: ${response.status} - ${error}`)
    }
  }

  /**
   * Delete all records (use with caution)
   */
  async deleteAllRecords(): Promise<void> {
    const records = await this.getAllRecords({ limit: 1000 })
    for (const record of records) {
      if (record.Id) {
        try {
          await this.deleteRecord(record.Id)
        } catch (error: any) {
          console.error(`Failed to delete record ${record.Id}:`, error.message)
        }
      }
    }
  }

  /**
   * Bulk upsert records (create or update based on a unique field)
   */
  async bulkUpsert(
    records: Record<string, any>[],
    uniqueField: string = "email1"
  ): Promise<{ created: number; updated: number }> {
    let created = 0
    let updated = 0

    // Get existing records
    const existingRecords = await this.getAllRecords({ limit: 10000 })
    const existingMap = new Map<string, NocoDBRecord>()
    existingRecords.forEach((record) => {
      const key = record[uniqueField]?.toString().toLowerCase()
      if (key) {
        existingMap.set(key, record)
      }
    })

    for (const record of records) {
      const key = record[uniqueField]?.toString().toLowerCase()
      if (!key) continue

      if (existingMap.has(key)) {
        // Update existing record
        const existing = existingMap.get(key)!
        if (existing.Id) {
          try {
            await this.updateRecord(existing.Id, record)
            updated++
          } catch (error: any) {
            console.error(`Failed to update record:`, error.message)
          }
        }
      } else {
        // Create new record
        try {
          await this.createRecord(record)
          created++
        } catch (error: any) {
          console.error(`Failed to create record:`, error.message)
        }
      }
    }

    return { created, updated }
  }
}

// Export singleton instance
let nocodbClient: NocoDBClient | null = null

export function getNocoDBClient(): NocoDBClient {
  if (!nocodbClient) {
    nocodbClient = new NocoDBClient()
  }
  return nocodbClient
}

/**
 * Map Google Sheets data to NocoDB record format
 */
export function mapSheetDataToNocoDB(row: any): Record<string, any> {
  return {
    timestamp: row.timestamp || new Date().toISOString(),
    fullName: row.fullName || row["Full Name"] || row.name || "",
    jobTitle: row.jobTitle || row["Job Title"] || row.designation || "",
    company: row.company || row.Company || "",
    phone1: row.phone1 || row.Phone1 || row.phone || "",
    phone2: row.phone2 || row.Phone2 || "",
    email1: row.email1 || row.Email1 || row.email || row.Email || "",
    email2: row.email2 || row.Email2 || "",
    address: row.address || row.Address || "",
    status: row.status || row.Status || "SENT",
    replyType: row["Reply Type"] || row.replyType || "",
    lastContacted: row["Last Contacted"] || row.lastContacted || "",
    // Include all other fields from the sheet
    ...Object.keys(row).reduce((acc, key) => {
      if (!["id", "Id"].includes(key)) {
        acc[key] = row[key]
      }
      return acc
    }, {} as Record<string, any>),
  }
}

