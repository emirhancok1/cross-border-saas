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
import { Textarea } from "@/components/ui/textarea"
import { LabeledSelect } from "@/components/dashboard/labeled-select"
import { countries, countryLabels } from "@/lib/validations"

type CompanyOption = { id: string; name: string }
type CompanyNeed = {
  title: string
  targetCountry: string
  sector: string
  budgetMin: number
  budgetMax: number
  details: string | null
  companyId: string
}

export function NeedForm({
  action,
  companies,
  need,
  error,
}: {
  action: (formData: FormData) => void
  companies: CompanyOption[]
  need?: CompanyNeed
  error?: string
}) {
  return (
    <Card className="max-w-xl">
      <CardHeader>
        <CardTitle>{need ? "Edit company need" : "New company need"}</CardTitle>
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
              defaultValue={need?.title}
              placeholder="Almanya'da Lojistik Depo Arayışı"
            />
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="companyId">Şirket</Label>
            <LabeledSelect
              id="companyId"
              name="companyId"
              required
              defaultValue={need?.companyId}
              placeholder="Şirket seçin"
              options={companies.map((company) => ({
                value: company.id,
                label: company.name,
              }))}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="targetCountry">Hedef Ülke</Label>
              <LabeledSelect
                id="targetCountry"
                name="targetCountry"
                required
                defaultValue={need?.targetCountry}
                placeholder="Ülke seçin"
                options={countries.map((country) => ({
                  value: country,
                  label: countryLabels[country],
                }))}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="sector">Sektör</Label>
              <Input
                id="sector"
                name="sector"
                required
                defaultValue={need?.sector}
                placeholder="Lojistik"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="budgetMin">Min. Bütçe</Label>
              <Input
                id="budgetMin"
                name="budgetMin"
                type="number"
                min="0"
                step="0.01"
                required
                defaultValue={need?.budgetMin}
                placeholder="50000"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="budgetMax">Maks. Bütçe</Label>
              <Input
                id="budgetMax"
                name="budgetMax"
                type="number"
                min="0"
                step="0.01"
                required
                defaultValue={need?.budgetMax}
                placeholder="150000"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Label htmlFor="details">Detaylar</Label>
            <Textarea
              id="details"
              name="details"
              defaultValue={need?.details ?? ""}
              placeholder="500-1000 m2 arası, otoyola yakın depo aranıyor."
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href="/dashboard/needs" />}
            >
              Cancel
            </Button>
            <Button type="submit">
              {need ? "Save changes" : "Create need"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
