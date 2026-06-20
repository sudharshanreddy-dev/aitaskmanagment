import { prisma } from "../../config/db";
import { redis, cacheKeys } from "../../config/redis";
import { geminiModel } from "../../config/gemini";
import { AppError } from "../../middleware/errorHandler";

interface TaskRecommendation {
  taskId: string;
  priorityScore: number;
  reason: string;
}

interface ScheduleItem {
  taskId: string;
  suggestedStart: string;
  suggestedEnd: string;
}

export interface AIRecommendationResponse {
  priorityList: TaskRecommendation[];
  schedule: ScheduleItem[];
  insight: string;
  cached: boolean;
}

const buildPrompt = (
  tasks: Array<{
    id: string;
    title: string;
    description: string | null;
    dueDate: Date | null;
    priority: string;
    estimatedMinutes: number | null;
    status: string;
  }>
): string => {
  const taskList = tasks
    .map(
      (t, i) =>
        `${i + 1}. ID: ${t.id}
   Title: ${t.title}
   Description: ${t.description || "None"}
   Due Date: ${t.dueDate ? t.dueDate.toISOString() : "No due date"}
   Priority: ${t.priority}
   Status: ${t.status}
   Estimated Time: ${t.estimatedMinutes ? `${t.estimatedMinutes} minutes` : "Unknown"}`
    )
    .join("\n\n");

  const currentDate = new Date().toISOString();

  return `You are an AI productivity assistant. Analyze the following tasks and provide recommendations.

Current Date/Time: ${currentDate}

TASKS:
${taskList}

Respond ONLY with a valid JSON object in this exact format (no markdown, no extra text):
{
  "priorityList": [
    {
      "taskId": "task-uuid-here",
      "priorityScore": 9.5,
      "reason": "Brief reason why this task is high priority"
    }
  ],
  "schedule": [
    {
      "taskId": "task-uuid-here",
      "suggestedStart": "2024-01-15T09:00:00.000Z",
      "suggestedEnd": "2024-01-15T10:30:00.000Z"
    }
  ],
  "insight": "A 2-3 sentence productivity insight based on the task list, patterns observed, and actionable advice."
}

Rules:
- priorityScore must be a number between 1-10 (10 = highest priority)
- Sort priorityList from highest to lowest score
- Schedule tasks during typical working hours (9 AM - 6 PM)
- Only include PENDING and IN_PROGRESS tasks in the schedule
- The insight should be practical and specific to these tasks
- Return ALL tasks in priorityList regardless of status`;
};

const parseAIResponse = (
  rawText: string
): Omit<AIRecommendationResponse, "cached"> => {
  try {
    // Strip any markdown code blocks if present
    const cleaned = rawText
      .replace(/```json\n?/g, "")
      .replace(/```\n?/g, "")
      .trim();

    const parsed = JSON.parse(cleaned);

    if (
      !parsed.priorityList ||
      !Array.isArray(parsed.priorityList) ||
      !parsed.schedule ||
      !Array.isArray(parsed.schedule) ||
      typeof parsed.insight !== "string"
    ) {
      throw new Error("Invalid AI response structure");
    }

    return parsed;
  } catch {
    throw new AppError(
      "Failed to parse AI response",
      500,
      "AI_PARSE_ERROR"
    );
  }
};

export const getAIRecommendations = async (
  userId: string,
  projectId?: string
): Promise<AIRecommendationResponse> => {
  // Check cache first
  const cacheKey = cacheKeys.aiRecommendations(userId);
  const cached = await redis.get<AIRecommendationResponse>(cacheKey);

  if (cached) {
    return { ...cached, cached: true };
  }

  // Fetch tasks
  const tasks = await prisma.task.findMany({
    where: {
      userId,
      ...(projectId && { projectId }),
      status: { not: "COMPLETED" },
    },
    orderBy: { dueDate: "asc" },
  });

  if (tasks.length === 0) {
    return {
      priorityList: [],
      schedule: [],
      insight:
        "No pending tasks found. Create some tasks to get AI recommendations!",
      cached: false,
    };
  }

  // Call Gemini API
  const prompt = buildPrompt(tasks);
  const result = await geminiModel.generateContent(prompt);
  const rawText = result.response.text();

  const recommendations = parseAIResponse(rawText);

  // Update tasks with AI scores in the database
  const updatePromises = recommendations.priorityList.map((item) =>
    prisma.task.updateMany({
      where: { id: item.taskId, userId },
      data: { aiPriorityScore: item.priorityScore },
    })
  );

  const scheduleUpdatePromises = recommendations.schedule.map((item) =>
    prisma.task.updateMany({
      where: { id: item.taskId, userId },
      data: {
        aiScheduledDate: new Date(item.suggestedStart),
        aiSuggestedTime: `${item.suggestedStart} - ${item.suggestedEnd}`,
      },
    })
  );

  // Update latest insight on user
  await Promise.all([
    ...updatePromises,
    ...scheduleUpdatePromises,
    prisma.user.update({
      where: { id: userId },
      data: { latestInsight: recommendations.insight },
    }),
  ]);

  const response: AIRecommendationResponse = {
    ...recommendations,
    cached: false,
  };

  // Cache the result for 1 hour
  await redis.setex(cacheKey, 3600, JSON.stringify(response));

  return response;
};
