import { useState } from "react";
import { AdminLayout } from "@/components/layout/admin-layout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";

export default function AdminSettings() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("general");
  
  const handleSaveGeneral = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      title: "Settings saved",
      description: "Your general settings have been updated successfully.",
    });
  };
  
  const handleSaveNotifications = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      title: "Notification settings saved",
      description: "Your notification preferences have been updated.",
    });
  };
  
  const handleSaveSecurity = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      title: "Security settings saved",
      description: "Your security settings have been updated successfully.",
    });
  };
  
  return (
    <AdminLayout title="Admin Settings" subtitle="Manage application settings">
      <Card>
        <CardHeader>
          <CardTitle>Settings</CardTitle>
          <CardDescription>
            Manage your application settings and preferences
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-3 mb-8">
              <TabsTrigger value="general">General</TabsTrigger>
              <TabsTrigger value="notifications">Notifications</TabsTrigger>
              <TabsTrigger value="security">Security</TabsTrigger>
            </TabsList>
            
            <TabsContent value="general">
              <form onSubmit={handleSaveGeneral}>
                <div className="space-y-6">
                  <div className="space-y-4">
                    <h3 className="text-lg font-medium">Platform Settings</h3>
                    <div className="grid gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="companyName">Company Name</Label>
                        <Input id="companyName" defaultValue="Liquify Finance" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="supportEmail">Support Email</Label>
                        <Input id="supportEmail" type="email" defaultValue="support@liquify.com" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="supportPhone">Support Phone</Label>
                        <Input id="supportPhone" defaultValue="+1 (555) 123-4567" />
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <h3 className="text-lg font-medium">Loan Settings</h3>
                    <div className="grid gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="maxLoanAmount">Maximum Loan Amount</Label>
                        <Input id="maxLoanAmount" type="number" defaultValue="50000" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="minLoanAmount">Minimum Loan Amount</Label>
                        <Input id="minLoanAmount" type="number" defaultValue="1000" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="maxLoanTerm">Maximum Loan Term (months)</Label>
                        <Input id="maxLoanTerm" type="number" defaultValue="60" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="defaultInterestRate">Default Interest Rate (%)</Label>
                        <Input id="defaultInterestRate" type="number" step="0.01" defaultValue="8.99" />
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex justify-end">
                    <Button type="submit">Save Changes</Button>
                  </div>
                </div>
              </form>
            </TabsContent>
            
            <TabsContent value="notifications">
              <form onSubmit={handleSaveNotifications}>
                <div className="space-y-6">
                  <div className="space-y-4">
                    <h3 className="text-lg font-medium">Email Notifications</h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <Label htmlFor="newLoan">New Loan Applications</Label>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            Receive notifications when a new loan application is submitted
                          </p>
                        </div>
                        <Switch id="newLoan" defaultChecked />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div>
                          <Label htmlFor="loanUpdates">Loan Status Updates</Label>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            Receive notifications when a loan status changes
                          </p>
                        </div>
                        <Switch id="loanUpdates" defaultChecked />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div>
                          <Label htmlFor="payments">Payment Notifications</Label>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            Receive notifications for payment events
                          </p>
                        </div>
                        <Switch id="payments" defaultChecked />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div>
                          <Label htmlFor="systemAlerts">System Alerts</Label>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            Receive notifications for system events and maintenance
                          </p>
                        </div>
                        <Switch id="systemAlerts" defaultChecked />
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <h3 className="text-lg font-medium">Summary Reports</h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <Label htmlFor="dailyReports">Daily Reports</Label>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            Receive daily summary reports
                          </p>
                        </div>
                        <Switch id="dailyReports" />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div>
                          <Label htmlFor="weeklyReports">Weekly Reports</Label>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            Receive weekly summary reports
                          </p>
                        </div>
                        <Switch id="weeklyReports" defaultChecked />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div>
                          <Label htmlFor="monthlyReports">Monthly Reports</Label>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            Receive monthly summary reports
                          </p>
                        </div>
                        <Switch id="monthlyReports" defaultChecked />
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex justify-end">
                    <Button type="submit">Save Preferences</Button>
                  </div>
                </div>
              </form>
            </TabsContent>
            
            <TabsContent value="security">
              <form onSubmit={handleSaveSecurity}>
                <div className="space-y-6">
                  <div className="space-y-4">
                    <h3 className="text-lg font-medium">Authentication</h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <Label htmlFor="twoFactor">Two-Factor Authentication</Label>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            Require two-factor authentication for admin users
                          </p>
                        </div>
                        <Switch id="twoFactor" defaultChecked />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div>
                          <Label htmlFor="sessionTimeout">Session Timeout</Label>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            Automatically log out inactive users
                          </p>
                        </div>
                        <Switch id="sessionTimeout" defaultChecked />
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <h3 className="text-lg font-medium">Password Policy</h3>
                    <div className="grid gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="minLength">Minimum Password Length</Label>
                        <Input id="minLength" type="number" defaultValue="8" />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div>
                          <Label htmlFor="specialChars">Require Special Characters</Label>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            Require at least one special character in passwords
                          </p>
                        </div>
                        <Switch id="specialChars" defaultChecked />
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div>
                          <Label htmlFor="passwordExpiry">Password Expiry</Label>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            Force password reset every 90 days
                          </p>
                        </div>
                        <Switch id="passwordExpiry" />
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <h3 className="text-lg font-medium">API Security</h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <Label htmlFor="rateLimit">API Rate Limiting</Label>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            Enable rate limiting for API endpoints
                          </p>
                        </div>
                        <Switch id="rateLimit" defaultChecked />
                      </div>
                      
                      <div className="space-y-2">
                        <Label htmlFor="apiTokenExpiry">API Token Expiry (days)</Label>
                        <Input id="apiTokenExpiry" type="number" defaultValue="30" />
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex justify-end">
                    <Button type="submit">Save Security Settings</Button>
                  </div>
                </div>
              </form>
            </TabsContent>
          </Tabs>
        </CardContent>
        <CardFooter className="border-t px-6 py-4 flex justify-between">
          <Button variant="outline">Reset to Defaults</Button>
          <Button>Save All Changes</Button>
        </CardFooter>
      </Card>
    </AdminLayout>
  );
}