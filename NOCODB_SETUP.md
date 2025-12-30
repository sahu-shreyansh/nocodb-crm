# NocoDB Integration Setup Guide

This guide will help you set up NocoDB to sync Google Sheets data.

## Prerequisites

1. **NocoDB Instance**: You need a running NocoDB instance
   - Self-hosted: https://docs.nocodb.com/getting-started/self-hosting
   - Cloud: https://www.nocodb.com/

2. **NocoDB API Token**: Generate an API token from your NocoDB instance
   - Go to your NocoDB project
   - Navigate to Settings → API Tokens
   - Create a new token

## Setup Steps

### 1. Create a Table in NocoDB

1. Log in to your NocoDB instance
2. Create a new project or use an existing one
3. Create a new table (e.g., "CRM Leads")
4. Add columns matching your Google Sheets structure:
   - `timestamp` (DateTime)
   - `fullName` (SingleLineText)
   - `jobTitle` (SingleLineText)
   - `company` (SingleLineText)
   - `phone1` (PhoneNumber)
   - `phone2` (PhoneNumber)
   - `email1` (Email)
   - `email2` (Email)
   - `address` (LongText)
   - `status` (SingleLineText) - Values: SENT, REPLIED, FOLLOW_UP
   - `replyType` (SingleLineText)
   - `lastContacted` (DateTime)
   - Add any other columns from your Google Sheet

### 2. Get Your NocoDB Configuration

1. **API URL**: Your NocoDB instance URL (e.g., `https://your-nocodb.com` or `http://localhost:8080`)
2. **Project ID**: Found in the URL when viewing your project: `/nc/{projectId}/...`
3. **Table ID**: Found in the URL when viewing your table: `/nc/{projectId}/{tableId}/...`
4. **API Token**: Generated from Settings → API Tokens

### 3. Configure Environment Variables

Create a `.env.local` file in the `crm-dashboard` directory:

```env
NOCODB_API_URL=http://localhost:8080
NOCODB_API_TOKEN=your-api-token-here
NOCODB_PROJECT_ID=p_abc123
NOCODB_TABLE_ID=t_xyz789
```

**For production**, use your actual NocoDB instance URL and credentials.

### 4. Test the Integration

1. Start your Next.js dev server: `npm run dev`
2. Navigate to the Dashboard
3. Click "Sync from Google Sheets"
4. Check your NocoDB table to verify the data was synced

## NocoDB REST API Documentation

- **Official Docs**: https://docs.nocodb.com/developer-resources/rest-apis
- **API Endpoints**: 
  - GET: List records
  - POST: Create record
  - PATCH: Update record
  - DELETE: Delete record

## Features

- **Bulk Upsert**: Creates new records or updates existing ones based on `email1` field
- **Automatic Mapping**: Maps Google Sheets columns to NocoDB table structure
- **Error Handling**: Continues syncing even if individual records fail

## Troubleshooting

### Error: "NocoDB configuration missing"
- Make sure all environment variables are set in `.env.local`
- Restart your dev server after adding environment variables

### Error: "NocoDB API error: 401"
- Check that your API token is correct
- Ensure the token has proper permissions

### Error: "NocoDB API error: 404"
- Verify your Project ID and Table ID are correct
- Check that the table exists in your NocoDB instance

### Data not syncing
- Check browser console for errors
- Verify the Google Sheets URL is accessible
- Ensure NocoDB table columns match the expected structure

