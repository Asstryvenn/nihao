import hashlib,urllib.parse,subprocess,time,os,sys
F={'llama1':"Caminandes-_Llama_Drama_-_Short_Movie.ogv",'llama2':"Caminandes,_Gran_Dillama_-_Blender_Foundation.webm",'llama3':"Caminandes_3_-_Llamigos_-_Blender_Animated_Short.webm",'coffee':"Coffee_Run_-_Blender_Open_Movie-full_movie.webm",'bunny':"Big_Buck_Bunny_alt.webm",'hero':"HERO_-_Blender_Open_Movie-full_movie.webm",'glass':"Glass_Half_-_Blender_Open_Movie-full_movie.webm",'dweebs':"The_Daily_Dweebs_-_Blender_Open_Movie-full_movie.webm",'class':"Afternoon_Class_-_Animation_Short_Film_(2014).webm",'koji':"Award_Winning_Animated_Short_Film_-_Koji.webm",'heron':"Joy_&_Heron_-_Animated_CGI_Spot_by_Passion_Pictures.webm",'pepper6':"Morevna_Project_-_Pepper&Carrot_(animated_comic)_-_Episode_6_-_The_Potion_Contest.webm",'sintel':"Sintel_movie_-_Blender_Fondation.ogv",'charge':"Charge_-_Blender_Open_Movie-full_movie.webm",'sprite':"Sprite_Fright_-_Blender_Open_Movie-full_movie.webm",'steel':"Tears_of_Steel_1080p.webm"}
for k,n in F.items():
    o=k+os.path.splitext(n)[1]
    if os.path.exists(o+'.ok'):continue
    h=hashlib.md5(n.encode()).hexdigest(); u=f'https://upload.wikimedia.org/wikipedia/commons/{h[0]}/{h[:2]}/'+urllib.parse.quote(n)
    for t in range(3):
        r=subprocess.run(['curl','-sS','-f','-L','-C','-','-A','edu-directory/1.0','-o',o,u],capture_output=True,text=True)
        if r.returncode==0: open(o+'.ok','w').close(); print(k,os.path.getsize(o)>>20,'MB',flush=True); break
        print(k,r.stderr.strip()[:120],flush=True); time.sleep(25)
    time.sleep(3)
print('готово',flush=True)
