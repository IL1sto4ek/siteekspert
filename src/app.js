import { project } from "./project.js";
import { store } from "./data/store.js";
import {
  escapeHtml,
  formatDate,
  onRouteChange,
  qs,
  qsa,
  renderLogin,
  renderShell,
  route,
  setNotice,
  statusLabel,
} from "./ui.js";
import { renderStyleguide } from "./styleguide.js";

const nav = (active) => [
  { href: "#/", label: "Главная", active: active === "/" },
  { href: "#/story", label: "История", active: active === "/story" },
  ...(active === "/" ? [] : [
    { href: "#/workspace", label: "Заявки", active: active === "/workspace" },
  ]),
];

function renderHome() {
  const current = route();
  const showRequest = current === "/request";
  renderShell({
    title: `${project.name} — ${project.title}`,
    nav: [...nav(showRequest ? current : "/"), { href: "#/styleguide", label: "Стиль", active: false }],
    content: `
      <section class="hero pilot-hero">
        <div class="container hero-grid">
          <div class="pilot-intro">
            <h1>${escapeHtml(project.title)}</h1>
            <p class="lead">${escapeHtml(project.lead)}</p>
            <a class="button pilot-button" href="${escapeHtml(project.telegramUrl)}">${escapeHtml(project.cta)} <span aria-hidden="true">↗</span></a>
            <p class="pilot-audience">${escapeHtml(project.audience)}</p>
            <a class="text-action" href="#pilot-demo">${escapeHtml(project.secondaryCta)} <span aria-hidden="true">↓</span></a>
          </div>
          <div class="pilot-visual">
            <ol class="pilot-path" aria-label="Путь зрителя">
              <li><span class="pilot-path-icon pilot-path-icon--video" aria-hidden="true"></span>YouTube</li>
              <li><span class="pilot-path-icon pilot-path-icon--telegram" aria-hidden="true"></span>Telegram</li>
              <li><span class="pilot-path-icon pilot-path-icon--chat" aria-hidden="true"></span>Заявка</li>
            </ol>
          </div>
        </div>
      </section>

      <section id="pilot-demo" class="section pilot-demo" aria-labelledby="pilot-demo-title" tabindex="-1">
        <div class="container">
          <h2 class="pilot-demo-title" id="pilot-demo-title">Учебное демо</h2>
          <div class="grid grid-3">
            ${project.benefits.map((item) => `
              <article class="card">
                <h3>${escapeHtml(item.title)}</h3>
                <p>${escapeHtml(item.text)}</p>
              </article>
            `).join("")}
          </div>
          <div class="actions">
            <a class="button pilot-button" href="${escapeHtml(project.telegramUrl)}">${escapeHtml(project.cta)} <span aria-hidden="true">↗</span></a>
          </div>
        </div>
      </section>

      ${showRequest ? `
      <section id="request" class="section">
        <div class="container grid grid-2">
          <div>
            <p class="eyebrow">Тестовая форма</p>
            <h2>${escapeHtml(project.form.title)}</h2>
            <p class="lead">${escapeHtml(project.form.note)}</p>
          </div>
          <form id="lead-form" class="panel stack" novalidate>
            <label>
              Имя
              <input name="name" autocomplete="name" maxlength="80" required>
              <span class="help">Как к тебе обращаться.</span>
            </label>
            <label>
              Контакт
              <input name="contact" autocomplete="email" maxlength="120" required>
              <span class="help">Почта или Telegram.</span>
            </label>
            <label>
              Что сейчас не работает
              <textarea name="problem" maxlength="1200" required></textarea>
            </label>
            <p id="form-error" class="field-error" hidden></p>
            <button class="button" type="submit">${escapeHtml(project.form.submit)}</button>
          </form>
        </div>
      </section>
      ` : ""}
    `,
  });

  if (current === "pilot-demo") qs("#pilot-demo").scrollIntoView();
  if (!showRequest) return;

  qs("#request").scrollIntoView();
  qs("#lead-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const payload = {
      name: String(data.get("name") || "").trim(),
      contact: String(data.get("contact") || "").trim(),
      problem: String(data.get("problem") || "").trim(),
    };
    const error = qs("#form-error");

    if (payload.name.length < 2 || payload.contact.length < 3 || payload.problem.length < 10) {
      error.textContent = "Заполни имя, контакт и опиши ситуацию хотя бы одним предложением.";
      error.hidden = false;
      return;
    }

    error.hidden = true;
    const button = qs('button[type="submit"]', form);
    button.disabled = true;
    button.textContent = "Сохраняю…";

    try {
      await store.create("lead", payload, "new");
      form.reset();
      setNotice(store.mode === "local" ? project.form.successLocal : project.form.successRemote);
    } catch (cause) {
      error.textContent = cause instanceof Error ? cause.message : "Не удалось сохранить заявку";
      error.hidden = false;
    } finally {
      button.disabled = false;
      button.textContent = project.form.submit;
    }
  });
}

function renderStory() {
  renderShell({
    title: `История — ${project.name}`,
    nav: [...nav("/story"), { href: "#/styleguide", label: "Стиль", active: false }],
    content: `
      <article class="story">
        <section class="story-scene">
          <p class="eyebrow">Учебное демо</p>
          <h1>${escapeHtml(project.title)}</h1>
          <p class="lead">Пример пилота для эксперта по ИИ, который продаёт консультации малому бизнесу.</p>
        </section>
        ${project.story.map((scene) => `
          <section class="story-scene">
            <span class="story-number">${escapeHtml(scene.label)}</span>
            <h2>${escapeHtml(scene.title)}</h2>
            <p class="lead">${escapeHtml(scene.text)}</p>
            <div class="story-visual" aria-label="${escapeHtml(scene.visual)}">${escapeHtml(scene.visual)}</div>
          </section>
        `).join("")}
        <section class="story-scene">
          <h2>Следующий шаг уже понятен</h2>
          <p class="lead">Открой форму и оставь тестовую заявку. Так статья заканчивается действием, а не тупиком.</p>
          <div class="actions"><a class="button" href="#/request">Перейти к форме</a></div>
        </section>
      </article>
    `,
  });
}

async function workspaceContent() {
  const session = await store.session();
  if (store.mode === "supabase" && !session) return renderLogin();

  const records = await store.list("lead");
  return `
    <section class="section">
      <div class="container">
        <div class="split">
          <div>
            <p class="eyebrow">Рабочий экран</p>
            <h1>Заявки</h1>
            <p class="lead">${store.mode === "local"
              ? "Локальные записи видны только в этом браузере."
              : `Вход: ${escapeHtml(session?.user?.email || "владелец")}`}</p>
          </div>
          <div class="inline">
            ${store.mode === "local" ? '<button id="seed-leads" class="button button--secondary">Вернуть демо-данные</button>' : ""}
            ${store.mode === "supabase" ? '<button id="logout" class="button button--secondary">Выйти</button>' : ""}
          </div>
        </div>

        <div class="record-list" style="margin-top:30px">
          ${records.length ? records.map((record) => `
            <article class="record" data-id="${record.id}">
              <div class="split">
                <div>
                  <span class="badge">${escapeHtml(statusLabel(record.status))}</span>
                  <h3 style="margin-top:12px">${escapeHtml(record.payload.name || "Без имени")}</h3>
                  <p><strong>${escapeHtml(record.payload.contact || "Контакт не указан")}</strong></p>
                  <p>${escapeHtml(record.payload.problem || "")}</p>
                  <p class="record-meta">${formatDate(record.created_at)}</p>
                </div>
                <div class="stack" style="min-width:180px">
                  <label>
                    Статус
                    <select class="status-select">
                      ${["new", "contacted", "done"].map((status) => `
                        <option value="${status}" ${record.status === status ? "selected" : ""}>${statusLabel(status)}</option>
                      `).join("")}
                    </select>
                  </label>
                  <button class="archive button button--danger button--small">В архив</button>
                </div>
              </div>
            </article>
          `).join("") : `
            <div class="empty">
              <h3>Заявок пока нет</h3>
              <p>Открой форму и отправь первую тестовую заявку.</p>
              <a class="button" href="#/request">Открыть форму</a>
            </div>
          `}
        </div>
      </div>
    </section>
  `;
}

async function renderWorkspace() {
  renderShell({
    title: `Заявки — ${project.name}`,
    nav: [...nav("/workspace"), { href: "#/styleguide", label: "Стиль", active: false }],
    content: '<section class="section"><div class="container"><p>Загружаю записи…</p></div></section>',
  });

  qs("#main").innerHTML = await workspaceContent();

  const loginForm = qs("#login-form");
  if (loginForm) {
    loginForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      const error = qs("#login-error");
      try {
        await store.signIn(String(data.get("email")), String(data.get("password")));
        await renderWorkspace();
      } catch (cause) {
        error.textContent = cause instanceof Error ? cause.message : "Не удалось войти";
        error.hidden = false;
      }
    });
    return;
  }

  qs("#seed-leads")?.addEventListener("click", async () => {
    await store.reset("lead", [
      { status: "new", payload: { name: "Анна (демо)", contact: "anna@example.test", problem: "Хочу проверить, переходят ли зрители из ролика про ИИ в Telegram и обращаются ли за консультацией." } },
      { status: "contacted", payload: { name: "Михаил (демо)", contact: "mikhail@example.test", problem: "Есть ролик про ИИ для малого бизнеса. Хочу обсудить пост с чек-листом и призывом написать в личку." } },
    ]);
    await renderWorkspace();
  });

  qs("#logout")?.addEventListener("click", async () => {
    await store.signOut();
    await renderWorkspace();
  });

  for (const node of qsa(".record")) {
    const id = node.dataset.id;
    qs(".status-select", node).addEventListener("change", async (event) => {
      try {
        await store.update(id, { status: event.currentTarget.value });
        setNotice("Статус сохранён");
      } catch (cause) {
        setNotice(cause instanceof Error ? cause.message : "Не удалось сохранить", "error");
      }
    });
    qs(".archive", node).addEventListener("click", async () => {
      try {
        await store.archive(id);
        await renderWorkspace();
        setNotice("Заявка отправлена в архив");
      } catch (cause) {
        setNotice(cause instanceof Error ? cause.message : "Не удалось архивировать", "error");
      }
    });
  }
}

async function render() {
  const current = route();
  if (current === "/workspace") return renderWorkspace();
  if (current === "/story") return renderStory();
  if (current === "/styleguide") return renderStyleguide();
  return renderHome();
}

qs(".skip-link").addEventListener("click", (event) => {
  const main = qs("#main");
  if (!main) return;
  event.preventDefault();
  main.focus();
});

onRouteChange(() => {
  if (route() === "pilot-demo" && qs("#pilot-demo") && !qs("#request")) return;
  render().catch((error) => {
    console.error(error);
    setNotice(error.message || "Ошибка приложения", "error");
  });
});
