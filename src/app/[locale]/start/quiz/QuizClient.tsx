"use client"

 

import { useTranslations } from "next-intl"
import { useState } from "react"
import { ChevronRight,ChevronLeft,RotateCcw,ArrowRight,Target,Brain,Rocket } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card,CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { Link } from "@/i18n/navigation"
import { QuizPageWrapper } from "@/components/quiz/quiz-page-wrapper"
import { Breadcrumbs } from "@/components/seo/breadcrumbs"
import { BackgroundWrapper } from "@/components/home/background-wrapper"
import { FinalCTASimple } from "@/components/home/final-cta-simple"

interface QuizQuestion {
  id: string
  question: string
  options: {
    text: string
    profiles: string[]
  }[]
}

interface Profile {
  id: string
  name: string
  title: string
  description: string
  icon: string
  color: string
  tools: {
    category: string
    items: { name: string; description: string; link: string }[]
  }[]
  nextSteps: { text: string; link: string }[]
  communityChannels: { name: string; link: string }[]
}

export default function QuizClient() {
  const t = useTranslations("start.quiz")

  const quizQuestions: QuizQuestion[] = [
    {
      id: "q1",
      question: t("questions.0.question"),
      options: [
        {
          text: t("questions.0.options.0.text"),
          profiles: ["investor", "defi"],
        },
        {
          text: t("questions.0.options.1.text"),
          profiles: ["developer"],
        },
        {
          text: t("questions.0.options.2.text"),
          profiles: ["miner"],
        },
        {
          text: t("questions.0.options.3.text"),
          profiles: ["nft"],
        },
        {
          text: t("questions.0.options.4.text"),
          profiles: ["defi"],
        },
        {
          text: t("questions.0.options.5.text"),
          profiles: ["privacy"],
        },
        {
          text: t("questions.0.options.6.text"),
          profiles: ["learner"],
        },
      ],
    },
    {
      id: "q2",
      question: t("questions.1.question"),
      options: [
        {
          text: t("questions.1.options.0.text"),
          profiles: ["developer", "miner", "privacy"],
        },
        {
          text: t("questions.1.options.1.text"),
          profiles: ["defi", "nft", "miner"],
        },
        {
          text: t("questions.1.options.2.text"),
          profiles: ["investor", "learner", "nft"],
        },
      ],
    },
    {
      id: "q3",
      question: t("questions.2.question"),
      options: [
        {
          text: t("questions.2.options.0.text"),
          profiles: ["investor", "defi"],
        },
        {
          text: t("questions.2.options.1.text"),
          profiles: ["developer"],
        },
        {
          text: t("questions.2.options.2.text"),
          profiles: ["miner"],
        },
        {
          text: t("questions.2.options.3.text"),
          profiles: ["nft"],
        },
        {
          text: t("questions.2.options.4.text"),
          profiles: ["learner", "developer"],
        },
        {
          text: t("questions.2.options.5.text"),
          profiles: ["privacy"],
        },
      ],
    },
    {
      id: "q4",
      question: t("questions.3.question"),
      options: [
        {
          text: t("questions.3.options.0.text"),
          profiles: ["investor"],
        },
        {
          text: t("questions.3.options.1.text"),
          profiles: ["defi"],
        },
        {
          text: t("questions.3.options.2.text"),
          profiles: ["defi", "developer"],
        },
        {
          text: t("questions.3.options.3.text"),
          profiles: ["learner", "nft", "miner"],
        },
      ],
    },
    {
      id: "q5",
      question: t("questions.4.question"),
      options: [
        {
          text: t("questions.4.options.0.text"),
          profiles: ["developer"],
        },
        {
          text: t("questions.4.options.1.text"),
          profiles: ["nft", "learner"],
        },
        {
          text: t("questions.4.options.2.text"),
          profiles: ["learner"],
        },
        {
          text: t("questions.4.options.3.text"),
          profiles: ["developer", "privacy"],
        },
        {
          text: t("questions.4.options.4.text"),
          profiles: ["miner"],
        },
      ],
    },
  ]

  const profiles: Record<string, Profile> = {
    developer: {
      id: "developer",
      name: t("profiles.developer.name"),
      title: t("profiles.developer.title"),
      description:
        t("profiles.developer.description"),
      icon: "💻",
      color: "from-primary to-orange-500",
      tools: [
        {
          category: t("profiles.developer.tools.0.category"),
          items: [
            { name: t("profiles.developer.tools.0.items.0.name"), description: t("profiles.developer.tools.0.items.0.description"), link: "/docs/developers" },
            { name: t("profiles.developer.tools.0.items.1.name"), description: t("profiles.developer.tools.0.items.1.description"), link: "/docs/developers/tutorials" },
            { name: t("profiles.developer.tools.0.items.2.name"), description: t("profiles.developer.tools.0.items.2.description"), link: "/docs/developers/tooling/playgrounds" },
          ],
        },
        {
          category: t("profiles.developer.tools.1.category"),
          items: [
            { name: t("profiles.developer.tools.1.items.0.name"), description: t("profiles.developer.tools.1.items.0.description"), link: "/docs/developers/tooling/frameworks/appkit" },
            { name: t("profiles.developer.tools.1.items.1.name"), description: t("profiles.developer.tools.1.items.1.description"), link: "/docs/developers/tooling/fleet" },
            {
              name: t("profiles.developer.tools.1.items.2.name"),
              description: t("profiles.developer.tools.1.items.2.description"),
              link: "/docs/developers/tooling/sigma-rust",
            },
          ],
        },
      ],
      nextSteps: [
        { text: t("profiles.developer.nextSteps.0.text"), link: "/docs/developers" },
        { text: t("profiles.developer.nextSteps.1.text"), link: "/docs/developers/tooling/playgrounds" },
        { text: t("profiles.developer.nextSteps.2.text"), link: "https://discord.gg/ergo-platform-668903786361651200" },
        { text: t("profiles.developer.nextSteps.3.text"), link: "/ecosystem/grants" },
      ],
      communityChannels: [
        { name: t("profiles.developer.communityChannels.0.name"), link: "https://discord.gg/ergo-platform-668903786361651200" },
        { name: t("profiles.developer.communityChannels.1.name"), link: "https://ergoforum.org" },
        { name: t("profiles.developer.communityChannels.2.name"), link: "https://github.com/ergoplatform" },
      ],
    },
    defi: {
      id: "defi",
      name: t("profiles.defi.name"),
      title: t("profiles.defi.title"),
      description:
        t("profiles.defi.description"),
      icon: "🏦",
      color: "from-primary to-amber-500",
      tools: [
        {
          category: t("profiles.defi.tools.0.category"),
          items: [
            { name: t("profiles.defi.tools.0.items.0.name"), description: t("profiles.defi.tools.0.items.0.description"), link: "/wallet" },
            { name: t("profiles.defi.tools.0.items.1.name"), description: t("profiles.defi.tools.0.items.1.description"), link: "/wallet" },
          ],
        },
        {
          category: t("profiles.defi.tools.1.category"),
          items: [
                        { name: t("profiles.defi.tools.1.items.1.name"), description: t("profiles.defi.tools.1.items.1.description"), link: "/ecosystem/sigmausd" },
            { name: t("profiles.defi.tools.1.items.2.name"), description: t("profiles.defi.tools.1.items.2.description"), link: "/ecosystem/duckpools" },
            { name: t("profiles.defi.tools.1.items.0.name"), description: t("profiles.defi.tools.1.items.0.description"), link: "/use/defi" },
          ],
        },
        {
          category: t("profiles.defi.tools.2.category"),
          items: [
            { name: t("profiles.defi.tools.2.items.0.name"), description: t("profiles.defi.tools.2.items.0.description"), link: "https://ergo.watch" },
            { name: t("profiles.defi.tools.2.items.1.name"), description: t("profiles.defi.tools.2.items.1.description"), link: "/ecosystem/ergo-explorer" },
          ],
        },
      ],
      nextSteps: [
        { text: t("profiles.defi.nextSteps.0.text"), link: "/wallet" },
        { text: t("profiles.defi.nextSteps.2.text"), link: "/ecosystem/sigmausd" },
        { text: t("profiles.defi.nextSteps.1.text"), link: "/use/defi" },
        { text: t("profiles.defi.nextSteps.3.text"), link: "https://discord.gg/ergo-platform-668903786361651200" },
      ],
      communityChannels: [
        { name: t("profiles.defi.communityChannels.0.name"), link: "https://discord.gg/ergo-platform-668903786361651200" },
        { name: t("profiles.defi.communityChannels.1.name"), link: "/start/community" },
        { name: t("profiles.defi.communityChannels.2.name"), link: "https://ergoforum.org" },
      ],
    },
    investor: {
      id: "investor",
      name: t("profiles.investor.name"),
      title: t("profiles.investor.title"),
      description: t("profiles.investor.description"),
      icon: "📈",
      color: "from-primary to-amber-500",
      tools: [
        {
          category: t("profiles.investor.tools.0.category"),
          items: [
            { name: t("profiles.investor.tools.0.items.0.name"), description: t("profiles.investor.tools.0.items.0.description"), link: "/wallet" },
            { name: t("profiles.investor.tools.0.items.1.name"), description: t("profiles.investor.tools.0.items.1.description"), link: "/use/get-erg" },
          ],
        },
        {
          category: t("profiles.investor.tools.1.category"),
          items: [
            { name: t("profiles.investor.tools.1.items.0.name"), description: t("profiles.investor.tools.1.items.0.description"), link: "/docs/introduction/research-whitepapers" },
            { name: t("profiles.investor.tools.1.items.1.name"), description: t("profiles.investor.tools.1.items.1.description"), link: "/ecosystem" },
            { name: t("profiles.investor.tools.1.items.2.name"), description: t("profiles.investor.tools.1.items.2.description"), link: "/ecosystem/stats" },
          ],
        },
      ],
      nextSteps: [
        { text: t("profiles.investor.nextSteps.1.text"), link: "/docs/introduction/research-whitepapers" },
        { text: t("profiles.investor.nextSteps.2.text"), link: "/ecosystem" },
        { text: t("profiles.investor.nextSteps.0.text"), link: "/technology/adaptive-emission" },
        { text: t("profiles.investor.nextSteps.3.text"), link: "https://discord.gg/ergo-platform-668903786361651200" },
      ],
      communityChannels: [
        { name: t("profiles.learner.communityChannels.0.name"), link: "https://discord.gg/ergo-platform-668903786361651200" },
        { name: t("profiles.investor.communityChannels.0.name"), link: "https://reddit.com/r/ergonauts" },
        { name: t("profiles.investor.communityChannels.1.name"), link: "https://t.me/ergoplatform" },
      ],
    },
    miner: {
      id: "miner",
      name: t("profiles.miner.name"),
      title: t("profiles.miner.title"),
      description:
        t("profiles.miner.description"),
      icon: "⛏️",
      color: "from-primary to-amber-600",
      tools: [
        {
          category: t("profiles.miner.tools.0.category"),
          items: [
            { name: t("profiles.miner.tools.0.items.0.name"), description: t("profiles.miner.tools.0.items.0.description"), link: "/miners" },
            { name: t("profiles.miner.tools.0.items.1.name"), description: t("profiles.miner.tools.0.items.1.description"), link: "/miners#pools" },
            { name: t("profiles.miner.tools.0.items.2.name"), description: t("profiles.miner.tools.0.items.2.description"), link: "/miners#calculator" },
          ],
        },
        {
          category: t("profiles.miner.tools.1.category"),
          items: [
            { name: t("profiles.miner.tools.1.items.0.name"), description: t("profiles.miner.tools.1.items.0.description"), link: "/miners#mining-guide" },
            { name: t("profiles.miner.tools.1.items.1.name"), description: t("profiles.miner.tools.1.items.1.description"), link: "/miners#mining-guide" },
          ],
        },
      ],
      nextSteps: [
        { text: t("profiles.miner.nextSteps.0.text"), link: "/technology/secure-pow" },
        { text: t("profiles.miner.nextSteps.1.text"), link: "/miners#pools" },
        { text: t("profiles.miner.nextSteps.2.text"), link: "/miners#calculator" },
        { text: t("profiles.miner.nextSteps.3.text"), link: "https://discord.gg/ergo-platform-668903786361651200" },
      ],
      communityChannels: [
        { name: t("profiles.miner.communityChannels.0.name"), link: "https://discord.gg/ergo-platform-668903786361651200" },
        { name: t("profiles.miner.communityChannels.1.name"), link: "/miners#pools" },
        { name: t("profiles.miner.communityChannels.2.name"), link: "https://ergoforum.org" },
      ],
    },
    nft: {
      id: "nft",
      name: t("profiles.nft.name"),
      title: t("profiles.nft.title"),
      description:
        t("profiles.nft.description"),
      icon: "🎨",
      color: "from-primary to-amber-500",
      tools: [
        {
          category: t("profiles.nft.tools.0.category"),
          items: [
            {
              name: t("profiles.nft.tools.0.items.0.name"),
              description: t("profiles.nft.tools.0.items.0.description"),
              link: "/docs/ecosystem/financial/dex/trade-house",
            },
            { name: t("profiles.nft.tools.0.items.1.name"), description: t("profiles.nft.tools.0.items.1.description"), link: "/docs/ecosystem/nfts/skyharbor" },
          ],
        },
        {
          category: t("profiles.nft.tools.1.category"),
          items: [
            { name: t("profiles.nft.tools.1.items.0.name"), description: t("profiles.nft.tools.1.items.0.description"), link: "/ecosystem/tokenjay" },
            { name: t("profiles.nft.tools.1.items.1.name"), description: t("profiles.nft.tools.1.items.1.description"), link: "/docs/ecosystem/tooling" },
          ],
        },
      ],
      nextSteps: [
        { text: t("profiles.nft.nextSteps.0.text"), link: "/docs/ecosystem/financial/dex/trade-house" },
        { text: t("profiles.nft.nextSteps.1.text"), link: "/ecosystem/tokenjay" },
        { text: t("profiles.nft.nextSteps.2.text"), link: "/docs/ecosystem/nfts" },
        { text: t("profiles.nft.nextSteps.3.text"), link: "https://discord.gg/ergo-platform-668903786361651200" },
      ],
      communityChannels: [
        { name: t("profiles.nft.communityChannels.0.name"), link: "https://discord.gg/ergo-platform-668903786361651200" },
        { name: t("profiles.nft.communityChannels.1.name"), link: "/start/community" },
        { name: t("profiles.nft.communityChannels.2.name"), link: "/start/community" },
      ],
    },
    privacy: {
      id: "privacy",
      name: t("profiles.privacy.name"),
      title: t("profiles.privacy.title"),
      description:
        t("profiles.privacy.description"),
      icon: "🔒",
      color: "from-primary to-amber-600",
      tools: [
        {
          category: t("profiles.privacy.tools.0.category"),
          items: [
            { name: t("profiles.privacy.tools.0.items.0.name"), description: t("profiles.privacy.tools.0.items.0.description"), link: "/ecosystem/ergomixer" },
            { name: t("profiles.privacy.tools.0.items.1.name"), description: t("profiles.privacy.tools.0.items.1.description"), link: "/technology/privacy-features" },
          ],
        },
        {
          category: t("profiles.privacy.tools.1.category"),
          items: [
            {
              name: t("profiles.privacy.tools.1.items.0.name"),
              description: t("profiles.privacy.tools.1.items.0.description"),
              link: "/technology/privacy-features",
            },
            { name: t("profiles.privacy.tools.1.items.1.name"), description: t("profiles.privacy.tools.1.items.1.description"), link: "/use/privacy" },
          ],
        },
      ],
      nextSteps: [
        { text: t("profiles.privacy.nextSteps.0.text"), link: "/ecosystem/ergomixer" },
        { text: t("profiles.privacy.nextSteps.1.text"), link: "/technology/privacy-features" },
        { text: t("profiles.privacy.nextSteps.2.text"), link: "/use/privacy" },
        { text: t("profiles.privacy.nextSteps.3.text"), link: "https://discord.gg/ergo-platform-668903786361651200" },
      ],
      communityChannels: [
        { name: t("profiles.privacy.communityChannels.0.name"), link: "https://discord.gg/ergo-platform-668903786361651200" },
        { name: t("profiles.privacy.communityChannels.1.name"), link: "/ecosystem/ergomixer" },
        { name: t("profiles.privacy.communityChannels.2.name"), link: "https://ergoforum.org" },
      ],
    },
    learner: {
      id: "learner",
      name: t("profiles.learner.name"),
      title: t("profiles.learner.title"),
      description:
        t("profiles.learner.description"),
      icon: "📚",
      color: "from-primary to-amber-500",
      tools: [
        {
          category: t("profiles.learner.tools.0.category"),
          items: [
            { name: t("profiles.learner.tools.0.items.0.name"), description: t("profiles.learner.tools.0.items.0.description"), link: "/start/faq" },
            { name: t("profiles.learner.tools.0.items.1.name"), description: t("profiles.learner.tools.0.items.1.description"), link: "/start/introduction" },
            { name: t("profiles.learner.tools.0.items.2.name"), description: t("profiles.learner.tools.0.items.2.description"), link: "/learn" },
          ],
        },
        {
          category: t("profiles.learner.tools.1.category"),
          items: [
            { name: t("profiles.learner.tools.1.items.0.name"), description: t("profiles.learner.tools.1.items.0.description"), link: "/start/community" },
            { name: t("profiles.learner.tools.1.items.1.name"), description: t("profiles.learner.tools.1.items.1.description"), link: "/learn" },
          ],
        },
      ],
      nextSteps: [
        { text: t("profiles.learner.nextSteps.0.text"), link: "/start/faq" },
        { text: t("profiles.learner.nextSteps.1.text"), link: "/start/introduction" },
        { text: t("profiles.learner.nextSteps.2.text"), link: "/start/community" },
        { text: t("profiles.learner.nextSteps.3.text"), link: "/learn" },
      ],
      communityChannels: [
        { name: t("profiles.learner.communityChannels.0.name"), link: "https://discord.gg/ergo-platform-668903786361651200" },
        { name: t("profiles.learner.communityChannels.1.name"), link: "/start/community" },
        { name: t("profiles.learner.communityChannels.2.name"), link: "/learn" },
      ],
    },
  }
  const [currentStep, setCurrentStep] = useState<"intro" | "quiz" | "results">("intro")
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string[]>>({})
  const [selectedProfile, setSelectedProfile] = useState<string | null>(null)

  const handleStartQuiz = () => {
    setCurrentStep("quiz")
    setCurrentQuestion(0)
    setAnswers({})
  }

  const handleAnswerSelect = (questionId: string, optionIndex: number) => {
    const question = quizQuestions[currentQuestion]
    if (!question) return
    
    const selectedOption = question.options[optionIndex]
    if (!selectedOption) return

    setAnswers((prev) => ({
      ...prev,
      [questionId]: selectedOption.profiles,
    }))

    // Auto-advance to next question after a short delay
    setTimeout(() => {
      if (currentQuestion < quizQuestions.length - 1) {
        setCurrentQuestion(currentQuestion + 1)
      } else {
        calculateResults()
      }
    }, 500)
  }

  const calculateResults = () => {
    const profileScores: Record<string, number> = {}

    // Count profile mentions across all answers
    Object.values(answers).forEach((profileList) => {
      profileList.forEach((profile) => {
        profileScores[profile] = (profileScores[profile] || 0) + 1
      })
    })

    // Find the profile with the highest score
    const entries = Object.entries(profileScores)
    if (entries.length === 0) {
      // Default to learner if no answers
      setSelectedProfile("learner")
    } else {
      const topProfile = entries.reduce((a, b) =>
        profileScores[a[0]]! > profileScores[b[0]]! ? a : b,
      )[0]
      setSelectedProfile(topProfile)
    }
    
    setCurrentStep("results")
  }

  const resetQuiz = () => {
    setCurrentStep("intro")
    setCurrentQuestion(0)
    setAnswers({})
    setSelectedProfile(null)
  }

  const progress = currentStep === "quiz" ? ((currentQuestion + 1) / quizQuestions.length) * 100 : 0

  return (
    <QuizPageWrapper>
      {/* Hidden Breadcrumbs for SEO */}
      <Breadcrumbs items={[{ name: t("schema.breadcrumbs.start"), href: '/start' }, { name: t("schema.breadcrumbs.quiz"), href: "/start/quiz" }]} variant="hidden" />
      
        {/* Introduction */}
        {currentStep === "intro" && (
          <BackgroundWrapper>
            <section className="pt-32 pb-20 px-4">
            <div className="max-w-5xl mx-auto">
              <div>
                <div className="text-center mb-16">
                  <div className="inline-flex items-center gap-4 mb-8">
                    <h1 className="text-6xl md:text-8xl font-bold text-white">
                      {t("ui.pageTitle")}
                    </h1>
                  </div>

                  <div className="max-w-4xl mx-auto mb-12">
                    <h2 className="text-2xl md:text-3xl text-gray-300 mb-6 font-mono">
                      <span className="text-orange-400">[</span>
                      {t("ui.pageSubtitle")}
                      <span className="text-orange-400">]</span>
                    </h2>
                    <p className="text-lg md:text-xl text-gray-400 leading-relaxed mb-8">
                      {t("ui.introDescription")}
                    </p>
                    <p className="text-lg text-gray-300 font-mono">
                      {t("ui.introPrompt")}{" "}
                      <span className="text-orange-400">{t("ui.roles.investor")}</span>, <span className="text-orange-400">{t("ui.roles.developer")}</span>,{" "}
                      <span className="text-orange-400">{t("ui.roles.miner")}</span>,{" "}
                      <span className="text-orange-400">{t("ui.roles.nftEnthusiast")}</span>,{" "}
                      <span className="text-orange-400">{t("ui.roles.defiUser")}</span>, {t("ui.orSomethingElse")}
                    </p>
                  </div>

                  <Button
                    onClick={handleStartQuiz}
                    size="lg"
                    className="bg-orange-500 hover:bg-orange-600 text-black font-mono uppercase tracking-wider px-12 py-6 text-xl focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 focus:ring-offset-black transition-all duration-200"
                  >
                    <Rocket className="w-6 h-6 mr-2" />
                    {t("ui.startButton")}
                  </Button>
                </div>
              </div>
            </div>
          </section>
          </BackgroundWrapper>
        )}

        {/* Quiz */}
        {currentStep === "quiz" && (
          <BackgroundWrapper>
            <section className="pt-32 pb-20 px-4 duration-300 animate-in fade-in">
            <div className="max-w-4xl mx-auto">
              {/* Progress Bar */}
              <div className="mb-12">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-orange-400 font-mono text-sm">
                    QUESTION {currentQuestion + 1} OF {quizQuestions.length}
                  </span>
                  <span className="text-gray-400 font-mono text-sm">{Math.round(progress)}% COMPLETE</span>
                </div>
                <Progress value={progress} className="h-2 bg-neutral-800" />
              </div>

              {/* Question */}
              <Card className="bg-neutral-900/50 border-orange-500/20 backdrop-blur-sm">
                <CardContent className="p-8">
                  <div key={currentQuestion}>
                    <h2 className="text-2xl md:text-3xl font-bold text-white mb-8 font-mono flex items-center gap-3">
                      <Target className="w-6 h-6 text-orange-400" />
                      {quizQuestions[currentQuestion]?.question || ''}
                    </h2>

                    <div className="space-y-4">
                      {quizQuestions[currentQuestion]?.options.map((option, index) => (
                        <button key={index} onClick={() => handleAnswerSelect(quizQuestions[currentQuestion]?.id || '', index)} className="w-full p-6 text-left border border-orange-500/20 rounded-lg hover:border-orange-500/50 hover:bg-orange-500/5 transition-all duration-300 group hover:scale-[1.02] active:scale-[0.98]">
                          <div className="flex items-center justify-between">
                            <span className="text-lg text-gray-300 group-hover:text-white font-mono">
                              {option.text}
                            </span>
                            <ChevronRight className="w-5 h-5 text-orange-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Navigation */}
              <div className="flex justify-between mt-8">
                <Button
                  onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
                  variant="outline"
                  disabled={currentQuestion === 0}
                  className="border-orange-500/50 text-orange-400 hover:bg-orange-500/10"
                >
                  <ChevronLeft className="w-4 h-4 mr-2" />
                  {t("previousButton")}
                </Button>

                <Button 
                  onClick={resetQuiz} 
                  variant="ghost" 
                  className="text-gray-400 hover:text-white hover:bg-neutral-800"
                >
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Restart
                </Button>
              </div>
            </div>
          </section>
          </BackgroundWrapper>
        )}

        {/* Results */}
        {currentStep === "results" && selectedProfile && profiles[selectedProfile] && (
          <BackgroundWrapper>
            <section className="pt-32 pb-20 px-4 duration-300 animate-in fade-in">
              <div className="max-w-7xl mx-auto">
              {/* Hero Section - Two Column Layout like ErgoScript */}
              <div className="grid lg:grid-cols-2 gap-12 items-start mb-16">
                {/* Left Column - Profile Info */}
                <div>
                  <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-6 text-white">
                    {profiles[selectedProfile]!.name}
                  </h1>
                  <p className="text-xl text-neutral-300 mb-8 leading-relaxed">
                    {profiles[selectedProfile]!.description}
                  </p>
                  <div className="flex flex-col sm:flex-row gap-4">
                    <Button asChild className="bg-orange-500 hover:bg-orange-600 text-black font-semibold px-8 py-3 rounded-xl">
                      <Link href={profiles[selectedProfile]!.nextSteps[0]?.link || '/ecosystem'}>
                        {t("ui.getStarted")}
                      </Link>
                    </Button>
                    <Button
                      onClick={resetQuiz}
                      variant="outline"
                      className="border-neutral-700 text-neutral-300 hover:bg-orange-500/10 hover:border-orange-500/50 hover:text-orange-400 px-8 py-3 rounded-xl"
                    >
                      {t("ui.retakeQuiz")}
                    </Button>
                  </div>
                </div>

                {/* Right Column - Quick Start Card */}
                <div>
                  <div className="bg-black/80 border border-white/10 rounded-3xl p-8 hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300">
                    <h3 className="text-2xl font-bold mb-6 text-white">{t("ui.quickStart")}</h3>
                    <div className="space-y-4">
                      {profiles[selectedProfile]!.nextSteps.slice(0, 3).map((step, index) => (
                        <Link
                          key={index}
                          href={step.link}
                          className="block p-4 rounded-2xl bg-black/60 border border-white/20 hover:bg-black/70 hover:border-orange-400/40 transition-all duration-300 group"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-orange-500/20 border border-orange-500/30 flex items-center justify-center flex-shrink-0">
                              <span className="text-orange-400 font-bold">{index + 1}</span>
                            </div>
                            <div className="flex-1">
                              <p className="font-semibold text-white group-hover:text-orange-400 transition-colors">
                                {step.text}
                              </p>
                            </div>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Tools & Resources */}
              <section className="py-12 px-4">
                <div className="max-w-6xl mx-auto">
                  <h2 className="text-3xl font-bold text-center mb-8 text-white">
                    {t("ui.recommendedToolsResources")}
                  </h2>

                  <div className="grid md:grid-cols-2 gap-6">
                    {profiles[selectedProfile]!.tools.map((toolCategory, index) => (
                      <div 
                        key={index}
                        className="bg-black/80 border border-white/10 rounded-3xl p-6 h-full hover:bg-black/90 hover:border-orange-400/40 transition-all duration-300"
                      >
                        <div className="flex items-start space-x-3">
                          <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-orange-500/20 border border-orange-500/30 flex items-center justify-center">
                            <Brain className="w-5 h-5 text-orange-400" />
                          </div>
                          <div className="flex-1">
                            <h3 className="text-lg font-bold mb-3 text-white">
                              {toolCategory.category}
                            </h3>
                            <div className="space-y-2">
                              {toolCategory.items.map((item, itemIndex) => (
                                <Link
                                  key={itemIndex}
                                  href={item.link}
                                  className="block group"
                                >
                                  <h4 className="font-semibold text-white group-hover:text-orange-400 transition-colors flex items-center gap-2 text-sm">
                                    {item.name}
                                    <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                                  </h4>
                                  <p className="text-xs text-neutral-400 mt-0.5">{item.description}</p>
                                </Link>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              {/* What's Next Section */}
              <section className="py-16">
                <div className="max-w-4xl mx-auto text-center px-4">
                  <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                    {t("ui.whatsNextTitle")} <span className="text-orange-400">{t("ui.whatsNextTitleHighlight")}</span>?
                  </h2>
                  <p className="text-lg text-gray-400 mb-12">
                    {t("ui.whatsNextSubtitle")}
                  </p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Link 
                      href="/ecosystem"
                      className="group relative bg-black/80 border border-white/10 rounded-3xl p-8 hover:bg-black/90 hover:border-orange-400/50 transition-all duration-300 hover:-translate-y-0.5 text-left"
                    >
                      <div className="flex items-start gap-4 mb-4">
                        <div className="w-12 h-12 rounded-full bg-orange-500/10 border border-orange-500/30 group-hover:bg-orange-500/20 group-hover:border-orange-500/50 transition-all duration-300 flex items-center justify-center flex-shrink-0">
                          <Target className="h-6 w-6 text-orange-400" />
                        </div>
                        <div>
                          <h3 className="text-white font-bold text-xl mb-1">{t("ui.exploreEcosystem.title")}</h3>
                          <p className="text-orange-400/80 text-sm font-medium">{t("ui.exploreEcosystem.subtitle")}</p>
                        </div>
                      </div>
                      <p className="text-gray-400 leading-relaxed">{t("ui.exploreEcosystem.description")}</p>
                    </Link>
                    
                    <Link
                      href="/learn"
                      className="group relative bg-black/80 border border-white/10 rounded-3xl p-8 hover:bg-black/90 hover:border-orange-400/50 transition-all duration-300 hover:-translate-y-0.5 text-left"
                    >
                      <div className="flex items-start gap-4 mb-4">
                        <div className="w-12 h-12 rounded-full bg-orange-500/10 border border-orange-500/30 group-hover:bg-orange-500/20 group-hover:border-orange-500/50 transition-all duration-300 flex items-center justify-center flex-shrink-0">
                          <Brain className="h-6 w-6 text-orange-400" />
                        </div>
                        <div>
                          <h3 className="text-white font-bold text-xl mb-1">{t("ui.continueLearning.title")}</h3>
                          <p className="text-orange-400/80 text-sm font-medium">{t("ui.continueLearning.subtitle")}</p>
                        </div>
                      </div>
                      <p className="text-gray-400 leading-relaxed">{t("ui.continueLearning.description")}</p>
                    </Link>
                  </div>
                </div>
              </section>

              {/* Email Capture */}
              <FinalCTASimple
                title={t("ui.ctaTitle")}
                description={t("ui.ctaDescription")}
              />
            </div>
          </section>
          </BackgroundWrapper>
        )}
    </QuizPageWrapper>
  )
}
