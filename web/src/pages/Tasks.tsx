import { useState } from "react";
import { useTasks } from "@/lib/hooks";
import { TaskForm, TaskGroup, useGroupedTasks } from "@/components/tasks";
import { Button, Card, PageHeader, Spinner } from "@/components/ui";

export function Tasks() {
  const tasks = useTasks();
  const groups = useGroupedTasks(tasks.data);
  const [adding, setAdding] = useState(false);
  const [showDone, setShowDone] = useState(false);

  return (
    <>
      <PageHeader
        title="Tasks"
        sub="Every little thing, so none of them live in your head."
        action={
          <Button onClick={() => setAdding(!adding)}>
            {adding ? "Close" : "+ New task"}
          </Button>
        }
      />
      {adding && (
        <Card className="mb-6">
          <TaskForm onDone={() => setAdding(false)} />
        </Card>
      )}
      {tasks.isLoading ? (
        <Spinner />
      ) : (
        <>
          <TaskGroup title="Overdue" tasks={groups.overdue} tone="red" />
          <TaskGroup title="Due today" tasks={groups.today} tone="red" />
          <TaskGroup title="Upcoming" tasks={groups.upcoming} tone="amber" />
          <TaskGroup title="No date" tasks={groups.unscheduled} />
          {groups.done.length > 0 && (
            <div className="mt-8">
              <Button variant="ghost" size="sm" onClick={() => setShowDone(!showDone)}>
                {showDone ? "Hide" : "Show"} completed ({groups.done.length})
              </Button>
              {showDone && (
                <div className="mt-2">
                  <TaskGroup title="Done" tasks={groups.done} />
                </div>
              )}
            </div>
          )}
        </>
      )}
    </>
  );
}
