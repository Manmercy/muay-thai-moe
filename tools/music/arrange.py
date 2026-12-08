"""Re-orchestrate a Muay Thai Moe sequencer melody (32 eighth-note steps, MIDI numbers, 0 = rest) with GM instruments.
Usage: python3 arrange.py <name> -> <name>.mid ; passes 1,2,3,4,1,2 so the loop runs from the start of pass 2 to the start of the second pass 2."""
import mido, sys, json
TPB=480; E=TPB//2  # eighth
def build(name, mel, chords_a, chords_b, bpm, out, calm=0):
    mid=mido.MidiFile(ticks_per_beat=TPB)
    tracks={}
    def tr(ch,prog,vol=100,pan=64,rev=40):
        t=mido.MidiTrack();mid.tracks.append(t)
        t.append(mido.Message('program_change',channel=ch,program=prog,time=0))
        for cc,v in ((7,vol),(10,pan),(91,rev),(93,10)):t.append(mido.Message('control_change',channel=ch,control=cc,value=v,time=0))
        tracks[ch]=[];return ch
    meta=mido.MidiTrack();mid.tracks.insert(0,meta);meta.append(mido.MetaMessage('set_tempo',tempo=mido.bpm2tempo(bpm),time=0))
    LEAD1=tr(0,73,100,70)     # flute
    GLOCK=tr(1,9,80,80)       # glockenspiel
    TPT=tr(2,56,112,60)       # trumpet
    HORN=tr(3,60,95,50)       # french horn
    STR=tr(4,48,92,64,55)     # strings
    BRASS=tr(5,61,98,64)      # brass section
    BASS=tr(6,33,110,64,10)   # finger bass
    PIZZ=tr(7,45,95,40)       # pizzicato
    TIMP=tr(8,47,90,64)       # timpani
    DR=9;tracks[9]=[]         # drums ch10
    def note(ch,start,dur,n,vel):tracks[ch].append((start,'on',n,vel));tracks[ch].append((start+dur,'off',n,0))
    root={'C':48,'D':50,'E':52,'F':53,'G':55,'A':57,'B':59}
    def triad(c):
        r=root[c[0]];minor=c.endswith('m');return [r,r+(3 if minor else 4),r+7]
    bar=8*E
    def mel_notes(off,ch,vel,octave=0,legato=1.6):
        for i,n in enumerate(mel):
            if n:
                j=i+1;l=1
                while j<len(mel) and mel[j]==0 and l<3:l+=1;j+=1
                note(ch,off+i*E,int(E*min(l,legato*l)) - 10,n+octave,vel)
    passes=[1,2,3,4,1,2]
    for p_i,p in enumerate(passes):
        off=p_i*4*bar; ch=chords_a if p in (1,2,4) else chords_b
        # melody
        if p==1: mel_notes(off,LEAD1,92); mel_notes(off,GLOCK,60,12)
        if p==2: (mel_notes(off,HORN,84) if calm else mel_notes(off,TPT,100)); mel_notes(off,GLOCK,44 if calm else 52,12)
        if p==3: mel_notes(off,STR,96,12); mel_notes(off,HORN,70,-12)
        if p==4: (mel_notes(off,LEAD1,90) if calm else mel_notes(off,TPT,108)); mel_notes(off,STR,80 if calm else 92,12); mel_notes(off,GLOCK,50 if calm else 62,12)
        for b in range(4):
            bo=off+b*bar; tri=triad(ch[b]); r=tri[0]
            # strings pad (sustained) except pass 3 where strings carry melody -> brass pad
            padch=STR if p!=3 else HORN
            for n in tri: note(padch,bo,bar-20,n+12,52 if p==1 else 64)
            # bass
            if p==1:
                for k in (0,4): note(PIZZ,bo+k*E,E,r-12+12,80); 
                note(PIZZ,bo+2*E,E,tri[2]-12+12,70); note(PIZZ,bo+6*E,E,tri[1],70)
            else:
                for k in ((0,3,4,6) if calm else range(8)): note(BASS,bo+k*E,(E*(2 if calm else 1))-30,r-12 if k%2==0 else r,(80 if k%2==0 else 66) if calm else (96 if k%2==0 else 78))
            # brass stabs on offbeats (pass 2-4)
            if p in (2,4):
                for k in ((7,) if calm else (3,7)) if p==2 else ((3,7) if calm else (1,3,5,7)):
                    for n in tri: note(BRASS,bo+k*E,E-40,n+12,48 if calm else 74)
            if p==3:
                for k in (2,6):
                    for n in tri: note(BRASS,bo+k*E,E,n+12,70)
            # drums
            if p==1:
                for k in range(8): note(DR,bo+k*E,60,42,58 if k%2 else 74)
                note(DR,bo,60,36,84); note(DR,bo+4*E,60,36,78)
            else:
                for k in range(8): note(DR,bo+k*E,60,42,(48 if k%2 else 60) if calm else (70 if k%2 else 88))
                for k in ((0,4) if calm else (0,3,4)): note(DR,bo+k*E,60,36,82 if calm else 110)
                for k in (2,6): note(DR,bo+k*E,60,37 if calm else 38,70 if calm else 104)
                if p==4 and not calm:
                    for k in (1,3,5,7): note(DR,bo+k*E,60,54,70)
            if b==3 and p in (1,3):  # fill into next pass
                for k,n in ((4,45),(5,45),(6,48),(7,50)): note(DR,bo+k*E,60,n,96)
                note(TIMP,bo+6*E,E,r-12,90);note(TIMP,bo+7*E,E,r-12,105)
        note(DR,off,240,49,(60 if calm else 96) if p>1 else (0 if calm else 70))
        if p>1: note(TIMP,off,E*2,triad(ch[0])[0]-12,70 if calm else 100)
    for ch,evs in tracks.items():
        t=[x for x in mid.tracks if any(getattr(m,'channel',None)==ch for m in x)][0] if ch!=9 else None
        if t is None: t=mido.MidiTrack();mid.tracks.append(t)
        evs.sort(key=lambda e:(e[0],0 if e[1]=='off' else 1));last=0
        for st,kind,n,v in evs:
            t.append(mido.Message('note_on' if kind=='on' else 'note_off',channel=ch,note=max(0,min(127,n)),velocity=v,time=st-last));last=st
    mid.save(out)
    return 4*bar/TPB*60/bpm  # seconds per pass

def build_alt(name,mel,chords_a,chords_b,bpm,out,style,hot=0):
    HOT=12 if hot else 0
    mid=mido.MidiFile(ticks_per_beat=TPB);meta=mido.MidiTrack();mid.tracks.append(meta);meta.append(mido.MetaMessage('set_tempo',tempo=mido.bpm2tempo(bpm),time=0))
    T={}
    def tr(ch,prog,vol=100,pan=64,rev=50):
        t=mido.MidiTrack();mid.tracks.append(t);t.append(mido.Message('program_change',channel=ch,program=prog,time=0))
        for cc,v in ((7,vol),(10,pan),(91,rev)):t.append(mido.Message('control_change',channel=ch,control=cc,value=v,time=0))
        T[ch]=(t,[]);return ch
    def note(ch,st,d,n,v):T[ch][1].append((st,'on',n,v));T[ch][1].append((st+d,'off',n,0))
    root={'C':48,'D':50,'E':52,'F':53,'G':55,'A':57,'B':59}
    def triad(c):r=root[c[0]];mn=c.endswith('m');return [r,r+(3 if mn else 4),r+7]
    bar=8*E
    def mel_notes(off,ch,vel,octave=0,hold=2.4):
        for i,n in enumerate(mel):
            if n:
                j=i+1;l=1
                while j<len(mel) and mel[j]==0 and l<4:l+=1;j+=1
                note(ch,off+i*E,int(E*max(l,hold if l>1 else 1))-10,n+octave,vel)
    passes=[1,2,3,4,1,2]
    if style=='soft':
        PNO=tr(0,0,96,56);HARP=tr(1,46,80,72);FL=tr(2,73,92,70);STR=tr(3,49,84,64,70);CEL=tr(4,8,70,80);BS=tr(5,32,80,64,30);
        for pi,p in enumerate(passes):
            off=pi*4*bar;ch=chords_a if p in (1,2,4) else chords_b
            if p==1: mel_notes(off,PNO,82)
            if p==2: mel_notes(off,FL,84); mel_notes(off,CEL,46,12)
            if p==3: mel_notes(off,STR,82,12); mel_notes(off,PNO,60,-12)
            if p==4: mel_notes(off,FL,80); mel_notes(off,PNO,64); mel_notes(off,STR,58,12)
            for b in range(4):
                bo=off+b*bar;tri=triad(ch[b])
                for n in tri: note(STR,bo,bar-20,n+12,40 if p in (1,2) else 52)
                arp=[tri[0]+12,tri[1]+12,tri[2]+12,tri[0]+24,tri[2]+12,tri[1]+12,tri[0]+12,tri[2]+12]
                for k,n in enumerate(arp): note(HARP,bo+k*E,E*2,n,48 if p!=3 else 40)
                note(BS,bo,bar//2,tri[0]-12,70); note(BS,bo+bar//2,bar//2,tri[2]-12,60)
    else: # pop (live shop stream)
        LEAD=tr(0,80,86,64,30);EP=tr(1,4,80,60);SYN=tr(2,62,78,64,40);BS=tr(3,38,104,64,10);PAD=tr(4,89,62,64,60);GL=tr(5,9,64,80);DR=9;T[9]=(mido.MidiTrack(),[]);mid.tracks.append(T[9][0])
        for pi,p in enumerate(passes):
            off=pi*4*bar;ch=chords_a if p in (1,2,4) else chords_b
            if p==1: mel_notes(off,EP,90,HOT,1.2); mel_notes(off,GL,48,12,1)
            if p==2: mel_notes(off,LEAD,78,HOT,1.2); mel_notes(off,EP,60,-12+HOT,1.2)
            if p==3: mel_notes(off,SYN,86,HOT,1.4); mel_notes(off,GL,56,12,1)
            if p==4: mel_notes(off,LEAD,80,12,1.2); mel_notes(off,SYN,74,HOT,1.4); mel_notes(off,GL,54,12,1)
            if hot:
                for b2 in range(4):
                    for k in range(16): note(DR,off+b2*bar+k*E//2,40,42,56 if k%2 else 66)
            for b in range(4):
                bo=off+b*bar;tri=triad(ch[b])
                for n in tri: note(PAD,bo,bar-20,n+12,50)
                for k in (1,3,5,7):
                    for n in tri: note(EP,bo+k*E,E-40,n+12,48)
                for k in range(8): note(BS,bo+k*E,E-40,tri[0]-12 if k%2==0 else tri[0],92 if k%2==0 else 74)
                for k in (0,2,4,6): note(DR,bo+k*E,60,36,104)
                for k in (2,6): note(DR,bo+k*E,60,39,92)
                for k in (1,3,5,7): note(DR,bo+k*E,60,42,70)
                if p in (3,4):
                    for k in (0,2,4,6): note(DR,bo+k*E,60,42,52)
            note(DR,off,240,49,80 if p>1 else 60)
    for ch,(t,evs) in T.items():
        evs.sort(key=lambda e:(e[0],0 if e[1]=='off' else 1));last=0
        for st,k,n,v in evs:t.append(mido.Message('note_on' if k=='on' else 'note_off',channel=ch,note=max(0,min(127,n)),velocity=v,time=st-last));last=st
    mid.save(out);return 4*bar/TPB*60/bpm
if __name__=='__main__':
    cfg=json.load(open(sys.argv[1]))
    st=cfg.get('style','band')
    sec=build(cfg['name'],cfg['mel'],cfg['a'],cfg['b'],cfg['bpm'],cfg['name']+'.mid',cfg.get('calm',0)) if st=='band' else build_alt(cfg['name'],cfg['mel'],cfg['a'],cfg['b'],cfg['bpm'],cfg['name']+'.mid',st,cfg.get('hot',0))
    print(json.dumps({'pass':sec,'loopStart':sec,'loopEnd':5*sec}))
