import Link from "next/link"

import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { LabeledSelect } from "@/components/dashboard/labeled-select"
import {
  countries,
  countryLabels,
  investmentTypes,
  investmentTypeLabels,
  opportunityStatuses,
  opportunityStatusLabels,
  riskLevels,
  riskLevelLabels,
} from "@/lib/validations"

type CompanyOption = { id: string; name: string }
type InvestmentOpportunity = {
  title: string
  type: string
  country: string
  sector: string
  price: number
  estimatedReturnPct: number
  riskLevel: string
  location: string
  status: string
  companyId: string | null
}

export function InvestmentForm({
  action,
  companies,
  investment,
  error,
}: {
  action: (formData: FormData) => void
  companies: CompanyOption[]
  investment?: InvestmentOpportunity
  error?: string
}) {
  return (
    <Card className="max-w-xl">
      <CardHeader>
        <CardTitle>
          {investment ? "Edit investment opportunity" : "New investment / real estate"}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {error && (
          <div className="mb-4 rounded-md border border-destructive/50 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error}
          </div>
        )}
        <form action={action} className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="title">Başlık</Label>
            <Input
              id="title"
              name="title"
              required
              defaultValue={investment?.title}
              placeholder="Bayerische Maschinenbau - Distribütörlük Fırsatı"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="type">Yatırım Türü</Label>
              <LabeledSelect
                id="type"
                name="type"
                required
                defaultValue={investment?.type}
                placeholder="Tür seçin"
                options={investmentTypes.map((type) => ({
                  value: type,
                  label: investmentTypeLabels[type],
                }))}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="country">Ülke</Label>
              <LabeledSelect
                id="country"
                name="country"
                required
                defaultValue={investment?.country}
                placeholder="Ülke seçin"
                options={countries.map((country) => ({
                  value: country,
                  label: countryLabels[country],
                }))}
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="sector">Sektör</Label>
            <Input
              id="sector"
              name="sector"
              required
              defaultValue={investment?.sector}
              placeholder="Makine İmalatı"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="price">Fiyat</Label>
              <Input
                id="price"
                name="price"
                type="number"
                min="0"
                step="0.01"
                required
                defaultValue={investment?.price}
                placeholder="250000"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="estimatedReturnPct">
                Tahmini Kira/Getiri (%)
              </Label>
              <Input
                id="estimatedReturnPct"
                name="estimatedReturnPct"
                type="number"
                min="0"
                step="0.01"
                required
                defaultValue={investment?.estimatedReturnPct}
                placeholder="12.5"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="riskLevel">Risk Analizi</Label>
              <LabeledSelect
                id="riskLevel"
                name="riskLevel"
                required
                defaultValue={investment?.riskLevel}
                placeholder="Risk seviyesi seçin"
                options={riskLevels.map((risk) => ({
                  value: risk,
                  label: riskLevelLabels[risk],
                }))}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="status">Durum</Label>
              <LabeledSelect
                id="status"
                name="status"
                required
                defaultValue={investment?.status ?? "ACTIVE"}
                placeholder="Durum seçin"
                options={opportunityStatuses.map((status) => ({
                  value: status,
                  label: opportunityStatusLabels[status],
                }))}
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="location">Bölge / Lokasyon</Label>
            <Input
              id="location"
              name="location"
              required
              defaultValue={investment?.location}
              placeholder="Münih, Bavyera"
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="companyId">İlişkili Şirket (opsiyonel)</Label>
            <LabeledSelect
              id="companyId"
              name="companyId"
              defaultValue={investment?.companyId ?? "none"}
              placeholder="Şirket seçin"
              options={[
                { value: "none", label: "Şirket yok (bağımsız fırsat)" },
                ...companies.map((company) => ({
                  value: company.id,
                  label: company.name,
                })),
              ]}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href="/dashboard/investments" />}
            >
              Cancel
            </Button>
            <Button type="submit">
              {investment ? "Save changes" : "Create opportunity"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
