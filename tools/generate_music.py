#!/usr/bin/env python3
"""Generate the Birthday Universe's ORIGINAL atmospheric instrumental loops.

No copyrighted game melodies or third-party samples are used. The audio is
synthesized entirely from additive waveforms. Requires numpy, scipy, ffmpeg.
"""
from __future__ import annotations
import math
import subprocess
import tempfile
from pathlib import Path
import numpy as np
from scipy.signal import lfilter
import wave

SR = 32000
ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'assets' / 'audio'
OUT.mkdir(parents=True, exist_ok=True)

# Each melody and chord progression below is newly written for this project.
# MIDI pitch notation: 60=C4, 69=A4. Each lead slot is half a beat.
COMPOSITIONS = {
    'countdown': dict(
        name='Waiting for starlight', bpm=69, seed=11,
        chords=[[48,55,60,64],[45,52,57,60],[41,48,53,57],[43,50,55,59]],
        lead=[72,None,76,None,74,None,67,None, 69,None,72,76,72,None,69,None,
              65,None,69,None,72,None,69,None, 67,None,71,None,74,71,67,None],
        bell=.48, pad=.56, piano=.42, bass=.30),
    'welcome': dict(
        name='A new little morning', bpm=78, seed=12,
        chords=[[60,64,67,72],[57,60,64,69],[53,57,60,65],[55,59,62,67]],
        lead=[76,None,79,81,79,None,76,None, 72,76,79,None,76,72,69,None,
              72,77,76,None,72,None,69,None, 71,None,74,79,76,None,72,None],
        bell=.42, pad=.56, piano=.61, bass=.27),
    'constellation': dict(
        name='Paper constellations', bpm=72, seed=14,
        chords=[[50,57,62,65],[46,53,58,62],[43,50,55,58],[45,52,57,60]],
        lead=[74,None,77,None,81,77,74,None, 70,None,74,77,74,None,70,None,
              67,70,74,None,70,None,67,None, 69,None,72,76,72,None,69,None],
        bell=.62, pad=.63, piano=.42, bass=.27),
    'arcade': dict(
        name='Tiny pixel parade', bpm=92, seed=20,
        chords=[[60,64,67,72],[55,59,62,67],[57,60,64,69],[53,57,60,65]],
        lead=[79,76,72,None,79,81,79,None, 74,71,67,71,74,None,77,None,
              76,72,69,72,76,None,79,None, 77,74,72,None,69,72,77,None],
        bell=.80, pad=.28, piano=.48, bass=.25),
    'letter': dict(
        name='The words we keep', bpm=65, seed=22,
        chords=[[45,52,57,60],[41,48,53,57],[48,55,60,64],[43,50,55,59]],
        lead=[72,None,None,76,74,None,72,None, 69,None,72,None,76,None,69,None,
              67,None,69,72,69,None,65,None, 67,None,71,None,74,71,None,None],
        bell=.24, pad=.55, piano=.72, bass=.32),
    'garden': dict(
        name='Lanterns in the garden', bpm=76, seed=34,
        chords=[[53,57,60,65],[48,52,55,60],[50,53,57,62],[46,50,53,58]],
        lead=[77,None,81,79,77,None,72,None, 76,None,79,None,76,72,67,None,
              74,77,None,81,77,None,74,None, 70,None,74,77,74,None,70,None],
        bell=.58, pad=.60, piano=.54, bass=.27),
}

def freq(m):
    return 440 * 2 ** ((m-69)/12)

def place(dest, note, at, seconds, kind, gain, pan=0):
    if note is None: return
    n=max(8, int(seconds*SR)); t=np.arange(n, dtype=np.float32)/SR
    f=freq(note)
    phase=(2*np.pi*f*t).astype(np.float32)
    if kind=='piano':
        waves=(.76*np.sin(phase)+.18*np.sin(2*phase+.2)+.07*np.sin(3*phase+.3)+.025*np.sin(4*phase))
        env=(1-np.exp(-t*55))*(.70*np.exp(-t*1.38)+.30*np.exp(-t*.48))
    elif kind=='bell':
        waves=(.76*np.sin(phase)+.15*np.sin(2.01*phase)+.065*np.sin(3.93*phase)+.04*np.sin(5.02*phase))
        env=(1-np.exp(-t*85))*np.exp(-t*1.50)
    elif kind=='pad':
        wobb=(.003*np.sin(t*1.3))
        waves=(.64*np.sin(phase+wobb)+.20*np.sin(phase*.998)+.13*np.sin(phase*2)+.08*np.sin(phase*1.003))
        a=np.minimum(1,t/.65); release=np.minimum(1,np.maximum(0,seconds-t)/1.05)
        env=(a*a*(3-2*a))*(release*release*(3-2*release))
    else: # bass
        waves=np.sin(phase)+.16*np.sin(2*phase)
        env=(1-np.exp(-t*8))*np.exp(-t*.55)
    data=(waves*env*gain).astype(np.float32)
    start=int(at*SR); end=min(start+n,len(dest[0]))
    if end<=start:return
    data=data[:end-start]
    p=max(-.9,min(.9,pan))
    dest[0][start:end]+=data*math.sqrt((1-p)/2)
    dest[1][start:end]+=data*math.sqrt((1+p)/2)

def main():
    for key, c in COMPOSITIONS.items():
        beat=60/c['bpm']; duration=16*beat # four chords of four beats; repeat the sequence twice below
        duration*=2
        # Four-chord phrase repeated two times. Fade seams during loop preparation.
        rng=np.random.default_rng(c['seed']); stem=np.zeros((2,int(duration*SR)),dtype=np.float32)
        for bar in range(8):
            chord=c['chords'][bar%4]
            begin=bar*4*beat
            # airy suspended harmony; low, quiet and deliberately restrained.
            for j,pitch in enumerate(chord):
                place(stem,pitch,begin,4*beat+1.15,'pad',.060*c['pad'],pan=(-.40 if j%2==0 else .43))
            place(stem,chord[0]-12,begin,2.9*beat,'bass',.090*c['bass'],pan=0)
            # offbeat soft inner notes reminiscent of evening music-box textures.
            for offset,pick in [(0.0,1),(1.5,2),(2.5,1),(3.25,3)]:
                place(stem,chord[pick]+12,begin+offset*beat,2.25*beat,'piano',.068*c['piano'],pan=-.24 if pick%2==0 else .25)
        # Each lead phrase fills 4 bars; on repetition, embellish it slightly.
        for repeat in range(2):
            for slot,m in enumerate(c['lead']):
                if m is None:continue
                time=(repeat*16+slot*.5)*beat
                inst='bell' if (slot+repeat)%3==0 else 'piano'
                if repeat and slot%9==0 and key!='letter':m+=12
                place(stem,m,time,2.5*beat,inst,.100*(c['bell'] if inst=='bell' else c['piano']),pan=-.12 if slot%4<2 else .12)
        # Reverb: modest filtered, decaying multi-tap echo to create spaciousness.
        wet=stem.copy()
        for delay,strength in [(0.12,.17),(.21,.12),(.36,.10),(.55,.085),(.83,.060),(1.12,.043)]:
            shift=int(delay*SR)
            wet[:,shift:]+=stem[:,:-shift]*strength
        for channel in range(2):
            wet[channel]=lfilter([.16,.16,.16,.16,.16,.20],[1],wet[channel]).astype(np.float32)
        result=stem*.74+wet*.28
        # 900ms loop crossfade: exact endpoints align to avoid audible jumps.
        cross=int(SR*.9)
        ramp=np.linspace(0,1,cross,dtype=np.float32)
        result[:,:cross]=result[:,:cross]*(ramp[None,:])+result[:,-cross:]*(1-ramp[None,:])
        # Finish with a short fade to silence, and fade in for predictable loop joins.
        endfade=int(.10*SR)
        result[:,-endfade:]*=np.linspace(1,0,endfade)[None,:]
        peak=float(np.max(np.abs(result)))
        if peak>0:result*=.72/peak
        wave16=(np.clip(result.T,-1,1)*32767).astype(np.int16)
        with tempfile.NamedTemporaryFile(suffix='.wav',delete=True) as temp:
            with wave.open(temp.name,'wb') as f:
                f.setnchannels(2);f.setsampwidth(2);f.setframerate(SR)
                f.writeframes(wave16.tobytes())
            outfile=OUT/(key+'.mp3')
            subprocess.run(['ffmpeg','-y','-nostdin','-loglevel','error','-i',temp.name,'-codec:a','libmp3lame','-b:a','96k','-ar','32000',str(outfile)],check=True)
        print(f'{key:14} {duration:5.1f}s {outfile.stat().st_size/1024:.1f} KB · {c["name"]}')

if __name__=='__main__':main()
