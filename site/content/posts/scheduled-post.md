---
title: 'A scheduled post'
description: 'Posts dated in the future appear while you run pnpm dev and are published by the first build after their date.'
pubDate: 2030-01-01
tags: ['spaceship', 'guide']
---

This post is dated 1 January 2030. While you run `pnpm dev` it is visible, so you can review it. A production build leaves it out until that date has passed.

The site is static: the post appears with the first build after its date. To publish on time, rebuild the site every day, for example with a scheduled deploy hook of your host.
