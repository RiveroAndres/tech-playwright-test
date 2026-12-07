# LLM prompts and how I validated the output

I used Claude to scaffold this repo. Prompts are listed in order, with what I reviewed or changed.

Actúa como un Principal / Lead QA Automation Engineer experto en Playwright y TypeScript. Vamos a resolver la prueba técnica de Nuaav para SauceDemo (`https://www.saucedemo.com`) apuntando al nivel **Lead/Staff** (cubriendo todos los requisitos base, Senior y los Lead Add-Ons).

Ejecutaremos esto en **dos fases** para garantizar precisión, cero selectores inventados y una arquitectura limpia.

---

### FASE 1: Análisis del Brief, Auditoría de Selectores y Checklist
1. **Análisis del Documento y Ambigüedades:**
   - Revisa los requisitos del brief adjunto (`Candidate Prompt - Playwrite.docx`). Ten en cuenta que el documento tiene texto corrupto en algunas viñetas (`[object Object]`) y mezcla requisitos de niveles (Mid, Senior, Lead).
   - Genera un **Checklist técnico completo** agrupado por: Configuración, Arquitectura/Fixtures, Cobertura Funcional (todos los usuarios: `standard_user`, `locked_out_user`, `problem_user`, `performance_glitch_user`, `error_user`) y Documentación (`README.md` y `llm-prompts.md`).

2. **Extracción y Validación de Selectores:**
   - *"Ingresa a la URL https://www.saucedemo.com, extrae los selectores y colócalos en una tabla/Excel para poder compararlos con los que yo he extraído manualmente."*
   - Prioriza `data-test` attributes y roles accesibles (`getByRole`, `getByTestId`) siguiendo las mejores prácticas de Playwright.
   - Organiza los selectores por módulo: **Login**, **Inventory/Catalogue**, **Product Detail**, **Cart**, **Checkout (Steps 1, 2 y Complete)** y **Burger Menu / Logout**.
   - **Detente al finalizar la Fase 1** y espera mi confirmación de los selectores antes de escribir el código de la suite.

---

### FASE 2: Construcción de la Suite Completa (Arquitectura POM + Lead Level)
Una vez que te confirme los selectores, genera la estructura completa del repositorio lista para ejecutar con `npm install && npx playwright install --with-deps && npx playwright test`:

*"Usaremos un enfoque POM, genera la suite completa incluyendo hooks, un README con la estructura completa requerida, y los asserts se harán basados en los requerimientos de la prueba técnica."*

**Especificaciones técnicas obligatorias para la Fase 2:**
1. **`playwright.config.ts`:**
   - `baseURL`: `'https://www.saucedemo.com'`
   - `fullyParallel: true`
   - `retries: process.env.CI ? 1 : 0`
   - Proyectos configurados: `setup` (para autenticación), `chromium` y `firefox` (dependiendo de `setup` y usando `storageState`).
   - `use.screenshot`: `'only-on-failure'` (guardado en `test-results/`, sin hooks personalizados redundantes).
   - `reporter`: `'html'` (y configurar `junit` o `list` si aporta claridad en consola).
   - Timeouts explícitos y razonables (justificables en el README).

2. **Aislamiento, Fixtures y `storageState`:**
   - Proyecto `auth.setup.ts` que inicie sesión una vez con `standard_user` y guarde el estado en `.auth/user.json`.
   - Custom fixtures mediante `test.extend<{ ... }>` para inyectar automáticamente las instancias de los Page Objects (`loginPage`, `inventoryPage`, `cartPage`, `checkoutPage`) y limpiar/aislar el estado de forma segura entre workers paralelos.

3. **Page Object Models (`src/pages/`):**
   - Clases limpias en TypeScript estricto (`BasePage`, `LoginPage`, `InventoryPage`, `CartPage`, `CheckoutPage`).
   - Métodos orientados a acciones de negocio y aserciones encapsuladas o limpias en los specs.

4. **Cobertura de Tests (`tests/`):**
   - **Auth (`auth.spec.ts`):** Login exitoso, bloqueo con `locked_out_user` (validando mensaje exacto de error), y flujo de Logout desde el menú hamburguesa (sin usar `storageState` en este spec).
   - **E2E Shopping & Checkout (`checkout.spec.ts`):** Ordenamiento de catálogo (A-Z, Z-A, precio bajo-alto, alto-bajo), agregar/eliminar productos, validación del badge del carrito y flujo completo de checkout en 3 pasos hasta la confirmación.
   - **Edge Cases & Negative Scenarios (`edge-cases.spec.ts`):**
     - `problem_user`: Validar imágenes rotas o fallos de interacción en el catálogo.
     - `error_user`: Manejo de errores intermitentes en el formulario de checkout (nivel Senior/Lead).
   - **Performance (`performance.spec.ts` — Lead Add-On):** Login y carga del inventario con `performance_glitch_user` validando un umbral de tiempo máximo aceptable, incluyendo comentarios detallados en el código justificando por qué se eligió ese threshold.

5. **Documentación (`README.md` y `llm-prompts.md`):**
   - `README.md` con: Prerrequisitos (Node, comando de instalación), comandos de ejecución (suite completa + output esperado, test específico por archivo/nombre, visualización del reporte HTML), sección de decisiones de diseño (3–6 oraciones sobre POM, aislamiento y trade-offs) y la sección obligatoria **`Onboarding a Junior Engineer`** (estrictamente entre **200 y 350 palabras** cubriendo inducción a la suite, documentación adicional y prevención de contaminación de datos en SauceDemo).
   - Archivo `llm-prompts.md` en la raíz documentando todo nuestro historial de prompts y cómo validé/ajusté el código generado.

Comienza ahora únicamente con la **FASE 1**.
## What I validated / corrected

- The generated test for checkout totals referenced a method that did not exist (`page_tax`); I replaced it with a `tax` locator on `CheckoutPage`.
- `tsconfig` used a removed option (`moduleResolution: node`); changed to `bundler`.
- The generated `error_user` test assumed a retry loop would eventually succeed. Exploring the real site showed `Finish` silently does nothing and the last-name field drops input, so I rewrote the test to assert invariants and record the outcome.
- The assumed error messages, `data-test` ids, sort values, `problem_user` image behaviour and the ~5s `performance_glitch_user` delay were checked by hand against saucedemo.com, not taken on trust.
- Moved `STORAGE_STATE` out of `playwright.config.ts` into `fixtures/test-data.ts` to avoid tests importing the config.
