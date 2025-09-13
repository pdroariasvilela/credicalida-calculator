"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { InfoIcon } from "lucide-react"

interface LoanCalculation {
  monthlyPayment: number
  totalInterest: number
  totalAmount: number
  amortizationSchedule: Array<{
    month: number
    initialBalance: number
    fixedPayment: number
    interest: number
    principal: number
    finalBalance: number
  }>
  earlyPayoffSavings: {
    newTerm: number
    totalSavings: number
  }
}

export default function LoanCalculatorPage() {
  const [productPrice, setProductPrice] = useState<string>("6200")
  const [downPayment, setDownPayment] = useState<string>("1500")
  const [loanTerm, setLoanTerm] = useState<string>("12")
  const [interestRate, setInterestRate] = useState<string>("2.95")
  const [calculation, setCalculation] = useState<LoanCalculation | null>(null)

  const calculateLoan = () => {
    const price = Number.parseFloat(productPrice) || 0
    const down = Number.parseFloat(downPayment) || 0
    const term = Number.parseInt(loanTerm) || 1
    const rate = Number.parseFloat(interestRate) / 100 || 0

    const loanAmount = price - down
    const monthlyRate = rate
    const monthlyPayment =
      (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, term)) / (Math.pow(1 + monthlyRate, term) - 1)

    const totalAmount = monthlyPayment * term
    const totalInterest = totalAmount - loanAmount

    // Generate amortization schedule
    const schedule = []
    let balance = loanAmount

    for (let month = 1; month <= term; month++) {
      const interestPayment = balance * monthlyRate
      const principalPayment = monthlyPayment - interestPayment
      const newBalance = balance - principalPayment

      schedule.push({
        month,
        initialBalance: balance,
        fixedPayment: monthlyPayment,
        interest: interestPayment,
        principal: principalPayment,
        finalBalance: Math.max(0, newBalance),
      })

      balance = newBalance
    }

    // Calculate early payoff savings (assuming 10% extra payment)
    const extraPayment = monthlyPayment * 0.1
    const newMonthlyPayment = monthlyPayment + extraPayment
    let earlyBalance = loanAmount
    let earlyTerm = 0

    while (earlyBalance > 0 && earlyTerm < term) {
      earlyTerm++
      const earlyInterest = earlyBalance * monthlyRate
      const earlyPrincipal = Math.min(newMonthlyPayment - earlyInterest, earlyBalance)
      earlyBalance -= earlyPrincipal
    }

    const earlySavings = totalAmount - newMonthlyPayment * earlyTerm

    setCalculation({
      monthlyPayment,
      totalInterest,
      totalAmount,
      amortizationSchedule: schedule,
      earlyPayoffSavings: {
        newTerm: earlyTerm,
        totalSavings: earlySavings,
      },
    })
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("es-PE", {
      style: "currency",
      currency: "PEN",
      minimumFractionDigits: 2,
    }).format(amount)
  }

  return (
    <TooltipProvider>
      <main className="min-h-screen bg-muted/30 p-4 md:p-6">
        <div className="mx-auto max-w-7xl space-y-6">
          {/* Header */}
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-bold text-foreground">Calculadora de Créditos</h1>
            <p className="text-muted-foreground">Simula tu crédito y conoce todos los detalles de tu financiamiento</p>
          </div>

          {/* Main Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Column 1: Simulation Panel */}
            <Card className="h-fit">
              <CardHeader>
                <CardTitle>Panel de Simulación</CardTitle>
                <CardDescription>Ingresa los datos para calcular tu crédito.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="product-price">Precio del Producto (S/)</Label>
                  <Input
                    id="product-price"
                    type="number"
                    placeholder="6200"
                    value={productPrice}
                    onChange={(e) => setProductPrice(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="down-payment">Cuota Inicial (S/)</Label>
                  <Input
                    id="down-payment"
                    type="number"
                    placeholder="1500"
                    value={downPayment}
                    onChange={(e) => setDownPayment(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="loan-term">Plazo del Crédito (Meses)</Label>
                  <Input
                    id="loan-term"
                    type="number"
                    placeholder="12"
                    value={loanTerm}
                    onChange={(e) => setLoanTerm(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Label htmlFor="interest-rate">Tasa de Interés Mensual (%)</Label>
                    <Tooltip>
                      <TooltipTrigger>
                        <InfoIcon className="h-4 w-4 text-muted-foreground" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>Esta es la tasa de costo efectivo mensual (TEM)</p>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                  <Input
                    id="interest-rate"
                    type="number"
                    step="0.01"
                    placeholder="2.95"
                    value={interestRate}
                    onChange={(e) => setInterestRate(e.target.value)}
                  />
                </div>
              </CardContent>
              <CardFooter>
                <Button onClick={calculateLoan} className="w-full">
                  Calcular y Simular
                </Button>
              </CardFooter>
            </Card>

            {/* Column 2: Results Dashboard */}
            <Card>
              <CardHeader>
                <CardTitle>Resumen de tu Crédito</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {calculation ? (
                  <>
                    {/* Key Metrics */}
                    <div className="grid gap-4">
                      <Card className="bg-blue-50 border-blue-200">
                        <CardContent className="pt-4">
                          <div className="text-sm text-blue-600 font-medium">Pagarás Mensualmente</div>
                          <div className="text-3xl font-bold text-blue-700">
                            {formatCurrency(calculation.monthlyPayment)}
                          </div>
                        </CardContent>
                      </Card>

                      <Card className="bg-red-50 border-red-200">
                        <CardContent className="pt-4">
                          <div className="text-sm text-red-600 font-medium">Total de Intereses</div>
                          <div className="text-2xl font-bold text-red-700">
                            {formatCurrency(calculation.totalInterest)}
                          </div>
                        </CardContent>
                      </Card>

                      <Card className="bg-gray-50 border-gray-200">
                        <CardContent className="pt-4">
                          <div className="text-sm text-gray-600 font-medium">Monto Total Pagado</div>
                          <div className="text-2xl font-bold text-gray-700">
                            {formatCurrency(calculation.totalAmount)}
                          </div>
                        </CardContent>
                      </Card>
                    </div>

                    {/* Savings Section */}
                    <Card className="bg-green-50 border-green-200">
                      <CardContent className="pt-4">
                        <div className="text-sm text-green-600 font-medium mb-2">Ahorro por Amortización</div>
                        <div className="space-y-1">
                          <div className="text-sm text-green-700">
                            <span className="font-medium">Nuevo Plazo:</span> {calculation.earlyPayoffSavings.newTerm}{" "}
                            meses
                          </div>
                          <div className="text-sm text-green-700">
                            <span className="font-medium">Ahorro Total:</span>{" "}
                            {formatCurrency(calculation.earlyPayoffSavings.totalSavings)}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    Completa los datos y presiona "Calcular y Simular" para ver los resultados
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Full-Width Amortization Table */}
          {calculation && (
            <Card>
              <CardHeader>
                <CardTitle>Tabla de Amortización Detallada</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Mes</TableHead>
                        <TableHead>Saldo Inicial</TableHead>
                        <TableHead>Pago Fijo</TableHead>
                        <TableHead>Interés</TableHead>
                        <TableHead>Capital Pagado</TableHead>
                        <TableHead>Saldo Final</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {calculation.amortizationSchedule.slice(0, 4).map((row) => (
                        <TableRow key={row.month}>
                          <TableCell className="font-medium">{row.month}</TableCell>
                          <TableCell>{formatCurrency(row.initialBalance)}</TableCell>
                          <TableCell>{formatCurrency(row.fixedPayment)}</TableCell>
                          <TableCell>{formatCurrency(row.interest)}</TableCell>
                          <TableCell>{formatCurrency(row.principal)}</TableCell>
                          <TableCell>{formatCurrency(row.finalBalance)}</TableCell>
                        </TableRow>
                      ))}
                      {calculation.amortizationSchedule.length > 4 && (
                        <TableRow>
                          <TableCell colSpan={6} className="text-center text-muted-foreground">
                            ... y {calculation.amortizationSchedule.length - 4} filas más
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </TooltipProvider>
  )
}
