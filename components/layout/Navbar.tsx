"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  ChevronDown,
  GraduationCap,
  Menu,
  UserRound,
  X,
} from "lucide-react";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { NAV_ITEMS, SITE_BRAND } from "@/data/site";
import { cn } from "@/lib/utils";

export function Navbar({
  studentPortal = false,
  activePage = studentPortal ? undefined : "/",
}: {
  studentPortal?: boolean;
  activePage?: string;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const loginHref = studentPortal ? "/student" : "/login";
  const loginLabel = studentPortal ? "My Papers" : "Login";
  const navHref = (href: string) => {
    if (!studentPortal || !href.startsWith("#")) return href;
    return href === "#papers" ? "/student" : `/${href}`;
  };

  return (
    <header className="sticky top-0 z-50 w-full rounded-none border-b border-border bg-background/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center">
        <Container className="flex h-[38px] items-center justify-between gap-3 lg:gap-6">
          {/* Logo Block (~153px x 32px, gap 12px) */}
          <Link
            href="/"
            className={cn(
              "flex h-8 shrink-0 items-center gap-3 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50",
              !studentPortal && "lg:min-w-[153px]",
            )}
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white shadow-sm shadow-primary/25">
              <GraduationCap className="h-[18px] w-[18px]" strokeWidth={2.2} />
            </span>
            <span className="flex flex-col leading-none">
              <span className="text-[16px] font-bold tracking-tight text-foreground">
                {SITE_BRAND.name}
              </span>
              <span className="font-mono text-[10px] font-medium text-primary">
                ACCA INDIA
              </span>
            </span>
          </Link>

          {/* Navigation Menu (max-w 845px, h 36px, gap 4px) */}
          <nav
            aria-label="Primary navigation"
            className="hidden h-9 max-w-[845px] flex-1 items-center justify-center gap-1 md:flex"
          >
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.label}
                href={navHref(item.href)}
                aria-current={activePage === item.href ? "page" : undefined}
                className={cn(
                  "inline-flex h-9 items-center gap-1 rounded-lg px-3 text-[13px] font-medium text-muted-foreground transition-colors",
                  "hover:bg-primary-10 hover:text-primary",
                  activePage === item.href && "text-primary font-semibold"
                )}
              >
                <span>{item.label}</span>
                {item.hasDropdown && (
                  <ChevronDown className="h-3.5 w-3.5 opacity-70" />
                )}
              </Link>
            ))}
          </nav>

          {/* Right Icons & Actions (min-w 170px, h 38px, gap 8px) */}
          <div className={cn(
            "flex h-[38px] shrink-0 items-center justify-end gap-2",
            !studentPortal && "lg:min-w-[170px]",
          )}>
            <Link
              href={loginHref}
              className="inline-flex h-[38px] items-center gap-2 rounded-full border border-primary/20 bg-primary-10 pl-1.5 pr-3.5 text-xs font-semibold text-primary transition-colors hover:bg-primary hover:text-white"
            >
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-white">
                <UserRound className="h-3.5 w-3.5" />
              </span>
              <span className="whitespace-nowrap">{loginLabel}</span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-background text-foreground md:hidden"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </Container>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="overflow-hidden border-t border-border bg-background md:hidden"
          >
            <Container className="flex flex-col gap-1 py-4">
              {NAV_ITEMS.map((item) => (
                <Link
                  key={item.label}
                  href={navHref(item.href)}
                  aria-current={activePage === item.href ? "page" : undefined}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium text-foreground hover:bg-primary-10 hover:text-primary",
                    activePage === item.href && "bg-primary-10 text-primary-hover",
                  )}
                >
                  <span>{item.label}</span>
                  {item.hasDropdown && <ChevronDown className="h-4 w-4 opacity-60" />}
                </Link>
              ))}
              {!studentPortal && (
                <div className="mt-2 grid grid-cols-2 gap-2 border-t border-border pt-3">
                  <Button
                    href="/login"
                    variant="primary"
                    size="sm"
                    onClick={() => setMobileOpen(false)}
                  >
                    Student Login
                  </Button>
                  <Button
                    href="/admin/login"
                    variant="outline"
                    size="sm"
                    onClick={() => setMobileOpen(false)}
                  >
                    Admin Portal
                  </Button>
                </div>
              )}
            </Container>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
