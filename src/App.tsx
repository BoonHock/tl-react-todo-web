import "./App.css";
import { useAuth } from "./context/AuthContext";
import AuthForm from "./components/login/Login";
import TodosScreen from "./components/todo/Todo";

function App() {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <AuthForm />;
  }

  return <TodosScreen />;
}

export default App;
