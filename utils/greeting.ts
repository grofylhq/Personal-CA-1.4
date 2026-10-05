import { UserProfile } from '../types';

export interface GreetingData {
  headline: string;
  subtitle: string;
  timeTag: string;
}

/**
 * Extracts a friendly, properly capitalized first name from the user profile or email.
 */
export function getFirstName(profile?: UserProfile | null): string {
  if (!profile) return '';
  
  if (profile.name && profile.name.trim()) {
    const raw = profile.name.trim();
    // Filter out generic placeholders like "User", "Admin", "Guest"
    const lower = raw.toLowerCase();
    if (lower === 'user' || lower === 'admin' || lower === 'guest' || lower === 'anonymous') {
      return '';
    }
    const parts = raw.split(/\s+/);
    if (parts.length > 0 && parts[0].length >= 2) {
      // Capitalize first letter properly
      const first = parts[0];
      return first.charAt(0).toUpperCase() + first.slice(1);
    }
  }

  // Fallback to email username if readable (e.g. tarunsuthar@gmail.com -> Tarun)
  if (profile.email && profile.email.includes('@')) {
    const username = profile.email.split('@')[0].replace(/[0-9._-]+/g, ' ').trim();
    const parts = username.split(/\s+/);
    if (parts.length > 0 && parts[0].length >= 2) {
      const first = parts[0];
      return first.charAt(0).toUpperCase() + first.slice(1).toLowerCase();
    }
  }

  return '';
}

/**
 * Returns the current time-of-day category: 'morning' | 'afternoon' | 'evening' | 'night'
 */
export function getTimeOfDay(): { period: 'morning' | 'afternoon' | 'evening' | 'night'; label: string } {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) {
    return { period: 'morning', label: 'Good morning' };
  } else if (hour >= 12 && hour < 17) {
    return { period: 'afternoon', label: 'Good afternoon' };
  } else if (hour >= 17 && hour < 22) {
    return { period: 'evening', label: 'Good evening' };
  } else {
    return { period: 'night', label: hour >= 22 ? 'Good evening' : 'Working late' };
  }
}

/**
 * Curated pool of dynamic, conversational greetings inspired by Claude, Gemini, and ChatGPT.
 * Rotates dynamically based on time of day, user identity, and random variation.
 */
export function getPersonalizedGreeting(profile?: UserProfile | null): GreetingData {
  const name = getFirstName(profile);
  const { label } = getTimeOfDay();

  // Curated greeting templates
  // {name} is replaced with ", Name" if present, or "" if not.
  // {nameOnly} is replaced with "Name" or a friendly fallback.
  // {timeLabel} is replaced with "Good morning", "Good afternoon", etc.
  const templates: { headline: string; subtitle: string }[] = [
    // Claude-style: warm, thoughtful, literate
    {
      headline: `${label}${name ? `, ${name}` : ''}. Where should we begin today?`,
      subtitle: "Ask about Section 115BAC, GST reconciliation, contract drafting, or portfolio planning."
    },
    {
      headline: `${label}${name ? `, ${name}` : ''}. What's on your agenda today?`,
      subtitle: "From capital gains computation to board resolutions, I'm ready to advise."
    },
    {
      headline: `Where would you like to start${name ? `, ${name}` : ''}?`,
      subtitle: "Explore tax optimization blueprints, statutory filings, or corporate governance."
    },
    {
      headline: `How may I advise you today${name ? `, ${name}` : ''}?`,
      subtitle: "Personalized Chartered Accountant advisory powered by prevailing Finance Acts."
    },

    // Gemini-style: explorative, intelligent, assistive
    {
      headline: `Hello${name ? `, ${name}` : ''}. What shall we tackle today?`,
      subtitle: "Analyze deductions, structure agreements, or simulate compound wealth goals."
    },
    {
      headline: `What would you like to explore today${name ? `, ${name}` : ''}?`,
      subtitle: "Check out Section 87A rebates, 43B(h) MSME compliance, or startup runway models."
    },
    {
      headline: `Welcome back${name ? `, ${name}` : ''}. How can I assist you today?`,
      subtitle: "Upload documents, verify compliance checklists, or optimize your tax liability."
    },
    {
      headline: `What financial roadmap are we charting today${name ? `, ${name}` : ''}?`,
      subtitle: "Review your portfolio asset allocation, advance tax schedules, or audit memos."
    },

    // ChatGPT-style: conversational, punchy, ready to act
    {
      headline: `What's on your mind today${name ? `, ${name}` : ''}?`,
      subtitle: "Ask questions on direct tax, company law, ROC deadlines, or financial planning."
    },
    {
      headline: `What are we working on today${name ? `, ${name}` : ''}?`,
      subtitle: "Draft legal agreements, calculate capital gains, or optimize salary structures."
    },
    {
      headline: `Ready when you are${name ? `, ${name}` : ''}. What's next?`,
      subtitle: "Compare Old vs New Tax Regimes, audit GST inputs, or inspect entity compliances."
    },
    {
      headline: `${label}${name ? `, ${name}` : ''}. How can I help you today?`,
      subtitle: "Step-by-step statutory intelligence backed by citations from Indian tax law."
    }
  ];

  // Pick a random template from the pool
  const randomIndex = Math.floor(Math.random() * templates.length);
  const selected = templates[randomIndex];

  return {
    headline: selected.headline,
    subtitle: selected.subtitle,
    timeTag: label
  };
}
