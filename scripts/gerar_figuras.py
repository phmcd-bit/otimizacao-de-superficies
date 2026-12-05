import numpy as np, matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.colors import LinearSegmentedColormap, ListedColormap, BoundaryNorm
import sys
out=sys.argv[1]
H=[(8,15,18,400),(-5,-18,-15,300),(4,-22,28,250)]
def f(x,y):
    z=100+0*x
    for A,a,b,s in H: z=z+A*np.exp(-((x-a)**2+(y-b)**2)/s)
    return z
def grad(x,y):
    gx=0*x;gy=0*y
    for A,a,b,s in H:
        e=A*np.exp(-((x-a)**2+(y-b)**2)/s); gx=gx+e*(-2*(x-a)/s); gy=gy+e*(-2*(y-b)/s)
    return gx,gy
BG='#FBFBF8'
plt.rcParams.update({'font.size':15,'axes.facecolor':BG,'figure.facecolor':BG,'savefig.facecolor':BG,'axes.edgecolor':'#9a978f','text.color':'#23262b','axes.labelcolor':'#23262b'})
cm=LinearSegmentedColormap.from_list('t',[(0,'#3d6e8f'),(0.2,'#7fa88a'),(0.45,'#c9c38a'),(0.7,'#b98a5a'),(0.9,'#8a5a3c'),(1,'#f2efe8')])
g=np.linspace(-50,50,201);X,Y=np.meshgrid(g,g);Z=f(X,Y)
crit=[(14.93,18.04,'Máximo global','#c0392b'),(-20.48,27.69,'Máximo local','#c0392b'),(-9.07,24.74,'Sela','#d68910'),(-18.16,-15.18,'Mínimo global','#2471a3')]
# 3D
fig=plt.figure(figsize=(10,7.5));ax=fig.add_subplot(projection='3d')
ax.plot_surface(X,Y,Z,cmap=cm,rstride=2,cstride=2,linewidth=0,antialiased=True,vmin=93,vmax=110)
ax.contour(X,Y,Z,levels=np.arange(94,109,1),colors='k',linewidths=0.4,alpha=0.5)
for x,y,t,c in crit: ax.scatter([x],[y],[f(x,y)+0.4],color=c,s=60,depthshade=False,edgecolor='white',zorder=10)
ax.set_box_aspect((1,1,0.38),zoom=1.3);ax.view_init(32,-128)
ax.set_xlabel('x (m)');ax.set_ylabel('y (m)');ax.set_zlabel('z (m)',labelpad=6)
ax.xaxis.pane.set_facecolor(BG);ax.yaxis.pane.set_facecolor(BG);ax.zaxis.pane.set_facecolor(BG)
plt.tight_layout();plt.savefig(out+'/superficie3d.png',dpi=150,bbox_inches='tight',pad_inches=0.15);plt.close()
# contour
def contourbase(ax):
    cf=ax.contourf(X,Y,Z,levels=np.arange(94,108.6,0.5),cmap=cm,vmin=93,vmax=110)
    cs=ax.contour(X,Y,Z,levels=np.arange(95,109,1),colors='k',linewidths=0.6,alpha=0.55)
    ax.clabel(cs,fontsize=10,fmt='%d')
    ax.set_aspect('equal');ax.set_xlabel('x (m)');ax.set_ylabel('y (m)')
    return cf
fig,ax=plt.subplots(figsize=(8.5,7.5));cf=contourbase(ax)
for x,y,t,c in crit:
    ax.scatter(x,y,color=c,s=110,edgecolor='white',linewidth=1.5,zorder=5)
    ax.annotate(t,(x,y),xytext=(0,12),textcoords='offset points',ha='center',fontsize=13,weight='bold',bbox=dict(boxstyle='round,pad=0.2',fc='white',ec='none',alpha=0.8))
fig.colorbar(cf,ax=ax,label='z (m)',shrink=0.85)
plt.tight_layout();plt.savefig(out+'/curvas.png',dpi=150);plt.close()
# declividade
gx,gy=grad(X,Y);D=100*np.hypot(gx,gy)
fig,ax=plt.subplots(figsize=(8.5,7.5))
cmap=ListedColormap(['#2e7d4f','#9cc46a','#e8b04a','#c0392b']);norm=BoundaryNorm([0,5,15,30,45],4)
im=ax.pcolormesh(X,Y,D,cmap=cmap,norm=norm,shading='auto')
ax.contour(X,Y,Z,levels=np.arange(95,109,1),colors='k',linewidths=0.5,alpha=0.45)
ax.set_aspect('equal');ax.set_xlabel('x (m)');ax.set_ylabel('y (m)')
cb=fig.colorbar(im,ax=ax,shrink=0.85,ticks=[2.5,10,22.5,37.5]);cb.ax.set_yticklabels(['< 5%\nplano','5–15%\nmoderado','15–30%\nforte','≥ 30%\ninadequado'])
plt.tight_layout();plt.savefig(out+'/declividade.png',dpi=150);plt.close()
# gradiente + agua
fig,ax=plt.subplots(figsize=(8.5,7.5));contourbase(ax)
s=np.linspace(-45,45,10);SX,SY=np.meshgrid(s,s);u,v=grad(SX,SY);n=np.hypot(u,v)+1e-9
ax.quiver(SX,SY,u/n,v/n,color='#23262b',alpha=0.55,scale=28,width=0.004)
for x0,y0 in [(0,0),(30,-20),(-40,10),(10,40)]:
    p=np.array([x0,y0],float);pts=[p.copy()]
    for i in range(4000):
        a,b=grad(p[0],p[1]);nn=np.hypot(a,b)
        if nn<1e-4: break
        q=p-0.5*np.array([a,b])/nn
        if abs(q).max()>50 or f(*q)>=f(*p): break
        p=q;pts.append(p.copy())
    pts=np.array(pts);ax.plot(pts[:,0],pts[:,1],color='#1e88e5',lw=3)
    ax.scatter([x0],[y0],color='#1e88e5',s=50,zorder=6,edgecolor='white')
a,b=grad(0,0);ax.annotate('',xy=(14*a/np.hypot(a,b),14*b/np.hypot(a,b)),xytext=(0,0),arrowprops=dict(arrowstyle='-|>',color='#c0392b',lw=3,mutation_scale=22))
ax.text(-15,12,'∇f(0,0)',color='#c0392b',fontsize=16,weight='bold',bbox=dict(boxstyle='round,pad=0.2',fc='white',ec='none',alpha=0.85))
plt.tight_layout();plt.savefig(out+'/gradiente.png',dpi=150);plt.close()
# plataforma
fig=plt.figure(figsize=(10,7.5));ax=fig.add_subplot(projection='3d')
ax.plot_surface(X,Y,Z,cmap=cm,rstride=3,cstride=3,linewidth=0,vmin=93,vmax=110,alpha=0.95)
P=0.00891*X+0.01791*Y+100.824
ax.plot_surface(X,Y,P,color='#7e57c2',alpha=0.55,rstride=20,cstride=20,linewidth=0)
ax.set_box_aspect((1,1,0.38),zoom=1.3);ax.view_init(22,-128)
ax.set_xlabel('x (m)');ax.set_ylabel('y (m)');ax.set_zlabel('z (m)',labelpad=6)
ax.xaxis.pane.set_facecolor(BG);ax.yaxis.pane.set_facecolor(BG);ax.zaxis.pane.set_facecolor(BG)
plt.tight_layout();plt.savefig(out+'/plataforma.png',dpi=150,bbox_inches='tight',pad_inches=0.15);plt.close()
