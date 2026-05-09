import Notification from "@/models/Notification";
import Account from "@/models/Account";
import { sendEmail } from "./email";

type CreateNotificationInput = {
  accountId: string;
  title: string;
  body: string;
  type?: "system" | "request" | "request_update" | "booking" | "payment" | "review" | "report" | "verification" | "admin" | "admin_message";
  referenceId?: string;
};

export async function createNotification(input: CreateNotificationInput) {
  const doc = await Notification.create({
    accountId: input.accountId,
    title: input.title,
    body: input.body,
    type: input.type || "system",
    referenceId: input.referenceId,
  });

  try {
    const account = await Account.findById(input.accountId).select("email fullName");
    if (account?.email) {
      const html = `<p>Hi ${account.fullName || ""},</p><p>${input.body}</p>`;
      // fire-and-forget email send
      sendEmail(account.email, input.title, html).catch(() => {});
    }
  } catch (err) {
    // don't block notification creation on email errors
    console.error("Failed to send notification email", err);
  }

  return doc;
}