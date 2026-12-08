import mido,json
SLOT=1.5  # seconds per slot
PI=[62,64,67,69,71,72,74,76,79,81,83,84,86]   # pi java (shanai) notes: melody + octave doubling
PERC=[('tum',64,0),('ting',62,0),('ting2',63,0),('ching',81,0),('chap',80,0),('tum2',116,1)]  # (name, note, is_melodic_taiko)
m=mido.MidiFile(ticks_per_beat=480);meta=mido.MidiTrack();m.tracks.append(meta);meta.append(mido.MetaMessage('set_tempo',tempo=mido.bpm2tempo(60)))
TPS=480 # ticks per second at 60bpm
slots={};i=0
t_pi=mido.MidiTrack();m.tracks.append(t_pi);t_pi.append(mido.Message('program_change',channel=0,program=111));t_pi.append(mido.Message('control_change',channel=0,control=91,value=30))
t_tk=mido.MidiTrack();m.tracks.append(t_tk);t_tk.append(mido.Message('program_change',channel=1,program=116));t_tk.append(mido.Message('control_change',channel=1,control=91,value=25))
t_dr=mido.MidiTrack();m.tracks.append(t_dr)
ev={0:[],1:[],9:[]}
for n in PI:
    st=int((i*SLOT+0.05)*TPS);ev[0]+= [(st,'note_on',n,110),(st+int(1.25*TPS),'note_off',n,0)];slots['p%d'%n]=i*SLOT;i+=1
for name,n,mel in PERC:
    st=int((i*SLOT+0.05)*TPS);ch=1 if mel else 9;nn=45 if mel else n
    ev[ch]+=[(st,'note_on',nn,120),(st+int(0.6*TPS),'note_off',nn,0)];slots[name]=i*SLOT;i+=1
for ch,t in ((0,t_pi),(1,t_tk),(9,t_dr)):
    e=sorted(ev[ch],key=lambda x:(x[0],x[1]=='note_on'));last=0
    for st,k,n,v in e:t.append(mido.Message(k,channel=ch,note=n,velocity=v,time=st-last));last=st
m.save('fband.mid');json.dump({'slot':SLOT,'lead':0.05,'map':slots,'total':i*SLOT},open('fband.json','w'));print(i,'slots')
