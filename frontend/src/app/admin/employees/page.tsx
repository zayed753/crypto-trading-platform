'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
    Users,
    Plus,
    Search,
    Activity,
    UserCheck,
    X,
    Eye,
    Shield,
    Clock,
    RefreshCw
} from 'lucide-react'
import { useAuthStore } from '@/stores/auth.store'
import { usersApi, employeesApi } from '@/lib/api'

interface Employee {
    id: string
    email: string
    first_name: string
    last_name: string
    role: string
    status: string
    created_at: string
    clients_managed?: number
    last_active?: string
}

interface Activity {
    id: string
    action_type: string
    client_id: string
    action_details: any
    created_at: string
}

export default function EmployeesPage() {
    const { accessToken } = useAuthStore()
    const [employees, setEmployees] = useState<Employee[]>([])
    const [activities, setActivities] = useState<Activity[]>([])
    const [loading, setLoading] = useState(true)
    const [searchQuery, setSearchQuery] = useState('')
    const [showCreateModal, setShowCreateModal] = useState(false)
    const [showActivityModal, setShowActivityModal] = useState(false)
    const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null)

    const [createForm, setCreateForm] = useState({
        email: '', password: '', first_name: '', last_name: '', role: 'employee'
    })
    const [submitLoading, setSubmitLoading] = useState(false)
    const [error, setError] = useState('')

    useEffect(() => {
        fetchEmployees()
    }, [accessToken])

    const fetchEmployees = async () => {
        if (!accessToken) return
        try {
            const [employeesList, adminsList] = await Promise.all([
                usersApi.getAll(accessToken, { role: 'employee' }),
                usersApi.getAll(accessToken, { role: 'admin' }),
            ])
            setEmployees([...(employeesList || []), ...(adminsList || [])])
        } catch (error) {
            console.error('Failed to fetch employees:', error)
        } finally {
            setLoading(false)
        }
    }

    const fetchEmployeeActivity = async (employeeId: string) => {
        if (!accessToken) return
        try {
            const data = await employeesApi.getActivityLog(accessToken)
            setActivities(data.filter((a: { employee_id?: string }) => a.employee_id === employeeId))
        } catch (error) {
            console.error('Failed to fetch activity:', error)
        }
    }

    const handleCreateEmployee = async (e: React.FormEvent) => {
        e.preventDefault()
        setSubmitLoading(true)
        setError('')

        try {
            await usersApi.create(accessToken!, {
                email: createForm.email,
                password: createForm.password,
                first_name: createForm.first_name,
                last_name: createForm.last_name,
                role: createForm.role as 'employee' | 'admin',
            })

            setShowCreateModal(false)
            setCreateForm({ email: '', password: '', first_name: '', last_name: '', role: 'employee' })
            fetchEmployees()
        } catch (err: any) {
            setError(err.message)
        } finally {
            setSubmitLoading(false)
        }
    }

    const viewEmployeeActivity = async (employee: Employee) => {
        setSelectedEmployee(employee)
        await fetchEmployeeActivity(employee.id)
        setShowActivityModal(true)
    }

    const filteredEmployees = employees.filter(emp =>
        emp.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        emp.first_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        emp.last_name.toLowerCase().includes(searchQuery.toLowerCase())
    )

    const getRoleBadge = (role: string) => {
        const badges: Record<string, { color: string; label: string }> = {
            super_admin: { color: 'bg-red-500/20 text-red-400', label: 'Super Admin' },
            admin: { color: 'bg-blue-500/20 text-blue-400', label: 'Admin' },
            employee: { color: 'bg-green-500/20 text-green-400', label: 'Employee' },
        }
        return badges[role] || { color: 'bg-gray-500/20 text-gray-400', label: role }
    }

    const getActionLabel = (type: string) => {
        const labels: Record<string, string> = {
            register_client: 'Registered Client',
            trade: 'Executed Trade',
            adjust_funds: 'Adjusted Funds',
            chat: 'Chat Message',
            call: 'Phone Call',
            email: 'Sent Email',
        }
        return labels[type] || type
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-white">Employee Management</h1>
                    <p className="text-dark-400">Manage staff accounts and monitor activity</p>
                </div>
                <div className="flex gap-3">
                    <button onClick={fetchEmployees} className="btn btn-secondary">
                        <RefreshCw className="w-4 h-4" />
                    </button>
                    <button
                        onClick={() => setShowCreateModal(true)}
                        className="btn btn-primary flex items-center gap-2"
                    >
                        <Plus className="w-4 h-4" />
                        Add Employee
                    </button>
                </div>
            </div>

            {/* Search */}
            <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-dark-400" />
                <input
                    type="text"
                    placeholder="Search employees..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="input pl-12"
                />
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="card">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-primary-500/10 rounded-xl flex items-center justify-center">
                            <Users className="w-6 h-6 text-primary-400" />
                        </div>
                        <div>
                            <p className="text-dark-400 text-sm">Total Staff</p>
                            <p className="text-2xl font-bold text-white">{employees.length}</p>
                        </div>
                    </div>
                </div>
                <div className="card">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-green-500/10 rounded-xl flex items-center justify-center">
                            <UserCheck className="w-6 h-6 text-green-400" />
                        </div>
                        <div>
                            <p className="text-dark-400 text-sm">Employees</p>
                            <p className="text-2xl font-bold text-white">
                                {employees.filter(e => e.role === 'employee').length}
                            </p>
                        </div>
                    </div>
                </div>
                <div className="card">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center">
                            <Shield className="w-6 h-6 text-blue-400" />
                        </div>
                        <div>
                            <p className="text-dark-400 text-sm">Admins</p>
                            <p className="text-2xl font-bold text-white">
                                {employees.filter(e => e.role === 'admin').length}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Employees Table */}
            <div className="card">
                {loading ? (
                    <div className="flex justify-center py-12">
                        <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-dark-700">
                                    <th className="text-left py-3 px-4 text-dark-400 font-medium">Employee</th>
                                    <th className="text-left py-3 px-4 text-dark-400 font-medium">Role</th>
                                    <th className="text-left py-3 px-4 text-dark-400 font-medium">Status</th>
                                    <th className="text-left py-3 px-4 text-dark-400 font-medium">Joined</th>
                                    <th className="text-right py-3 px-4 text-dark-400 font-medium">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredEmployees.map((employee, index) => {
                                    const badge = getRoleBadge(employee.role)
                                    return (
                                        <motion.tr
                                            key={employee.id}
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            transition={{ delay: index * 0.05 }}
                                            className="border-b border-dark-700/50 hover:bg-dark-700/30"
                                        >
                                            <td className="py-4 px-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 bg-primary-500/20 rounded-full flex items-center justify-center text-primary-400 font-semibold">
                                                        {employee.first_name[0]}{employee.last_name[0]}
                                                    </div>
                                                    <div>
                                                        <p className="font-medium text-white">
                                                            {employee.first_name} {employee.last_name}
                                                        </p>
                                                        <p className="text-sm text-dark-400">{employee.email}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-4 px-4">
                                                <span className={`px-2 py-1 rounded-lg text-xs font-medium ${badge.color}`}>
                                                    {badge.label}
                                                </span>
                                            </td>
                                            <td className="py-4 px-4">
                                                <span className={`px-2 py-1 rounded-lg text-xs font-medium ${employee.status === 'active'
                                                        ? 'bg-green-500/20 text-green-400'
                                                        : 'bg-red-500/20 text-red-400'
                                                    }`}>
                                                    {employee.status}
                                                </span>
                                            </td>
                                            <td className="py-4 px-4 text-dark-300">
                                                {new Date(employee.created_at).toLocaleDateString()}
                                            </td>
                                            <td className="py-4 px-4">
                                                <div className="flex justify-end gap-2">
                                                    <button
                                                        onClick={() => viewEmployeeActivity(employee)}
                                                        className="p-2 hover:bg-primary-500/10 rounded-lg text-primary-400 transition-colors"
                                                        title="View Activity"
                                                    >
                                                        <Activity className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </motion.tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Create Employee Modal */}
            {showCreateModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="card w-full max-w-md"
                    >
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold text-white">Add New Employee</h2>
                            <button onClick={() => setShowCreateModal(false)} className="text-dark-400 hover:text-white">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        {error && (
                            <div className="bg-danger-500/10 border border-danger-500/30 text-danger-400 px-4 py-3 rounded-xl mb-4">
                                {error}
                            </div>
                        )}
                        <form onSubmit={handleCreateEmployee} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="label">First Name</label>
                                    <input
                                        type="text"
                                        className="input"
                                        value={createForm.first_name}
                                        onChange={(e) => setCreateForm({ ...createForm, first_name: e.target.value })}
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="label">Last Name</label>
                                    <input
                                        type="text"
                                        className="input"
                                        value={createForm.last_name}
                                        onChange={(e) => setCreateForm({ ...createForm, last_name: e.target.value })}
                                        required
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="label">Email</label>
                                <input
                                    type="email"
                                    className="input"
                                    value={createForm.email}
                                    onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
                                    required
                                />
                            </div>
                            <div>
                                <label className="label">Password</label>
                                <input
                                    type="password"
                                    className="input"
                                    value={createForm.password}
                                    onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
                                    required
                                    minLength={8}
                                />
                            </div>
                            <div>
                                <label className="label">Role</label>
                                <select
                                    className="input"
                                    value={createForm.role}
                                    onChange={(e) => setCreateForm({ ...createForm, role: e.target.value })}
                                >
                                    <option value="employee">Employee</option>
                                    <option value="admin">Admin</option>
                                </select>
                            </div>
                            <button
                                type="submit"
                                disabled={submitLoading}
                                className="btn btn-primary w-full"
                            >
                                {submitLoading ? 'Creating...' : 'Create Employee'}
                            </button>
                        </form>
                    </motion.div>
                </div>
            )}

            {/* Activity Modal */}
            {showActivityModal && selectedEmployee && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="card w-full max-w-2xl max-h-[80vh] overflow-y-auto"
                    >
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold text-white">
                                Activity Log - {selectedEmployee.first_name} {selectedEmployee.last_name}
                            </h2>
                            <button onClick={() => setShowActivityModal(false)} className="text-dark-400 hover:text-white">
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        {activities.length === 0 ? (
                            <div className="text-center py-8 text-dark-400">No activity recorded yet</div>
                        ) : (
                            <div className="space-y-3">
                                {activities.map((activity) => (
                                    <div
                                        key={activity.id}
                                        className="flex items-start gap-4 p-4 bg-dark-700/30 rounded-xl"
                                    >
                                        <div className="w-10 h-10 bg-primary-500/10 rounded-full flex items-center justify-center">
                                            <Activity className="w-5 h-5 text-primary-400" />
                                        </div>
                                        <div className="flex-1">
                                            <p className="font-medium text-white">{getActionLabel(activity.action_type)}</p>
                                            <p className="text-dark-400 text-sm mt-1">
                                                {JSON.stringify(activity.action_details).slice(0, 100)}...
                                            </p>
                                            <p className="text-dark-500 text-xs mt-2 flex items-center gap-1">
                                                <Clock className="w-3 h-3" />
                                                {new Date(activity.created_at).toLocaleString()}
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </motion.div>
                </div>
            )}
        </div>
    )
}
