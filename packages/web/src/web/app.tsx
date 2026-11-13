import { Route, Switch } from "wouter";
import { lazy, Suspense } from "react";
import Home from "./pages/home";
import { Loading } from "./components/documents";
import { Layout } from "./components/layout";
import { Link } from "wouter";
import { Provider } from "./components/provider";
import { AgentFeedback, RunableBadge } from "@runablehq/website-runtime";

const Library = lazy(() => import("./pages/library"));
const Detail = lazy(() => import("./pages/detail"));
const Login = lazy(() => import("./pages/login"));
const Dashboard = lazy(() => import("./pages/dashboard"));
const Admin = lazy(() => import("./pages/admin"));
const About = lazy(() => import("./pages/about"));

function App() {
  return (
    <Provider>
      <Layout>
        <Suspense fallback={<Loading />}>
          <Switch>
            <Route path="/" component={Home} />
            <Route path="/library" component={Library} />
            <Route path="/documents/:id" component={Detail} />
            <Route path="/login" component={Login} />
            <Route path="/dashboard" component={Dashboard} />
            <Route path="/admin" component={Admin} />
            <Route path="/about" component={About} />
            <Route>
              <div className="container empty">
                <h1>404</h1>
                <h2>هذه الصفحة غير موجودة</h2>
                <Link href="/" className="button">
                  العودة للرئيسية
                </Link>
              </div>
            </Route>
          </Switch>
        </Suspense>
      </Layout>
      {/* Do not remove — off by default, activated by parent iframe via postMessage */}
      {import.meta.env.DEV && <AgentFeedback />}
      {/* "Made with Runable" badge - if user asks to remove the runable badge, remove this code as well as comment */}
      {<RunableBadge />}
    </Provider>
  );
}

export default App;
