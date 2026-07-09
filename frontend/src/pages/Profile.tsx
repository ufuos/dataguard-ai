import { AppShell } from "@/components/layout/AppShell";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function Profile() {
  return (
    <AppShell title="Profile">
      <div className="grid gap-6 lg:grid-cols-[1fr_2fr] items-start">
        {/* Left Column: Profile Card */}
        <Card className="rounded-2xl glass border border-border/40 p-6 text-center shadow-sm">
          <Avatar className="mx-auto h-24 w-24 ring-4 ring-primary/30">
            <AvatarFallback className="text-2xl font-semibold">OM</AvatarFallback>
          </Avatar>
          <h2 className="mt-4 font-display text-xl font-semibold tracking-tight text-foreground">
            Ada Lovelace
          </h2>
          <p className="text-sm text-muted-foreground">ada@omnimemory.ai</p>
          <Badge variant="outline" className="mt-3 rounded-full border-border/60 px-3 py-0.5 text-xs font-medium">
            Pro plan
          </Badge>
          
          {/* Quick Stats */}
          <div className="mt-6 grid grid-cols-3 gap-3">
            {[
              { l: "Memories", v: "1,284" },
              { l: "Chats", v: "146" },
              { l: "Days", v: "62" },
            ].map((s) => (
              <div key={s.l} className="rounded-xl glass border border-border/20 p-3 shadow-sm">
                <div className="font-display text-lg font-semibold text-foreground">{s.v}</div>
                <div className="text-[10px] uppercase tracking-wider font-medium text-muted-foreground">
                  {s.l}
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Right Column: Account Details Form */}
        <Card className="rounded-2xl glass border border-border/40 p-6 shadow-sm">
          <div>
            <h3 className="font-display text-lg font-semibold tracking-tight text-foreground">
              Account details
            </h3>
            <p className="text-sm text-muted-foreground">Update your personal information.</p>
          </div>
          
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="first-name">First name</Label>
              <Input id="first-name" className="rounded-xl" defaultValue="Ada" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="last-name">Last name</Label>
              <Input id="last-name" className="rounded-xl" defaultValue="Lovelace" />
            </div>
            <div className="sm:col-span-2 space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" className="rounded-xl" defaultValue="ada@omnimemory.ai" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="role">Role</Label>
              <Input id="role" className="rounded-xl" defaultValue="Founder" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="timezone">Time zone</Label>
              <Input id="timezone" className="rounded-xl" defaultValue="UTC+1 · London" />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-8 flex justify-end gap-3 border-t border-border/20 pt-4">
            <Button variant="ghost" className="rounded-xl">Cancel</Button>
            <Button variant="hero" className="rounded-xl px-5">Save changes</Button>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}