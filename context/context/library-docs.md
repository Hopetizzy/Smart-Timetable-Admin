# Library Docs

## Convex

Convex is the core backend. It handles real-time subscriptions, schema enforcement, document storage, and database access.

### Database Mutations & Queries

* **Read Query**: Always bind queries directly to components. Convex handles reactivity automatically.
  ```typescript
  import { useQuery } from "convex/react";
  import { api } from "../../../convex/_generated/api";

  const courses = useQuery(api.courses.listByDepartment, { departmentId });
  ```
* **Write Mutation**: Call mutations within event handlers or form submissions.
  ```typescript
  import { useMutation } from "convex/react";
  import { api } from "../../../convex/_generated/api";

  const createRoom = useMutation(api.rooms.create);
  const handleSubmit = async (data) => {
    await createRoom({ roomName: data.name, capacity: data.capacity });
  };
  ```

### Schema Definitions (`convex/schema.ts`)
Declare document attributes and search indexes:
```typescript
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  departments: defineTable({
    name: v.string(),
    code: v.string(),
  }).index("by_code", ["code"]),
});
```

---

## Zod

Zod handles schema validation on both client forms and Convex server inputs.

### Shared Schemas (`packages/validation/`)
Define validators to share across Vite and Expo:
```typescript
import { z } from "zod";

export const CourseSchema = z.object({
  code: z.string().min(3).max(10),
  title: z.string().min(3),
  creditUnit: z.number().int().min(1).max(6),
  lecturerId: z.string(),
});
```

---

## Zustand

Zustand handles lightweight client-side state in the mobile client. It cache-stores student/lecturer timetables locally for fast offline access.

### Schedule Store Example
```typescript
import { create } from "zustand";

interface TimetableState {
  cachedTimetable: any;
  setTimetable: (timetable: any) => void;
}

export const useTimetableStore = create<TimetableState>((set) => ({
  cachedTimetable: null,
  setTimetable: (timetable) => set({ cachedTimetable: timetable }),
}));
```

---

## Expo Router & NativeWind

Expo Router provides folder-based routing in the mobile app, and NativeWind provides Tailwind CSS styling utilities.

### Mobile Navigation Actions
```typescript
import { useRouter } from "expo-router";

const router = useRouter();
router.push("/timetable/details");
```

### NativeWind Class Styling
Ensure classes map to our design tokens:
```tsx
<View className="bg-background p-4 rounded-xl border border-border">
  <Text className="text-text-primary text-base font-semibold">Today's Schedule</Text>
</View>
```

---

## PDF Generation (`@react-pdf/renderer`)

Used in the student client and admin workspace to generate A4 print layouts of schedules.

### A4 Table Formatting Pattern
```tsx
import { Document, Page, Text, View, StyleSheet, renderToBuffer } from "@react-pdf/renderer";

const styles = StyleSheet.create({
  page: { padding: 30, backgroundColor: "#FFFFFF" },
  header: { fontSize: 16, fontFamily: "Helvetica-Bold", marginBottom: 15 },
  table: { display: "flex", flexDirection: "column", width: "100%" },
});

const TimetablePDF = ({ data }) => (
  <Document>
    <Page size="A4" orientation="landscape" style={styles.page}>
      <Text style={styles.header}>Hope Tech University timetable</Text>
      {/* Grid layouts go here */}
    </Page>
  </Document>
);
```
