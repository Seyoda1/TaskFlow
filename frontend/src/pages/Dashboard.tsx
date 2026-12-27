function Dashboard() {
  return (
    <>
      <section className="dashboard-intro">
        <h2>Welcome to TaskFlow</h2>
        <p>Organize your tasks, priorities, and progress in one workspace.</p>
      </section>
      <section className="dashboard-empty" aria-labelledby="dashboard-empty-title">
        <h2 id="dashboard-empty-title">Your tasks</h2>
        <p>Task management will appear here when the workspace is connected.</p>
      </section>
    </>
  );
}

export default Dashboard;
