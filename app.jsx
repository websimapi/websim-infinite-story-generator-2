import { jsxDEV } from "react/jsx-dev-runtime";
import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { WebsimSocket, useQuery } from "@websim/use-query";
const room = new WebsimSocket();
function InfiniteStory() {
  const [currentUser, setCurrentUser] = useState(null);
  const [projectId, setProjectId] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const { data: storyPages, loading: storyLoading } = useQuery(
    room.query(`
            SELECT sp.page_number, sp.content, sp.created_at, sp.comment_id
            FROM public.story_pages sp
            ORDER BY sp.page_number ASC
        `)
  );
  const { data: projectComments } = useQuery(
    projectId ? room.collection("comment").filter({ project_id: projectId }) : null
  );
  const { data: recentComments } = useQuery(
    room.query(`
            SELECT c.id, c.content, c.created_at, c.username
            FROM public.comments c
            WHERE c.created_at > NOW() - INTERVAL '5 minutes'
            ORDER BY c.created_at DESC
        `)
  );
  const { data: processedComments } = useQuery(
    room.collection("processed_comments")
  );
  useEffect(() => {
    async function initializeUser() {
      const user = await window.websim.getCurrentUser();
      const project = await window.websim.getCurrentProject();
      setCurrentUser(user);
      setProjectId(project?.id);
    }
    initializeUser();
  }, []);
  useEffect(() => {
    if (!currentUser || !projectComments || !processedComments || isProcessing || !projectId) return;
    async function processNewComments() {
      const processedIds = new Set(processedComments.map((p) => p.comment_id));
      const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1e3);
      const recentUserComments = projectComments.filter((comment) => {
        const commentTime = new Date(comment.created_at);
        return comment.author?.username === currentUser.username && commentTime > fiveMinutesAgo && !processedIds.has(comment.id);
      });
      if (recentUserComments.length > 0) {
        const latestComment = recentUserComments.sort(
          (a, b) => new Date(b.created_at) - new Date(a.created_at)
        )[0];
        setIsProcessing(true);
        await generateStoryFromComment(latestComment);
        setIsProcessing(false);
      }
    }
    processNewComments();
  }, [currentUser, projectComments, processedComments, isProcessing, projectId]);
  async function generateStoryFromComment(comment) {
    try {
      const contextPages = storyPages ? storyPages.slice(-5) : [];
      const nextPageNumber = storyPages ? Math.max(...storyPages.map((p) => p.page_number)) + 1 : 1;
      let contextText = "";
      if (contextPages.length > 0) {
        contextText = contextPages.map((page) => page.content).join("\n\n");
      }
      const commentText = typeof comment.content === "string" ? comment.content : comment.raw_content || "A mysterious comment appeared...";
      const prompt = contextPages.length > 0 ? `Continue this infinite story based on the user's comment. Here's the recent story context:

${contextText}

User's new comment: "${commentText}"

Write the next page of the story that incorporates this comment naturally. Make it engaging, creative, and about 200-300 words.` : `Start a new infinite story based on this comment: "${commentText}"

Create an engaging opening that can be continued infinitely. Make it about 200-300 words.`;
      const completion = await websim.chat.completions.create({
        messages: [
          {
            role: "system",
            content: "You are a creative storyteller writing an infinite story. Each page should be engaging, leave room for continuation, and naturally incorporate user comments. Write in a captivating, narrative style."
          },
          {
            role: "user",
            content: prompt
          }
        ]
      });
      const storyContent = completion.content;
      await room.collection("story_pages").upsert({
        page_number: nextPageNumber,
        content: storyContent,
        comment_id: comment.id
      });
      await room.collection("processed_comments").upsert({
        id: comment.id,
        comment_id: comment.id
      });
    } catch (error) {
      console.error("Error generating story:", error);
      setIsProcessing(false);
    }
  }
  if (storyLoading) {
    return /* @__PURE__ */ jsxDEV("div", { className: "min-h-screen flex items-center justify-center", children: /* @__PURE__ */ jsxDEV("div", { className: "text-white text-xl", children: "Loading infinite story..." }, void 0, false, {
      fileName: "<stdin>",
      lineNumber: 142,
      columnNumber: 17
    }, this) }, void 0, false, {
      fileName: "<stdin>",
      lineNumber: 141,
      columnNumber: 13
    }, this);
  }
  return /* @__PURE__ */ jsxDEV("div", { className: "min-h-screen p-8", children: /* @__PURE__ */ jsxDEV("div", { className: "max-w-4xl mx-auto", children: [
    /* @__PURE__ */ jsxDEV("h1", { className: "text-5xl font-bold text-center mb-8 magic-text", children: "\u221E The Infinite Story \u221E" }, void 0, false, {
      fileName: "<stdin>",
      lineNumber: 150,
      columnNumber: 17
    }, this),
    /* @__PURE__ */ jsxDEV("div", { className: "text-center mb-8 text-purple-200", children: [
      /* @__PURE__ */ jsxDEV("p", { className: "text-lg", children: "Leave a comment to continue the story..." }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 155,
        columnNumber: 21
      }, this),
      isProcessing && /* @__PURE__ */ jsxDEV("div", { className: "mt-4 text-yellow-300 animate-pulse", children: "\u2728 Weaving your comment into the story..." }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 157,
        columnNumber: 25
      }, this)
    ] }, void 0, true, {
      fileName: "<stdin>",
      lineNumber: 154,
      columnNumber: 17
    }, this),
    /* @__PURE__ */ jsxDEV("div", { className: "space-y-8", children: storyPages && storyPages.length > 0 ? storyPages.map((page, index) => /* @__PURE__ */ jsxDEV("div", { className: "story-page", children: /* @__PURE__ */ jsxDEV("div", { className: "bg-white/10 backdrop-blur-sm rounded-lg p-6 border border-purple-300/30 shadow-lg", children: [
      /* @__PURE__ */ jsxDEV("div", { className: "flex justify-between items-center mb-4", children: [
        /* @__PURE__ */ jsxDEV("h2", { className: "text-xl font-semibold text-purple-200", children: [
          "Page ",
          page.page_number
        ] }, void 0, true, {
          fileName: "<stdin>",
          lineNumber: 169,
          columnNumber: 41
        }, this),
        /* @__PURE__ */ jsxDEV("span", { className: "text-sm text-purple-300", children: new Date(page.created_at).toLocaleString() }, void 0, false, {
          fileName: "<stdin>",
          lineNumber: 172,
          columnNumber: 41
        }, this)
      ] }, void 0, true, {
        fileName: "<stdin>",
        lineNumber: 168,
        columnNumber: 37
      }, this),
      /* @__PURE__ */ jsxDEV("div", { className: "text-white leading-relaxed text-lg", children: page.content.split("\n").map((paragraph, pIndex) => /* @__PURE__ */ jsxDEV("p", { className: "mb-4 last:mb-0", children: paragraph }, pIndex, false, {
        fileName: "<stdin>",
        lineNumber: 178,
        columnNumber: 45
      }, this)) }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 176,
        columnNumber: 37
      }, this)
    ] }, void 0, true, {
      fileName: "<stdin>",
      lineNumber: 167,
      columnNumber: 33
    }, this) }, page.page_number, false, {
      fileName: "<stdin>",
      lineNumber: 166,
      columnNumber: 29
    }, this)) : /* @__PURE__ */ jsxDEV("div", { className: "text-center py-16", children: [
      /* @__PURE__ */ jsxDEV("div", { className: "text-purple-200 text-xl mb-4", children: "The story awaits your first comment..." }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 188,
        columnNumber: 29
      }, this),
      /* @__PURE__ */ jsxDEV("div", { className: "text-purple-300", children: "Write a comment to begin the infinite tale!" }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 191,
        columnNumber: 29
      }, this)
    ] }, void 0, true, {
      fileName: "<stdin>",
      lineNumber: 187,
      columnNumber: 25
    }, this) }, void 0, false, {
      fileName: "<stdin>",
      lineNumber: 163,
      columnNumber: 17
    }, this),
    /* @__PURE__ */ jsxDEV("div", { className: "mt-12 text-center text-purple-300 text-sm", children: [
      /* @__PURE__ */ jsxDEV("p", { children: "Comments from the story's contributors automatically generate new pages." }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 199,
        columnNumber: 21
      }, this),
      /* @__PURE__ */ jsxDEV("p", { children: "Each comment becomes part of the endless narrative." }, void 0, false, {
        fileName: "<stdin>",
        lineNumber: 200,
        columnNumber: 21
      }, this)
    ] }, void 0, true, {
      fileName: "<stdin>",
      lineNumber: 198,
      columnNumber: 17
    }, this)
  ] }, void 0, true, {
    fileName: "<stdin>",
    lineNumber: 149,
    columnNumber: 13
  }, this) }, void 0, false, {
    fileName: "<stdin>",
    lineNumber: 148,
    columnNumber: 9
  }, this);
}
const root = createRoot(document.getElementById("root"));
root.render(/* @__PURE__ */ jsxDEV(InfiniteStory, {}, void 0, false, {
  fileName: "<stdin>",
  lineNumber: 208,
  columnNumber: 13
}));
