"use client";

import Image from "next/image";
import { ArrowRight, Play } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Carousel } from "@/components/ui/Carousel";
import { Container } from "@/components/ui/Container";
import { HOMEPAGE_VIDEOS } from "@/data/videos";

export function VideosSection() {
  const [expanded, setExpanded] = useState(false);

  return (
    <section id="videos" aria-labelledby="videos-heading" className="scroll-mt-16 bg-background">
      <Container className="grid grid-cols-1 gap-8 py-12 md:py-16 lg:gap-10 lg:py-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="grid gap-4">
            <p className="text-sm/4 font-medium text-primary">WATCH & LEARN</p>
            <h2 id="videos-heading" className="text-3xl font-semibold sm:text-4xl/10">
              Video resources
            </h2>
            <p className="text-lg/7 text-muted-foreground sm:text-xl/7">
              Explore audit case studies and ACCA exam tips on YouTube.
            </p>
          </div>
          <Button
            type="button"
            aria-controls="video-cards"
            aria-expanded={expanded}
            onClick={() => setExpanded(!expanded)}
          >
            {expanded ? "Back to carousel" : "See all videos"}
            <ArrowRight aria-hidden="true" className="size-4" />
          </Button>
        </div>

        <Carousel
          id="video-cards"
          label="Video resources"
          itemLabel="video"
          items={HOMEPAGE_VIDEOS}
          getLabel={(video) => video.title}
          expanded={expanded}
        >
          {(video) => (
            <a
              href={`https://www.youtube.com/watch?v=${video.youtubeId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative isolate flex aspect-[10/9] min-h-64 items-end overflow-hidden rounded-xl bg-black text-white shadow-sm focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-primary"
            >
              <Image
                src={video.thumbnail}
                alt=""
                width={320}
                height={180}
                unoptimized
                className="absolute inset-0 -z-20 size-full object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105"
              />
              <div aria-hidden="true" className="absolute inset-0 -z-10 bg-linear-to-t from-black via-black/65 via-32% to-transparent to-78%" />
              <div className="flex w-full items-center justify-between gap-4 p-5 sm:p-6">
                <div className="min-w-0">
                  <h3 className="text-lg/6 font-medium">{video.title}</h3>
                  <p className="mt-1 text-sm/5 text-white/80">{video.source}</p>
                </div>
                <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-full bg-primary group-hover:bg-primary-hover">
                  <Play className="size-4" />
                </span>
              </div>
              <span className="sr-only">Watch on YouTube, opens in a new tab</span>
            </a>
          )}
        </Carousel>
      </Container>
    </section>
  );
}
