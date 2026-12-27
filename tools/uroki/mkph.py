"""mkph.py S SITE : photos -> img/w/<id>.webp (words) and img/sc/<id>.webp (scenes), data/foto.json with credits"""
import site,json,sys,csv,os,re; sys.path.append(site.getusersitepackages())
from PIL import Image,ImageOps
S,SITE=sys.argv[1:3]; CH=json.load(open(S+'/oi/ch.json')); P=json.load(open(S+'/oi/pick.json')); WD=json.load(open(S+'/ph/words.json')); INF=json.load(open(S+'/ph/info.json'))
OI={r['ImageID']:r for r in csv.DictReader(open(S+'/oi/img.csv'))}
CH['S2']=P['学校'][2]; CH['market']=P['S4'][4]; CH['friends']=CH['朋友']
good='狗 猫 茶 米饭 面包 面条儿 鸡蛋 包子 饺子 牛奶 水果 苹果 杯子 饭店 学生 字 商店 超市 书店 医院 出租车 火车 飞机 开车 钱 椅子 电视 手机 电话 唱 雪 早饭 做饭 买 走路 地铁 公交车 车站 旅游 酒店 咖啡 奶茶 红茶 绿茶 肉 鱼 花 裤子 手表 鸟 球 教室 考试 书包 本子 笔 画 手 眼睛 药 跑步 游泳 足球 篮球 跳舞 笑 生日 洗 颜色 晚上 早上 运动 啤酒 蛋糕 香蕉 西瓜 葡萄 面 筷子 盘子 碗 冰箱 空调 洗衣机 沙发 灯 钥匙 眼镜 鞋 伞 照相机 地图 词典 护照 行李箱 船 自行车 电梯 公园 银行 图书馆 动物 熊猫 马 树 月亮 河 山 爬山 耳朵 脸 刷牙 警察 护士 记者 报纸 钢琴 乒乓球 羽毛球 网球 烤鸭 巧克力 糖 西红柿 果汁 汤 饼干 勺子 镜子 毛巾 牙膏 垃圾桶 厨房 客厅 森林 叶子 老虎 猴子 长城 长江 加油站 高速公路 桥 功夫 京剧 信封 礼物 理发 袜子 春 夏 秋 冬 公司'.split()
os.makedirs(SITE+'/img/w',exist_ok=True); os.makedirs(SITE+'/img/sc',exist_ok=True)
W={};SC={};CR={};bad=[]
def save(src,dst,box):
    im=ImageOps.exif_transpose(Image.open(src)).convert('RGB'); im.thumbnail(box); im.save(dst,'WEBP',quality=76,method=6)
for z in good:
    x=INF.get((WD.get(z) or {}).get('f','').replace('_',' ')) or INF.get((WD.get(z) or {}).get('f',''))
    if not x: bad.append(z); continue
    if not re.match(r'(CC0|CC BY|Public domain|PDM|CC-BY|FAL|No restrictions|Attribution)',x['l']): bad.append(z+':'+x['l']); continue
    try: save(f"{S}/ph/raw/{x['id']}",f"{SITE}/img/w/{x['id']}.webp",(420,420))
    except Exception as e: bad.append(z+str(e)[:40]); continue
    W[z]=x['id']; CR[x['id']]=[x['a'] or 'Wikimedia Commons',x['l'],x['p']]
for z,i in CH.items():
    r=OI[i]; sc=z[0]=='S' or z in('market','friends','房间','爷爷','过年')
    if z[0]!='S' and z not in('market','friends'): save(f'{S}/oi/t/{i}',f'{SITE}/img/w/{i}.webp',(420,420)); W[z]=i
    if sc: save(f'{S}/oi/t/{i}',f'{SITE}/img/sc/{i}.webp',(640,640)); SC[z]=i
    CR[i]=[r['Author'][:60],'CC BY 2.0',r['OriginalLandingURL']]
SC['S19']=W['长城']; save(f"{S}/ph/raw/{W['长城']}",f"{SITE}/img/sc/{W['长城']}.webp",(640,640))
json.dump(dict(w=W,s=SC,c=CR),open(SITE+'/data/foto.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(W),len(SC),len(CR),'bad',bad)
