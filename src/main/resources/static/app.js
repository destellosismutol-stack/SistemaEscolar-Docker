const API_URL = '/api/estudiantes';
const AUTH_URL = '/api/auth';

const form = document.getElementById('estudiante-form');
const tablaBody = document.getElementById('tabla-estudiantes');
const totalRegistrosSpan = document.getElementById('total-registros');
const mensajeDiv = document.getElementById('mensaje-api');

let vistaActual = 'resumen';

function obtenerToken() {
    return localStorage.getItem('token');
}

function guardarToken(token) {
    localStorage.setItem('token', token);
}

function cerrarSesion() {
    localStorage.removeItem('token');
    actualizarVistaAuth();
}

function obtenerUsuarioDesdeToken() {
    const token = obtenerToken();
    if (!token) return '';
    try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(
            atob(base64)
                .split('')
                .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
                .join('')
        );
        return JSON.parse(jsonPayload).sub || 'Usuario';
    } catch (e) {
        return 'Usuario';
    }
}

function envolverTablaResponsiva() {
    if (!tablaBody) return;
    const tabla = tablaBody.closest('table');
    if (tabla && !tabla.parentElement.classList.contains('table-responsive')) {
        const wrapper = document.createElement('div');
        wrapper.className = 'table-responsive';
        tabla.parentNode.insertBefore(wrapper, tabla);
        wrapper.appendChild(tabla);
    }
}

function cambiarVista(vista) {
    vistaActual = vista;
    const dashboard = document.getElementById('dashboard-metricas');
    const cardRegistro = form ? form.closest('.card') : null;
    const cardListado = tablaBody ? tablaBody.closest('.card') : null;

    if (dashboard) {
        dashboard.classList.toggle('vista-oculta', vista !== 'resumen');
    }
    if (cardRegistro) {
        cardRegistro.classList.toggle('vista-oculta', vista !== 'registrar');
    }
    if (cardListado) {
        cardListado.classList.toggle('vista-oculta', vista !== 'listado');
    }

    document.querySelectorAll('.navbar-links a[data-vista]').forEach(enlace => {
        enlace.classList.toggle('nav-active', enlace.dataset.vista === vista);
    });

    const linksMenu = document.getElementById('navbar-links-menu');
    if (linksMenu) {
        linksMenu.classList.remove('active');
    }
}

function inicializarNavbar() {
    if (document.getElementById('main-navbar')) return;

    const nav = document.createElement('nav');
    nav.id = 'main-navbar';
    nav.className = 'navbar-escolar';
    nav.innerHTML = `
        <div class="navbar-container">
            <a href="#" data-vista="resumen" class="navbar-brand">
                <span></span>Gestión Académica
            </a>
            <button type="button" id="navbar-toggle-btn" class="navbar-toggle" aria-label="Abrir menú">&#9776;</button>
            <div id="navbar-links-menu" class="navbar-links">
                <a href="#" data-vista="resumen" class="nav-active">Resumen</a>
                <a href="#" data-vista="registrar">Registrar</a>
                <a href="#" data-vista="listado">Listado</a>
                <div id="header-user-controls" class="navbar-user-group">
                    <span id="header-user-greeting" style="background:rgba(255,255,255,0.12);color:#fff;padding:6px 12px;border-radius:20px;font-size:13px;font-weight:500;border:1px solid rgba(56,189,248,0.35);"></span>
                    <button type="button" id="btn-logout" style="background:#38bdf8;color:#0f172a;border:none;padding:7px 14px;border-radius:6px;font-weight:600;cursor:pointer;">Cerrar Sesión</button>
                </div>
            </div>
        </div>
    `;

    document.body.insertBefore(nav, document.body.firstChild);

    const toggleBtn = document.getElementById('navbar-toggle-btn');
    const linksMenu = document.getElementById('navbar-links-menu');

    toggleBtn.addEventListener('click', () => {
        linksMenu.classList.toggle('active');
    });

    nav.querySelectorAll('a[data-vista]').forEach(enlace => {
        enlace.addEventListener('click', (e) => {
            e.preventDefault();
            cambiarVista(enlace.dataset.vista);
        });
    });

    document.getElementById('btn-logout').addEventListener('click', cerrarSesion);
}

function inicializarDashboard() {
    if (document.getElementById('dashboard-metricas')) return;

    const primeraTarjeta = form.closest('section, .card') || form.parentElement;
    if (!primeraTarjeta || !primeraTarjeta.parentNode) return;

    const dashboard = document.createElement('div');
    dashboard.id = 'dashboard-metricas';
    dashboard.innerHTML = `
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;margin-bottom:22px;">
            <div style="border-radius:12px;overflow:hidden;box-shadow:0 8px 16px rgba(100,116,139,0.35);border-bottom:3px solid #94a3b8;background:linear-gradient(145deg,#6b0f1a 0%,#45070e 100%);color:#ffffff;position:relative;">
                <div style="background:#35050a;padding:8px 16px;display:flex;justify-content:space-between;align-items:center;">
                    <span style="font-size:11px;font-weight:700;color:#ffffff;text-transform:uppercase;letter-spacing:0.6px;">Total Estudiantes</span>
                    <span style="width:7px;height:7px;border-radius:50%;background:#38bdf8;"></span>
                </div>
                <div style="padding:18px;position:relative;">
                    <div id="metric-total" style="font-size:34px;font-weight:700;color:#ffffff;line-height:1.1;">0</div>
                    <div style="font-size:12px;color:#ffffff;margin-top:6px;">Registros activos</div>
                    <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="1.8" style="position:absolute;right:14px;bottom:14px;"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
                </div>
            </div>
            <div style="border-radius:12px;overflow:hidden;box-shadow:0 8px 16px rgba(100,116,139,0.35);border-bottom:3px solid #94a3b8;background:linear-gradient(145deg,#6b0f1a 0%,#45070e 100%);color:#ffffff;position:relative;">
                <div style="background:#35050a;padding:8px 16px;display:flex;justify-content:space-between;align-items:center;">
                    <span style="font-size:11px;font-weight:700;color:#ffffff;text-transform:uppercase;letter-spacing:0.6px;">Promedio General</span>
                    <span style="width:7px;height:7px;border-radius:50%;background:#38bdf8;"></span>
                </div>
                <div style="padding:18px;position:relative;">
                    <div id="metric-promedio" style="font-size:34px;font-weight:700;color:#ffffff;line-height:1.1;">0.00</div>
                    <div style="font-size:12px;color:#ffffff;margin-top:6px;">Escala vigesimal (0 - 20)</div>
                    <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="1.8" style="position:absolute;right:14px;bottom:14px;"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
                </div>
            </div>
            <div style="border-radius:12px;overflow:hidden;box-shadow:0 8px 16px rgba(100,116,139,0.35);border-bottom:3px solid #94a3b8;background:linear-gradient(145deg,#6b0f1a 0%,#45070e 100%);color:#ffffff;position:relative;">
                <div style="background:#35050a;padding:8px 16px;display:flex;justify-content:space-between;align-items:center;">
                    <span style="font-size:11px;font-weight:700;color:#ffffff;text-transform:uppercase;letter-spacing:0.6px;">Aprobados</span>
                    <span style="width:7px;height:7px;border-radius:50%;background:#4ade80;"></span>
                </div>
                <div style="padding:18px;position:relative;">
                    <div id="metric-aprobados" style="font-size:34px;font-weight:700;color:#ffffff;line-height:1.1;">0</div>
                    <div id="metric-aprobados-pct" style="font-size:12px;color:#ffffff;margin-top:6px;">0% del listado</div>
                    <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="1.8" style="position:absolute;right:14px;bottom:14px;"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                </div>
            </div>
            <div style="border-radius:12px;overflow:hidden;box-shadow:0 8px 16px rgba(100,116,139,0.35);border-bottom:3px solid #94a3b8;background:linear-gradient(145deg,#6b0f1a 0%,#45070e 100%);color:#ffffff;position:relative;">
                <div style="background:#35050a;padding:8px 16px;display:flex;justify-content:space-between;align-items:center;">
                    <span style="font-size:11px;font-weight:700;color:#ffffff;text-transform:uppercase;letter-spacing:0.6px;">Desaprobados / Máx.</span>
                    <span style="width:7px;height:7px;border-radius:50%;background:#f87171;"></span>
                </div>
                <div style="padding:18px;position:relative;">
                    <div style="display:flex;align-items:baseline;gap:10px;line-height:1.1;">
                        <span id="metric-desaprobados" style="font-size:34px;font-weight:700;color:#ffffff;">0</span>
                        <span id="metric-maxima" style="font-size:13px;font-weight:600;color:#ffffff;">| Máx: 0.00</span>
                    </div>
                    <div style="font-size:12px;color:#ffffff;margin-top:6px;">Rendimiento del grupo</div>
                    <svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="1.8" style="position:absolute;right:14px;bottom:14px;"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                </div>
            </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:20px;">
            <div class="card" style="margin-bottom:0;display:flex;flex-direction:column;justify-content:space-between;">
                <div>
                    <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #e5e7eb;padding-bottom:10px;margin-bottom:16px;">
                        <h2 style="margin:0;border:none;padding:0;">Rendimiento Promedio por Curso</h2>
                        <span style="font-size:12px;color:#0284c7;font-weight:600;background:#e0f2fe;padding:3px 10px;border-radius:999px;">Escala 0 - 20</span>
                    </div>
                    <div id="resumen-cursos-lista" style="display:flex;flex-direction:column;gap:14px;">
                        <p style="color:#6b7280;font-size:14px;">Sin cursos registrados aún.</p>
                    </div>
                </div>
                <div style="margin-top:22px;padding-top:14px;border-top:1px solid #f1f5f9;">
                    <div style="display:flex;justify-content:space-between;font-size:12px;font-weight:600;margin-bottom:6px;">
                        <span style="color:#166534;" id="barra-aprobados-label">Aprobados: 0%</span>
                        <span style="color:#991b1b;" id="barra-desaprobados-label">Desaprobados: 0%</span>
                    </div>
                    <div style="width:100%;height:10px;background:#fee2e2;border-radius:999px;overflow:hidden;">
                        <div id="barra-aprobados-fill" style="height:100%;width:0%;background:linear-gradient(90deg,#16a34a,#38bdf8);transition:width 0.4s ease;"></div>
                    </div>
                </div>
            </div>

            <div class="card" style="margin-bottom:0;display:flex;flex-direction:column;justify-content:space-between;">
                <div>
                    <div style="display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #e5e7eb;padding-bottom:10px;margin-bottom:16px;">
                        <h2 style="margin:0;border:none;padding:0;">Cuadro de Honor (Top Promedios)</h2>
                        <span style="font-size:12px;color:#550000;font-weight:600;background:#fee2e2;padding:3px 10px;border-radius:999px;">Destacados</span>
                    </div>
                    <div id="resumen-top-estudiantes" style="display:flex;flex-direction:column;gap:10px;">
                        <p style="color:#6b7280;font-size:14px;">Sin estudiantes registrados aún.</p>
                    </div>
                </div>
                <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:22px;padding-top:14px;border-top:1px solid #f1f5f9;">
                    <button type="button" id="btn-atajo-registrar" class="btn-primary" style="flex:1;min-width:140px;">+ Nuevo Estudiante</button>
                    <button type="button" id="btn-atajo-listado" class="btn-secondary" style="flex:1;min-width:140px;">Ver Listado Completo</button>
                </div>
            </div>
        </div>
    `;

    primeraTarjeta.parentNode.insertBefore(dashboard, primeraTarjeta);

    document.getElementById('btn-atajo-registrar').addEventListener('click', () => {
        resetearFormulario();
        cambiarVista('registrar');
    });

    document.getElementById('btn-atajo-listado').addEventListener('click', () => {
        cambiarVista('listado');
    });
}

function actualizarDashboard(estudiantes) {
    inicializarDashboard();
    const total = estudiantes.length;
    const aprobados = estudiantes.filter(e => e.estado === 'APROBADO').length;
    const desaprobados = total - aprobados;
    const promedioGeneral = total > 0
        ? estudiantes.reduce((acc, e) => acc + (e.promedio || 0), 0) / total
        : 0;
    const maxima = total > 0
        ? Math.max(...estudiantes.map(e => e.promedio || 0))
        : 0;
    const porcentajeAprobados = total > 0 ? Math.round((aprobados / total) * 100) : 0;
    const porcentajeDesaprobados = total > 0 ? 100 - porcentajeAprobados : 0;

    document.getElementById('metric-total').textContent = total;
    document.getElementById('metric-promedio').textContent = promedioGeneral.toFixed(2);
    document.getElementById('metric-aprobados').textContent = aprobados;
    document.getElementById('metric-aprobados-pct').textContent = `${porcentajeAprobados}% del listado`;
    document.getElementById('metric-desaprobados').textContent = desaprobados;
    document.getElementById('metric-maxima').textContent = `| Máx: ${maxima.toFixed(2)}`;

    document.getElementById('barra-aprobados-label').textContent = `Aprobados: ${porcentajeAprobados}%`;
    document.getElementById('barra-desaprobados-label').textContent = `Desaprobados: ${porcentajeDesaprobados}%`;
    document.getElementById('barra-aprobados-fill').style.width = `${porcentajeAprobados}%`;

    const cursosContainer = document.getElementById('resumen-cursos-lista');
    if (total === 0) {
        cursosContainer.innerHTML = '<p style="color:#6b7280;font-size:14px;">Sin cursos registrados aún.</p>';
    } else {
        const mapaCursos = {};
        estudiantes.forEach(est => {
            const nombreCurso = est.curso || 'Sin curso';
            if (!mapaCursos[nombreCurso]) {
                mapaCursos[nombreCurso] = { suma: 0, cantidad: 0 };
            }
            mapaCursos[nombreCurso].suma += est.promedio || 0;
            mapaCursos[nombreCurso].cantidad += 1;
        });

        cursosContainer.innerHTML = Object.entries(mapaCursos)
            .map(([curso, datos]) => {
                const promCurso = datos.suma / datos.cantidad;
                const ancho = Math.min(100, Math.max(0, (promCurso / 20) * 100));
                const colorBarra = promCurso >= 11 ? '#0284c7' : '#dc2626';
                return `
                    <div>
                        <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:5px;">
                            <span style="font-weight:600;color:#1f2937;">${curso} <span style="color:#6b7280;font-weight:400;">(${datos.cantidad} est.)</span></span>
                            <span style="font-weight:700;color:#550000;">${promCurso.toFixed(2)} / 20</span>
                        </div>
                        <div style="width:100%;height:9px;background:#e5e7eb;border-radius:999px;overflow:hidden;">
                            <div style="width:${ancho}%;height:100%;background:${colorBarra};border-radius:999px;"></div>
                        </div>
                    </div>
                `;
            })
            .join('');
    }

    const topContainer = document.getElementById('resumen-top-estudiantes');
    if (total === 0) {
        topContainer.innerHTML = '<p style="color:#6b7280;font-size:14px;">Sin estudiantes registrados aún.</p>';
    } else {
        const topEstudiantes = [...estudiantes]
            .sort((a, b) => (b.promedio || 0) - (a.promedio || 0))
            .slice(0, 4);

        topContainer.innerHTML = topEstudiantes
            .map((est, index) => {
                const badgeClass = est.estado === 'APROBADO' ? 'badge-aprobado' : 'badge-desaprobado';
                const puestoBg = index === 0 ? '#550000' : '#0284c7';
                return `
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 12px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;">
                        <div style="display:flex;align-items:center;gap:10px;min-width:0;">
                            <span style="width:26px;height:26px;border-radius:50%;background:${puestoBg};color:#fff;font-size:12px;font-weight:700;display:flex;align-items:center;justify-content:center;flex-shrink:0;">#${index + 1}</span>
                            <div style="min-width:0;">
                                <div style="font-weight:600;font-size:14px;color:#1f2937;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${est.nombre}</div>
                                <div style="font-size:12px;color:#6b7280;">${est.curso}</div>
                            </div>
                        </div>
                        <div style="display:flex;align-items:center;gap:8px;flex-shrink:0;">
                            <strong style="font-size:14px;color:#550000;">${est.promedio.toFixed(2)}</strong>
                            <span class="badge ${badgeClass}">${est.estado}</span>
                        </div>
                    </div>
                `;
            })
            .join('');
    }
}

function inicializarInterfazAuth() {
    inicializarNavbar();

    if (!document.getElementById('auth-overlay')) {
        const overlay = document.createElement('div');
        overlay.id = 'auth-overlay';
        overlay.style.cssText = 'position:fixed;inset:0;background:rgba(45,0,0,0.85);display:flex;align-items:center;justify-content:center;z-index:9999;padding:16px;';
        overlay.innerHTML = `
            <div style="background:#fff;padding:28px;border-radius:12px;width:100%;max-width:400px;box-shadow:0 10px 25px rgba(0,0,0,0.3);">
                <h2 id="auth-titulo" style="margin:0 0 16px;color:#550000;text-align:center;">Iniciar Sesión</h2>
                <div id="auth-alerta" style="display:none;padding:10px;border-radius:6px;margin-bottom:12px;font-size:14px;"></div>
                <form id="auth-form" style="display:flex;flex-direction:column;gap:12px;">
                    <div>
                        <label style="display:block;font-weight:600;margin-bottom:4px;font-size:14px;">Usuario</label>
                        <input type="text" id="auth-username" placeholder="Ej. usuario" required style="width:100%;padding:10px;border:1px solid #ccc;border-radius:6px;box-sizing:border-box;">
                    </div>
                    <div>
                        <label style="display:block;font-weight:600;margin-bottom:4px;font-size:14px;">Contraseña</label>
                        <input type="password" id="auth-password" placeholder="Ej. contraseña" required style="width:100%;padding:10px;border:1px solid #ccc;border-radius:6px;box-sizing:border-box;">
                    </div>
                    <button type="submit" id="auth-submit-btn" style="background:#550000;color:#fff;border:none;padding:11px;border-radius:6px;font-weight:600;cursor:pointer;margin-top:4px;">Ingresar</button>
                </form>
                <p style="text-align:center;margin:14px 0 0;font-size:14px;">
                    <span id="auth-texto-cambio">¿No tienes cuenta?</span>
                    <button type="button" id="auth-toggle-btn" style="background:none;border:none;color:#0284c7;font-weight:600;cursor:pointer;text-decoration:underline;">Regístrate aquí</button>
                </p>
            </div>
        `;
        document.body.appendChild(overlay);

        let esRegistro = false;
        const authForm = document.getElementById('auth-form');
        const toggleBtn = document.getElementById('auth-toggle-btn');
        const authAlerta = document.getElementById('auth-alerta');

        toggleBtn.addEventListener('click', () => {
            esRegistro = !esRegistro;
            document.getElementById('auth-titulo').textContent = esRegistro ? 'Crear Cuenta' : 'Iniciar Sesión';
            document.getElementById('auth-submit-btn').textContent = esRegistro ? 'Registrar y Entrar' : 'Ingresar';
            document.getElementById('auth-texto-cambio').textContent = esRegistro ? '¿Ya tienes cuenta?' : '¿No tienes cuenta?';
            toggleBtn.textContent = esRegistro ? 'Inicia sesión' : 'Regístrate aquí';
            authAlerta.style.display = 'none';
        });

        authForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const username = document.getElementById('auth-username').value.trim();
            const password = document.getElementById('auth-password').value.trim();
            const endpoint = esRegistro ? `${AUTH_URL}/register` : `${AUTH_URL}/login`;

            try {
                const res = await fetch(endpoint, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ username, password })
                });
                const json = await res.json();

                if (res.ok && (json.data?.token || json.token)) {
                    guardarToken(json.data?.token || json.token);
                    authForm.reset();
                    authAlerta.style.display = 'none';
                    actualizarVistaAuth();
                    listarEstudiantes(API_URL);
                } else {
                    authAlerta.style.display = 'block';
                    authAlerta.style.background = '#fee2e2';
                    authAlerta.style.color = '#991b1b';
                    authAlerta.textContent = json.mensaje || 'Credenciales incorrectas';
                }
            } catch (err) {
                authAlerta.style.display = 'block';
                authAlerta.style.background = '#fee2e2';
                authAlerta.style.color = '#991b1b';
                authAlerta.textContent = 'Error de conexión con el servidor';
            }
        });
    }
}

function actualizarVistaAuth() {
    inicializarInterfazAuth();
    inicializarDashboard();
    cambiarVista(vistaActual);

    const overlay = document.getElementById('auth-overlay');
    const controls = document.getElementById('header-user-controls');
    const greeting = document.getElementById('header-user-greeting');
    const autenticado = Boolean(obtenerToken());

    overlay.style.display = autenticado ? 'none' : 'flex';
    if (controls) {
        controls.style.display = autenticado ? 'flex' : 'none';
    }
    if (autenticado && greeting) {
        greeting.textContent = `Bienvenido, ${obtenerUsuarioDesdeToken()}`;
    }
}

async function authFetch(url, options = {}) {
    const token = obtenerToken();
    const headers = {
        ...(options.headers || {}),
        'Authorization': `Bearer ${token}`
    };

    const res = await fetch(url, { ...options, headers });

    if (res.status === 401 || res.status === 403) {
        cerrarSesion();
        throw new Error('Sesión expirada o no autorizada');
    }

    return res;
}

document.addEventListener('DOMContentLoaded', () => {
    envolverTablaResponsiva();
    actualizarVistaAuth();
    if (obtenerToken()) {
        listarEstudiantes(API_URL);
    }
});

function mostrarMensaje(texto, esError = false) {
    mensajeDiv.style.display = 'block';
    mensajeDiv.className = esError ? 'alert alert-error' : 'alert alert-success';
    mensajeDiv.innerHTML = texto;
    setTimeout(() => { mensajeDiv.style.display = 'none'; }, 6000);
}

function construirPayload() {
    const notasArray = document.getElementById('notas').value
        .split(',')
        .map(n => parseFloat(n.trim()))
        .filter(n => !isNaN(n));

    return {
        dni: document.getElementById('dni').value.trim(),
        nombre: document.getElementById('nombre').value.trim(),
        email: document.getElementById('email').value.trim(),
        curso: document.getElementById('curso').value.trim(),
        notas: notasArray
    };
}

async function listarEstudiantes(url) {
    try {
        const res = await authFetch(url);
        const json = await res.json();
        const lista = json.data || [];
        renderizarTabla(lista);
        const total = json.meta ? json.meta.total_registros : lista.length;
        totalRegistrosSpan.textContent = `Total de registros: ${total}`;
    } catch (err) {
        if (obtenerToken()) {
            mostrarMensaje('Error al conectar con el servidor.', true);
        }
    }
}

function renderizarTabla(estudiantes) {
    actualizarDashboard(estudiantes);
    tablaBody.innerHTML = '';
    estudiantes.forEach(est => {
        const badgeClass = est.estado === 'APROBADO' ? 'badge-aprobado' : 'badge-desaprobado';
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${est.id}</td>
            <td>${est.dni}</td>
            <td>${est.nombre}</td>
            <td>${est.email}</td>
            <td>${est.curso}</td>
            <td>${est.notas.join(', ')}</td>
            <td><strong>${est.promedio.toFixed(2)}</strong></td>
            <td><span class="badge ${badgeClass}">${est.estado}</span></td>
            <td>
                <button class="btn-secondary btn-sm" onclick='cargarEdicion(${JSON.stringify(est)})'>Editar</button>
                <button class="btn-danger btn-sm" onclick="eliminarPorId(${est.id})">Eliminar</button>
            </td>
        `;
        tablaBody.appendChild(tr);
    });
}

form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = document.getElementById('estudiante-id').value;
    const payload = construirPayload();
    const url = id ? `${API_URL}/${id}` : API_URL;
    const method = id ? 'PUT' : 'POST';

    await enviarPeticion(url, method, payload);
});

document.getElementById('btn-actualizar-dni').addEventListener('click', async () => {
    const payload = construirPayload();
    if (!payload.dni) return;
    await enviarPeticion(`${API_URL}/dni/${payload.dni}`, 'PUT', payload);
});

async function enviarPeticion(url, method, payload) {
    try {
        const res = await authFetch(url, {
            method,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const json = await res.json();

        if (res.ok) {
            mostrarMensaje(`Operación exitosa (${json.fecha_respuesta}) - Promedio: ${json.data.promedio} (${json.data.estado})`);
            resetearFormulario();
            await listarEstudiantes(API_URL);
            cambiarVista('listado');
        } else {
            const detalles = json.error?.detalles?.map(d => `<li><b>${d.campo}:</b> ${d.mensaje}</li>`).join('') || '';
            mostrarMensaje(`<strong>${json.error?.mensaje || 'Error'}</strong><ul>${detalles}</ul>`, true);
        }
    } catch (err) {
        if (obtenerToken()) {
            mostrarMensaje('Error al procesar la solicitud.', true);
        }
    }
}

function cargarEdicion(est) {
    document.getElementById('form-title').textContent = `Editando Estudiante ID #${est.id}`;
    document.getElementById('estudiante-id').value = est.id;
    document.getElementById('dni').value = est.dni;
    document.getElementById('nombre').value = est.nombre;
    document.getElementById('email').value = est.email;
    document.getElementById('curso').value = est.curso;
    document.getElementById('notas').value = est.notas.join(', ');

    document.getElementById('btn-guardar').textContent = 'Actualizar por ID';
    document.getElementById('btn-actualizar-dni').style.display = 'inline-block';
    document.getElementById('btn-cancelar').style.display = 'inline-block';
    cambiarVista('registrar');
}

document.getElementById('btn-cancelar').addEventListener('click', () => {
    resetearFormulario();
    cambiarVista('listado');
});

function resetearFormulario() {
    form.reset();
    document.getElementById('estudiante-id').value = '';
    document.getElementById('form-title').textContent = 'Registrar Nuevo Estudiante';
    document.getElementById('btn-guardar').textContent = 'Registrar Estudiante';
    document.getElementById('btn-actualizar-dni').style.display = 'none';
    document.getElementById('btn-cancelar').style.display = 'none';
}

async function eliminarPorId(id) {
    try {
        const res = await authFetch(`${API_URL}/${id}`, { method: 'DELETE' });
        const json = await res.json();
        if (res.ok) {
            mostrarMensaje(json.data);
            listarEstudiantes(API_URL);
        }
    } catch (err) {
        if (obtenerToken()) {
            mostrarMensaje('Error al eliminar estudiante.', true);
        }
    }
}

document.getElementById('btn-eliminar-dni').addEventListener('click', async () => {
    const dni = document.getElementById('eliminar-dni-input').value.trim();
    if (!dni) return;
    try {
        const res = await authFetch(`${API_URL}/dni/${dni}`, { method: 'DELETE' });
        const json = await res.json();
        if (res.ok) {
            mostrarMensaje(json.data);
            document.getElementById('eliminar-dni-input').value = '';
            listarEstudiantes(API_URL);
        } else {
            mostrarMensaje(json.error?.mensaje || 'No se pudo eliminar', true);
        }
    } catch (err) {
        if (obtenerToken()) {
            mostrarMensaje('Error al eliminar por DNI.', true);
        }
    }
});

document.getElementById('btn-filtrar').addEventListener('click', () => {
    const nombre = document.getElementById('buscar-nombre').value.trim();
    const curso = document.getElementById('buscar-curso').value.trim();
    if (nombre && !curso) {
        listarEstudiantes(`${API_URL}/buscar?nombre=${encodeURIComponent(nombre)}`);
    } else {
        listarEstudiantes(`${API_URL}/filtrar?nombre=${encodeURIComponent(nombre)}&curso=${encodeURIComponent(curso)}`);
    }
});

document.getElementById('btn-ordenar').addEventListener('click', () => {
    const campo = document.getElementById('orden-campo').value;
    const dir = document.getElementById('orden-dir').value;
    listarEstudiantes(`${API_URL}/ordenados?campo=${campo}&direccion=${dir}`);
});

document.getElementById('btn-todos').addEventListener('click', () => {
    document.getElementById('buscar-nombre').value = '';
    document.getElementById('buscar-curso').value = '';
    listarEstudiantes(API_URL);
});