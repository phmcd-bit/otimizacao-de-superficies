"""Gera as figuras dos slides: python gerar_figuras.py <pasta-de-saída>"""
import sys
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.colors import LinearSegmentedColormap, ListedColormap, BoundaryNorm

out = sys.argv[1]

def h(t): return 3 * t - t ** 3
def f(x, y): return 100 + 2 * h(x / 25) + 2 * h(y / 25)
def grad(x, y): return 0.24 * (1 - (x / 25) ** 2), 0.24 * (1 - (y / 25) ** 2)

BG = '#FBFBF8'
plt.rcParams.update({'font.size': 15, 'axes.facecolor': BG, 'figure.facecolor': BG, 'savefig.facecolor': BG,
                     'axes.edgecolor': '#9a978f', 'text.color': '#23262b', 'axes.labelcolor': '#23262b'})
cm = LinearSegmentedColormap.from_list('t', ['#3f6fa6', '#9cc3a5', '#e8e2c2', '#c9a36b', '#8a5a32'])
g = np.linspace(-40, 40, 161); X, Y = np.meshgrid(g, g); Z = f(X, Y)
crit = [(25, 25, 'Máximo (morro) 108 m', '#2f6b4f', '^'), (-25, -25, 'Mínimo (depressão) 92 m', '#2563a8', 'v'),
        (25, -25, 'Sela 100 m', '#b5532d', 'X'), (-25, 25, 'Sela 100 m', '#b5532d', 'X')]

def eixos3d(ax, elev=30, azim=-35):
    ax.set_box_aspect((1, 1, 0.42), zoom=1.25); ax.view_init(elev, azim)
    ax.set_xlabel('x (m)'); ax.set_ylabel('y (m)'); ax.set_zlabel('z (m)', labelpad=6)
    for p in (ax.xaxis.pane, ax.yaxis.pane, ax.zaxis.pane): p.set_facecolor(BG)

def base(ax, rot=True):
    cf = ax.contourf(X, Y, Z, levels=np.arange(92, 108.5, 0.5), cmap=cm, vmin=92, vmax=108)
    cs = ax.contour(X, Y, Z, levels=np.arange(93, 108, 1), colors='k', linewidths=0.6, alpha=0.5)
    if rot: ax.clabel(cs, fontsize=10, fmt='%d')
    ax.set_aspect('equal'); ax.set_xlabel('x (m)'); ax.set_ylabel('y (m)')
    return cf

def rotulo(ax, x, y, t, dy=14):
    ax.annotate(t, (x, y), xytext=(0, dy), textcoords='offset points', ha='center', fontsize=13, weight='bold',
                bbox=dict(boxstyle='round,pad=0.2', fc='white', ec='none', alpha=0.85))

# 1) superfície 3D
fig = plt.figure(figsize=(10, 7.5)); ax = fig.add_subplot(projection='3d')
ax.plot_surface(X, Y, Z, cmap=cm, rstride=2, cstride=2, linewidth=0, vmin=92, vmax=108)
ax.contour(X, Y, Z, levels=np.arange(93, 108, 1), colors='k', linewidths=0.4, alpha=0.5, offset=None)
for x, y, t, c, m in crit: ax.scatter([x], [y], [f(x, y) + 0.4], color=c, s=70, depthshade=False, edgecolor='white', zorder=10)
eixos3d(ax); plt.tight_layout()
plt.savefig(out + '/superficie3d.png', dpi=150, bbox_inches='tight', pad_inches=0.15); plt.close()

# 2) curvas de nível com pontos críticos
fig, ax = plt.subplots(figsize=(8.5, 7.5)); cf = base(ax)
for x, y, t, c, m in crit:
    ax.scatter(x, y, color=c, marker=m, s=170, edgecolor='white', linewidth=1.5, zorder=5); rotulo(ax, x, y, t)
fig.colorbar(cf, ax=ax, label='z (m)', shrink=0.85)
plt.tight_layout(); plt.savefig(out + '/curvas.png', dpi=150); plt.close()

# 3) declividade
gx, gy = grad(X, Y); D = 100 * np.hypot(gx, gy)
fig, ax = plt.subplots(figsize=(8.5, 7.5))
cmap = ListedColormap(['#2e7d4f', '#9cc46a', '#e8b04a', '#c0392b']); norm = BoundaryNorm([0, 5, 15, 30, 45], 4)
im = ax.pcolormesh(X, Y, D, cmap=cmap, norm=norm, shading='auto')
ax.contour(X, Y, Z, levels=np.arange(93, 108, 1), colors='k', linewidths=0.5, alpha=0.45)
ax.scatter(0, 0, color='k', s=60, zorder=5); rotulo(ax, 0, 0, 'P: 33,9%')
ax.set_aspect('equal'); ax.set_xlabel('x (m)'); ax.set_ylabel('y (m)')
cb = fig.colorbar(im, ax=ax, shrink=0.85, ticks=[2.5, 10, 22.5, 37.5])
cb.ax.set_yticklabels(['< 5%\nplano', '5–15%\nmoderado', '15–30%\nforte', '≥ 30%\nrestrito'])
plt.tight_layout(); plt.savefig(out + '/declividade.png', dpi=150); plt.close()

# 4) regra da cadeia + caminho da água
fig, ax = plt.subplots(figsize=(8.5, 7.5)); base(ax)
ax.plot([-40, 40], [-40, 40], ls=':', color='#23262b', lw=2, label='r(t) = (t, t)')
for x0, y0 in [(0, 0), (35, -5), (-10, 35), (10, -35)]:
    p = np.array([x0, y0], float); pts = [p.copy()]
    for _ in range(3000):
        a, b = grad(*p); nn = np.hypot(a, b)
        if nn < 1e-3: break
        q = p - 0.5 * np.array([a, b]) / nn
        if abs(q).max() > 40 or f(*q) >= f(*p): break
        p = q; pts.append(p.copy())
    pts = np.array(pts); ax.plot(pts[:, 0], pts[:, 1], color='#1e88e5', lw=3.5, label='água' if (x0, y0) == (0, 0) else None)
    ax.scatter([x0], [y0], color='#1e88e5', s=55, zorder=6, edgecolor='white')
ax.annotate('', xy=(12, 12), xytext=(0, 0), arrowprops=dict(arrowstyle='-|>', color='#2f6b4f', lw=3, mutation_scale=22))
rotulo(ax, 12, 12, '∇f', 6); rotulo(ax, 0, 0, 'P', -26)
ax.scatter(25, 25, marker='^', s=150, color='#2f6b4f', edgecolor='white', zorder=6); rotulo(ax, 25, 25, 't = 25: topo')
ax.legend(loc='lower right', fontsize=13)
plt.tight_layout(); plt.savefig(out + '/gradiente.png', dpi=150); plt.close()

# 5) Lagrange: estrada y = x + 30
fig, ax = plt.subplots(figsize=(8.5, 7.5)); base(ax)
ax.plot([-40, 10], [-10, 40], color='#6b4f2f', lw=7, solid_capstyle='round', label='estrada y = x + 30')
ax.scatter([5], [35], marker='^', s=200, color='#2f6b4f', edgecolor='white', zorder=6); rotulo(ax, 5, 35, '(5, 35): 104,10 m')
ax.scatter([-35], [-5], marker='v', s=200, color='#2563a8', edgecolor='white', zorder=6); ax.annotate('(−35, −5): 95,90 m', (-35, -5), xytext=(16, -6), textcoords='offset points', ha='left', va='center', fontsize=13, weight='bold', bbox=dict(boxstyle='round,pad=0.2', fc='white', ec='none', alpha=0.85))
ax.scatter([-40, 10], [-10, 40], s=60, color='#6b4f2f', edgecolor='white', zorder=6)
ax.legend(loc='lower right', fontsize=13)
plt.tight_layout(); plt.savefig(out + '/estrada.png', dpi=150); plt.close()

# 6) plataforma horizontal z = 100
fig = plt.figure(figsize=(10, 7.5)); ax = fig.add_subplot(projection='3d')
ax.plot_surface(X, Y, Z, cmap=cm, rstride=3, cstride=3, linewidth=0, vmin=92, vmax=108, alpha=0.95)
ax.plot_surface(X, Y, 0 * X + 100, color='#7e57c2', alpha=0.5, rstride=40, cstride=40, linewidth=0)
eixos3d(ax, 22); plt.tight_layout()
plt.savefig(out + '/plataforma.png', dpi=150, bbox_inches='tight', pad_inches=0.15); plt.close()
print('ok')
