"""Gera as figuras dos slides: python gerar_figuras.py <pasta-de-saída>"""
import sys
import numpy as np
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.colors import LinearSegmentedColormap, TwoSlopeNorm

out = sys.argv[1]
R = 50
def f(x, y): return 100 + 0.06 * x + 0.08 * y - 0.002 * (x * x + y * y)

BG = '#FBFBF8'
plt.rcParams.update({'font.size': 15, 'axes.facecolor': BG, 'figure.facecolor': BG, 'savefig.facecolor': BG,
                     'axes.edgecolor': '#9a978f', 'text.color': '#23262b', 'axes.labelcolor': '#23262b'})
terra = LinearSegmentedColormap.from_list('t', ['#3f6fa6', '#9cc3a5', '#e8e2c2', '#c9a36b', '#8a5a32'])
difcm = LinearSegmentedColormap.from_list('d', ['#2f6fa6', '#f7f5ef', '#9a5b2e'])

g = np.linspace(-R, R, 401); X, Y = np.meshgrid(g, g); Z = f(X, Y)
fora = X ** 2 + Y ** 2 > R ** 2
Zm = np.ma.array(Z, mask=fora)
t = np.linspace(0, 2 * np.pi, 361)

def mapa(ax):
    ax.plot(R * np.cos(t), R * np.sin(t), color='#23262b', lw=2)
    ax.set_aspect('equal'); ax.set_xlim(-56, 56); ax.set_ylim(-56, 56)
    ax.set_xlabel('x (m)'); ax.set_ylabel('y (m)')

def ponto(ax, x, y, txt, cor, dx=0, dy=14, mk='o'):
    ax.plot(x, y, mk, color=cor, ms=11, mec='white', mew=2, zorder=5)
    ax.annotate(txt, (x, y), xytext=(dx, dy), textcoords='offset points', ha='center', fontsize=13, weight='bold',
                color=cor, bbox=dict(boxstyle='round,pad=0.2', fc='white', ec='none', alpha=0.9), zorder=6)

# 1) terreno em 3D (grade polar: borda redonda)
r, a = np.meshgrid(np.linspace(0, R, 60), np.linspace(0, 2 * np.pi, 145))
PX, PY = r * np.cos(a), r * np.sin(a); PZ = f(PX, PY)
fig = plt.figure(figsize=(10, 7.5)); ax = fig.add_subplot(projection='3d')
ax.plot_surface(PX, PY, PZ, facecolors=terra((PZ - 90) / 11.25), rstride=1, cstride=1, linewidth=0, antialiased=False, shade=True)
ax.set_box_aspect((1, 1, 0.45), zoom=1.2); ax.view_init(26, -125)
ax.set_xlabel('x (m)'); ax.set_ylabel('y (m)'); ax.set_zlabel('z (m)', labelpad=6)
for p in (ax.xaxis.pane, ax.yaxis.pane, ax.zaxis.pane): p.set_facecolor(BG)
ax.scatter([15], [20], [101.6], color='#8a5a32', s=60, depthshade=False)
ax.text(15, 20, 104.5, 'máximo 101,25 m', ha='center', fontsize=13, weight='bold', color='#8a5a32')
fig.savefig(f'{out}/terreno3d.png', dpi=110, bbox_inches='tight'); plt.close(fig)

# 2) curvas de nível + Lagrange na borda
fig, ax = plt.subplots(figsize=(8.4, 8))
ax.contourf(X, Y, Zm, levels=np.arange(86, 102, 0.5), cmap=terra, vmin=90, vmax=101.25)
cs = ax.contour(X, Y, Zm, levels=[90, 92, 94, 96, 98, 100, 101], colors='k', linewidths=0.7, alpha=0.55)
ax.clabel(cs, fontsize=11, fmt='%d')
mapa(ax)
ax.plot([0, 30], [0, 40], ls=':', color='#555', lw=1.2); ax.plot([0, -30], [0, -40], ls=':', color='#555', lw=1.2)
ponto(ax, 15, 20, 'Máximo (15, 20)\n101,25 m', '#8a5a32', dy=-48, mk='^')
ponto(ax, 30, 40, '(30, 40) · 100 m', '#2f6b4f', dx=-20, dy=12)
ponto(ax, -30, -40, '(−30, −40) · 90 m', '#2f6fa6', dx=30, dy=-26, mk='v')
fig.savefig(f'{out}/lagrange.png', dpi=110, bbox_inches='tight'); plt.close(fig)

# 3) corte e aterro nas três alturas
alturas = [(101.25, 'h = 101,25 m (máximo)', 'tirar 0 · colocar 29.471 m³'),
           (97.5, 'h = 97,5 m (equilíbrio)', 'tirar 9.588 · colocar 9.588 m³'),
           (90, 'h = 90 m (mínimo)', 'tirar 58.920 · colocar 0 m³')]
fig, axs = plt.subplots(1, 3, figsize=(16, 5.8))
for ax, (h, tit, vol) in zip(axs, alturas):
    ax.contourf(X, Y, np.ma.array(Z - h, mask=fora), levels=np.linspace(-12, 12, 49), cmap=difcm, norm=TwoSlopeNorm(0, -12, 12), extend='both')
    if Z[~fora].min() < h < Z[~fora].max():
        ax.contour(X, Y, Zm, levels=[h], colors='#2f6b4f', linewidths=3)
    mapa(ax); ax.set_title(tit + chr(10) + vol, fontsize=17, weight='bold', linespacing=1.5)
    ax.set_xlabel(''); ax.set_ylabel('')
from matplotlib.patches import Patch
fig.legend(handles=[Patch(color='#9a5b2e', label='tirar (terreno acima de h)'), Patch(color='#2f6fa6', label='colocar (terreno abaixo de h)'),
                    plt.Line2D([], [], color='#2f6b4f', lw=3, label='terreno já na altura h')],
           loc='lower center', ncol=3, frameon=False, fontsize=15, bbox_to_anchor=(0.5, -0.06))
fig.tight_layout()
fig.savefig(f'{out}/corte_aterro.png', dpi=100, bbox_inches='tight'); plt.close(fig)
print('ok')
