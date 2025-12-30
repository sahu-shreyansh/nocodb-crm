/**
 * Fetch all leads from NocoDB with pagination
 * Reusable function that fetches ALL rows (not just 100)
 */

import { getNocoDBClient } from "./nocodb"

export interface Lead {
  id: number
  name: string
  company: string
  designation: string
  email: string
  status: "SENT" | "REPLIED" | "FOLLOW_UP"
  replyType?: string
  lastContacted?: string
  [key: string]: any
}

// Map NocoDB record to Lead structure
function mapNocoDBToLead(record: any): Lead {
  const name = record.fullName || record.name || record["Full Name"] || ""
  const company = record.company || record.Company || ""
  const designation =
    record.jobTitle || record.designation || record["Job Title"] || ""
  const email = record.email1 || record.email || record["Email"] || ""

  // Map status - normalize to uppercase and match allowed values
  const statusRaw = record.status || record.Status || "SENT"
  let status: "SENT" | "REPLIED" | "FOLLOW_UP" = "SENT"
  const statusUpper = String(statusRaw).toUpperCase()
  if (statusUpper.includes("REPLIED")) {
    status = "REPLIED"
  } else if (statusUpper.includes("FOLLOW") || statusUpper.includes("FOLLOW_UP")) {
    status = "FOLLOW_UP"
  } else {
    status = "SENT"
  }

  const replyType = record.replyType || record["Reply Type"] || ""
  const lastContacted = record.lastContacted || record["Last Contacted"] || ""

  return {
    id: record.Id || record.id || 0,
    name,
    company,
    designation,
    email,
    status,
    replyType,
    lastContacted,
    ...record, // Include all original data
  }
}

/**
 * Fetch ALL leads from NocoDB using pagination
 * Loops until no more records are available
 */
export async function fetchAllLeads(): Promise<Lead[]> {
  try {
    const nocodb = getNocoDBClient()

    // Fetch all records using pagination
    const records = await nocodb.fetchAllRecords({
      sort: "-Id", // Sort by ID descending (newest first)
    })

    // Map to Lead structure
    const leads: Lead[] = records.map(mapNocoDBToLead)

    return leads
  } catch (error: any) {
    console.error("Error fetching all leads:", error)
    throw new Error(error.message || "Failed to fetch leads")
  }
}

