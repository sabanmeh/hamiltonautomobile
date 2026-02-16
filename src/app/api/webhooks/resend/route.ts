import { NextRequest, NextResponse } from "next/server"
import { updateEmailStatus } from "@/lib/actions/email"

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { type, data } = body

    if (!data?.email_id) {
      return NextResponse.json({ received: true })
    }

    const resendId = data.email_id as string

    switch (type) {
      case "email.delivered":
        await updateEmailStatus(resendId, "DELIVERED")
        break
      case "email.bounced":
        await updateEmailStatus(resendId, "BOUNCED")
        break
      case "email.delivery_delayed":
      case "email.complained":
        await updateEmailStatus(resendId, "FAILED")
        break
      case "email.opened":
        await updateEmailStatus(resendId, "DELIVERED", new Date())
        break
    }

    return NextResponse.json({ received: true })
  } catch {
    return NextResponse.json({ error: "Webhook error" }, { status: 500 })
  }
}
