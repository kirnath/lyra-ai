"use client"

import * as React from "react"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  MessageSquare,
  Target,
  DollarSign,
  Users,
  CheckCircle,
  Calendar,
  TrendingUp,
  Lightbulb,
  Clock,
  MapPin,
} from "lucide-react"

interface LyraTutorialDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function LyraTutorialDialog({ open, onOpenChange }: LyraTutorialDialogProps) {
  const [currentStep, setCurrentStep] = React.useState(0)

  const tutorialSteps = [
    {
      title: "Welcome to Lyra AI",
      description: "Your AI-powered project advisor and business consultant",
      content: (
        <div className="space-y-4">
          <div className="text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 mx-auto mb-4">
              <MessageSquare className="h-8 w-8 text-primary" />
            </div>
            <p className="text-muted-foreground">
              Lyra AI is designed to help you analyze projects, provide feasibility assessments, and guide you through
              complex business decisions using voice interactions.
            </p>
          </div>
        </div>
      ),
    },
    {
      title: "Best Practices for Optimal Results",
      description: "Follow these guidelines to get the most accurate and helpful responses",
      content: (
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3">
            <Card className="border-l-4 border-l-blue-500">
              <CardContent className="p-3">
                <div className="flex items-start gap-2">
                  <Target className="h-4 w-4 text-blue-500 mt-0.5" />
                  <div>
                    <p className="font-medium text-sm">Be Specific & Clear</p>
                    <p className="text-xs text-muted-foreground">
                      Speak clearly and provide detailed information about your project or question
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-green-500">
              <CardContent className="p-3">
                <div className="flex items-start gap-2">
                  <Lightbulb className="h-4 w-4 text-green-500 mt-0.5" />
                  <div>
                    <p className="font-medium text-sm">Provide Context</p>
                    <p className="text-xs text-muted-foreground">
                      Include relevant background information and your current situation
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-l-4 border-l-purple-500">
              <CardContent className="p-3">
                <div className="flex items-start gap-2">
                  <CheckCircle className="h-4 w-4 text-purple-500 mt-0.5" />
                  <div>
                    <p className="font-medium text-sm">Ask Follow-up Questions</p>
                    <p className="text-xs text-muted-foreground">
                      Don't hesitate to ask for clarification or additional details
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      ),
    },
    {
      title: "Essential Information to Include",
      description: "For the best project analysis and advice, make sure to mention:",
      content: (
        <div className="space-y-3">
          <div className="grid grid-cols-1 gap-2">
            <div className="flex items-center gap-3 p-2 rounded-lg bg-muted/50">
              <div className="flex h-6 w-6 items-center justify-center rounded bg-blue-500/10">
                <Target className="h-3 w-3 text-blue-500" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">Project Type & Description</p>
                <p className="text-xs text-muted-foreground">What are you building? (App, website, service, etc.)</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-2 rounded-lg bg-muted/50">
              <div className="flex h-6 w-6 items-center justify-center rounded bg-green-500/10">
                <DollarSign className="h-3 w-3 text-green-500" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">Budget Range</p>
                <p className="text-xs text-muted-foreground">Your available budget or investment capacity</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-2 rounded-lg bg-muted/50">
              <div className="flex h-6 w-6 items-center justify-center rounded bg-purple-500/10">
                <Users className="h-3 w-3 text-purple-500" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">Team Size & Skills</p>
                <p className="text-xs text-muted-foreground">How many people and what expertise do you have?</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-2 rounded-lg bg-muted/50">
              <div className="flex h-6 w-6 items-center justify-center rounded bg-orange-500/10">
                <MapPin className="h-3 w-3 text-orange-500" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">Current Stage</p>
                <p className="text-xs text-muted-foreground">Idea phase, development, testing, or launch?</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-2 rounded-lg bg-muted/50">
              <div className="flex h-6 w-6 items-center justify-center rounded bg-primary/15">
                <Clock className="h-3 w-3 text-primary" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">Timeline & Goals</p>
                <p className="text-xs text-muted-foreground">Short-term objectives and deadlines</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-2 rounded-lg bg-muted/50">
              <div className="flex h-6 w-6 items-center justify-center rounded bg-yellow-500/10">
                <TrendingUp className="h-3 w-3 text-yellow-500" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">Target Market</p>
                <p className="text-xs text-muted-foreground">Who is your target audience or customer base?</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-2 rounded-lg bg-muted/50">
              <div className="flex h-6 w-6 items-center justify-center rounded bg-indigo-500/10">
                <Calendar className="h-3 w-3 text-indigo-500" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">Challenges & Concerns</p>
                <p className="text-xs text-muted-foreground">What obstacles or risks are you worried about?</p>
              </div>
            </div>
          </div>
        </div>
      ),
    },
    {
      title: "Example Voice Input",
      description: "Here's an example of a well-structured voice message:",
      content: (
        <div className="space-y-4">
          <Card className="border-2 border-dashed border-primary/20">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-500/10">
                  <MessageSquare className="h-4 w-4 text-blue-500" />
                </div>
                <div className="flex-1">
                  <Badge variant="outline" className="mb-2">
                    Example Voice Message
                  </Badge>
                  <p className="text-sm text-muted-foreground italic">
                    "Hi Lyra, I'm planning to build a mobile app for food delivery in my local area. I have a budget of
                    around $50,000 and a team of 3 people - myself as project manager, one developer, and one designer.
                    We're currently in the idea validation phase. My short-term goal is to launch an MVP within 6 months
                    targeting college students. I'm concerned about competition from existing apps like UberEats. Can
                    you analyze the feasibility and suggest next steps?"
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="text-center">
            <p className="text-xs text-muted-foreground">
              This example includes project type, budget, team, stage, timeline, target market, and concerns
            </p>
          </div>
        </div>
      ),
    },
  ]

  const nextStep = () => {
    if (currentStep < tutorialSteps.length - 1) {
      setCurrentStep(currentStep + 1)
    }
  }

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleClose = () => {
    setCurrentStep(0)
    onOpenChange(false)
  }

  const handleSkip = () => {
    setCurrentStep(0)
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {tutorialSteps[currentStep].title}
            <Badge variant="outline">
              {currentStep + 1} of {tutorialSteps.length}
            </Badge>
          </DialogTitle>
          <DialogDescription>{tutorialSteps[currentStep].description}</DialogDescription>
        </DialogHeader>

        <div className="py-4">{tutorialSteps[currentStep].content}</div>

        {/* Progress indicator */}
        <div className="flex items-center gap-2 mb-4">
          {tutorialSteps.map((_, index) => (
            <div
              key={index}
              className={`h-2 flex-1 rounded-full ${index <= currentStep ? "bg-primary" : "bg-muted"}`}
            />
          ))}
        </div>

        {/* Navigation buttons */}
        <div className="flex justify-between">
          <Button variant="outline" onClick={prevStep} disabled={currentStep === 0}>
            Previous
          </Button>

          <div className="flex gap-2">
            <Button variant="ghost" onClick={handleSkip}>
              Skip Tutorial
            </Button>

            {currentStep === tutorialSteps.length - 1 ? (
              <Button onClick={handleClose}>Start Chatting</Button>
            ) : (
              <Button onClick={nextStep}>Next</Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
