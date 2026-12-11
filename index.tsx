import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import {
  ArrowUpRight,
  BookOpenCheck,
  BookOpenText,
  Check,
  Clipboard,
  Download,
  FileStack,
  LoaderCircle,
  Sparkles,
  WandSparkles,
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  createLearningMaterial,
} from "@/lib/learning.functions";
import type { LearningFormat, LearningLevel } from "@/lib/learning-prompt";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Learning Studio — Study guides and full courses" },
      {
        name: "description",
        content:
          "Turn engineering topics into clear study guides and complete courses, tailored to the learner's level.",
      },
      { property: "og:title", content: "Learning Studio — Study guides and full courses" },
      {
        property: "og:description",
        content:
          "Turn engineering topics into clear study guides and complete courses, tailored to the learner's level.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const createMaterial = useServerFn(createLearningMaterial);
  const [topic, setTopic] = useState("");
  const [format, setFormat] = useState<LearningFormat>("study-guide");
  const [level, setLevel] = useState<LearningLevel>("Beginner");
  const [focus, setFocus] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    content: string;
    topic: string;
    format: LearningFormat;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setCopied(false);
    setIsGenerating(true);

    try {
      const response = await createMaterial({
        data: { topic: topic.trim(), format, level, focus: focus.trim() },
      });

      if (response.ok) {
        setResult({ content: response.content, topic: topic.trim(), format });
      } else {
        setError(response.error);
      }
    } catch {
      setError("The AI could not finish this draft. Your topic is still here—please try again.");
    } finally {
      setIsGenerating(false);
    }
  }

  async function copyResult() {
    if (!result) return;

    try {
      await navigator.clipboard.writeText(result.content);
      setCopied(true);
    } catch {
      setError("Copying is unavailable in this browser. You can still download the draft.");
    }
  }

  function downloadResult() {
    if (!result) return;

    const fileName =
      result.topic
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "") || "learning-material";
    const file = new Blob([result.content], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${fileName}.md`;
    link.click();
    URL.revokeObjectURL(url);
  }

  function useTopic(suggestion: string) {
    setTopic(suggestion);
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto grid min-h-screen max-w-[1680px] lg:grid-cols-[15rem_minmax(0,1fr)]">
        <aside className="hidden min-h-screen flex-col border-r border-sidebar-border bg-sidebar px-6 py-7 text-sidebar-foreground lg:flex">
          <div className="flex items-center gap-3">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground">
              <BookOpenCheck aria-hidden="true" className="size-6" />
            </div>
            <div>
              <p className="font-display text-lg font-semibold leading-tight">Learning</p>
              <p className="font-display text-lg font-semibold leading-tight">Studio</p>
            </div>
          </div>

          <p className="mb-3 mt-14 text-xs font-semibold uppercase text-sidebar-foreground/60">
            Workspace
          </p>
          <Button
            aria-current="page"
            className="h-11 justify-start bg-sidebar-accent text-sidebar-accent-foreground shadow-none hover:bg-sidebar-accent"
            variant="ghost"
          >
            <WandSparkles aria-hidden="true" />
            Learning agent
          </Button>

          <div className="mt-auto border-t border-sidebar-border pt-5">
            <p className="text-xs font-semibold uppercase text-sidebar-primary">Learn / Make / Teach</p>
            <p className="mt-2 text-sm leading-6 text-sidebar-foreground/70">
              Clear material for curious minds.
            </p>
          </div>
        </aside>

        <main className="min-w-0">
          <header className="border-b border-border bg-card/80">
            <div className="mx-auto flex max-w-screen-2xl items-center justify-between gap-4 px-5 py-4 sm:px-8 lg:px-10">
              <div className="flex items-center gap-3 lg:hidden">
                <div className="flex size-10 items-center justify-center rounded-md bg-primary text-primary-foreground">
                  <BookOpenCheck aria-hidden="true" className="size-5" />
                </div>
                <span className="font-display font-semibold">Learning Studio</span>
              </div>
              <p className="hidden text-sm font-medium text-muted-foreground lg:block">
                Workspace <span className="px-2 text-border">/</span> New material
              </p>
              <span className="ml-auto inline-flex items-center gap-2 rounded-full border border-border bg-background px-3 py-1.5 text-xs font-medium text-muted-foreground">
                <span className="size-2 rounded-full bg-primary" aria-hidden="true" />
                AI learning agent
              </span>
            </div>
          </header>

          <div className="mx-auto max-w-screen-2xl px-5 pb-12 pt-9 sm:px-8 sm:pt-12 lg:px-10 lg:pt-14">
            <div className="mb-9 max-w-3xl">
              <p className="mb-3 inline-flex items-center gap-2 text-sm font-semibold text-primary">
                <Sparkles aria-hidden="true" className="size-4" />
                Learning, made clearer
              </p>
              <h1 className="max-w-2xl text-4xl font-semibold leading-tight sm:text-5xl">
                Make a hard topic click.
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground">
                Turn engineering ideas into practical study guides or build a complete course from
                the ground up.
              </p>
            </div>

            <div className="grid items-start gap-10 xl:grid-cols-[minmax(19rem,0.88fr)_minmax(0,1.12fr)] xl:gap-12">
              <section aria-labelledby="builder-title" className="min-w-0">
                <div className="mb-6 flex items-end justify-between gap-4 border-b border-border pb-4">
                  <div>
                    <p className="text-xs font-semibold uppercase text-muted-foreground">01 / Set up</p>
                    <h2 id="builder-title" className="mt-2 text-2xl font-semibold">
                      Build a learning resource
                    </h2>
                  </div>
                  <FileStack aria-hidden="true" className="mb-1 size-5 text-primary" />
                </div>

                <form className="space-y-6" onSubmit={handleSubmit}>
                  <fieldset className="space-y-3" disabled={isGenerating}>
                    <legend className="text-sm font-semibold">Choose a format</legend>
                    <div className="grid grid-cols-2 gap-3" role="group" aria-label="Learning material format">
                      <Button
                        aria-pressed={format === "study-guide"}
                        className={`h-auto min-h-20 justify-start whitespace-normal p-3 text-left ${
                          format === "study-guide"
                            ? "border-primary bg-secondary text-secondary-foreground hover:bg-secondary"
                            : "bg-card"
                        }`}
                        onClick={() => setFormat("study-guide")}
                        type="button"
                        variant="outline"
                      >
                        <BookOpenText aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
                        <span className="min-w-0">
                          <span className="block font-semibold">Study guide</span>
                          <span className="mt-1 block text-xs font-normal opacity-75">
                            Notes, examples & practice
                          </span>
                        </span>
                      </Button>
                      <Button
                        aria-pressed={format === "full-course"}
                        className={`h-auto min-h-20 justify-start whitespace-normal p-3 text-left ${
                          format === "full-course"
                            ? "border-primary bg-secondary text-secondary-foreground hover:bg-secondary"
                            : "bg-card"
                        }`}
                        onClick={() => setFormat("full-course")}
                        type="button"
                        variant="outline"
                      >
                        <FileStack aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
                        <span className="min-w-0">
                          <span className="block font-semibold">Full course</span>
                          <span className="mt-1 block text-xs font-normal opacity-75">
                            Lessons, activities & assessment
                          </span>
                        </span>
                      </Button>
                    </div>
                  </fieldset>

                  <div className="space-y-2">
                    <label className="text-sm font-semibold" htmlFor="topic">
                      What should learners understand?
                    </label>
                    <Textarea
                      autoComplete="off"
                      className="min-h-28 resize-y bg-card"
                      disabled={isGenerating}
                      id="topic"
                      maxLength={240}
                      minLength={3}
                      onChange={(event) => setTopic(event.target.value)}
                      placeholder="e.g. Fundamentals of heat transfer"
                      required
                      value={topic}
                    />
                    <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
                      <span>A focused topic helps create a clearer resource.</span>
                      <span>{topic.length}/240</span>
                    </div>
                  </div>

                  <div className="grid gap-5 sm:grid-cols-2">
                    <div className="space-y-2">
                      <label className="text-sm font-semibold" htmlFor="level">
                        Learner level
                      </label>
                      <Select
                        disabled={isGenerating}
                        onValueChange={(value) => {
                          if (value === "Beginner" || value === "Intermediate" || value === "Advanced") {
                            setLevel(value);
                          }
                        }}
                        value={level}
                      >
                        <SelectTrigger aria-label="Learner level" id="level" className="h-11 bg-card">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Beginner">Beginner</SelectItem>
                          <SelectItem value="Intermediate">Intermediate</SelectItem>
                          <SelectItem value="Advanced">Advanced</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-semibold" htmlFor="focus">
                        Teaching focus <span className="font-normal text-muted-foreground">(optional)</span>
                      </label>
                      <Input
                        className="h-11 bg-card"
                        disabled={isGenerating}
                        id="focus"
                        maxLength={200}
                        onChange={(event) => setFocus(event.target.value)}
                        placeholder="e.g. Real-world examples"
                        value={focus}
                      />
                    </div>
                  </div>

                  <Button className="h-12 w-full text-base" disabled={isGenerating} type="submit">
                    {isGenerating ? (
                      <>
                        <LoaderCircle aria-hidden="true" className="animate-spin" />
                        Drafting your {format === "study-guide" ? "study guide" : "course"}…
                      </>
                    ) : (
                      <>
                        <Sparkles aria-hidden="true" />
                        Generate {format === "study-guide" ? "study guide" : "full course"}
                        <ArrowUpRight aria-hidden="true" />
                      </>
                    )}
                  </Button>
                </form>

                <div className="mt-8 border-t border-border pt-5">
                  <p className="text-xs font-semibold uppercase text-muted-foreground">A few starting points</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {[
                      "Circuit analysis",
                      "Engineering mechanics",
                      "Heat transfer",
                    ].map((suggestion) => (
                      <Button
                        className="h-8 bg-card text-xs"
                        disabled={isGenerating}
                        key={suggestion}
                        onClick={() => useTopic(suggestion)}
                        type="button"
                        variant="outline"
                      >
                        {suggestion}
                      </Button>
                    ))}
                  </div>
                </div>
              </section>

              <section aria-labelledby="draft-title" className="min-w-0 xl:border-l xl:border-border xl:pl-10">
                <div className="mb-6 flex min-h-14 items-end justify-between gap-4 border-b border-border pb-4">
                  <div>
                    <p className="text-xs font-semibold uppercase text-muted-foreground">02 / Review</p>
                    <h2 id="draft-title" className="mt-2 text-2xl font-semibold">
                      {result ? "Your draft" : "Your material"}
                    </h2>
                  </div>
                  {result ? (
                    <div className="flex items-center gap-1">
                      <Button
                        aria-label={copied ? "Copied to clipboard" : "Copy draft"}
                        className="size-9"
                        onClick={() => void copyResult()}
                        title={copied ? "Copied" : "Copy draft"}
                        type="button"
                        variant="ghost"
                      >
                        {copied ? <Check aria-hidden="true" /> : <Clipboard aria-hidden="true" />}
                      </Button>
                      <Button
                        aria-label="Download draft as Markdown"
                        className="size-9"
                        onClick={downloadResult}
                        title="Download Markdown"
                        type="button"
                        variant="ghost"
                      >
                        <Download aria-hidden="true" />
                      </Button>
                    </div>
                  ) : null}
                </div>

                {error ? (
                  <div className="mb-4 rounded-md border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive" role="alert">
                    {error}
                  </div>
                ) : null}

                <div
                  aria-live="polite"
                  className="min-h-[28rem] rounded-md border border-border bg-card px-5 py-6 sm:px-7 sm:py-8"
                >
                  {isGenerating ? (
                    <div className="flex min-h-[24rem] flex-col items-center justify-center text-center">
                      <div className="mb-5 flex size-14 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
                        <LoaderCircle aria-hidden="true" className="size-6 animate-spin" />
                      </div>
                      <p className="font-display text-xl font-semibold">Putting the lesson together</p>
                      <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
                        Shaping {format === "study-guide" ? "clear notes and practice" : "a sequence of lessons"} around your topic.
                      </p>
                    </div>
                  ) : result ? (
                    <div className="mx-auto max-w-3xl">
                      <div className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-border pb-5">
                        <span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground">
                          {result.format === "study-guide" ? "Study guide" : "Full course"}
                        </span>
                        <span className="text-sm text-muted-foreground">For {level.toLowerCase()} learners</span>
                      </div>
                      <article className="learning-markdown min-w-0 break-words text-sm text-foreground">
                        <ReactMarkdown>{result.content}</ReactMarkdown>
                      </article>
                    </div>
                  ) : (
                    <div className="flex min-h-[24rem] flex-col items-center justify-center px-2 text-center">
                      <div className="mb-5 flex size-14 items-center justify-center rounded-full bg-accent text-accent-foreground">
                        <BookOpenText aria-hidden="true" className="size-6" />
                      </div>
                      <p className="font-display text-xl font-semibold">A clear explanation starts here.</p>
                      <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
                        Choose a format and topic. Your study guide or course will appear here, ready to review.
                      </p>
                      <div className="mt-7 flex flex-wrap justify-center gap-2 text-xs text-muted-foreground">
                        <span className="rounded-full border border-border px-3 py-1.5">Structured notes</span>
                        <span className="rounded-full border border-border px-3 py-1.5">Worked examples</span>
                        <span className="rounded-full border border-border px-3 py-1.5">Practice & review</span>
                      </div>
                    </div>
                  )}
                </div>
              </section>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
