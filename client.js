window.__ModuleLoader__.load({
  id: 'dsh-sidebar-tasks',

  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useEffect, useMemo, useRef, useState } = React;

    const NAMESPACE = 'sidebar-tasks';
    const PANEL_ID = 'sidebar-tasks';
    const STORAGE_KEY = 'dsh.sidebar-tasks.v1';
    const MAX_TASK_LENGTH = 160;
    const UNDO_TIMEOUT_MS = 8000;

    const zh = {
      'nav.label': '待办',
      'title': '随手待办',
      'subtitle': '把今天要做的事，轻轻记在这里。',
      'composer.label': '添加待办',
      'composer.placeholder': '写下要做的事…',
      'composer.add': '添加',
      'composer.hint': 'Enter 添加 · 最多 {max} 个字符',
      'summary.empty': '从一件小事开始。',
      'summary.remaining': '还剩 {count} 项',
      'summary.allDone': '全部完成，做得漂亮。',
      'filter.label': '筛选待办',
      'filter.all': '全部',
      'filter.active': '待办',
      'filter.done': '已完成',
      'list.label': '待办列表',
      'empty.all.title': '还没有待办',
      'empty.all.hint': '写下第一件想完成的小事吧。',
      'empty.active.title': '待办已清空',
      'empty.active.hint': '切换到「已完成」回顾已经做完的事。',
      'empty.done.title': '还没有完成的事项',
      'empty.done.hint': '勾选一项待办后，它会出现在这里。',
      'task.delete': '删除“{task}”',
      'undo.message': '已删除 1 项待办',
      'undo.action': '撤销',
      'storage.error': '暂时无法保存到本地，本次更改仅在当前页面保留。',
      'storage.local': '仅保存在当前浏览器',
    };

    const en = {
      'nav.label': 'Tasks',
      'title': 'Quick tasks',
      'subtitle': 'A quiet place for what you want to get done.',
      'composer.label': 'Add a task',
      'composer.placeholder': 'What needs doing?',
      'composer.add': 'Add',
      'composer.hint': 'Enter to add · up to {max} characters',
      'summary.empty': 'Start with one small thing.',
      'summary.remaining': '{count} to go',
      'summary.allDone': 'All done. Nicely wrapped up.',
      'filter.label': 'Filter tasks',
      'filter.all': 'All',
      'filter.active': 'To do',
      'filter.done': 'Done',
      'list.label': 'Task list',
      'empty.all.title': 'Nothing here yet',
      'empty.all.hint': 'Write down the first small thing you want to finish.',
      'empty.active.title': 'Your to-do list is clear',
      'empty.active.hint': 'Switch to Done to look back at what you finished.',
      'empty.done.title': 'Nothing completed yet',
      'empty.done.hint': 'Check off a task and it will show up here.',
      'task.delete': 'Delete “{task}”',
      'undo.message': 'Task deleted',
      'undo.action': 'Undo',
      'storage.error': 'Tasks can’t be saved in this browser right now. Changes last only on this page.',
      'storage.local': 'Saved in this browser only',
    };

    const STYLES = `
      .dsh-qt-root {
        --dsh-qt-accent-soft: color-mix(in srgb, var(--dsw-alias-brand-primary) 10%, transparent);
        display: flex;
        flex-direction: column;
        align-items: center;
        box-sizing: border-box;
        width: 100%;
        height: 100%;
        min-height: 0;
        overflow: hidden;
        padding: 0 clamp(20px, 4vw, 48px);
        background: var(--dsw-alias-bg-base);
        color: var(--dsw-alias-label-primary);
        font-family: inherit;
        font-size: 14px;
        line-height: 1.5;
        -webkit-font-smoothing: antialiased;
      }

      .dsh-qt-root *,
      .dsh-qt-root *::before,
      .dsh-qt-root *::after {
        box-sizing: border-box;
      }

      .dsh-qt-column {
        display: flex;
        flex-direction: column;
        width: 100%;
        max-width: 760px;
        height: 100%;
        min-height: 0;
        margin: 0 auto;
      }

      .dsh-qt-header {
        flex: none;
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 16px 20px;
        padding-top: 28px;
      }

      html[data-platform='darwin'] .dsh-qt-header {
        padding-top: calc(28px + var(--dsh-frame-top-clearance, 0px));
      }

      .dsh-qt-scroll {
        flex: 1 1 auto;
        min-height: 0;
        display: flex;
        flex-direction: column;
        gap: 22px;
        padding: 22px 0 44px;
        overflow-x: hidden;
        overflow-y: auto;
        overscroll-behavior: contain;
      }

      .dsh-qt-heading {
        display: flex;
        align-items: center;
        gap: 14px;
        min-width: 0;
      }

      .dsh-qt-mark {
        flex: none;
        display: grid;
        place-items: center;
        width: 48px;
        height: 48px;
        border-radius: 15px;
        border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 14%, transparent);
        background: var(--dsh-qt-accent-soft);
        color: var(--dsw-alias-brand-primary);
      }

      .dsh-qt-headingText {
        min-width: 0;
      }

      .dsh-qt-title {
        margin: 0;
        color: var(--dsw-alias-label-primary);
        font-size: 28px;
        font-weight: 600;
        line-height: 1.25;
        letter-spacing: -0.02em;
        text-wrap: balance;
      }

      .dsh-qt-subtitle {
        margin: 5px 0 0;
        color: var(--dsw-alias-label-secondary);
        font-size: 13px;
        line-height: 1.55;
      }

      .dsh-qt-summary {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        max-width: 100%;
        min-height: 34px;
        padding: 6px 14px;
        border: 1px solid var(--dsw-alias-border-l1);
        border-radius: 999px;
        background: var(--dsw-alias-bg-layer-1);
        color: var(--dsw-alias-label-secondary);
        font-size: 13px;
        line-height: 1.4;
      }

      .dsh-qt-summaryDot {
        flex: none;
        width: 7px;
        height: 7px;
        border-radius: 999px;
        background: currentColor;
      }

      .dsh-qt-summary[data-tone='brand'] {
        color: var(--dsw-alias-brand-primary);
        border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 24%, var(--dsw-alias-border-l1));
        background: color-mix(in srgb, var(--dsw-alias-brand-primary) 7%, var(--dsw-alias-bg-layer-1));
      }

      .dsh-qt-summary[data-tone='success'] {
        color: var(--dsw-alias-label-primary);
        border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 36%, var(--dsw-alias-border-l1));
        background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 8%, var(--dsw-alias-bg-layer-1));
      }

      .dsh-qt-summary[data-tone='success'] .dsh-qt-summaryDot {
        background: var(--dsw-alias-state-success-primary);
      }

      .dsh-qt-composer {
        padding: 10px 10px 8px 14px;
        border: 1px solid var(--dsw-alias-border-l1);
        border-radius: 18px;
        background: var(--dsw-alias-bg-layer-1);
        transition: border-color 160ms ease, box-shadow 160ms ease, background-color 160ms ease;
      }

      .dsh-qt-composer:focus-within {
        border-color: var(--dsw-alias-brand-primary);
        box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-brand-primary) 16%, transparent);
      }

      .dsh-qt-composerRow {
        display: flex;
        align-items: center;
        gap: 10px;
      }

      .dsh-qt-composerGlyph {
        flex: none;
        display: inline-grid;
        place-items: center;
        color: var(--dsw-alias-brand-primary);
        opacity: 0.9;
      }

      .dsh-qt-input {
        flex: 1 1 auto;
        min-width: 0;
        height: 40px;
        padding: 0 2px;
        border: 0;
        outline: none;
        background: transparent;
        color: var(--dsw-alias-label-primary);
        caret-color: var(--dsw-alias-brand-primary);
        font: inherit;
        font-size: 15px;
        line-height: 1.5;
      }

      .dsh-qt-input::placeholder {
        color: var(--dsw-alias-label-secondary);
      }

      .dsh-qt-add {
        flex: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        height: 38px;
        padding: 0 15px 0 12px;
        border: 1px solid transparent;
        border-radius: 11px;
        background: var(--dsw-alias-brand-primary);
        color: var(--dsw-alias-bg-base);
        font: inherit;
        font-size: 13px;
        font-weight: 600;
        line-height: 1;
        cursor: pointer;
        transition: opacity 160ms ease, transform 120ms ease;
      }

      .dsh-qt-add:hover:not(:disabled) {
        opacity: 0.9;
      }

      .dsh-qt-add:active:not(:disabled) {
        transform: translateY(1px);
      }

      .dsh-qt-add:disabled {
        opacity: 0.38;
        cursor: not-allowed;
      }

      .dsh-qt-add:focus-visible {
        outline: 2px solid var(--dsw-alias-brand-primary);
        outline-offset: 3px;
      }

      .dsh-qt-composerMeta {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        min-height: 19px;
        padding: 5px 4px 0 32px;
        color: var(--dsw-alias-label-secondary);
        font-size: 12px;
        line-height: 1.5;
      }

      .dsh-qt-hint {
        min-width: 0;
      }

      .dsh-qt-count {
        flex: none;
        font-variant-numeric: tabular-nums;
      }

      .dsh-qt-warning {
        display: flex;
        align-items: flex-start;
        gap: 10px;
        padding: 11px 14px;
        border: 1px solid color-mix(in srgb, var(--dsw-alias-state-error-primary) 32%, transparent);
        border-radius: 12px;
        background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 8%, transparent);
        color: var(--dsw-alias-label-primary);
        font-size: 13px;
        line-height: 1.55;
      }

      .dsh-qt-warning svg {
        flex: none;
        margin-top: 2px;
        color: var(--dsw-alias-state-error-primary);
      }

      .dsh-qt-listRegion {
        display: flex;
        flex-direction: column;
        gap: 14px;
      }

      .dsh-qt-listBar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
      }

      .dsh-qt-filters {
        display: inline-flex;
        align-items: center;
        gap: 3px;
        padding: 3px;
        border: 1px solid var(--dsw-alias-border-l1);
        border-radius: 12px;
        background: var(--dsw-alias-bg-layer-2);
      }

      .dsh-qt-filter {
        appearance: none;
        display: inline-flex;
        align-items: center;
        gap: 7px;
        min-height: 30px;
        padding: 4px 11px;
        border: 1px solid transparent;
        border-radius: 9px;
        background: transparent;
        color: var(--dsw-alias-label-secondary);
        font: inherit;
        font-size: 13px;
        font-weight: 500;
        line-height: 1.3;
        cursor: pointer;
        transition: background-color 160ms ease, color 160ms ease, border-color 160ms ease;
      }

      .dsh-qt-filter:hover {
        color: var(--dsw-alias-label-primary);
      }

      .dsh-qt-filter[aria-pressed='true'] {
        border-color: var(--dsw-alias-brand-primary);
        background: var(--dsw-alias-brand-primary);
        color: var(--dsw-alias-bg-base);
        font-weight: 600;
      }

      .dsh-qt-filter:focus-visible {
        outline: 2px solid var(--dsw-alias-brand-primary);
        outline-offset: 2px;
      }

      .dsh-qt-filterCount {
        min-width: 17px;
        padding: 1px 5px;
        border-radius: 999px;
        background: color-mix(in srgb, var(--dsw-alias-label-secondary) 12%, transparent);
        font-size: 11.5px;
        line-height: 1.4;
        text-align: center;
        font-variant-numeric: tabular-nums;
      }

      .dsh-qt-filter[aria-pressed='true'] .dsh-qt-filterCount {
        background: color-mix(in srgb, var(--dsw-alias-bg-base) 18%, transparent);
      }

      .dsh-qt-tasks {
        display: flex;
        flex-direction: column;
        gap: 8px;
        margin: 0;
        padding: 0;
        list-style: none;
      }

      .dsh-qt-task {
        display: flex;
        align-items: center;
        gap: 2px;
        min-height: 52px;
        padding: 0 8px 0 0;
        border: 1px solid var(--dsw-alias-border-l1);
        border-radius: 14px;
        background: var(--dsw-alias-bg-layer-1);
        transition: border-color 160ms ease, background-color 160ms ease;
      }

      .dsh-qt-task:hover,
      .dsh-qt-task:focus-within {
        border-color: var(--dsw-alias-border-l2);
      }

      .dsh-qt-taskToggle {
        flex: 1 1 auto;
        align-self: stretch;
        min-width: 0;
        display: flex;
        align-items: center;
        gap: 12px;
        margin: 0;
        padding: 13px 8px 13px 12px;
        border: 0;
        border-radius: 10px;
        background: transparent;
        color: var(--dsw-alias-label-primary);
        font: inherit;
        font-size: 14.5px;
        line-height: 1.5;
        text-align: left;
        cursor: pointer;
      }

      .dsh-qt-taskToggle:focus-visible {
        outline: 2px solid var(--dsw-alias-brand-primary);
        outline-offset: 1px;
      }

      .dsh-qt-check {
        flex: none;
        display: inline-grid;
        place-items: center;
        width: 22px;
        height: 22px;
        border: 1.5px solid var(--dsw-alias-label-secondary);
        border-radius: 999px;
        background: transparent;
        color: var(--dsw-alias-bg-base);
        transition: background-color 160ms ease, border-color 160ms ease, color 160ms ease, transform 120ms ease;
      }

      .dsh-qt-taskToggle:hover .dsh-qt-check {
        border-color: var(--dsw-alias-brand-primary);
        background: color-mix(in srgb, var(--dsw-alias-brand-primary) 9%, transparent);
        color: var(--dsw-alias-brand-primary);
      }

      .dsh-qt-taskToggle:active .dsh-qt-check {
        transform: scale(0.94);
      }

      .dsh-qt-task[data-done='true'] .dsh-qt-check {
        border-color: var(--dsw-alias-brand-primary);
        background: var(--dsw-alias-brand-primary);
        color: var(--dsw-alias-bg-base);
      }

      .dsh-qt-taskText {
        min-width: 0;
        overflow-wrap: anywhere;
        transition: color 160ms ease;
      }

      .dsh-qt-task[data-done='true'] .dsh-qt-taskText {
        color: var(--dsw-alias-label-secondary);
        text-decoration: line-through;
        text-decoration-thickness: 1px;
      }

      .dsh-qt-delete {
        flex: none;
        display: inline-grid;
        place-items: center;
        width: 36px;
        height: 36px;
        padding: 0;
        border: 0;
        border-radius: 10px;
        background: transparent;
        color: var(--dsw-alias-label-secondary);
        cursor: pointer;
        transition: opacity 160ms ease, background-color 160ms ease, color 160ms ease;
      }

      @media (hover: hover) {
        .dsh-qt-task .dsh-qt-delete {
          opacity: 0;
        }

        .dsh-qt-task:hover .dsh-qt-delete,
        .dsh-qt-task:focus-within .dsh-qt-delete {
          opacity: 1;
        }
      }

      .dsh-qt-task .dsh-qt-delete:hover {
        opacity: 1;
        color: var(--dsw-alias-state-error-primary);
        background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, transparent);
      }

      .dsh-qt-delete:focus-visible {
        opacity: 1;
        outline: 2px solid var(--dsw-alias-brand-primary);
        outline-offset: 1px;
      }

      .dsh-qt-undo {
        position: sticky;
        bottom: 14px;
        z-index: 3;
        align-self: center;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        max-width: 100%;
        min-height: 46px;
        padding: 6px 6px 6px 16px;
        border: 1px solid var(--dsw-alias-border-l2);
        border-radius: 13px;
        background: var(--dsw-alias-bg-overlay);
        color: var(--dsw-alias-label-primary);
        font-size: 13px;
        line-height: 1.5;
      }

      .dsh-qt-undoText {
        min-width: 0;
        overflow-wrap: anywhere;
      }

      .dsh-qt-undoAction {
        flex: none;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-height: 32px;
        padding: 4px 14px;
        border: 1px solid transparent;
        border-radius: 9px;
        background: var(--dsw-alias-brand-primary);
        color: var(--dsw-alias-bg-base);
        font: inherit;
        font-size: 13px;
        font-weight: 600;
        line-height: 1.2;
        cursor: pointer;
        transition: opacity 160ms ease, transform 120ms ease;
      }

      .dsh-qt-undoAction:hover {
        opacity: 0.9;
      }

      .dsh-qt-undoAction:active {
        transform: translateY(1px);
      }

      .dsh-qt-undoAction:focus-visible {
        outline: 2px solid var(--dsw-alias-brand-primary);
        outline-offset: 2px;
      }

      .dsh-qt-empty {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 6px;
        padding: 42px 24px 40px;
        border: 1px dashed var(--dsw-alias-border-l2);
        border-radius: 16px;
        background: color-mix(in srgb, var(--dsw-alias-bg-layer-1) 55%, transparent);
        text-align: center;
      }

      .dsh-qt-emptyMark {
        display: grid;
        place-items: center;
        width: 58px;
        height: 58px;
        margin-bottom: 8px;
        border-radius: 18px;
        background: var(--dsh-qt-accent-soft);
        color: var(--dsw-alias-brand-primary);
      }

      .dsh-qt-emptyTitle {
        margin: 0;
        color: var(--dsw-alias-label-primary);
        font-size: 15px;
        font-weight: 600;
        line-height: 1.5;
      }

      .dsh-qt-emptyHint {
        max-width: 320px;
        margin: 0;
        color: var(--dsw-alias-label-secondary);
        font-size: 13px;
        line-height: 1.6;
        text-wrap: balance;
      }

      .dsh-qt-local {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        margin: 2px 0 0;
        color: var(--dsw-alias-label-secondary);
        font-size: 12px;
        line-height: 1.5;
      }

      .dsh-qt-local svg {
        flex: none;
      }

      .dsh-qt-srOnly {
        position: absolute;
        width: 1px;
        height: 1px;
        margin: -1px;
        padding: 0;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
        white-space: nowrap;
        border: 0;
      }

      @media (max-width: 640px) {
        .dsh-qt-root {
          padding: 0 16px;
        }

        .dsh-qt-header {
          gap: 14px;
          padding-top: 22px;
        }

        html[data-platform='darwin'] .dsh-qt-header {
          padding-top: calc(22px + var(--dsh-frame-top-clearance, 0px));
        }

        .dsh-qt-scroll {
          gap: 18px;
          padding: 18px 0 32px;
        }

        .dsh-qt-mark {
          width: 42px;
          height: 42px;
          border-radius: 13px;
        }

        .dsh-qt-title {
          font-size: 24px;
        }

        .dsh-qt-subtitle {
          font-size: 12.5px;
        }

        .dsh-qt-composer {
          padding-left: 12px;
          border-radius: 16px;
        }

        .dsh-qt-add {
          padding: 0 13px 0 10px;
        }

        .dsh-qt-composerMeta {
          padding-left: 26px;
        }

        .dsh-qt-empty {
          padding: 34px 18px 32px;
        }
      }

      @media (max-width: 420px) {
        .dsh-qt-heading {
          gap: 10px;
        }

        .dsh-qt-title {
          font-size: 23px;
        }

        .dsh-qt-summary {
          font-size: 12.5px;
        }

        .dsh-qt-filters {
          width: 100%;
          justify-content: space-between;
        }

        .dsh-qt-filter {
          flex: 1;
          justify-content: center;
          padding-right: 8px;
          padding-left: 8px;
        }

        .dsh-qt-task {
          padding-right: 4px;
        }

        .dsh-qt-taskToggle {
          gap: 10px;
          padding-left: 7px;
        }
      }

      @media (pointer: coarse) {
        .dsh-qt-input {
          height: 44px;
          font-size: 16px;
        }

        .dsh-qt-add {
          height: 44px;
          min-height: 44px;
        }

        .dsh-qt-filter {
          min-height: 44px;
          padding-top: 6px;
          padding-bottom: 6px;
        }

        .dsh-qt-task {
          min-height: 56px;
        }

        .dsh-qt-delete {
          width: 44px;
          height: 44px;
        }

        .dsh-qt-undoAction {
          min-height: 44px;
          padding: 6px 16px;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .dsh-qt-root *,
        .dsh-qt-root *::before,
        .dsh-qt-root *::after {
          scroll-behavior: auto !important;
          animation: none !important;
          transition: none !important;
        }
      }
    `;

    function normalizeText(value) {
      return value.replace(/\s+/gu, ' ').trim();
    }

    const graphemeSegmenter = typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function'
      ? new Intl.Segmenter(undefined, { granularity: 'grapheme' })
      : null;

    function splitCharacters(value) {
      if (graphemeSegmenter !== null) {
        return Array.from(graphemeSegmenter.segment(value), (part) => part.segment);
      }
      return Array.from(value);
    }

    function countCharacters(value) {
      return splitCharacters(value).length;
    }

    function clampText(value) {
      const characters = splitCharacters(value);
      return characters.length > MAX_TASK_LENGTH
        ? characters.slice(0, MAX_TASK_LENGTH).join('')
        : value;
    }

    function isStoredTask(value) {
      return value !== null
        && typeof value === 'object'
        && typeof value.id === 'string'
        && value.id.length > 0
        && typeof value.text === 'string'
        && value.text.trim().length > 0
        && typeof value.done === 'boolean'
        && typeof value.createdAt === 'number'
        && Number.isFinite(value.createdAt);
    }

    function parseTasks(raw) {
      if (typeof raw !== 'string' || raw.length === 0) return [];
      let parsed;
      try {
        parsed = JSON.parse(raw);
      } catch {
        return [];
      }
      if (!Array.isArray(parsed)) return [];

      const seen = new Set();
      const tasks = [];
      for (const item of parsed) {
        if (!isStoredTask(item) || seen.has(item.id)) continue;
        const text = clampText(normalizeText(item.text));
        if (text.length === 0) continue;
        seen.add(item.id);
        tasks.push({ id: item.id, text, done: item.done, createdAt: item.createdAt });
      }
      return tasks;
    }

    function readInitialState() {
      try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        return { tasks: parseTasks(raw), storageAvailable: true };
      } catch {
        return { tasks: [], storageAvailable: false };
      }
    }

    function newTaskId() {
      if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        return crypto.randomUUID();
      }
      return 'task-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
    }

    function nearestRemainingId(tasks, id) {
      const index = tasks.findIndex((task) => task.id === id);
      if (index < 0 || tasks.length <= 1) return null;
      if (index + 1 < tasks.length) return tasks[index + 1].id;
      return tasks[index - 1].id;
    }

    function NoteMark({ size = 18, active = false }) {
      const stroke = active ? 2.1 : 1.95;
      return h(
        'svg',
        {
          width: size,
          height: size,
          viewBox: '0 0 28 28',
          fill: 'none',
          xmlns: 'http://www.w3.org/2000/svg',
          'aria-hidden': 'true',
          focusable: 'false',
        },
        h('path', {
          d: 'M6.75 3.75h14.5a3 3 0 0 1 3 3v10.1l-7.4 7.4H6.75a3 3 0 0 1-3-3V6.75a3 3 0 0 1 3-3Z',
          fill: 'currentColor',
          fillOpacity: active ? 0.15 : 0.07,
          stroke: 'currentColor',
          strokeWidth: stroke,
          strokeLinejoin: 'round',
        }),
        h('path', {
          d: 'M17.1 24.25v-4.2a2.2 2.2 0 0 1 2.2-2.2h4.2',
          stroke: 'currentColor',
          strokeWidth: stroke - 0.15,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          opacity: 0.72,
        }),
        h('path', {
          d: 'm8.55 11.3 1.65 1.65 3.05-3.25',
          stroke: 'currentColor',
          strokeWidth: stroke - 0.15,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
        }),
        h('path', {
          d: 'M15.55 11.55h4.15',
          stroke: 'currentColor',
          strokeWidth: stroke - 0.15,
          strokeLinecap: 'round',
        }),
        h('path', {
          d: 'M8.55 17.75h10.55',
          stroke: 'currentColor',
          strokeWidth: stroke - 0.15,
          strokeLinecap: 'round',
        }),
      );
    }

    function CheckIcon({ size = 14 }) {
      return h(
        'svg',
        {
          width: size,
          height: size,
          viewBox: '0 0 16 16',
          fill: 'none',
          'aria-hidden': 'true',
          focusable: 'false',
        },
        h('path', {
          d: 'M3.2 8.2 6.5 11.4 12.8 4.8',
          stroke: 'currentColor',
          strokeWidth: 2,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
        }),
      );
    }

    function PlusIcon({ size = 14 }) {
      return h(
        'svg',
        {
          width: size,
          height: size,
          viewBox: '0 0 16 16',
          fill: 'none',
          'aria-hidden': 'true',
          focusable: 'false',
        },
        h('path', {
          d: 'M8 3.2v9.6M3.2 8h9.6',
          stroke: 'currentColor',
          strokeWidth: 1.8,
          strokeLinecap: 'round',
        }),
      );
    }

    function TrashIcon({ size = 16 }) {
      return h(
        'svg',
        {
          width: size,
          height: size,
          viewBox: '0 0 16 16',
          fill: 'none',
          'aria-hidden': 'true',
          focusable: 'false',
        },
        h('path', {
          d: 'M2.6 4.5h10.8M6 4.5V3.3h4v1.2M4.3 4.5l.55 8.05c.05.7.62 1.25 1.33 1.25h3.64c.71 0 1.28-.55 1.33-1.25L11.7 4.5M6.7 7.2v4M9.3 7.2v4',
          stroke: 'currentColor',
          strokeWidth: 1.3,
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
        }),
      );
    }

    function AlertIcon({ size = 16 }) {
      return h(
        'svg',
        {
          width: size,
          height: size,
          viewBox: '0 0 16 16',
          fill: 'none',
          'aria-hidden': 'true',
          focusable: 'false',
        },
        h('circle', { cx: 8, cy: 8, r: 6.2, stroke: 'currentColor', strokeWidth: 1.45 }),
        h('path', {
          d: 'M8 4.6v4.1M8 11.15h.01',
          stroke: 'currentColor',
          strokeWidth: 1.65,
          strokeLinecap: 'round',
        }),
      );
    }

    function LockIcon({ size = 12 }) {
      return h(
        'svg',
        {
          width: size,
          height: size,
          viewBox: '0 0 16 16',
          fill: 'none',
          'aria-hidden': 'true',
          focusable: 'false',
        },
        h('rect', {
          x: 3.1,
          y: 7.1,
          width: 9.8,
          height: 6.7,
          rx: 2,
          stroke: 'currentColor',
          strokeWidth: 1.4,
        }),
        h('path', {
          d: 'M5.3 7.1V5.3a2.7 2.7 0 0 1 5.4 0v1.8',
          stroke: 'currentColor',
          strokeWidth: 1.4,
          strokeLinecap: 'round',
        }),
      );
    }

    function TasksPanel({ t }) {
      const [initial] = useState(readInitialState);
      const [tasks, setTasks] = useState(initial.tasks);
      const [storageOk, setStorageOk] = useState(initial.storageAvailable);
      const [draft, setDraft] = useState('');
      const [filter, setFilter] = useState('all');
      const [undoEntry, setUndoEntry] = useState(null);
      const inputRef = useRef(null);
      const undoBarRef = useRef(null);
      const pendingFocusRef = useRef(null);
      const taskButtonRefs = useRef(new Map());

      useEffect(() => {
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
          setStorageOk(true);
        } catch {
          setStorageOk(false);
        }
      }, [tasks]);

      useEffect(() => {
        function onStorage(event) {
          if (event.key !== STORAGE_KEY) return;
          setTasks(parseTasks(event.newValue));
        }
        window.addEventListener('storage', onStorage);
        return () => window.removeEventListener('storage', onStorage);
      }, []);

      useEffect(() => {
        if (undoEntry === null) return undefined;
        const timer = window.setTimeout(() => {
          const bar = undoBarRef.current;
          if (bar !== null && bar.contains(document.activeElement)) {
            pendingFocusRef.current = { kind: 'input' };
          }
          setUndoEntry(null);
        }, UNDO_TIMEOUT_MS);
        return () => window.clearTimeout(timer);
      }, [undoEntry]);

      useEffect(() => {
        const pending = pendingFocusRef.current;
        if (pending === null) return;
        pendingFocusRef.current = null;
        if (pending.kind === 'task') {
          const target = taskButtonRefs.current.get(pending.id);
          if (target !== undefined && target.isConnected) {
            target.focus();
            return;
          }
        }
        if (inputRef.current !== null) inputRef.current.focus();
      }, [tasks, filter, undoEntry]);

      const doneCount = useMemo(
        () => tasks.reduce((count, task) => count + (task.done ? 1 : 0), 0),
        [tasks],
      );
      const totalCount = tasks.length;
      const activeCount = totalCount - doneCount;
      const visibleTasks = useMemo(
        () => tasks.filter((task) => filter === 'all' || (filter === 'done' ? task.done : !task.done)),
        [tasks, filter],
      );

      const canAdd = normalizeText(draft).length > 0;
      const draftCount = countCharacters(draft);

      function handleSubmit(event) {
        event.preventDefault();
        const text = clampText(normalizeText(draft));
        if (text.length === 0) return;
        const now = Date.now();
        const nextTask = { id: newTaskId(), text, done: false, createdAt: now };
        setTasks((current) => [nextTask, ...current]);
        setDraft('');
        setFilter('all');
        if (inputRef.current) inputRef.current.focus();
      }

      function handleToggle(id) {
        if (filter !== 'all') {
          const nextId = nearestRemainingId(visibleTasks, id);
          pendingFocusRef.current = nextId === null
            ? { kind: 'input' }
            : { kind: 'task', id: nextId };
        }
        setTasks((current) => current.map(
          (task) => (task.id === id ? { ...task, done: !task.done } : task),
        ));
      }

      function handleDelete(id) {
        const taskIndex = tasks.findIndex((task) => task.id === id);
        if (taskIndex < 0) return;
        const removed = tasks[taskIndex];
        const nextId = nearestRemainingId(visibleTasks, id);
        pendingFocusRef.current = nextId === null
          ? { kind: 'input' }
          : { kind: 'task', id: nextId };
        setTasks((current) => current.filter((task) => task.id !== id));
        setUndoEntry({ task: removed, index: taskIndex });
      }

      function handleUndo() {
        if (undoEntry === null) return;
        const { task, index } = undoEntry;
        pendingFocusRef.current = { kind: 'task', id: task.id };
        setTasks((current) => {
          if (current.some((item) => item.id === task.id)) return current;
          const next = current.slice();
          next.splice(Math.min(index, next.length), 0, task);
          return next;
        });
        setUndoEntry(null);
      }

      function registerTaskButton(id, node) {
        if (node === null) {
          taskButtonRefs.current.delete(id);
        } else {
          taskButtonRefs.current.set(id, node);
        }
      }

      let summaryText = t('summary.empty');
      let summaryTone = 'neutral';
      if (totalCount > 0) {
        if (activeCount === 0) {
          summaryText = t('summary.allDone');
          summaryTone = 'success';
        } else {
          summaryText = t('summary.remaining', { count: activeCount });
          summaryTone = 'brand';
        }
      }

      const filters = [
        { id: 'all', label: t('filter.all'), count: totalCount },
        { id: 'active', label: t('filter.active'), count: activeCount },
        { id: 'done', label: t('filter.done'), count: doneCount },
      ];

      let emptyTitleKey = 'empty.all.title';
      let emptyHintKey = 'empty.all.hint';
      if (totalCount > 0 && filter === 'active') {
        emptyTitleKey = 'empty.active.title';
        emptyHintKey = 'empty.active.hint';
      } else if (totalCount > 0 && filter === 'done') {
        emptyTitleKey = 'empty.done.title';
        emptyHintKey = 'empty.done.hint';
      }

      return h(
        React.Fragment,
        null,
        h('style', null, STYLES),
        h(
          'div',
          { className: 'dsh-qt-root', 'data-plugin': 'sidebar-tasks' },
          h(
            'div',
            { className: 'dsh-qt-column' },
            h(
              'header',
              { className: 'dsh-qt-header', 'data-window-drag': '' },
              h(
                'div',
                { className: 'dsh-qt-heading' },
                h(
                  'span',
                  { className: 'dsh-qt-mark', 'aria-hidden': 'true' },
                  h(NoteMark, { size: 26, active: true }),
                ),
                h(
                  'div',
                  { className: 'dsh-qt-headingText' },
                  h('h1', { className: 'dsh-qt-title' }, t('title')),
                  h('p', { className: 'dsh-qt-subtitle' }, t('subtitle')),
                ),
              ),
              h(
                'div',
                {
                  className: 'dsh-qt-summary',
                  'data-tone': summaryTone,
                  role: 'status',
                  'aria-live': 'polite',
                },
                h('span', { className: 'dsh-qt-summaryDot', 'aria-hidden': 'true' }),
                h('span', null, summaryText),
              ),
            ),

            h(
              'div',
              { className: 'dsh-qt-scroll' },
            h(
              'form',
              { className: 'dsh-qt-composer', onSubmit: handleSubmit },
              h(
                'label',
                { className: 'dsh-qt-srOnly', htmlFor: 'dsh-qt-new-task' },
                t('composer.label'),
              ),
              h(
                'div',
                { className: 'dsh-qt-composerRow' },
                h(
                  'span',
                  { className: 'dsh-qt-composerGlyph', 'aria-hidden': 'true' },
                  h(NoteMark, { size: 18, active: false }),
                ),
                h('input', {
                  id: 'dsh-qt-new-task',
                  ref: inputRef,
                  className: 'dsh-qt-input',
                  type: 'text',
                  value: draft,
                  placeholder: t('composer.placeholder'),
                  autoComplete: 'off',
                  enterKeyHint: 'done',
                  'aria-describedby': 'dsh-qt-composer-hint dsh-qt-composer-count',
                  onChange: (event) => setDraft(clampText(event.target.value)),
                }),
                h(
                  'button',
                  { className: 'dsh-qt-add', type: 'submit', disabled: !canAdd },
                  h(PlusIcon, { size: 14 }),
                  h('span', null, t('composer.add')),
                ),
              ),
              h(
                'div',
                { className: 'dsh-qt-composerMeta' },
                h(
                  'span',
                  { id: 'dsh-qt-composer-hint', className: 'dsh-qt-hint' },
                  t('composer.hint', { max: MAX_TASK_LENGTH }),
                ),
                h(
                  'span',
                  { id: 'dsh-qt-composer-count', className: 'dsh-qt-count' },
                  draftCount + '/' + MAX_TASK_LENGTH,
                ),
              ),
            ),

            storageOk
              ? null
              : h(
                'div',
                { className: 'dsh-qt-warning', role: 'alert' },
                h(AlertIcon, { size: 16 }),
                h('span', null, t('storage.error')),
              ),

            h(
              'section',
              { className: 'dsh-qt-listRegion', 'aria-label': t('list.label') },
              h(
                'div',
                { className: 'dsh-qt-listBar' },
                h(
                  'div',
                  {
                    className: 'dsh-qt-filters',
                    role: 'group',
                    'aria-label': t('filter.label'),
                  },
                  filters.map((item) => h(
                    'button',
                    {
                      key: item.id,
                      type: 'button',
                      className: 'dsh-qt-filter',
                      'aria-pressed': filter === item.id,
                      onClick: () => setFilter(item.id),
                    },
                    h('span', null, item.label),
                    h('span', { className: 'dsh-qt-filterCount' }, item.count),
                  )),
                ),
              ),

              visibleTasks.length === 0
                ? h(
                  'div',
                  { className: 'dsh-qt-empty' },
                  h(
                    'span',
                    { className: 'dsh-qt-emptyMark', 'aria-hidden': 'true' },
                    h(NoteMark, { size: 32, active: true }),
                  ),
                  h('p', { className: 'dsh-qt-emptyTitle' }, t(emptyTitleKey)),
                  h('p', { className: 'dsh-qt-emptyHint' }, t(emptyHintKey)),
                )
                : h(
                  'ul',
                  { className: 'dsh-qt-tasks' },
                  visibleTasks.map((task) => h(
                    'li',
                    {
                      key: task.id,
                      className: 'dsh-qt-task',
                      'data-done': task.done ? 'true' : undefined,
                    },
                    h(
                      'button',
                      {
                        type: 'button',
                        role: 'checkbox',
                        className: 'dsh-qt-taskToggle',
                        'aria-checked': task.done,
                        ref: (node) => registerTaskButton(task.id, node),
                        onClick: () => handleToggle(task.id),
                      },
                      h(
                        'span',
                        { className: 'dsh-qt-check', 'aria-hidden': 'true' },
                        task.done ? h(CheckIcon, { size: 14 }) : null,
                      ),
                      h('span', { className: 'dsh-qt-taskText' }, task.text),
                    ),
                    h(
                      'button',
                      {
                        type: 'button',
                        className: 'dsh-qt-delete',
                        'aria-label': t('task.delete', { task: task.text }),
                        title: t('task.delete', { task: task.text }),
                        onClick: () => handleDelete(task.id),
                      },
                      h(TrashIcon, { size: 16 }),
                    ),
                  )),
                ),
            ),

            undoEntry === null
              ? null
              : h(
                'div',
                { ref: undoBarRef, className: 'dsh-qt-undo' },
                h(
                  'span',
                  { className: 'dsh-qt-undoText', role: 'status', 'aria-live': 'polite' },
                  t('undo.message'),
                ),
                h(
                  'button',
                  { type: 'button', className: 'dsh-qt-undoAction', onClick: handleUndo },
                  t('undo.action'),
                ),
              ),

            storageOk
              ? h(
                'p',
                { className: 'dsh-qt-local' },
                h(LockIcon, { size: 12 }),
                h('span', null, t('storage.local')),
              )
              : null,
            ),
          ),
        ),
      );
    }

    function TasksIcon({ size = 18, active = false }) {
      return h(NoteMark, { size, active });
    }

    return {
      inject: ['slots', 'locale'],

      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NAMESPACE, 'zh', zh));
        ctx.effect(() => ctx.locale.register(NAMESPACE, 'en', en));

        const translate = ctx.locale.bind(NAMESPACE);

        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist',
          id: PANEL_ID,
          order: 30,
          label: () => translate('nav.label'),
          locale: NAMESPACE,
        }, TasksIcon));

        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main',
          key: PANEL_ID,
          locale: NAMESPACE,
        }, TasksPanel));
      },
    };
  },
});
