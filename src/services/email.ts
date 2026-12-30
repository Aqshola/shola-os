export async function sendEmail(sender: string, content: string): Promise<boolean> {
    try {
        const res = await fetch("/api/email", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ sender, content }),
        });

        if (!res.ok) {
            throw new Error(`Failed to send email: ${res.statusText}`);
        }

        return true;
    } catch (error) {
        console.error("Failed to send email:", error);
        return false;
    }
}
