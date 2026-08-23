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
import { leadStatuses, leadStatusLabels } from "@/lib/validations"

type CompanyOption = { id: string; name: string }
type Lead = {
  firstName: string
  lastName: string | null
  email: string | null
  phone: string | null
  status: string
  companyId: string
}

export function LeadForm({
  action,
  companies,
  lead,
  error,
}: {
  action: (formData: FormData) => void
  companies: CompanyOption[]
  lead?: Lead
  error?: string
}) {
  return (
    <Card className="max-w-xl">
      <CardHeader>
        <CardTitle>{lead ? "Edit lead" : "New lead"}</CardTitle>
      </CardHeader>
      <CardContent>
        {error && (
          <div className="mb-4 rounded-md border border-destructive/50 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error}
          </div>
        )}
        <form action={action} className="flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="firstName">First name</Label>
              <Input
                id="firstName"
                name="firstName"
                required
                defaultValue={lead?.firstName}
                placeholder="Peter"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="lastName">Last name</Label>
              <Input
                id="lastName"
                name="lastName"
                defaultValue={lead?.lastName ?? ""}
                placeholder="Gibbons"
              />
            </div>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              name="email"
              type="email"
              defaultValue={lead?.email ?? ""}
              placeholder="peter@initech.com"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="phone">Phone</Label>
            <Input
              id="phone"
              name="phone"
              defaultValue={lead?.phone ?? ""}
              placeholder="+1 555 0100"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="companyId">Company</Label>
              <LabeledSelect
                id="companyId"
                name="companyId"
                required
                defaultValue={lead?.companyId}
                placeholder="Select a company"
                options={companies.map((company) => ({
                  value: company.id,
                  label: company.name,
                }))}
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="status">Status</Label>
              <LabeledSelect
                id="status"
                name="status"
                required
                defaultValue={lead?.status ?? "NEW"}
                placeholder="Select a status"
                options={leadStatuses.map((status) => ({
                  value: status,
                  label: leadStatusLabels[status],
                }))}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="outline"
              nativeButton={false}
              render={<Link href="/dashboard/leads" />}
            >
              Cancel
            </Button>
            <Button type="submit">{lead ? "Save changes" : "Create lead"}</Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
