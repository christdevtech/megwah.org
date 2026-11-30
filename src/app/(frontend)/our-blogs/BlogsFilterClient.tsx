'use client'

import React, { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import type { Category, Post } from '@/payload-types'
import { PostCard } from '@/components/megwah/PostCard'
import { Input } from '@/components/ui/input'
import { cn } from '@/utilities/ui'

interface Props {
  posts: Post[]
  categories: Category[]
}

export const BlogsFilterClient: React.FC<Props> = ({ posts, categories }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL')
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    return posts.filter((post) => {
      const catMatch =
        selectedCategory === 'ALL' ||
        (post.categories || []).some((c) =>
          typeof c === 'object' ? c.slug === selectedCategory : false,
        )
      const q = query.trim().toLowerCase()
      const textMatch =
        !q ||
        post.title.toLowerCase().includes(q) ||
        (post.excerpt || '').toLowerCase().includes(q)
      return catMatch && textMatch
    })
  }, [posts, selectedCategory, query])

  return (
    <div>
      <div className="mb-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory('ALL')}
            className={cn(
              'rounded-full px-4 py-2 text-xs font-bold transition-all cursor-pointer',
              selectedCategory === 'ALL'
                ? 'bg-canopy-800 text-white shadow-sm'
                : 'bg-earth-100 text-foreground hover:bg-earth-200 dark:bg-card',
            )}
          >
            All Stories ({posts.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.slug || 'ALL')}
              className={cn(
                'rounded-full px-4 py-2 text-xs font-bold transition-all cursor-pointer',
                selectedCategory === cat.slug
                  ? 'bg-canopy-800 text-white shadow-sm'
                  : 'bg-earth-100 text-foreground hover:bg-earth-200 dark:bg-card',
              )}
            >
              {cat.title}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search articles..."
            className="pl-10 rounded-full"
          />
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-border bg-card p-12 text-center text-muted-foreground">
          No stories found matching your search. Check back soon or run the content seed from the
          CMS dashboard.
        </div>
      )}
    </div>
  )
}
