export interface Note {
    id: string;
    title: string;
    content: string;
    created: string;
    updated: string;
}

interface PluginNote {
    id: string;
    title?: string;
    content?: string;
    createdAt?: string;
    updatedAt?: string;
}

function mapPluginNote(item: PluginNote): Note {
    return {
        id: item.id,
        title: item.title || "Untitled Note",
        content: item.content || "",
        created: item.createdAt || "",
        updated: item.updatedAt || "",
    };
}

export async function getListNotes(): Promise<Note[]> {
    try {
        const res = await fetch("/api/notes");
        if (!res.ok) {
            throw new Error(`Failed to fetch notes: ${res.statusText}`);
        }
        const items: PluginNote[] = await res.json();
        return Array.isArray(items) ? items.map(mapPluginNote) : [];
    } catch (error) {
        console.error("Failed to fetch notes:", error);
        return [];
    }
}

export async function createNote(title: string, content: string): Promise<Note | null> {
    try {
        const res = await fetch("/api/notes", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ title, content }),
        });

        if (!res.ok) {
            throw new Error(`Failed to create note: ${res.statusText}`);
        }

        const item: PluginNote = await res.json();
        return item?.id ? mapPluginNote(item) : null;
    } catch (error) {
        console.error("Failed to create note:", error);
        return null;
    }
}

export async function updateNote(id: string, title: string, content: string): Promise<Note | null> {
    try {
        const res = await fetch("/api/notes", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id, title, content }),
        });

        if (!res.ok) {
            throw new Error(`Failed to update note: ${res.statusText}`);
        }

        const item: PluginNote = await res.json();
        return item?.id ? mapPluginNote(item) : null;
    } catch (error) {
        console.error("Failed to update note:", error);
        return null;
    }
}
