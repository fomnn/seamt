import type { EventHandlerRequest, H3Event } from "h3"

import * as v from "valibot"

const DetailCheatsheetParamsSchema = v.object({
  cheatsheetId: v.string(),
})

export default defineCachedEventHandler(
  async (event) => {
    const db = useDatabase(event.context.cloudflare.env.DB)
    const { cheatsheetId } = await getValidatedRouterParams(event, (params) =>
      v.parse(DetailCheatsheetParamsSchema, params),
    )

    const cheatsheet = await db.query.cheatsheetsTable.findFirst({
      where: {
        id: cheatsheetId,
      },
      with: {
        sections: {
          with: {
            entries: true,
          },
        },
      },
    })

    if (!cheatsheet) {
      throw createError({ statusCode: 404, statusMessage: "Cheatsheet not found" })
    }

    return cheatsheet
  },
  {
    name: "cheatsheet",
    getKey: (event: H3Event<EventHandlerRequest>) => {
      const cheatsheetId = getRouterParam(event, "cheatsheetId")!
      return cheatsheetId
    },
    // 30 days
    maxAge: 60 * 60 * 24 * 30,
    swr: false,
  },
)
