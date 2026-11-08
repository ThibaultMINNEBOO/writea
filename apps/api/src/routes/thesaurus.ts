import { thesaurusQuery } from "@writea/shared/schemas";
import { Hono } from "hono";
import type { AuthedEnv } from "../env";
import { validate } from "../lib/validator";
import { requireUser } from "../middleware/context";
import { lookupThesaurus } from "../services/thesaurus";

export const thesaurusRoutes = new Hono<AuthedEnv>()
  .use(requireUser)
  .get("/", validate("query", thesaurusQuery), async (c) => {
    const query = c.req.valid("query").q;
    const entries = await lookupThesaurus(c.var.db, query);
    c.header("Cache-Control", "private, max-age=86400");
    return c.json({ query, entries });
  });
