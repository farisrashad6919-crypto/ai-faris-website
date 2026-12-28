export type IeltsTrack = "academic" | "general";
export type WritingTask = "task1" | "task2";
export type WritingPrompt = { id: string; title: string; text: string; task: WritingTask; track: IeltsTrack | null; imageUrl: string | null; createdAt: string };
