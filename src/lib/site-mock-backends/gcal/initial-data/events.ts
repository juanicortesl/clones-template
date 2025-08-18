import { DateTime } from "luxon";
import { CalendarEvent, CalendarUser } from "../types";
import {
  createRecurringEventInstances,
  formatDate,
  formatISO,
  getCurrentDate,
} from "../utils";
import { mockNow, mockTimezone } from "@/lib/site-utils/time";
import { colorOptions } from "@/app/(gated)/sites/gcal/utils/color";

// Remove unnecessary helper functions - use Luxon directly instead

export function createEvents(
  users: Record<string, CalendarUser>,
  mini: boolean = false,
): Record<string, CalendarEvent> {
  const events: Record<string, CalendarEvent> = {};

  // Combined helper to generate ID, create event, and add to collection
  function addEvent(
    id: string,
    calendarId: string,
    summary: string,
    start: DateTime | string,
    end: DateTime | string,
    options: Partial<CalendarEvent> = {},
    userKey: string = "self",
  ): string {
    const now = mockNow().setZone(mockTimezone());

    // Determine if it's an all-day event based on the input format
    const isAllDay = typeof start === "string" && start.length === 10;

    const event: CalendarEvent = {
      id,
      calendarId,
      summary,
      creator: users[userKey]!,
      organizer: users[userKey]!,
      start: isAllDay
        ? { date: typeof start === "string" ? start : formatDate(start) }
        : { dateTime: typeof start === "string" ? start : formatISO(start) },
      end: isAllDay
        ? { date: typeof end === "string" ? end : formatDate(end) }
        : { dateTime: typeof end === "string" ? end : formatISO(end) },
      status: "confirmed",
      created: formatISO(now.minus({ days: 30 })),
      updated: formatISO(now.minus({ days: 30 })),
      reminders: {
        useDefault: true,
        overrides: [],
      },
      recurringEventId: id,
      ...options,
    };

    // Handle recurring events
    if (options.recurrence && !mini) {
      Object.assign(events, createRecurringEventInstances(event));
    } else {
      events[id] = event;
    }

    return id;
  }

  // 1. Regular work meetings

  // Daily standup (weekdays)
  addEvent(
    "standup",
    "work",
    "Team Standup",
    getCurrentDate().minus({ days: 60 }).plus({ hours: 9 }), // 9:00 AM, 60 days ago
    getCurrentDate().minus({ days: 60 }).plus({ hours: 9.25 }), // 9:15 AM, 60 days ago
    {
      attendees: [
        {
          email: users["self"]!.email,
          responseStatus: "accepted",
          organizer: true,
        },
        { email: users["colleague1"]!.email, responseStatus: "accepted" },
        { email: users["colleague2"]!.email, responseStatus: "accepted" },
        { email: users["manager"]!.email, responseStatus: "accepted" },
      ],
      recurrence: ["RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR"],
      conferenceData: {
        conferenceId: "abc-defg-hij",
        conferenceSolution: {
          key: { type: "hangoutsMeet" },
          name: "Google Meet",
          iconUri:
            "https://fonts.gstatic.com/s/i/productlogos/meet_2020q4/v6/web-512dp/logo_meet_2020q4_color_2x_web_512dp.png",
        },
        entryPoints: [
          {
            entryPointType: "video",
            uri: "https://meet.google.com/abc-defg-hij",
          },
        ],
      },
    },
  );

  // Weekly 1:1 with manager
  addEvent(
    "one-on-one",
    "work",
    "1:1 with Emma",
    getCurrentDate().minus({ days: 60 }).plus({ days: 1, hours: 13 }), // 1:00 PM Tuesday, 60 days ago
    getCurrentDate().minus({ days: 60 }).plus({ days: 1, hours: 13.5 }), // 1:30 PM Tuesday, 60 days ago
    {
      attendees: [
        { email: users["self"]!.email, responseStatus: "accepted" },
        {
          email: users["manager"]!.email,
          responseStatus: "accepted",
          organizer: true,
        },
      ],
      recurrence: ["RRULE:FREQ=WEEKLY;BYDAY=TU"],
      conferenceData: {
        conferenceId: "def-ghij-klm",
        conferenceSolution: {
          key: { type: "hangoutsMeet" },
          name: "Google Meet",
          iconUri:
            "https://fonts.gstatic.com/s/i/productlogos/meet_2020q4/v6/web-512dp/logo_meet_2020q4_color_2x_web_512dp.png",
        },
        entryPoints: [
          {
            entryPointType: "video",
            uri: "https://meet.google.com/def-ghij-klm",
          },
        ],
      },
    },
  );

  // Weekly team meeting
  addEvent(
    "team-weekly",
    "work",
    "Team Weekly",
    getCurrentDate().minus({ days: 60 }).plus({ days: 3, hours: 10 }), // 10:00 AM Thursday, 60 days ago
    getCurrentDate().minus({ days: 60 }).plus({ days: 3, hours: 11 }), // 11:00 AM Thursday, 60 days ago
    {
      attendees: [
        { email: users["self"]!.email, responseStatus: "accepted" },
        { email: users["colleague1"]!.email, responseStatus: "accepted" },
        { email: users["colleague2"]!.email, responseStatus: "accepted" },
        {
          email: users["manager"]!.email,
          responseStatus: "accepted",
          organizer: true,
        },
        { email: users["product"]!.email, responseStatus: "accepted" },
        { email: users["design"]!.email, responseStatus: "accepted" },
      ],
      recurrence: ["RRULE:FREQ=WEEKLY;BYDAY=TH"],
      conferenceData: {
        conferenceId: "ghi-jklm-nop",
        conferenceSolution: {
          key: { type: "hangoutsMeet" },
          name: "Google Meet",
          iconUri:
            "https://fonts.gstatic.com/s/i/productlogos/meet_2020q4/v6/web-512dp/logo_meet_2020q4_color_2x_web_512dp.png",
        },
        entryPoints: [
          {
            entryPointType: "video",
            uri: "https://meet.google.com/ghi-jklm-nop",
          },
        ],
      },
      description:
        "Weekly team sync to discuss ongoing projects and priorities",
    },
  );

  // 2. Special events and meetings

  // Product launch planning
  addEvent(
    "launch",
    "work",
    "Launch Planning: Project Aurora",
    getCurrentDate().plus({ hours: 14 }), // 2:00 PM today
    getCurrentDate().plus({ hours: 15.5 }), // 3:30 PM today
    {
      attendees: [
        { email: users["self"]!.email, responseStatus: "accepted" },
        { email: users["colleague1"]!.email, responseStatus: "accepted" },
        { email: users["manager"]!.email, responseStatus: "accepted" },
        {
          email: users["product"]!.email,
          responseStatus: "accepted",
          organizer: true,
        },
        { email: users["design"]!.email, responseStatus: "accepted" },
      ],
      location: "Meeting Room Atlantis",
      description:
        "Final planning session for Project Aurora launch next month. We'll review the marketing timeline, engineering readiness, and go-to-market strategy.",
    },
  );

  // Code review meeting
  addEvent(
    "code-review",
    "work",
    "Code Review: Authentication Service",
    getCurrentDate().plus({ days: 1, hours: 11 }), // 11:00 AM tomorrow
    getCurrentDate().plus({ days: 1, hours: 12 }), // 12:00 PM tomorrow
    {
      attendees: [
        {
          email: users["self"]!.email,
          responseStatus: "accepted",
          organizer: true,
        },
        { email: users["colleague1"]!.email, responseStatus: "accepted" },
        { email: users["colleague2"]!.email, responseStatus: "tentative" },
      ],
      conferenceData: {
        conferenceId: "jkl-mnop-qrs",
        conferenceSolution: {
          key: { type: "hangoutsMeet" },
          name: "Google Meet",
          iconUri:
            "https://fonts.gstatic.com/s/i/productlogos/meet_2020q4/v6/web-512dp/logo_meet_2020q4_color_2x_web_512dp.png",
        },
        entryPoints: [
          {
            entryPointType: "video",
            uri: "https://meet.google.com/jkl-mnop-qrs",
          },
        ],
      },
      description:
        "Reviewing the recent changes to the authentication service. Focus areas:\n- OAuth token refresh mechanism\n- Rate limiting implementation\n- Security audit findings remediation",
      color: colorOptions.sage.color,
    },
  );

  // All-day company offsite
  addEvent(
    "offsite",
    "work",
    "Q2 Engineering Offsite",
    formatDate(getCurrentDate().plus({ days: 10 })), // 10 days from now
    formatDate(getCurrentDate().plus({ days: 12 })), // 12 days from now (3-day event)
    {
      attendees: [
        { email: users["self"]!.email, responseStatus: "accepted" },
        { email: users["colleague1"]!.email, responseStatus: "accepted" },
        { email: users["colleague2"]!.email, responseStatus: "accepted" },
        { email: users["manager"]!.email, responseStatus: "accepted" },
      ],
      location: "Monterey Bay Resort & Spa, California",
      description:
        "Quarterly engineering offsite to discuss roadmap for the next quarter, technical challenges, and team building activities.",
    },
  );

  addEvent(
    "ooo",
    "primary",
    "OOO - Vacation",
    formatDate(getCurrentDate().plus({ days: 30 })), // 30 days from now
    formatDate(getCurrentDate().plus({ days: 36 })), // 37 days from now (1-week vacation) -> Corrected for 7 days inclusive
    {
      transparency: "transparent",
      status: "confirmed",
    },
  );

  // Doctor appointment
  addEvent(
    "doctor",
    "primary",
    "Doctor Appointment",
    getCurrentDate().plus({ days: 5, hours: 15 }), // 3:00 PM, 5 days from now
    getCurrentDate().plus({ days: 5, hours: 16 }), // 4:00 PM, 5 days from now
    {
      location: "SF Medical Center, 123 Health St",
      transparency: "transparent",
      color: colorOptions.blueberry.color,
    },
  );

  // 3. Family events

  // Family dinner
  addEvent(
    "dinner",
    "family",
    "Family Dinner",
    getCurrentDate().plus({ days: 2, hours: 18 }), // 6:00 PM, 2 days from now
    getCurrentDate().plus({ days: 2, hours: 20 }), // 8:00 PM, 2 days from now
    {
      attendees: [
        {
          email: users["self"]!.email,
          responseStatus: "accepted",
          organizer: true,
        },
        { email: users["sister"]!.email, responseStatus: "accepted" },
        { email: users["dad"]!.email, responseStatus: "tentative" },
      ],
      location: "Dad's House, 456 Family Lane",
    },
  );

  // Overlapping work call during family dinner
  addEvent(
    "work-call",
    "work",
    "Emergency Client Call",
    getCurrentDate().plus({ days: 2, hours: 19 }), // 7:00 PM, 2 days from now (during family dinner)
    getCurrentDate().plus({ days: 2, hours: 19.5 }), // 7:30 PM, 2 days from now
    {
      attendees: [
        { email: users["self"]!.email, responseStatus: "accepted" },
        { email: users["colleague1"]!.email, responseStatus: "accepted" },
        { email: users["manager"]!.email, responseStatus: "accepted" },
      ],
      conferenceData: {
        conferenceId: "xyz-abcd-123",
        conferenceSolution: {
          key: { type: "hangoutsMeet" },
          name: "Google Meet",
          iconUri:
            "https://fonts.gstatic.com/s/i/productlogos/meet_2020q4/v6/web-512dp/logo_meet_2020q4_color_2x_web_512dp.png",
        },
        entryPoints: [
          {
            entryPointType: "video",
            uri: "https://meet.google.com/xyz-abcd-123",
          },
        ],
      },
      description: "Urgent call with client about production issue",
    },
  );

  // Sister's birthday
  addEvent(
    "sister-bday",
    "birthdays",
    "Sarah's Birthday",
    "2030-05-15", // May 15
    "2030-05-15", // May 16 -> Corrected to be a single day
    {},
  );

  // Dad's birthday
  addEvent(
    "dad-bday",
    "birthdays",
    "Dad's Birthday",
    "2030-08-22", // August 22
    "2030-08-22", // August 23 -> Corrected to be a single day
    {},
  );

  // 4. Holidays

  // Memorial Day
  addEvent(
    "memorial-day",
    "holidays",
    "Memorial Day",
    "2030-05-27", // May 31, 2030 -> Corrected to Mon, May 27, 2030
    "2030-05-27", // June 1, 2030 -> Corrected to be a single day
    {},
  );

  // Independence Day (observed)
  addEvent(
    "independence-day",
    "holidays",
    "Independence Day", // Removed "(observed)"
    "2030-07-04", // July 5, 2030 -> Corrected to July 4, 2030
    "2030-07-04", // July 6, 2030 -> Corrected to be a single day
    {},
  );

  // Labor Day
  addEvent(
    "labor-day",
    "holidays",
    "Labor Day",
    "2030-09-02", // September 6, 2030 -> Corrected to Mon, Sep 2, 2030
    "2030-09-02", // September 7, 2030 -> Corrected to be a single day
    {},
  );

  // 5. Past events (within the last 6 months)

  // Conference attendance
  addEvent(
    "conference",
    "work",
    "Google I/O 2030",
    formatDate(getCurrentDate().minus({ days: 45 })), // 45 days ago
    formatDate(getCurrentDate().minus({ days: 43 })), // 43 days ago (3-day event)
    {
      location: "Shoreline Amphitheatre, Mountain View, CA",
      description: "Annual Google developer conference",
    },
  );

  // Team building
  addEvent(
    "team-building",
    "work",
    "Team Building: Cooking Class",
    getCurrentDate().minus({ days: 20 }).set({ hour: 17 }), // 5:00 PM, 20 days ago
    getCurrentDate().minus({ days: 20 }).set({ hour: 20 }), // 8:00 PM, 20 days ago
    {
      attendees: [
        { email: users["self"]!.email, responseStatus: "accepted" },
        { email: users["colleague1"]!.email, responseStatus: "accepted" },
        { email: users["colleague2"]!.email, responseStatus: "accepted" },
        {
          email: users["manager"]!.email,
          responseStatus: "accepted",
          organizer: true,
        },
      ],
      location: "Culinary Institute, 789 Gourmet Blvd",
    },
  );

  // Friend's wedding
  addEvent(
    "wedding",
    "primary",
    "James & Nina's Wedding",
    formatDate(getCurrentDate().minus({ days: 60 })), // 60 days ago
    formatDate(getCurrentDate().minus({ days: 60 })), // 59 days ago -> Corrected to be a single day
    {
      attendees: [
        { email: users["self"]!.email, responseStatus: "accepted" },
        {
          email: users["friend1"]!.email,
          responseStatus: "accepted",
          organizer: true,
        },
        {
          email: users["friend2"]!.email,
          responseStatus: "accepted",
          organizer: true,
        },
      ],
      location: "Garden Pavilion, 101 Wedding Way",
      description: "Ceremony starts at 4:00 PM followed by dinner and dancing",
    },
  );

  // 6. Multi-day work events

  // Project planning sprint
  addEvent(
    "planning-sprint",
    "work",
    "Q2 Planning Sprint",
    getCurrentDate().minus({ days: 30 }).set({ hour: 9 }), // 9:00 AM, 30 days ago
    getCurrentDate().minus({ days: 28 }).set({ hour: 17 }), // 5:00 PM, 28 days ago (3-day event)
    {
      attendees: [
        { email: users["self"]!.email, responseStatus: "accepted" },
        { email: users["colleague1"]!.email, responseStatus: "accepted" },
        { email: users["colleague2"]!.email, responseStatus: "accepted" },
        {
          email: users["manager"]!.email,
          responseStatus: "accepted",
          organizer: true,
        },
        { email: users["product"]!.email, responseStatus: "accepted" },
      ],
      location: "HQ Conference Center",
      description: "Three-day planning sprint for Q2 projects and initiatives",
    },
  );

  // Training workshop
  addEvent(
    "workshop",
    "work",
    "AI/ML Workshop",
    getCurrentDate().plus({ days: 15 }).set({ hour: 9 }), // 9:00 AM, 15 days from now
    getCurrentDate().plus({ days: 16 }).set({ hour: 17 }), // 5:00 PM, 16 days from now (2-day event)
    {
      attendees: [
        { email: users["self"]!.email, responseStatus: "accepted" },
        { email: users["colleague1"]!.email, responseStatus: "tentative" },
      ],
      location: "Training Center, Building 40",
      description:
        "Two-day workshop on the latest AI/ML techniques and their applications",
    },
  );

  // 7. Recent tasks

  // Pending task
  addEvent(
    "pending-task",
    "tasks",
    "Complete Q1 performance reviews",
    getCurrentDate().set({ hour: 0 }), // Today
    getCurrentDate().plus({ hour: 1 }), // +1 hour for display purposes
    {
      status: "confirmed",
      transparency: "transparent",
    },
  );

  // Completed task
  addEvent(
    "completed-task",
    "tasks",
    "Update documentation for API v2",
    getCurrentDate().minus({ days: 2 }).set({ hour: 0 }), // 2 days ago
    getCurrentDate().minus({ days: 2 }).set({ hour: 1 }), // +1 hour for display purposes
    {
      status: "cancelled", // Used to represent completed tasks
      transparency: "transparent",
    },
  );

  // 8. Other users' calendar events

  // Manager (Emma Williams) events
  addEvent(
    "manager-leadership",
    "manager_calendar",
    "Leadership Team Meeting",
    getCurrentDate().plus({ days: 1, hours: 15 }), // 3:00 PM tomorrow
    getCurrentDate().plus({ days: 1, hours: 16 }), // 4:00 PM tomorrow
    {
      attendees: [
        {
          email: users["manager"]!.email,
          responseStatus: "accepted",
          organizer: true,
        },
        { email: "vp@example.com", responseStatus: "accepted" },
        { email: "cto@example.com", responseStatus: "accepted" },
      ],
      recurrence: ["RRULE:FREQ=WEEKLY;BYDAY=WE"],
      location: "Executive Conference Room",
    },
    "manager",
  );

  addEvent(
    "manager-budget",
    "manager_calendar",
    "Q3 Budget Planning",
    getCurrentDate().plus({ days: 3, hours: 10 }), // 10:00 AM, 3 days from now
    getCurrentDate().plus({ days: 3, hours: 12 }), // 12:00 PM, 3 days from now
    {
      attendees: [
        {
          email: users["manager"]!.email,
          responseStatus: "accepted",
          organizer: true,
        },
        { email: "finance@example.com", responseStatus: "accepted" },
      ],
      location: "Finance Department",
    },
    "manager",
  );

  // Colleague 1 (Michael Chen) events
  addEvent(
    "colleague1-dentist",
    "colleague1_calendar",
    "Dentist Appointment",
    getCurrentDate().plus({ days: 4, hours: 9 }), // 9:00 AM, 4 days from now
    getCurrentDate().plus({ days: 4, hours: 10 }), // 10:00 AM, 4 days from now
    {
      transparency: "transparent",
      location: "Bright Smile Dental, 567 Health Ave",
    },
    "colleague1",
  );

  addEvent(
    "colleague1-project",
    "colleague1_calendar",
    "Project Nebula Deadline",
    formatDate(getCurrentDate().plus({ days: 7 })), // All day, 7 days from now - Converted to all-day event
    formatDate(getCurrentDate().plus({ days: 7 })), // Next day - Converted to all-day event, single day
    {
      description: "Final deliverables due for Project Nebula",
    },
    "colleague1",
  );

  // Colleague 2 (Sofia Rodriguez) events
  addEvent(
    "colleague2-conference",
    "colleague2_calendar",
    "Frontend Dev Conference",
    formatDate(getCurrentDate().plus({ days: 14 })), // 14 days from now
    formatDate(getCurrentDate().plus({ days: 16 })), // 16 days from now (3-day event)
    {
      location: "Moscone Center, San Francisco",
      description: "Annual conference for frontend developers",
    },
    "colleague2",
  );

  addEvent(
    "colleague2-training",
    "colleague2_calendar",
    "React Advanced Training",
    getCurrentDate().plus({ days: 5, hours: 13 }), // 1:00 PM, 5 days from now
    getCurrentDate().plus({ days: 5, hours: 17 }), // 5:00 PM, 5 days from now
    {
      recurrence: ["RRULE:FREQ=WEEKLY;COUNT=4;BYDAY=FR"],
      location: "Online",
      description: "Four-week advanced React training course",
    },
    "colleague2",
  );

  // Product Manager (David Kim) events
  addEvent(
    "product-stakeholder",
    "product_calendar",
    "Stakeholder Review",
    getCurrentDate().minus({ days: 1, hours: 15.5 }), // 2:00 PM yesterday
    getCurrentDate().minus({ days: 1, hours: 14 }), // 3:30 PM yesterday
    {
      attendees: [
        {
          email: users["product"]!.email,
          responseStatus: "accepted",
          organizer: true,
        },
        { email: "vp-product@example.com", responseStatus: "accepted" },
        { email: "customer-success@example.com", responseStatus: "accepted" },
      ],
      conferenceData: {
        conferenceId: "prod-stake-123",
        conferenceSolution: {
          key: { type: "hangoutsMeet" },
          name: "Google Meet",
          iconUri:
            "https://fonts.gstatic.com/s/i/productlogos/meet_2020q4/v6/web-512dp/logo_meet_2020q4_color_2x_web_512dp.png",
        },
        entryPoints: [
          {
            entryPointType: "video",
            uri: "https://meet.google.com/prod-stake-123",
          },
        ],
      },
    },
    "product",
  );

  addEvent(
    "product-customer",
    "product_calendar",
    "Customer Interviews",
    getCurrentDate().plus({ days: 2, hours: 10 }), // 10:00 AM, 2 days from now
    getCurrentDate().plus({ days: 2, hours: 16 }), // 4:00 PM, 2 days from now
    {
      description: "Series of interviews with enterprise customers",
      location: "Meeting Room Jupiter",
    },
    "product",
  );

  // Designer (Olivia Patel) events
  addEvent(
    "design-review",
    "design_calendar",
    "Design System Review",
    getCurrentDate().plus({ days: 3, hours: 14 }), // 2:00 PM, 3 days from now
    getCurrentDate().plus({ days: 3, hours: 15.5 }), // 3:30 PM, 3 days from now
    {
      attendees: [
        {
          email: users["design"]!.email,
          responseStatus: "accepted",
          organizer: true,
        },
        { email: users["colleague1"]!.email, responseStatus: "accepted" },
        { email: users["product"]!.email, responseStatus: "accepted" },
      ],
      recurrence: ["RRULE:FREQ=WEEKLY;BYDAY=FR"],
    },
    "design",
  );

  addEvent(
    "design-workshop",
    "design_calendar",
    "User Experience Workshop",
    getCurrentDate().plus({ days: 6, hours: 13 }), // 1:00 PM, 6 days from now
    getCurrentDate().plus({ days: 6, hours: 17 }), // 5:00 PM, 6 days from now
    {
      location: "Innovation Lab, Building B",
      description: "Interactive workshop to improve product UX",
    },
    "design",
  );

  // Sister (Sarah Zarkesh) events
  addEvent(
    "sister-graduation",
    "sister_calendar",
    "Graduation Ceremony",
    getCurrentDate().plus({ days: 45, hours: 14 }), // 2:00 PM, 45 days from now
    getCurrentDate().plus({ days: 45, hours: 17 }), // 5:00 PM, 45 days from now
    {
      location: "University Auditorium",
      description: "Master's degree graduation ceremony",
    },
    "sister",
  );

  addEvent(
    "sister-yoga",
    "sister_calendar",
    "Yoga Class",
    getCurrentDate().plus({ days: 1, hours: 8 }), // 8:00 AM tomorrow
    getCurrentDate().plus({ days: 1, hours: 9 }), // 9:00 AM tomorrow
    {
      recurrence: ["RRULE:FREQ=WEEKLY;BYDAY=MO,WE,FR"],
      location: "Mindful Yoga Studio",
    },
    "sister",
  );

  // Dad (Ali Zarkesh) events
  addEvent(
    "dad-doctor",
    "dad_calendar",
    "Annual Checkup",
    getCurrentDate().plus({ days: 8, hours: 11 }), // 11:00 AM, 8 days from now
    getCurrentDate().plus({ days: 8, hours: 12 }), // 12:00 PM, 8 days from now
    {
      location: "Family Medicine Clinic, 789 Health Blvd",
    },
    "dad",
  );

  addEvent(
    "dad-golf",
    "dad_calendar",
    "Golf with Friends",
    getCurrentDate().plus({ days: 4, hours: 7 }), // 7:00 AM, 4 days from now
    getCurrentDate().plus({ days: 4, hours: 11 }), // 11:00 AM, 4 days from now
    {
      recurrence: ["RRULE:FREQ=WEEKLY;BYDAY=SA"],
      location: "Greenfield Golf Club",
    },
    "dad",
  );

  // Friends (James Wilson & Nina Patel) events - Wedding-related
  addEvent(
    "wedding-rehearsal",
    "friend1_calendar", // James
    "Wedding Rehearsal Dinner",
    getCurrentDate().minus({ days: 61, hours: 18 }), // 6:00 PM, 61 days ago (day before wedding)
    getCurrentDate().minus({ days: 61, hours: 21 }), // 9:00 PM, 61 days ago
    {
      attendees: [
        {
          email: users["friend1"]!.email,
          responseStatus: "accepted",
          organizer: true,
        },
        { email: users["friend2"]!.email, responseStatus: "accepted" },
        { email: users["self"]!.email, responseStatus: "accepted" },
        { email: "bestman@example.com", responseStatus: "accepted" },
        { email: "maidofhonor@example.com", responseStatus: "accepted" },
      ],
      location: "Bella Vineyard, 200 Wine Country Road",
    },
    "friend1",
  );

  addEvent(
    "honeymoon",
    "friend2_calendar", // Nina
    "Honeymoon - Bali",
    formatDate(getCurrentDate().minus({ days: 58 })), // 58 days ago (2 days after wedding)
    formatDate(getCurrentDate().minus({ days: 45 })), // 44 days ago (2-week trip) -> Corrected for 14 days inclusive
    {
      transparency: "transparent",
      attendees: [
        {
          email: users["friend2"]!.email,
          responseStatus: "accepted",
          organizer: true,
        },
        { email: users["friend1"]!.email, responseStatus: "accepted" },
      ],
      location: "Bali, Indonesia",
    },
    "friend2",
  );

  return events;
}
