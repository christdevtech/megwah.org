'use client'

import React, { useState } from 'react'
import { Building2, Check, Copy, ExternalLink, Globe, ShieldCheck } from 'lucide-react'
import type { SiteSetting } from '@/payload-types'
import { cn } from '@/utilities/ui'

interface Props {
  siteSettings?: Partial<SiteSetting> | null
  showBankDetails?: boolean
  compact?: boolean
}

export const DonationExperience: React.FC<Props> = ({
  siteSettings,
  showBankDetails = true,
  compact = false,
}) => {
  const [copiedField, setCopiedField] = useState<string | null>(null)

  const embedUrl =
    siteSettings?.omprakashEmbedUrl || 'https://www.omprakash.org/global/meg-wah/donate/embed'
  const fiscalNote =
    siteSettings?.fiscalSponsorNote ||
    'Meg Wah is fiscally sponsored in the US by Omprakash, a registered 501(c)(3) nonprofit. Online gifts are US tax-deductible, with UK Gift Aid also supported.'

  const bank = {
    accountName: siteSettings?.bankTransfer?.accountName || 'MEG WAH',
    accountNumber: siteSettings?.bankTransfer?.accountNumber || '0220882629880201',
    bankNameAndBranch: siteSettings?.bankTransfer?.bankNameAndBranch || 'Ecobank, Buea branch',
    bankAddress: siteSettings?.bankTransfer?.bankAddress || 'Chief Street, Bomaka-Buea, Cameroon',
    iban: siteSettings?.bankTransfer?.iban || 'CM2110029260220882988020171',
    swiftCode: siteSettings?.bankTransfer?.swiftCode || 'ECOCCMCX',
  }

  const copyValue = async (key: string, val: string) => {
    try {
      await navigator.clipboard.writeText(val)
      setCopiedField(key)
      setTimeout(() => setCopiedField(null), 2000)
    } catch {
      // ignore clipboard errors
    }
  }

  const bankRows = [
    { key: 'accountName', label: 'Account Name', value: bank.accountName, copyable: true },
    { key: 'accountNumber', label: 'Account Number', value: bank.accountNumber, copyable: true },
    { key: 'iban', label: 'IBAN Code', value: bank.iban, copyable: true },
    { key: 'swiftCode', label: 'SWIFT / BIC Code', value: bank.swiftCode, copyable: true },
    { key: 'bankName', label: 'Bank & Branch', value: bank.bankNameAndBranch, copyable: false },
    { key: 'address', label: 'Beneficiary Address', value: bank.bankAddress, copyable: false },
  ]

  return (
    <div
      className={cn(
        'grid gap-8',
        showBankDetails && !compact ? 'lg:grid-cols-12 items-start' : 'grid-cols-1',
      )}
    >
      {/* Online Omprakash 501(c)(3) Widget */}
      <div
        className={cn(
          'rounded-2xl border border-border bg-card shadow-sm overflow-hidden',
          showBankDetails && !compact ? 'lg:col-span-7' : '',
        )}
      >
        <div className="bg-canopy-900 px-6 py-5 text-white flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-leaf-400/20 text-leaf-400">
              <ShieldCheck className="h-5 w-5" />
            </span>
            <div>
              <h3 className="font-bold text-base md:text-lg">
                Online Tax-Deductible Donation (USD / GBP / Global)
              </h3>
              <p className="text-xs text-white/75">
                Cards • PayPal • Apple/Google Pay • UK Gift Aid • DAF • Crypto
              </p>
            </div>
          </div>
          <a
            href="https://www.omprakash.org/global/meg-wah/donate"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-leaf-400 hover:underline"
          >
            Open in Full Window
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        <div className="px-6 py-4 bg-earth-50 dark:bg-card border-b border-border text-xs leading-relaxed text-muted-foreground flex items-start gap-2.5">
          <Globe className="h-4 w-4 text-leaf-600 shrink-0 mt-0.5" />
          <p>{fiscalNote}</p>
        </div>

        <div className="p-4 sm:p-6 bg-earth-50/60 dark:bg-canopy-950/50">
          <div className="rounded-xl border border-border bg-white p-3 sm:p-5 shadow-xs overflow-hidden">
            <iframe
              src={embedUrl}
              title="Donate to Meg Wah via Omprakash Fiscal Sponsorship"
              className="w-full min-h-[760px] border-0 rounded-lg"
              loading="lazy"
            />
          </div>
        </div>
      </div>

      {/* Direct Cameroon Bank / Wire Transfer Details */}
      {showBankDetails && (
        <div
          className={cn(
            'rounded-2xl border border-border bg-card p-6 md:p-7 shadow-sm',
            !compact ? 'lg:col-span-5 lg:sticky lg:top-28' : '',
          )}
        >
          <div className="flex items-center gap-3 mb-4">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-canopy-800/10 text-canopy-800 dark:bg-leaf-400/15 dark:text-leaf-400">
              <Building2 className="h-5 w-5" />
            </span>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-leaf-600 dark:text-leaf-400">
                Direct Wire / Local Transfer
              </span>
              <h3 className="text-lg font-extrabold text-card-foreground">
                Cameroon Bank Account Details
              </h3>
            </div>
          </div>

          <p className="text-sm text-muted-foreground mb-5 leading-relaxed">
            Prefer direct wire transfer in Cameroon or internationally? Use our official corporate
            account at Ecobank Buea below:
          </p>

          <dl className="divide-y divide-border rounded-xl border border-border bg-earth-50/70 dark:bg-background/50">
            {bankRows.map((row) => (
              <div
                key={row.key}
                className="flex items-center justify-between gap-3 px-4 py-3 text-sm"
              >
                <div className="min-w-0">
                  <dt className="text-xs font-medium text-muted-foreground">{row.label}</dt>
                  <dd className="font-mono font-semibold text-foreground break-all mt-0.5">
                    {row.value}
                  </dd>
                </div>
                {row.copyable && (
                  <button
                    type="button"
                    onClick={() => copyValue(row.key, row.value)}
                    aria-label={`Copy ${row.label}`}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-border bg-card px-2.5 py-1.5 text-xs font-semibold text-foreground hover:bg-accent transition-colors cursor-pointer"
                  >
                    {copiedField === row.key ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-leaf-600" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5 text-muted-foreground" />
                        Copy
                      </>
                    )}
                  </button>
                )}
              </div>
            ))}
          </dl>
        </div>
      )}
    </div>
  )
}
