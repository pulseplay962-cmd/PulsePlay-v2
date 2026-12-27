import { supabase } from "../lib/supabase";
import { trackEvent } from "./analytics";

export type Feedback = {
    id?: string;
    name?: string;
    email?: string;
    rating: number;
    category: string;
    message: string;
    created_at?: string;
};

export async function submitFeedback(
    feedback: Omit<Feedback, "id" | "created_at">
): Promise<void> {
    const { error } = await supabase
        .from("feedback")
        .insert([
            feedback
        ]);

    if (error) {
        throw error;
    }

    // Track only the successful action and its non-sensitive category.
    void trackEvent({
        eventType: "feedback_submit",
        contentType: "feedback",
        contentTitle: feedback.category,
    });
}