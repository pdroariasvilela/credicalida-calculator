"use client";

import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { InfoIcon } from "lucide-react";

interface LoanCalculation {
  monthlyPayment: number;
  totalInterest: number;
  totalAmount: number;
  amortizationSchedule: Array<{
    month: number;
    initialBalance: number;
    fixedPayment: number;
    interest: number;
    principal: number;
    finalBalance: number;
  }>;
  earlyPayoffSavings: {
    newTerm: number;
    totalSavings: number;
  };
}

export default function LoanCalculatorPage() {
  const [productPrice, setProductPrice] = useState<string>("");
  const [downPayment, setDownPayment] = useState<string>("");
  const [loanTerm, setLoanTerm] = useState<string>("12");
  const [interestRate, setInterestRate] = useState<string>("3.68");
  const [amortizationAmount, setAmortizationAmount] = useState<string>("");
  const [amortizationFrequency, setAmortizationFrequency] =
    useState<string>("1");
  const [calculation, setCalculation] = useState<LoanCalculation | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);

  // Función de cálculo de cuota mensual verificada por Gemini
  const calculateMonthlyPayment = (
    loanAmount: number,
    termInMonths: number,
    monthlyInterestRate: number
  ) => {
    // Convertir la tasa porcentual a su valor decimal
    const rate = monthlyInterestRate / 100;

    // Manejar el caso de un préstamo sin interés
    if (rate === 0) {
      return loanAmount / termInMonths;
    }

    // Fórmula de amortización
    const payment =
      (loanAmount * (rate * Math.pow(1 + rate, termInMonths))) /
      (Math.pow(1 + rate, termInMonths) - 1);

    return payment;
  };

  const calculateLoan = async () => {
    setIsCalculating(true);

    const price = Number.parseFloat(productPrice) || 0;
    const down = Number.parseFloat(downPayment) || 0;
    const term = Number.parseInt(loanTerm) || 1;
    const rate = Number.parseFloat(interestRate) || 0;
    const amortAmount = Number.parseFloat(amortizationAmount) || 0;
    const amortFreq = Number.parseInt(amortizationFrequency) || 1;

    const loanAmount = price - down;

    // Validaciones
    if (loanAmount <= 0) {
      setCalculation(null);
      setIsCalculating(false);
      return;
    }

    if (amortFreq > term) {
      alert(
        `La frecuencia de amortización (${amortFreq}) no puede ser mayor al plazo del crédito (${term} meses)`
      );
      setIsCalculating(false);
      return;
    }

    if (amortAmount < 0) {
      alert("El monto de amortización no puede ser negativo");
      setIsCalculating(false);
      return;
    }

    // Calcular cuota mensual usando la función verificada
    const monthlyPayment = calculateMonthlyPayment(loanAmount, term, rate);

    // Generar tabla de amortización con amortizaciones adicionales
    const schedule = [];
    let balance = loanAmount;
    let totalInterestPaid = 0;
    let totalAmortizations = 0;

    for (let month = 1; month <= term; month++) {
      const interestPayment = balance * (rate / 100);
      let principalPayment = monthlyPayment - interestPayment;
      let extraAmortization = 0;

      // Aplicar amortización adicional si corresponde (cada X meses)
      if (
        amortAmount > 0 &&
        (month === amortFreq ||
          (month > amortFreq && (month - amortFreq) % amortFreq === 0))
      ) {
        extraAmortization = Math.min(amortAmount, balance - principalPayment);
        totalAmortizations += extraAmortization;
      }

      const totalPrincipalPayment = principalPayment + extraAmortization;
      const newBalance = balance - totalPrincipalPayment;

      schedule.push({
        month,
        initialBalance: balance,
        fixedPayment: monthlyPayment + extraAmortization,
        interest: interestPayment,
        principal: totalPrincipalPayment,
        finalBalance: Math.max(0, newBalance),
      });

      totalInterestPaid += interestPayment;
      balance = newBalance;

      // Si el saldo se paga completamente antes del plazo
      if (balance <= 0) {
        break;
      }
    }

    const totalAmount = totalInterestPaid + loanAmount;
    const totalInterest = totalInterestPaid;

    // Calcular ahorros por amortización
    const standardTotal = monthlyPayment * term;
    const actualTotal = totalAmount;
    const savings = standardTotal - actualTotal;

    setCalculation({
      monthlyPayment,
      totalInterest,
      totalAmount,
      amortizationSchedule: schedule,
      earlyPayoffSavings: {
        newTerm: schedule.length,
        totalSavings: savings,
      },
    });

    setIsCalculating(false);
  };

  const resetCalculator = () => {
    setProductPrice("");
    setDownPayment("");
    setLoanTerm("12");
    setInterestRate("3.68");
    setAmortizationAmount("");
    setAmortizationFrequency("1");
    setCalculation(null);
  };

  // Quitamos el cálculo automático - solo se calcula al presionar el botón

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("es-PE", {
      style: "currency",
      currency: "PEN",
      minimumFractionDigits: 2,
    }).format(amount);
  };

  return (
    <TooltipProvider>
      <main className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-800 p-4 md:p-6">
        <div className="mx-auto max-w-7xl space-y-6">
          {/* Header */}
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-bold text-white">
              Calculadora CrediCálidda - Financiamiento Moto
            </h1>
            <p className="text-blue-200">
              Simula tu crédito y conoce todos los detalles de tu financiamiento
            </p>
          </div>

          {/* Main Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Column 1: Simulation Panel */}
            <Card className="h-fit bg-white/95 backdrop-blur-sm shadow-xl">
              <CardHeader>
                <CardTitle>Panel de Simulación</CardTitle>
                <CardDescription>
                  Ingresa los datos para calcular tu crédito.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="product-price">
                    Precio del Producto (S/)
                  </Label>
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
                    <Label htmlFor="interest-rate">
                      Tasa de Interés Mensual (%)
                    </Label>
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
                    placeholder="3.68"
                    value={interestRate}
                    onChange={(e) => setInterestRate(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Label htmlFor="amortization-amount">
                      Monto de Amortización (S/)
                    </Label>
                    <Tooltip>
                      <TooltipTrigger>
                        <InfoIcon className="h-4 w-4 text-muted-foreground" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>
                          Monto adicional que pagarás para reducir el capital
                        </p>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                  <Input
                    id="amortization-amount"
                    type="number"
                    placeholder="100"
                    value={amortizationAmount}
                    onChange={(e) => setAmortizationAmount(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Label htmlFor="amortization-frequency">
                      Cada cuántos meses amortizar
                    </Label>
                    <Tooltip>
                      <TooltipTrigger>
                        <InfoIcon className="h-4 w-4 text-muted-foreground" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>
                          Frecuencia de las amortizaciones (ej: cada 1, 2, 3
                          meses)
                        </p>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                  <Input
                    id="amortization-frequency"
                    type="number"
                    min="1"
                    placeholder="1"
                    value={amortizationFrequency}
                    onChange={(e) => setAmortizationFrequency(e.target.value)}
                  />
                </div>
              </CardContent>
              <CardFooter className="flex gap-2">
                <Button
                  onClick={calculateLoan}
                  disabled={isCalculating}
                  className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 shadow-lg"
                >
                  {isCalculating ? "Calculando..." : "Calcular y Simular"}
                </Button>
                <Button
                  onClick={resetCalculator}
                  variant="outline"
                  className="px-4"
                >
                  Resetear
                </Button>
              </CardFooter>
            </Card>

            {/* Column 2: Results Dashboard */}
            <Card className="bg-white/95 backdrop-blur-sm shadow-xl">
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
                          <div className="text-sm text-blue-600 font-medium">
                            Cuota Mensual Base
                          </div>
                          <div className="text-3xl font-bold text-blue-700">
                            {formatCurrency(calculation.monthlyPayment)}
                          </div>
                          <div className="text-xs text-blue-500 mt-1">
                            Cuota fija sin amortizaciones adicionales
                          </div>
                        </CardContent>
                      </Card>

                      <Card className="bg-green-50 border-green-200">
                        <CardContent className="pt-4">
                          <div className="text-sm text-green-600 font-medium">
                            Monto a Financiar
                          </div>
                          <div className="text-2xl font-bold text-green-700">
                            {formatCurrency(
                              Number.parseFloat(productPrice) -
                                Number.parseFloat(downPayment)
                            )}
                          </div>
                          <div className="text-xs text-green-500 mt-1">
                            {formatCurrency(Number.parseFloat(productPrice))} -{" "}
                            {formatCurrency(Number.parseFloat(downPayment))}
                          </div>
                        </CardContent>
                      </Card>

                      <Card className="bg-red-50 border-red-200">
                        <CardContent className="pt-4">
                          <div className="text-sm text-red-600 font-medium">
                            Total de Intereses
                          </div>
                          <div className="text-2xl font-bold text-red-700">
                            {formatCurrency(calculation.totalInterest)}
                          </div>
                          <div className="text-xs text-red-500 mt-1">
                            Costo del financiamiento
                          </div>
                        </CardContent>
                      </Card>

                      <Card className="bg-gray-50 border-gray-200">
                        <CardContent className="pt-4">
                          <div className="text-sm text-gray-600 font-medium mb-2">
                            Total a Pagar
                          </div>
                          <div className="space-y-1">
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-600">Financiamiento:</span>
                              <span className="font-medium">{formatCurrency(calculation.totalAmount)}</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-600">Cuota Inicial:</span>
                              <span className="font-medium">{formatCurrency(Number.parseFloat(downPayment) || 0)}</span>
                            </div>
                            <div className="border-t pt-1 flex justify-between text-sm font-bold">
                              <span className="text-gray-800">Total Final:</span>
                              <span className="text-gray-900">{formatCurrency(calculation.totalAmount + (Number.parseFloat(downPayment) || 0))}</span>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </div>

                    {/* Savings Section */}
                    <Card className="bg-green-50 border-green-200">
                      <CardContent className="pt-4">
                        <div className="text-sm text-green-600 font-medium mb-2">
                          Impacto de las Amortizaciones
                        </div>
                        <div className="space-y-1">
                          <div className="text-sm text-green-700">
                            <span className="font-medium">Plazo Final:</span>{" "}
                            {calculation.earlyPayoffSavings.newTerm} meses
                          </div>
                          <div className="text-sm text-green-700">
                            <span className="font-medium">
                              Ahorro en Intereses:
                            </span>{" "}
                            {formatCurrency(
                              calculation.earlyPayoffSavings.totalSavings
                            )}
                          </div>
                          <div className="text-sm text-green-700">
                            <span className="font-medium">
                              Total Amortizado:
                            </span>{" "}
                            {formatCurrency(
                              Number.parseFloat(amortizationAmount) *
                                Math.floor(
                                  calculation.earlyPayoffSavings.newTerm /
                                    Number.parseInt(amortizationFrequency)
                                )
                            )}
                          </div>
                          <div className="text-sm text-green-700">
                            <span className="font-medium">Frecuencia:</span>{" "}
                            Cada {amortizationFrequency} mes(es)
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    Completa los datos y presiona "Calcular y Simular" para ver
                    los resultados
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Full-Width Amortization Table */}
          {calculation && (
            <Card className="bg-white/95 backdrop-blur-sm shadow-xl">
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
                      {calculation.amortizationSchedule.map((row) => (
                        <TableRow key={row.month}>
                          <TableCell className="font-medium">
                            {row.month}
                          </TableCell>
                          <TableCell>
                            {formatCurrency(row.initialBalance)}
                          </TableCell>
                          <TableCell>
                            {formatCurrency(row.fixedPayment)}
                          </TableCell>
                          <TableCell>{formatCurrency(row.interest)}</TableCell>
                          <TableCell>{formatCurrency(row.principal)}</TableCell>
                          <TableCell>
                            {formatCurrency(row.finalBalance)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </TooltipProvider>
  );
}
