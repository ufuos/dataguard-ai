import { AppShell } from "@/components/layout/AppShell";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

import { useStore } from "@/state/store";
import { getInitials } from "@/utils/helpers";

type ProfileUser = {
  firstName?: string;
  lastName?: string;
  email?: string;
  role?: string;
  timezone?: string;
  plan?: string;
  stats?: {
    memories?: string;
    chats?: string;
    days?: string;
  };
};

export default function Profile() {
  const storeUser = useStore((state) => state.user);

  const user: ProfileUser = storeUser ?? {
    firstName: "Ada",
    lastName: "Lovelace",
    email: "ada@omnimemory.ai",
    role: "Founder",
    timezone: "UTC+1 · London",
    plan: "Pro",
    stats: {
      memories: "1,284",
      chats: "146",
      days: "62",
    },
  };

  const fullName =
    `${user.firstName ?? ""} ${user.lastName ?? ""}`.trim() || "User";

  const stats = [
    {
      label: "Memories",
      value: user.stats?.memories ?? "0",
    },
    {
      label: "Chats",
      value: user.stats?.chats ?? "0",
    },
    {
      label: "Days",
      value: user.stats?.days ?? "0",
    },
  ];

  return (
    <AppShell title="Profile">
      <div className="grid gap-6 lg:grid-cols-[1fr_2fr] items-start">

        {/* Profile Card */}

        <Card className="rounded-2xl glass border border-border/40 p-6 text-center shadow-sm">

          <Avatar className="mx-auto h-24 w-24 ring-4 ring-primary/30">
            <AvatarFallback className="text-2xl font-semibold">
              {getInitials(fullName) || "OM"}
            </AvatarFallback>
          </Avatar>

          <h2 className="mt-4 font-display text-xl font-semibold tracking-tight">
            {fullName}
          </h2>

          <p className="text-sm text-muted-foreground">
            {user.email}
          </p>

          <Badge
            variant="outline"
            className="mt-3 rounded-full px-3 py-0.5 text-xs capitalize"
          >
            {user.plan ?? "Free"} Plan
          </Badge>

          <div className="mt-6 grid grid-cols-3 gap-3">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl glass border border-border/20 p-3 shadow-sm"
              >
                <div className="font-display text-lg font-semibold">
                  {stat.value}
                </div>

                <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                  {stat.label}
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Account Form */}

        <Card className="rounded-2xl glass border border-border/40 p-6 shadow-sm">

          <div>
            <h3 className="font-display text-lg font-semibold">
              Account Details
            </h3>

            <p className="text-sm text-muted-foreground">
              Update your personal information.
            </p>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">

            <div className="space-y-2">
              <Label htmlFor="first-name">First Name</Label>
              <Input
                id="first-name"
                className="rounded-xl"
                defaultValue={user.firstName ?? ""}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="last-name">Last Name</Label>
              <Input
                id="last-name"
                className="rounded-xl"
                defaultValue={user.lastName ?? ""}
              />
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                className="rounded-xl"
                defaultValue={user.email ?? ""}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="role">Role</Label>
              <Input
                id="role"
                className="rounded-xl"
                defaultValue={user.role ?? ""}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="timezone">Time Zone</Label>
              <Input
                id="timezone"
                className="rounded-xl"
                defaultValue={user.timezone ?? ""}
              />
            </div>

          </div>

          <div className="mt-8 flex justify-end gap-3 border-t border-border/20 pt-4">

            <Button variant="ghost">
              Cancel
            </Button>

            {/* Change "hero" to "default" unless hero exists */}
            <Button>
              Save Changes
            </Button>

          </div>

        </Card>

      </div>
    </AppShell>
  );
}