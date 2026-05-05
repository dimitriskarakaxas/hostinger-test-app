import TodoApp from "./components/TodoApp";

export default function Home() {
  return (
    <main className="flex-1 flex items-start justify-center p-6 sm:p-10 bg-neutral-50 dark:bg-neutral-950">
      <div className="w-full max-w-xl mt-8">
        <h1 className="text-3xl font-semibold tracking-tight mb-1 text-neutral-900 dark:text-neutral-100">
          To-Do
        </h1>
        <p className="text-sm text-neutral-500 dark:text-neutral-400 mb-6">
          Stays in your browser via localStorage.
        </p>
        <TodoApp />
      </div>
    </main>
  );
}
