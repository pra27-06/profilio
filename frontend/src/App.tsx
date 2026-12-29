import { Route, Switch } from "wouter";
import { AuthProvider } from "@/lib/auth";
import { ThemeProvider } from "@/lib/theme";
import { ToastProvider } from "@/components/toast";
import Home from "@/pages/home";
import Login from "@/pages/login";
import Register from "@/pages/register";
import GoogleCallback from "@/pages/google-callback";
import Dashboard from "@/pages/dashboard";
import Analytics from "@/pages/analytics";
import PersonalVault from "@/pages/vault";
import Preview from "@/pages/preview";
import Settings from "@/pages/settings";
import PublicProfile from "@/pages/public-profile";
import SampleProfile from "@/pages/sample-profile";
import { PrivacyPolicy, TermsOfService, CookieNotice } from "@/pages/legal";
import { CookieBanner } from "@/components/cookie-banner";
import NotFound from "@/pages/not-found";

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <Switch>
            <Route path="/" component={Home} />
            <Route path="/login" component={Login} />
            <Route path="/register" component={Register} />
            <Route path="/google-callback" component={GoogleCallback} />
            <Route path="/dashboard" component={Dashboard} />
            <Route path="/vault" component={PersonalVault} />
            <Route path="/analytics" component={Analytics} />
            <Route path="/preview" component={Preview} />
            <Route path="/settings" component={Settings} />
            <Route path="/privacy" component={PrivacyPolicy} />
            <Route path="/terms" component={TermsOfService} />
            <Route path="/cookies" component={CookieNotice} />
            <Route path="/sample/:username" component={SampleProfile} />
            <Route path="/p/:username" component={PublicProfile} />
            <Route component={NotFound} />
          </Switch>
          <CookieBanner />
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
