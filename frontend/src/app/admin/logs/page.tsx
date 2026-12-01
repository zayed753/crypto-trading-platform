'use client'

import { FileText, Activity } from 'lucide-react'

export default function LogsPage() {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold mb-1">Audit Logs</h1>
                <p className="text-dark-400">System activity and security events</p>
            </div>

            <div className="card">
                <div className="text-center py-12 text-dark-400">
                    <FileText className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p className="text-lg font-medium">Audit Logs</p>
                    <p className="text-sm">Coming soon - All system activities will be logged here</p>
                </div>
            </div>
        </div>
    )
}
