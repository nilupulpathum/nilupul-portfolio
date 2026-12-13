import raw from "../../content/profile/site-profile.json";

export type TechGroup = {
  group: string;
  items: string[];
};

export type Profile = {
  technologies?: TechGroup[];
  name: string;
  headline: string;
  introduction: string;
  location: string;
  education: { institution: string; degree: string; year: string };
  domain: string;
  github: string;
  linkedin: string;
  email: string;
  cv: string;
  avatar_name: string;
};

export const profile = raw as Profile;

/** Hero sentence. Approved as D-10. */
export const heroSentence =
  "Computer Science undergraduate in Colombo, building software and writing down what I learn.";

/** AI disclosure. Approved as D-11. */
export const disclosure =
  "Nilupul is an AI avatar with a preset voice. Groq processes your microphone audio, questions, relevant profile material and spoken replies. Continuous mode listens again after each reply.";
