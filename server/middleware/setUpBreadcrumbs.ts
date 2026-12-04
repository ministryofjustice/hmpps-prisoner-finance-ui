import type { Request, Response, NextFunction, RequestHandler } from 'express'

export type Breadcrumb = { href: string; text: string }

class Breadcrumbs {
  private breadcrumbs: Breadcrumb[]

  constructor(res: Response) {
    this.breadcrumbs = []
  }

  popLastItem(): Breadcrumb | undefined {
    return this.breadcrumbs.pop()
  }

  addItems(item: Breadcrumb): void {
    const { href } = this.breadcrumbs[this.breadcrumbs.length - 1] ?? { href: '' }
    const prevHref = href === '/' ? '' : href
    this.breadcrumbs.push({ ...item, href: prevHref + item.href })
  }

  get items(): readonly Breadcrumb[] {
    return this.breadcrumbs
  }
}

export function setUpBreadcrumbs(): RequestHandler {
  return (_: Request, res: Response, next: NextFunction): void => {
    res.locals.breadcrumbs = new Breadcrumbs(res)
    next()
  }
}

declare module 'express-serve-static-core' {
  interface Locals {
    breadcrumbs?: Breadcrumbs
  }
}
