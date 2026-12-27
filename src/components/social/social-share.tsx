"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Share2, Twitter, Linkedin, Link2, Check, MessageCircle } from "lucide-react"
import { cn } from "@/lib/utils"

interface SocialShareProps {
  title: string
  url: string
  description?: string
  className?: string
}

// Compact version for floating or inline use
export function CompactSocialShare({ title, url, className }: SocialShareProps) {
  const [copied, setCopied] = useState(false)

  const shareTagline = '@BuildOnErgo $ERG'
  const twitterText = `${title}\n${url} ${shareTagline}`
  const telegramText = `${title} ${shareTagline}`

  const shareLinks = [
    {
      name: "Twitter",
      icon: Twitter,
      url: `https://twitter.com/intent/tweet?text=${encodeURIComponent(twitterText)}`,
      color: "text-blue-400 hover:text-blue-300"
    },
    {
      name: "LinkedIn",
      icon: Linkedin, 
      url: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
      color: "text-blue-300 hover:text-blue-200"
    },
    {
      name: "Telegram",
      icon: MessageCircle,
      url: `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(telegramText)}`,
      color: "text-cyan-400 hover:text-cyan-300"
    },
    {
      name: "Reddit",
      icon: Share2,
      url: `https://www.reddit.com/submit?url=${encodeURIComponent(url)}&title=${encodeURIComponent(title)}`,
      color: "text-red-400 hover:text-red-300"
    }
  ]

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy URL:', err)
    }
  }

  const handleShare = (shareUrl: string) => {
    window.open(shareUrl, '_blank', 'noopener,noreferrer,width=600,height=400')
  }

  return (
    <div className={cn("flex items-center gap-3", className)}>
      
      {shareLinks.map((social) => (
        <Button
          key={social.name}
          variant="ghost"
          size="sm"
          className={cn("h-10 w-10 p-0", social.color)}
          onClick={() => handleShare(social.url)}
          aria-label={`Share on ${social.name}`}
        >
          <social.icon className="w-4 h-4" aria-hidden="true" />
        </Button>
      ))}
      
      <Button
        variant="ghost"
        size="sm"
        className="h-10 w-10 p-0 text-orange-400 hover:text-orange-300"
        onClick={copyToClipboard}
        aria-label={copied ? "Link copied" : "Copy link to clipboard"}
      >
        {copied ? (
          <Check className="w-4 h-4" aria-hidden="true" />
        ) : (
          <Link2 className="w-4 h-4" aria-hidden="true" />
        )}
      </Button>
    </div>
  )
}
