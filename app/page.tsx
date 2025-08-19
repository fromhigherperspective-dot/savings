"use client"

import { useState } from "react"
import * as React from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts"
import {
  Plus,
  Target,
  TrendingUp,
  Wallet,
  ArrowUpRight,
  ArrowDownRight,
  Users,
  X,
  Filter,
  AlertTriangle,
} from "lucide-react"

interface Transaction {
  id: string
  amount: number
  type: "income" | "savings" | "withdrawal"
  category?: string
  reason?: string
  user: "Nuone" | "Kate"
  date: Date
}

export default function BudgetApp() {
  const [selectedUser, setSelectedUser] = useState<"Nuone" | "Kate">("Nuone")
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [savingsGoal, setSavingsGoal] = useState(150000)
  const [showAddModal, setShowAddModal] = useState(false)
  const [showWithdrawModal, setShowWithdrawModal] = useState(false)

  const [showFilters, setShowFilters] = useState(false)
  const [filterType, setFilterType] = useState<"all" | "withdrawal" | "savings" | "income">("all")
  const [filterMonth, setFilterMonth] = useState<string>("all")

  // Form states
  const [amount, setAmount] = useState("")
  const [category, setCategory] = useState("")
  const [reason, setReason] = useState("")
  const [transactionType, setTransactionType] = useState<"income" | "savings">("income")

  // Calculate totals (including both income and savings as positive)
  const userTotals = {
    Nuone: transactions
      .filter((t) => t.user === "Nuone")
      .reduce((sum, t) => sum + (t.type === "withdrawal" ? -t.amount : t.amount), 0),
    Kate: transactions
      .filter((t) => t.user === "Kate")
      .reduce((sum, t) => sum + (t.type === "withdrawal" ? -t.amount : t.amount), 0),
  }

  const savingsTotals = {
    Nuone: transactions.filter((t) => t.user === "Nuone" && t.type === "savings").reduce((sum, t) => sum + t.amount, 0),
    Kate: transactions.filter((t) => t.user === "Kate" && t.type === "savings").reduce((sum, t) => sum + t.amount, 0),
  }

  const grandTotal = userTotals.Nuone + userTotals.Kate
  const savingsProgress = Math.min((grandTotal / savingsGoal) * 100, 100)
  const isLackingBehind = savingsProgress < 50 // Consider lacking if less than 50% of goal

  const addTransaction = async () => {
    if (!amount) return

    const newTransaction: Transaction = {
      id: Date.now().toString(),
      amount: Number.parseFloat(amount),
      type: transactionType,
      category,
      user: selectedUser,
      date: new Date(),
    }

    try {
      const response = await fetch('/api/budget-data', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ type: 'addTransaction', transaction: newTransaction }),
      })

      if (response.ok) {
        const data = await response.json()
        setTransactions(data.transactions.map((t: any) => ({
          ...t,
          date: new Date(t.date)
        })))
        setSavingsGoal(data.goal)
      }
    } catch (error) {
      console.error('Error adding transaction:', error)
    }

    setAmount("")
    setCategory("")
    setShowAddModal(false)
  }

  const addWithdrawal = async () => {
    if (!amount || !reason) return

    const newTransaction: Transaction = {
      id: Date.now().toString(),
      amount: Number.parseFloat(amount),
      type: "withdrawal",
      reason,
      user: selectedUser,
      date: new Date(),
    }

    try {
      const response = await fetch('/api/budget-data', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ type: 'addTransaction', transaction: newTransaction }),
      })

      if (response.ok) {
        const data = await response.json()
        setTransactions(data.transactions.map((t: any) => ({
          ...t,
          date: new Date(t.date)
        })))
        setSavingsGoal(data.goal)
      }
    } catch (error) {
      console.error('Error adding withdrawal:', error)
    }

    setAmount("")
    setReason("")
    setShowWithdrawModal(false)
  }

  // Load data from server on component mount
  React.useEffect(() => {
    const loadData = async () => {
      try {
        const response = await fetch('/api/budget-data')
        if (response.ok) {
          const data = await response.json()
          setTransactions(data.transactions.map((t: any) => ({
            ...t,
            date: new Date(t.date)
          })) || [])
          setSavingsGoal(data.goal || 150000)
        }
      } catch (error) {
        console.error('Error loading data:', error)
      }
    }
    loadData()
  }, [])

  const getFilteredTransactions = () => {
    let filtered = transactions

    if (filterType !== "all") {
      filtered = filtered.filter((t) => t.type === filterType)
    }

    if (filterMonth !== "all") {
      const month = Number.parseInt(filterMonth)
      filtered = filtered.filter((t) => t.date.getMonth() === month)
    }

    return filtered
  }

  const pieData = [
    { name: "Progress", value: Math.min(savingsProgress, 100), color: "#d946ef" },
    { name: "Remaining", value: Math.max(100 - savingsProgress, 0), color: "rgba(255,255,255,0.2)" },
  ]

  const currentUserBalance = userTotals[selectedUser]

  return (
    <div className="min-h-screen p-3">
      <div className="max-w-sm mx-auto space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="text-left">
            <h1 className="text-2xl font-bold text-white">Budget Tracker</h1>
            <p className="text-white/80 text-sm">Financial management</p>
          </div>

          {/* User toggle - made smaller */}
          <div className="glass p-1 rounded-full">
            <div className="flex">
              <Button
                variant={selectedUser === "Nuone" ? "default" : "ghost"}
                size="sm"
                className={`rounded-full w-6 h-6 p-0 text-xs transition-all duration-300 ${
                  selectedUser === "Nuone"
                    ? "bg-primary text-primary-foreground shadow-lg"
                    : "text-white/80 hover:text-white"
                }`}
                onClick={() => setSelectedUser("Nuone")}
              >
                N
              </Button>
              <Button
                variant={selectedUser === "Kate" ? "default" : "ghost"}
                size="sm"
                className={`rounded-full w-6 h-6 p-0 text-xs transition-all duration-300 ${
                  selectedUser === "Kate"
                    ? "bg-primary text-primary-foreground shadow-lg"
                    : "text-white/80 hover:text-white"
                }`}
                onClick={() => setSelectedUser("Kate")}
              >
                K
              </Button>
            </div>
          </div>
        </div>

        {/* Pie Chart */}
        <Card className="glass-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-white text-lg flex items-center justify-between">
              Savings Goal Progress
              {isLackingBehind && (
                <div className="flex items-center text-yellow-400">
                  <AlertTriangle className="h-4 w-4 mr-1" />
                  <span className="text-xs">Behind</span>
                </div>
              )}
              {selectedUser === "Nuone" && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={async () => {
                    const newGoal = prompt("Enter new savings goal (AED):", savingsGoal.toString())
                    if (newGoal) {
                      try {
                        const response = await fetch('/api/budget-data', {
                          method: 'POST',
                          headers: {
                            'Content-Type': 'application/json',
                          },
                          body: JSON.stringify({ type: 'updateGoal', goal: Number.parseInt(newGoal) }),
                        })

                        if (response.ok) {
                          const data = await response.json()
                          setSavingsGoal(data.goal)
                        }
                      } catch (error) {
                        console.error('Error updating goal:', error)
                      }
                    }
                  }}
                  className="text-white/60 hover:text-white text-xs"
                >
                  Edit
                </Button>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="h-32">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} cx="50%" cy="50%" innerRadius={30} outerRadius={60} dataKey="value">
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="text-center mt-2">
              <p className="text-white/60 text-xs">Goal: {savingsGoal.toLocaleString()} AED</p>
              <p className="text-white font-semibold text-sm">Current: {grandTotal.toLocaleString()} AED</p>
            </div>
          </CardContent>
        </Card>

        {/* Cards */}
        <div className="grid grid-cols-2 gap-3">
          <Card className="glass-card">
            <CardContent className="p-3">
              <div className="flex flex-col items-center space-y-2">
                <div className="p-2 rounded-full bg-primary/20">
                  <Wallet className="h-4 w-4 text-primary" />
                </div>
                <div className="text-center">
                  <p className="text-white/60 text-xs">{selectedUser}</p>
                  <p className="text-lg font-bold text-white">{currentUserBalance.toLocaleString()}</p>
                  <p className="text-white/40 text-xs">AED</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardContent className="p-3">
              <div className="flex flex-col items-center space-y-2">
                <div className="p-2 rounded-full bg-secondary/20">
                  <TrendingUp className="h-4 w-4 text-secondary" />
                </div>
                <div className="text-center">
                  <p className="text-white/60 text-xs">Grand Total</p>
                  <p className="text-lg font-bold text-white">{grandTotal.toLocaleString()}</p>
                  <p className="text-white/40 text-xs">AED</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardContent className="p-3">
              <div className="flex flex-col items-center space-y-2">
                <div className="p-2 rounded-full bg-accent/20">
                  <Users className="h-4 w-4 text-accent" />
                </div>
                <div className="text-center">
                  <p className="text-white/60 text-xs">Kate's Balance</p>
                  <p className="text-lg font-bold text-white">{userTotals.Kate.toLocaleString()}</p>
                  <p className="text-white/40 text-xs">AED</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardContent className="p-3">
              <div className="flex flex-col items-center space-y-2">
                <div className="p-2 rounded-full bg-primary/20">
                  <Target className="h-4 w-4 text-primary" />
                </div>
                <div className="text-center">
                  <p className="text-white/60 text-xs">Goal Progress</p>
                  <p className="text-lg font-bold text-white">{Math.round(savingsProgress)}%</p>
                  <p className="text-white/40 text-xs">Complete</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <Button
            onClick={() => setShowAddModal(true)}
            className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground py-3 text-sm font-semibold rounded-xl transition-all duration-300 hover:scale-105"
          >
            <Plus className="mr-1 h-4 w-4" />
            Add Money
          </Button>
          <Button
            onClick={() => setShowWithdrawModal(true)}
            variant="secondary"
            className="flex-1 bg-secondary hover:bg-secondary/90 text-secondary-foreground py-3 text-sm font-semibold rounded-xl transition-all duration-300 hover:scale-105"
          >
            <ArrowDownRight className="mr-1 h-4 w-4" />
            Withdraw
          </Button>
        </div>

        {transactions.length > 0 && (
          <Button
            onClick={() => setShowFilters(!showFilters)}
            variant="outline"
            className="w-full glass-card border-white/20 text-white hover:bg-white/10"
          >
            <Filter className="mr-2 h-4 w-4" />
            Filter Transactions
          </Button>
        )}

        {showFilters && (
          <Card className="glass-card">
            <CardContent className="p-3 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-white/80 text-xs">Type</Label>
                  <Select value={filterType} onValueChange={(value: any) => setFilterType(value)}>
                    <SelectTrigger className="glass-input text-white text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All</SelectItem>
                      <SelectItem value="withdrawal">Withdrawals</SelectItem>
                      <SelectItem value="savings">Savings</SelectItem>
                      <SelectItem value="income">Income</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-white/80 text-xs">Month</Label>
                  <Select value={filterMonth} onValueChange={setFilterMonth}>
                    <SelectTrigger className="glass-input text-white text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All</SelectItem>
                      <SelectItem value="0">January</SelectItem>
                      <SelectItem value="1">February</SelectItem>
                      <SelectItem value="2">March</SelectItem>
                      <SelectItem value="3">April</SelectItem>
                      <SelectItem value="4">May</SelectItem>
                      <SelectItem value="5">June</SelectItem>
                      <SelectItem value="6">July</SelectItem>
                      <SelectItem value="7">August</SelectItem>
                      <SelectItem value="8">September</SelectItem>
                      <SelectItem value="9">October</SelectItem>
                      <SelectItem value="10">November</SelectItem>
                      <SelectItem value="11">December</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Recent Transactions */}
        {transactions.length > 0 && (
          <Card className="glass-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-white text-lg">
                {filterType === "all"
                  ? "Recent Transactions"
                  : `${filterType.charAt(0).toUpperCase() + filterType.slice(1)} Transactions`}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {getFilteredTransactions()
                  .slice(-5)
                  .reverse()
                  .map((transaction) => (
                    <div key={transaction.id} className="flex items-center justify-between p-3 glass rounded-lg">
                      <div className="flex items-center space-x-2">
                        <div
                          className={`p-1 rounded-full ${
                            transaction.type === "withdrawal" ? "bg-destructive/20" : "bg-primary/20"
                          }`}
                        >
                          {transaction.type === "withdrawal" ? (
                            <ArrowDownRight className="h-3 w-3 text-destructive" />
                          ) : (
                            <ArrowUpRight className="h-3 w-3 text-primary" />
                          )}
                        </div>
                        <div>
                          <p className="text-white font-medium text-sm">
                            {transaction.category || transaction.reason || transaction.type}
                          </p>
                          <p className="text-white/60 text-xs">
                            {transaction.user} • {transaction.date.toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <p
                        className={`font-semibold text-sm ${
                          transaction.type === "withdrawal" ? "text-destructive" : "text-primary"
                        }`}
                      >
                        {transaction.type === "withdrawal" ? "-" : "+"}
                        {transaction.amount.toLocaleString()}
                      </p>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <Card className="glass-card w-full max-w-sm">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-white text-lg">Add Income/Savings</CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowAddModal(false)}
                  className="text-white/60 hover:text-white p-1"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-3">
                <div>
                  <Label htmlFor="amount" className="text-white/80 text-sm">
                    Amount (AED)
                  </Label>
                  <div className="mt-1">
                    <Input
                      id="amount"
                      type="number"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="glass-input text-white"
                      placeholder="Enter amount"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="type" className="text-white/80 text-sm">
                    Type
                  </Label>
                  <div className="mt-1">
                    <Select
                      value={transactionType}
                      onValueChange={(value: "income" | "savings") => setTransactionType(value)}
                    >
                      <SelectTrigger className="glass-input text-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="income">Income</SelectItem>
                        <SelectItem value="savings">Savings</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <Label htmlFor="category" className="text-white/80 text-sm">
                    Category (Optional)
                  </Label>
                  <div className="mt-1">
                    <Input
                      id="category"
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="glass-input text-white"
                      placeholder="e.g., Salary, Freelance"
                    />
                  </div>
                </div>
              </div>
              <Button onClick={addTransaction} className="w-full bg-primary hover:bg-primary/90">
                Add Transaction
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {showWithdrawModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <Card className="glass-card w-full max-w-sm">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-white text-lg">Make Withdrawal</CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowWithdrawModal(false)}
                  className="text-white/60 hover:text-white p-1"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-3">
                <div>
                  <Label htmlFor="withdraw-amount" className="text-white/80 text-sm">
                    Amount (AED)
                  </Label>
                  <div className="mt-1">
                    <Input
                      id="withdraw-amount"
                      type="number"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      className="glass-input text-white"
                      placeholder="Enter amount"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="reason" className="text-white/80 text-sm">
                    Reason
                  </Label>
                  <div className="mt-1">
                    <Input
                      id="reason"
                      value={reason}
                      onChange={(e) => setReason(e.target.value)}
                      className="glass-input text-white"
                      placeholder="e.g., Groceries, Bills"
                    />
                  </div>
                </div>
              </div>
              <Button onClick={addWithdrawal} className="w-full bg-secondary hover:bg-secondary/90">
                Make Withdrawal
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
