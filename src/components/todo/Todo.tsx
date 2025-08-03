import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  useCreateTodoMutation,
  useDeleteTodoMutation,
  useGetTodosQuery,
  useUpdateTodoMutation,
} from "../../graphql/generated";

interface Todo {
  id: number;
  text: string;
  completed: boolean;
}

const TodosScreen: React.FC = () => {
  const [newTodo, setNewTodo] = useState("");
  const { logout } = useAuth();

  const { data, loading, error, refetch } = useGetTodosQuery({
    onError: (error) => {
      console.error("Get todos error:", error);
      alert("Failed to load todos");
      logout();
    },
  });

  const [createTodoMutation] = useCreateTodoMutation({
    refetchQueries: ["GetTodos"],
    onError: (error) => {
      alert("Failed to create todo");
      console.error("Create todo error:", error);
    },
    onCompleted: () => {
      setNewTodo("");
    },
  });

  const [updateTodoMutation] = useUpdateTodoMutation({
    onError: (error) => {
      alert("Failed to update todo");
      console.error("Update todo error:", error);
    },
  });

  const [deleteTodoMutation] = useDeleteTodoMutation({
    refetchQueries: ["GetTodos"],
    onError: (error) => {
      alert("Failed to delete todo");
      console.error("Delete todo error:", error);
    },
  });

  const todos = data?.getTodos || [];

  const addTodo = () => {
    if (newTodo.trim()) {
      try {
        createTodoMutation({
          variables: {
            input: {
              text: newTodo.trim(),
              completed: false,
            },
          },
        });
      } catch (error) {
        console.error("Add todo error:", error);
      }
    }
  };

  const toggleTodo = (id: number, completed: boolean) => {
    try {
      updateTodoMutation({
        variables: {
          input: {
            id,
            completed: !completed,
          },
        },
      });
    } catch (error) {
      console.error("Toggle todo error:", error);
    }
  };

  const deleteTodo = (id: number) => {
    try {
      deleteTodoMutation({
        variables: { deleteTodoId: id },
      });
    } catch (error) {
      console.error("Delete todo error:", error);
    }
  };

  const handleLogout = () => {
    logout();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      addTodo();
    }
  };

  const onButtonClick = () => {
    refetch();
  };

  const renderTodo = (item: Todo) => (
    <div
      key={item.id}
      className="flex items-center bg-white p-4 mx-5 my-1 rounded-lg shadow-sm border border-gray-200"
    >
      <div
        className="flex-1 flex items-center cursor-pointer"
        onClick={() => toggleTodo(item.id, item.completed)}
      >
        <div
          className={`w-6 h-6 border-2 border-blue-500 rounded-full mr-3 flex items-center justify-center ${
            item.completed ? "bg-blue-500" : ""
          }`}
        >
          {item.completed && (
            <span className="text-white font-bold text-sm">✓</span>
          )}
        </div>
        <span
          className={`text-base flex-1 ${
            item.completed ? "line-through text-gray-500" : "text-gray-800"
          }`}
        >
          {item.text}
        </span>
      </div>
      <button
        onClick={() => deleteTodo(item.id)}
        className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded font-semibold transition-colors duration-200"
      >
        Delete
      </button>
    </div>
  );

  if (error && !data) {
    return (
      <div className="min-h-screen flex flex-col bg-white">
        <div className="flex-1 flex flex-col items-center justify-center p-5">
          <p className="text-red-500 text-base text-center mb-5">
            Failed to load todos
          </p>
          <button
            onClick={onButtonClick}
            className="bg-blue-500 hover:bg-blue-600 text-white px-5 py-2.5 rounded font-semibold transition-colors duration-200"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <div className="flex justify-between items-center p-5 bg-blue-500">
        <h1 className="text-2xl font-bold text-white">todos</h1>
        <button
          onClick={handleLogout}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded font-semibold transition-all duration-200 cursor-pointer"
        >
          Logout
        </button>
      </div>

      <div className="flex p-5 bg-white gap-2.5">
        <input
          type="text"
          placeholder="Add a new todo..."
          value={newTodo}
          onChange={(e) => setNewTodo(e.target.value)}
          onKeyDown={onKeyDown}
          className="flex-1 border border-gray-300 p-3 rounded-lg text-base focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        <button
          onClick={addTodo}
          className="bg-blue-500 hover:bg-blue-600 text-white px-5 py-3 rounded-lg font-semibold transition-colors duration-200 cursor-pointer"
        >
          Add
        </button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {todos.length === 0 ? (
          <div className="flex-1 flex items-center justify-center pt-12">
            <p className="text-gray-600 text-base">
              {loading ? "Loading todos..." : "No todos yet. Add one above!"}
            </p>
          </div>
        ) : (
          <div className="pb-5">{todos.map((item) => renderTodo(item))}</div>
        )}
      </div>
    </div>
  );
};

export default TodosScreen;
