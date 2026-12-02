import { escapeHtml, renderShell } from "./ui.js";
import { project } from "./project.js";

export function renderStyleguide(activePath = "/styleguide") {
  renderShell({
    title: `Стиль проекта — ${project.name}`,
    nav: [
      { href: "#/", label: "Проект", active: false },
      { href: "#/workspace", label: "Рабочий экран", active: false },
      { href: "#/styleguide", label: "Стиль", active: true },
    ],
    content: `
      <section class="section">
        <div class="container">
          <p class="eyebrow">DESIGN_SYSTEM.md</p>
          <h1>Стиль проекта</h1>
          <p class="lead">Эта страница помогает агенту видеть повторяемые правила, а тебе — ловить случайные цвета, размеры и компоненты.</p>

          <div class="style-row">
            <strong>Цвета</strong>
            <div class="swatches">
              <div class="swatch" style="background:var(--bg)">Фон</div>
              <div class="swatch" style="background:var(--surface)">Карточка</div>
              <div class="swatch" style="background:var(--text);color:var(--surface)">Текст</div>
              <div class="swatch" style="background:var(--accent)">Акцент</div>
              <div class="swatch" style="background:var(--danger);color:white">Ошибка</div>
            </div>
          </div>

          <div class="style-row">
            <strong>Кнопки</strong>
            <div class="inline">
              <button class="button">Главное действие</button>
              <button class="button button--secondary">Вторичное</button>
              <button class="button button--danger">Опасное</button>
              <a class="text-action" href="#pilot-demo">${escapeHtml(project.secondaryCta)} <span aria-hidden="true">↓</span></a>
            </div>
          </div>

          <div class="style-row">
            <strong>Поля</strong>
            <div class="stack" style="max-width:520px">
              <label>Название поля<input value="Пример значения"></label>
              <label>Комментарий<textarea>Короткий реальный текст помогает проверить высоту и переносы.</textarea></label>
              <p class="field-error">Объясни, как исправить ошибку.</p>
            </div>
          </div>

          <div class="style-row">
            <strong>Карточка</strong>
            <article class="card" style="max-width:560px">
              <span class="badge">В работе</span>
              <h3 style="margin-top:14px">Один понятный смысл</h3>
              <p class="muted">Карточка не должна конкурировать с главным действием экрана.</p>
            </article>
          </div>
        </div>
      </section>
    `,
  });
}
