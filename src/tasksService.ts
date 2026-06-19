import { auth } from "./keepService";
import { User } from "firebase/auth";

// Interfaces for Google Tasks
export interface TaskList {
  id: string;
  title: string;
  updated?: string;
}

export interface GoogleTask {
  id: string;
  title: string;
  notes?: string;
  status: "needsAction" | "completed";
  due?: string;
  completed?: string;
}

/**
 * Fetch Google Tasks Lists.
 * GET https://tasks.googleapis.com/tasks/v1/users/@me/lists
 */
export const fetchTaskLists = async (accessToken: string): Promise<TaskList[]> => {
  const url = "https://tasks.googleapis.com/tasks/v1/users/@me/lists";
  const response = await fetch(url, {
    method: "GET",
    headers: {
      "Authorization": `Bearer ${accessToken}`,
      "Accept": "application/json"
    }
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const message = errorData?.error?.message || `HTTP ${response.status} ${response.statusText}`;
    throw new Error(message);
  }

  const data = await response.json();
  return data.items || [];
};

/**
 * Create a new task list.
 * POST https://tasks.googleapis.com/tasks/v1/users/@me/lists
 */
export const createTaskList = async (accessToken: string, title: string): Promise<TaskList> => {
  const url = "https://tasks.googleapis.com/tasks/v1/users/@me/lists";
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${accessToken}`,
      "Content-Type": "application/json",
      "Accept": "application/json"
    },
    body: JSON.stringify({ title })
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const message = errorData?.error?.message || `HTTP ${response.status} ${response.statusText}`;
    throw new Error(message);
  }

  return await response.json();
};

/**
 * Fetch tasks inside a specific task list.
 * GET https://tasks.googleapis.com/tasks/v1/lists/{listId}/tasks
 */
export const fetchTasks = async (accessToken: string, listId: string): Promise<GoogleTask[]> => {
  const url = `https://tasks.googleapis.com/tasks/v1/lists/${listId}/tasks?showCompleted=true&showHidden=true`;
  const response = await fetch(url, {
    method: "GET",
    headers: {
      "Authorization": `Bearer ${accessToken}`,
      "Accept": "application/json"
    }
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const message = errorData?.error?.message || `HTTP ${response.status} ${response.statusText}`;
    throw new Error(message);
  }

  const data = await response.json();
  return data.items || [];
};

/**
 * Create a task within a list.
 * POST https://tasks.googleapis.com/tasks/v1/lists/{listId}/tasks
 */
export const createGoogleTask = async (
  accessToken: string,
  listId: string,
  title: string,
  notes?: string,
  due?: string
): Promise<GoogleTask> => {
  const url = `https://tasks.googleapis.com/tasks/v1/lists/${listId}/tasks`;
  
  const bodyData: Record<string, any> = {
    title,
    status: "needsAction"
  };

  if (notes) bodyData.notes = notes;
  if (due) bodyData.due = due; // Must be RFC 3339 formatted YYYY-MM-DDTHH:MM:SSZ

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${accessToken}`,
      "Content-Type": "application/json",
      "Accept": "application/json"
    },
    body: JSON.stringify(bodyData)
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const message = errorData?.error?.message || `HTTP ${response.status} ${response.statusText}`;
    throw new Error(message);
  }

  return await response.json();
};

/**
 * Patch/Update a task's status (needsAction or completed)
 * PATCH https://tasks.googleapis.com/tasks/v1/lists/${listId}/tasks/${taskId}
 */
export const updateGoogleTaskStatus = async (
  accessToken: string,
  listId: string,
  taskId: string,
  completed: boolean
): Promise<GoogleTask> => {
  const url = `https://tasks.googleapis.com/tasks/v1/lists/${listId}/tasks/${taskId}`;
  const response = await fetch(url, {
    method: "PATCH",
    headers: {
      "Authorization": `Bearer ${accessToken}`,
      "Content-Type": "application/json",
      "Accept": "application/json"
    },
    body: JSON.stringify({
      id: taskId,
      status: completed ? "completed" : "needsAction"
    })
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const message = errorData?.error?.message || `HTTP ${response.status} ${response.statusText}`;
    throw new Error(message);
  }

  return await response.json();
};

/**
 * Delete a Google Task.
 * DELETE https://tasks.googleapis.com/tasks/v1/lists/${listId}/tasks/${taskId}
 */
export const deleteGoogleTask = async (
  accessToken: string,
  listId: string,
  taskId: string
): Promise<void> => {
  const url = `https://tasks.googleapis.com/tasks/v1/lists/${listId}/tasks/${taskId}`;
  const response = await fetch(url, {
    method: "DELETE",
    headers: {
      "Authorization": `Bearer ${accessToken}`,
      "Accept": "application/json"
    }
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const message = errorData?.error?.message || `HTTP ${response.status} ${response.statusText}`;
    throw new Error(message);
  }
};
