const english = {
  status: "The app shell is ready.",
  question: "What can I do here?",
  answer:
    "You can check that bsscomb loads and responds to your keyboard. Hive editing is still in development.",
};

export function App({ messages = english }: { messages?: typeof english }) {
  return (
    <main>
      <h1>bsscomb</h1>
      <p>{messages.status}</p>
      <details>
        <summary>{messages.question}</summary>
        <p>{messages.answer}</p>
      </details>
    </main>
  );
}
