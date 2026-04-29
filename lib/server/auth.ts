import { auth, currentUser } from "@clerk/nextjs/server";
import Account from "@/models/Account";
import WorkerProfile from "@/models/WorkerProfile";
import { connectDB } from "@/lib/server/db";

export async function requireClerkUserId() {
  const { userId } = await auth();
  if (!userId) {
    return null;
  }
  return userId;
}

export async function getCurrentAccount() {
  const clerkUserId = await requireClerkUserId();
  if (!clerkUserId) return null;

  await connectDB();
  const account = await Account.findOne({ clerkUserId });
  return account;
}

export async function getCurrentUserBasics() {
  const user = await currentUser();
  if (!user) return null;

  return {
    clerkUserId: user.id,
    fullName: [user.firstName, user.lastName].filter(Boolean).join(" ") || user.username || "",
    email: user.primaryEmailAddress?.emailAddress || "",
    phone: user.primaryPhoneNumber?.phoneNumber || "",
    avatarUrl: user.imageUrl || "",
  };
}

export async function getCurrentWorkerProfile() {
  const account = await getCurrentAccount();
  if (!account) return null;
  if (account.role !== "worker") return null;

  await connectDB();
  return WorkerProfile.findOne({ accountId: account._id });
}
