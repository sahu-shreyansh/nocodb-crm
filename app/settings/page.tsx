"use client"

import { useState, useEffect } from "react"
import { Save, Key, Users as UsersIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { toast } from "sonner"

export default function SettingsPage() {
  const [apiToken, setApiToken] = useState("")
  const [n8nOutreach, setN8nOutreach] = useState("")
  const [n8nFollowup, setN8nFollowup] = useState("")
  const [n8nMarkReplied, setN8nMarkReplied] = useState("")
  const [loading, setLoading] = useState(false)

  // Load saved settings from localStorage (client-side only)
  useEffect(() => {
    if (typeof window !== "undefined") {
      setApiToken(localStorage.getItem("nocodb_api_token") || "")
      setN8nOutreach(localStorage.getItem("n8n_webhook_outreach") || "")
      setN8nFollowup(localStorage.getItem("n8n_webhook_followup") || "")
      setN8nMarkReplied(localStorage.getItem("n8n_webhook_mark_replied") || "")
    }
  }, [])

  const handleSave = async () => {
    setLoading(true)
    try {
      // Save to localStorage (in production, this should be saved to a secure backend)
      if (typeof window !== "undefined") {
        localStorage.setItem("nocodb_api_token", apiToken)
        localStorage.setItem("n8n_webhook_outreach", n8nOutreach)
        localStorage.setItem("n8n_webhook_followup", n8nFollowup)
        localStorage.setItem("n8n_webhook_mark_replied", n8nMarkReplied)
      }

      toast.success("Settings saved successfully")
    } catch (error: any) {
      toast.error("Failed to save settings: " + error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">
          Configure your API tokens and integrations
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Key className="h-5 w-5" />
            <CardTitle>API Configuration</CardTitle>
          </div>
          <CardDescription>
            Configure your NocoDB API token and n8n webhook URLs
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="api-token">NocoDB API Token</Label>
            <Input
              id="api-token"
              type="password"
              placeholder="Enter your NocoDB API token"
              value={apiToken}
              onChange={(e) => setApiToken(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Your NocoDB API token (stored in browser, not secure for production)
            </p>
          </div>

          <div className="space-y-4 pt-4 border-t">
            <h3 className="text-sm font-medium">n8n Webhook URLs</h3>
            
            <div className="space-y-2">
              <Label htmlFor="n8n-outreach">Send Outreach Webhook URL</Label>
              <Input
                id="n8n-outreach"
                type="url"
                placeholder="https://your-n8n-instance.com/webhook/outreach"
                value={n8nOutreach}
                onChange={(e) => setN8nOutreach(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="n8n-followup">Send Follow-up Webhook URL</Label>
              <Input
                id="n8n-followup"
                type="url"
                placeholder="https://your-n8n-instance.com/webhook/followup"
                value={n8nFollowup}
                onChange={(e) => setN8nFollowup(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="n8n-mark-replied">Mark as Replied Webhook URL</Label>
              <Input
                id="n8n-mark-replied"
                type="url"
                placeholder="https://your-n8n-instance.com/webhook/mark-replied"
                value={n8nMarkReplied}
                onChange={(e) => setN8nMarkReplied(e.target.value)}
              />
            </div>

            <p className="text-xs text-muted-foreground pt-2">
              These webhook URLs will be used when triggering n8n workflows from the leads table.
              You can also configure these via environment variables: NEXT_PUBLIC_N8N_WEBHOOK_OUTREACH, NEXT_PUBLIC_N8N_WEBHOOK_FOLLOWUP, NEXT_PUBLIC_N8N_WEBHOOK_MARK_REPLIED
            </p>
          </div>

          <Button onClick={handleSave} disabled={loading}>
            <Save className="h-4 w-4 mr-2" />
            {loading ? "Saving..." : "Save Settings"}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <UsersIcon className="h-5 w-5" />
            <CardTitle>SDR Users</CardTitle>
          </div>
          <CardDescription>
            Manage your Sales Development Representative users
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            <UsersIcon className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>SDR user management coming soon</p>
            <p className="text-sm mt-2">
              This feature will allow you to manage team members and assign leads
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
