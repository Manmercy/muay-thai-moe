/* ================= v1.91.561 (Man, 27 Dec 2026, his own sketch): "the skill page like this" · "the top stays, only the tree scrolls — new moves can just be added below" ·
   "the two words สายสำนัก and สายปั้น matter a lot: make them stand out and say what they are, the three tabs under them too" · "skills animate; raising one gets an animation and a cool sound" =================
   Top to bottom: hidden power · points + the moves she carries · the two families side by side (her school's sign and the manager's own plan), three tabs each, a tree under each · the move you tapped.
   Everything stays put except the two trees. A circle is a move you press in the ring, a square one works by itself. */
/* (Man: "the icons don't have to be feet and arms — read the name: a naga that flicks its tail should be a naga") one symbol for each idea in the names, 16×16, flat, no outline and no motion lines */
Object.assign(PIC_G,{
 v_naga:[".....g..........","....gG..........","...gEEe.........","..eEEEEe........",".eEkEEEee.......",".EEEEEEee.......",".rwwEEeee.......","....wGEee.......",".....GGee.......","....GGEe.....e..","...GGEe.....Ee..","..GGEee....Eef..","..GEEeeeeeEeef..","..fEEEEEEEeef...","...ffeeeeeff....","....fffffff....."],
 v_croc:["................","................","....ee..........","...eEEe.........","..eEwkEe........",".eEEEEEEeee.....","eEEEEEEEEEEEeee.","eEEEEEEEEEEEEkE.","eeEEEEEEEEEEEEEe",".eewewewewewewe.",".eer............",".eerr...........",".eewewewewewew..","..eeeeeeeeeeee..","...ffffffffff...","................"],
 v_thunder:["................",".....WWWW.......","....WwwwwWW.....","..WWwwwwwwwW....",".WwwwwwwwwwwWW..",".WwwwwwwwwwwwwW.",".pWWwwwwwwwwWWp.","..ppppGGpppppp..",".....GGG........","....GGG.........","...GGGGGG.......",".....GGG........","....GGg.........","....Gg..........","...Gg...........","...g............"],
 v_wind:["................","......BBBB......",".....BB..BB.....","..........BB....","..........BB....","BBBBBBBBBBB.....","................","wwwwwwwwwwwwww..","..............ww","..............ww","...........w..ww","...........wwww.","BBBBBBBB........",".......BB.......","....B..BB.......","....BBBB........"],
 v_sky:["................",".......g........","..g....g....g...","...g.......g....",".....gGGGg......","....gGGGGGg.....","gg..GGGGGGG..gg.","....GGGGGGG.....","...wwwGGGGg.....","..wwwwwGGg.ww...",".wwwwwwwwwwwww..",".wwwwwwwwwwwwww.","wwwwwwwwwwwwwwww","WWwwwwwwwwwwwwWW",".WWWWWWWWWWWWWW.","................"],
 v_ring:["......RRRR......",".....RrwrrR.....",".....rrrrrd.....","......rrrd......",".....ggddgg.....","....gG....go....","...gG......go...","..gG........go..","..gG........go..","..gG........go..","..gG........go..","..gG........go..","...gG......go...","....gGg..ggo....",".....ogggoo.....",".......oo......."],
 v_monkey:[".......GG.......","......GggG......",".....gGrrGg.....","....wwwwwwww....","...wwwwwwwwww...",".WwwSSSwwSSSwwW.","WSwSSSSSSSSSSwSW","WSwSSkSSSSkSSwSW",".WwSSkSSSSkSSwW.","..wSSSSSSSSSSw..","..wwSSSttSSSww..","..wwSSSSSSSSww..","...wSkkkkkkSw...","...wwSSSSSSww...","....wwwwwwww....","......WWWW......"],
 v_elephant:["................",".....WWWWWW.....","....WWWWWWWW....",".ppWWWGGGGWWWpp.","pPPWWWWGGWWWWPPp","pPPWWWWWWWWWWPPp","pPPWkWWWWWWkWPPp","pPPWWWWWWWWWWPPp",".pPWWWWWWWWWWPp.","..ppWWWWWWWWpp..","....wwWWWWww....","....w.WWWW.w....","...ww.WWWW.ww...","......WWWWp.....",".......WWWWWp...","........ppppp..."],
 v_bow:["....gg..........",".....gg.........","....W.gg........","....W..gg.......","....W...gg......","....W....g...w..","rr..W....gg..ww.",".rrmmmmmmmmmmwww",".rrmmmmmmmmmmwww","rr..W....gg..ww.","....W....g...w..","....W...gg......","....W..gg.......","....W.gg........",".....gg.........","....gg.........."],
 v_knife:[".............ww.","............wwW.","...........wwWW.","..........wwWW..",".........wwWW...","........wwWW....",".......wwWW.....","......wwWW......",".....wwWW.......","....gwWW........","...ggggW........","....mggg........","...mm.gg........","..mm............",".mm.............",".h.............."],
 v_fire:[".......r........",".......rr.......","......rrr.......","......rRr..r....",".r...rRRrr.rr...",".rr..rRRRrrrr...",".rr.rRRRRRrrr...",".rrrrRRGRRRrr...","..rrRRGGGRRRr...","..rRRRGGGRRRrr..","..rRRGGwGGRRrr..","..rRRGwwwGRRr...","..rrRGwwwGRRr...","...rrRGwGRRr....","....rrRRRrr.....","......rrr......."],
 v_heart:["................","..rrrr....rrrr..",".rRRRRr..rrrrrr.","rRwwRRRrrrrrrrrr","rRwRRRrrrrrrrrrd","rRRRRrrrrrrrrrrd","rRRrrrrrrrrrrrrd",".rrrrrrrrrrrrrd.",".drrrrrrrrrrrdd.","..drrrrrrrrrdd..","...drrrrrrrdd...","....drrrrrdd....",".....drrrdd.....","......drdd......",".......dd.......","................"],
 v_wall:["................","RRRRRdRRRRRRdRRR","rrrrrdrrrrrrdrrr","rrrrrdrrrrrrdrrr","dddddddddddddddd","RRdRRRRRRdRRRRRR","rrdrrrrrrdrrrrrr","rrdrrrrrrdrrrrrr","dddddddddddddddd","RRRRRdRRRRRRdRRR","rrrrrdrrrrrrdrrr","rrrrrdrrrrrrdrrr","dddddddddddddddd","RRdRRRRRRdRRRRRR","rrdrrrrrrdrrrrrr","................"],
 v_post:["......GGGG......","......gggg......",".....MMMMMM.....",".....Mmmmmh.....",".....Mmmmmh.....",".....wwwwwW.....",".....WWWWWW.....",".....Mmmmmh.....",".....Mmmmmh.....",".....Mmmmmh.....",".....wwwwwW.....",".....WWWWWW.....",".....Mmmmmh.....","..ffeMmmmmheff..",".feeeehhhheeeef.","..ffffffffffff.."],
 v_shield:["................","..gggggggggggg..","..gBBBBBbbbbbo..","..gBBBBBbbbbbo..","..gBBBBBbbbbbo..","..gBBBGGggbbbo..","..gBBGGGgggbbo..","..gBBGGGgggbbo..","..gBBBGGggbbbo..","..gBBBBBbbbbbo..","..gBBBBBbbbbbo..","...gBBBBbbbbo...","....gBBBbbbo....",".....gBBbbo.....","......gBbo......",".......go......."],
 v_mountain:["................",".......ww.......","......wwwW......","......wwWW......",".....wwwWWW.....","....PwwPWWpp....","....PPPPpppp....","...PPPPPppppp...","..wPPPPPppppp...",".wwWPPPPpppppp..",".PwPPPPPppppppp.","PPPPPPPPpppppppp","PPPPPPPPpppppppp","PPPPPPPPqqpppppq","qqqqqqqqqqqqqqqq","................"],
 v_jasmine:["......wwww......",".....wwwwww.....",".....wwwwww.....",".www.wwWWww.www.","wwwwwwwWWwwwwwww","wwwwwwwWWwwwwwww","wwwwWWgGGgWWwwww",".wwwwwGGGGwwwww.","...wwwgGGgwww...","..wwwwWggWwwww..",".wwwwwWwwWwwwww.",".wwwwww..wwwwww.",".wwwww.ff.wwwww.","..www.feef.www..",".....feEEef.....","......ffff......"],
 v_garland:["....wwwwwwww....","..wwWwWwWwWwww..",".wwW........Www.",".ww..........ww.","ww............ww","wW............Ww","ww............ww",".ww..........ww.",".wwW........Www.","..wwWw.RR.wWww..","....wwRrrRww....","......rrrr......","......grrg......","......wrrw......",".....ww..ww.....",".....rr..rr....."],
 v_wing:["................","................","............rrr.",".........rrrRRr.",".......rrRRRRRr.",".....rrRRRRRRr..","...ggRRRRRRRRr..","..gGGgRRgRRRr...",".gGGGgGGgRRrr...",".gGGgGGgGGgr....","gGGgGGgGGgGg....","gGgGGgGGgGg.....","gggGgGGgGg......",".g.ggGgGg.......","....g.gg........","................"],
 v_giant:[".......GG.......","......gGGg......",".....gGrrGg.....","....gGGGGGGg....","...ggrggggrgg...","..eeeeeeeeeeee..",".eekkkeeeekkkee.",".eewwkkeekkwwee.",".eewrkeeeekrwee.",".eeeeeeEEeeeeee.",".eeeeeEEEEeeeee.","..eerrrrrrrree..","..ewrwwwwwwrwe..","..ewrrrrrrrrwe..","...eeeeeeeeee...",".....ffffff....."],
 v_chess:["................","......www.......",".....wwwwww.....","....wwwwwwww....","...wwkwwwwwwW...","..wwwwwwwwwwW...",".wwwwwwwwwwwWW..",".wwwwwWwwwwwWW..","..ww.WwwwwwwWW..","....wwwwwwwWW...","...wwwwwwwwWW...","...wwwwwwwWWW...","....wwwwwwWW....","...gggggggggg...","..gGGGGGGGGGGg..","..oooooooooooo.."],
 v_book:["................","..bbbbbbbbbbb...",".bBBBBBBBBBBbW..",".bBggggggggBbW..",".bBBBBBBBBBBbW..",".bBwwwwwwwwBbW..",".bBwkkkkkkwBbW..",".bBwwwwwwwwBbW..",".bBwkkkkwwwBbW..",".bBwwwwwwwwBbW..",".bBBBBBBBBBBbW..",".bBggggggggBbW..",".bbbbbbbbbbbbW..",".bWWWWWWWWWWWW..","..bbbbbbbbbbb...","................"],
 v_kris:[".............ww.","............wwW.","...........wwW..","...........wW...",".........wwwW...","........wwWW....","........wWW.....","......wwwW......",".....wwWW.......",".gg..wWW........",".gGgwwW.........","..gGgW..........","...gGg..........","..mmgGg.........",".mm..gg.........",".m.............."],
 v_lamp:[".......r........","......rGr.......","......GGG.......","......GwG.......",".......G........",".....gggggg.....","....gBBBBBBg....","....gBGGGGBg....","....gBGwwGBg....","....gBGwwGBg....","....gBGGGGBg....","....gBBBBBBg....",".....gggggg.....","......oggo......","....gggggggg....","....oooooooo...."],
 v_tiger:[".oo..........oo.","oggo........oggo","ogSgggkkkkgggSgo",".gggggkggkggggg.",".gkkgggkkgggkkg.","gggggggggggggggg","gggwwggggggwwggg","gkgwkggggggkwgkg","gggggggggggggggg","kkggwwwrrwwwggkk","ggwwwwwkkwwwwwgg","kkwwwwkwwkwwwwkk",".gwwwwwwwwwwwwg.",".ggwwwkrrkwwwgg.","...ggwwwwwwgg...",".....gggggg....."],
 v_buffalo:["................","W..............W","wW............Ww","wwW..........Www",".wwW..hhhh..Www.","..wwwwhhhhwwww..","....wmmmmmmw....",".hhmmmmmmmmmmhh.",".hhmmmmmmmmmmhh.","....mwkmmkwm....","....mkkmmkkm....","....mmmmmmmm....","....mMMMMMMm....",".....MkMMkM.....",".....MMMMMM.....","......gGGg......"],
 v_deer:["..m..........m..","m.m..m....m..m.m","mmm..m....m..mmm","..mm.m....m.mm..","...mmm....mmm...",".....mm..mm.....",".tt..MMMMMM..tt.","..tSMMMMMMMMSt..","....MMMMMMMM....","....MkMMMMkM....","....MMMMMMMM....",".....MMwwMM.....",".....MwwwwM.....","......wkkw......","......wwww......","................"],
 v_crown:["................",".......RR.......",".......RR.......","R......GG......R","R.....gGGg.....R","GG....gGGg....GG","gGg..gGGGGg..gGg","gGGggGGGGGGggGGg","gGGGGGGGGGGGGGGg","gGGGGGGGGGGGGGGg","gGGrrGGbbGGrrGGg","oGGrrGGbbGGrrGGo","ogggggggggggggGo","oooooooooooooooo","GGGGGGGGGGGGGGGG","................"],
 v_spear:["............www.","...........wwWw.","..........wwWWw.",".........wwWWw..",".........wWWw...","........rwww....",".......mmrr.....","......mm.rr.....",".....mm.........","....mm..........","...mm...........","..mm............",".mm.............","mm..............","m...............","................"],
 v_gate:[".......GG.......","......GRRG......","....GGRRRRGG....","..GGRRRRRRRRGG..","GGRRRRRRRRRRRRGG",".gggggggggggggg.","..wwhhhhhhhhww..","..wwhmmhhmmhww..","..wwhmmhhmmhww..","..wwhmmhhmmhww..","..wwhmghhgmhww..","..wwhmmhhmmhww..","..wwhmmhhmmhww..","..wwhmmhhmmhww..","..WWhhhhhhhhWW..",".oooooooooooooo."],
 v_ice:[".......BB.......","....w..BB..w....",".....w.BB.w.....","......wBBw......",".B..w..BB..w..B.","..BB.w.BB.w.BB..","....BBwwwwBB....","......wwww......","......wwww......","....BBwwwwBB....","..BB.w.BB.w.BB..",".B..w..BB..w..B.","......wBBw......",".....w.BB.w.....","....w..BB..w....",".......BB......."],
 v_tornado:[".WWWWWWWWWWWWWW.","wwwwwwwwwwwwwwww",".pppppppppppppp.","..WWWWWWWWWWWW..","..wwwwwwwwwwwww.","...pppppppppp...","....WWWWWWWWW...",".....wwwwwwww...",".....ppppppp....","......WWWWWW....",".......wwww.....","......pppp......","......WWW.......",".......ww.......",".......w........","......w........."],
 v_star:[".......GG.......",".......GG.......","......GGGg......","......GGGg......",".....GGGGgg.....","GGGGGGGGGggggggg",".GGGGGGGGgggggg.","..GGGGGGGggggg..","...GGGGGGgggg...","....GGGGGggg....","....GGGGGggg....","...GGGGGgggggg..","...GGGG..gggg...","..GGGG....gggg..","..GGG......ggg..","..G..........g.."],
 v_target:[".....rrrrrr.....","...rrrrrrrrrr...","..rrwwwwwwwwrr..",".rrwwwwwwwwwwrr.",".rwwwrrrrrrwwwr.","rrwwrrrrrrrrwwrr","rrwwrrwwwwrrwwrr","rrwwrrwGGwrrwwrr","rrwwrrwGGwrrwwrr","rrwwrrwwwwrrwwrr","rrwwrrrrrrrrwwrr",".rwwwrrrrrrwwwr.",".rrwwwwwwwwwwrr.","..rrwwwwwwwwrr..","...rrrrrrrrrr...",".....rrrrrr....."],
 v_eye:["................","................","................",".....wwwwww.....","...wwwwwwwwww...","..wwwwggggwwww..",".wwwwggkkggwwww.","wwwwggkkkkggwwww","wwwwggkwkkggwwww","wwwwggkkkkggwwww",".wwwwggkkggwwww.","..wwwwggggwwww..","...wwwwwwwwww...",".....wwwwww.....","................","................"],
 v_smile:[".....GGGGGG.....","...GGGGGGGGGG...","..GGGGGGGGGGGG..",".GGGGGGGGGGGGGG.",".GGGkGGGGGGkGGg.","GGGkGkGGGGkGkGgg","GGGGGGGGGGGGGGgg","GRRGGGGGGGGGGRRg","GGGkkkkkkkkkkGgg","GGGkwwwwwwwwkGgg",".GGGkrrrrrrkGgg.",".GGGGkkkkkkGggg.","..GGGGGGGGGggg..","...GGGGGGgggg...",".....gggggg.....","................"],
 v_fan:["................",".....RRRRRR.....","...RRrRrrRrRR...","..RrrRrrrrRrrR..",".RrrrRrrrrRrrrR.",".RgrrrRrrRrrrgR.","RrrgrrRrrRrrgrrR","RrrrgrrRRrrgrrrR",".RrrrgrrrrgrrrR.","..RrrrgrrgrrrR..","...RrrrggrrrR...","....RrrggrrR....",".....RrggrR.....","......ogg.......",".......gg.......",".......RR......."],
 v_note:["................","................",".....PPPPPPPPP..",".....PPPPPPPPP..",".....PP.....PP..",".....PPPPPPPPP..",".....PP.....PP..",".....PP.....PP..",".....PP.....PP..",".....PP.....PP..","..PPPPP..PPPPP..",".PPPPPP.PPPPPP..",".PPPPPp.PPPPPp..",".pPPPp..pPPPp...","..ppp....ppp....","................"],
 v_lungs:[".......WW.......",".......WW.......",".......WW.......","....RR.WW.RR....","...RRRRWWRRRR...","..RRRRrWWrRRRR..","..RRRr.WW.rRRR..",".RRRRrW..WrRRRR.",".RRRRr....rRRRR.","RRRRRr....rRRRRR","RRRRRr....rRRRRR","RRRRRr....rRRRRR","RRRRrr....rrRRRR",".rrrr......rrrr.","..rr........rr..","................"],
 v_iron:["................","................","................","WWWWWWWWWWWWWWW.","pwwwwwwwwwwwwwWW",".pppWWWWWWWWWp..","...ppWWWWWWpp...",".....pWWWWp.....","......WWWW......","......WWWW......",".....pWWWWp.....","....pWWWWWWp....","...WWWWWWWWWW...","..pppppppppppp..","..pppppppppppp..","................"],
 v_link:["................",".........GGGGG..","........GG...GG.",".......GG.....GG","......GG......GG","......GG......GG","...wwwwGG....GG.","..ww...wwGGGGG..",".ww..GGGww......","ww......ww......","ww......ww......","ww......ww......",".ww....ww.......","..wwwwww........","................","................"],
 v_hour:["..mmmmmmmmmmmm..","..hhhhhhhhhhhh..","...wGGGGGGGGw...","...wGGGGGGGGw...","....wGGGGGGw....",".....wGGGGw.....","......wGGw......",".......GG.......","......w.Gw......",".....w.G..w.....","....w..GG..w....","...w..GGGG..w...","...wGGGGGGGGw...","...wGGGGGGGGw...","..mmmmmmmmmmmm..","..hhhhhhhhhhhh.."],
 v_rope:["................","....MMMMMMMM....","..MMmmMMmmMMmm..",".MMm........mMM.",".Mm..........mM.",".MM..........MM.",".mM..........Mm.",".MMm........mMM.","..MMmmMMMMmmMM..","....MMwwwwMM....",".....MwmmwM.....","....MMwwwwMM....","...MMm....mMM...","..MMm......mMM..","..Mm........mM..","..G..........G.."],
 v_moon:[".....PPPPP......","...PPPPPP.......","..PPPPPP.....w..",".PPPPPP.........",".PPPPPp.........","PPPPPp......w...","PPPPPp..........","PPPPPp..........","PPPPPp.........w","PPPPPpp.......P.",".PPPPPpp.....PP.",".PPPPPPppp.PPPp.","..PPPPPPPPPPPp..","...PPPPPPPPpp...",".....ppppp......","................"],
 v_feather:[".............ww.","...........wwwwB",".........wwwwwB.","........wwwwWwB.",".......wwwwWwB..","......wwwwWwwB..",".....wwwwWwwB...","....wwwwWwwB....","....wwwWwwB.....","...wwwWwwB......","...wwWwwB.......","...wWBBB........","..WW............",".W..............","W...............","................"],
 v_gourd:["............hh..","...........hh...",".........eeee...","........eEeEee..",".......eEEeEEe..",".......EEeEEe...","......w.EeEe....","....wwEw.ee.....","...eEwwEw.......","..eEEEwww.......",".eEeEEEw........",".eEeEEe.........",".eEEeEe.........",".eeEEe..........","..eee...........","................"],
 v_trophy:["..gggggggggggg..","..gGGGGGGGGGgg..","gggGwGGGGGGGgggg","g.gGwGGGGGGGgo.g","g.gGwGGGGGGGgo.g","gggGGGGGGGGGgggg","..gGGGGGGGGGgo..","...gGGGGGGGgo...","....gGGGGGgo....",".....gGGGgo.....","......gggo......",".......go.......","......gggo......","....mmmmmmmm....","....hhhhhhhh....","....mmmmmmmm...."],
 v_glove:["................",".....RRRRRR.....","...RRRRRRRRRr...","..RRwwRRRRRRrr..","..RwwRRRRRRRrrr.",".RRwRRRRRRRRrrr.",".RRRRRRRRRRRrrrr",".RRRRRRRrrRRrrrr",".RRRRRRrRRRrrrrr",".rRRRRrrRRRrrrr.","..rrrrrrrrrrrrd.","...rrrrrrrrrrd..","...wwwwwwwwwww..","...wWWWWWWWWWw..","...wwwwwwwwwww..","................"],
 v_hammer:["................","....WWWWWWWWW...","...WwwwwwwwwwW..","...Wwwwwwwwwwp..","...WWWWWWWWWpp..","...pppppmmppp...","........mm......","........mmh.....",".......mmh......",".......mmh......","......mmh.......","......mmh.......",".....mmh........",".....mmh........","....gggg........","....oooo........"],
 v_bomb:["..........m..G..",".........m.G.r.G","........m...GwG.","........m..G.r.G","......WWW....G..","....ppppppp.....","...ppppppppp....","..ppwwppppppp...","..pwwpppppppp...","..pwppppppppp...","..pppppppppqq...","..pppppppppqq...","...ppppppqqq....","....pppqqqq.....",".....qqqq.......","................"],
 v_broom:[".............mm.","............mm..","...........mm...","..........mm....",".........mm.....","........mm......",".......mm.......","......rr........","....ggrr........","...gGggg........","..gGgGgg........",".gGgGgGg........","gGgGgGgg........","GgGgGgg.........","gGgGg...........",".gg............."],
 v_flag:["..mm............","..mmrrrr....rr..","..mmRRRRrrrrRr..","..mmRRRRRRRRRr..","..mmRRwwRRRRRr..","..mmRwwwwRRRRr..","..mmRRwwRRRRRr..","..mmrrRRRRRRRr..","..mm..rrrrRRrr..","..mm......rr....","..mm............","..mm............","..mm............","..mm............",".mmmm...........","................"],
 v_bolt:["................",".........GG.....","........GGg.....",".......GGg......","......GGGg......",".....GGGg.......","....GGGg........","...GGGggggg.....","..GGGGGGGg......",".....GGGg.......",".....GGg........","....GGg.........","....Gg..........","...Gg...........","...g............","................"],
 v_ring2:["................",".....BBBBBB.....","...BB......BB...","..B..........B..",".B....BBBB....B.",".B...B....B...B.","B...B......B...B","B...B..ww..B...B","B...B..ww..B...B","B...B......B...B",".B...B....B...B.",".B....BBBB....B.","..B..........B..","...BB......BB...",".....BBBBBB.....","................"],
 v_hand:["................","................","..........rrr...","........rrwwr...","......rrwwwwr...","....rrwwwwwwr.G.","gg.rwwwwwwwwr..G","ggrrwwwwwwwwr.GG","ggrrwwwwwwwwr..G","gg.rwwwwwwwwr.G.","....rrwwwwwwr...","....mmrrwwwwr...","....mm..rrwwr...","....mmm...rrr...",".....mm.........","................"],
 s_fly:["",".................G","...........kkk..GGG",".........kkSStk..G",".......kkSSssstk","......kBSssssstkG",".....kBSsssSSttk..G","....kBbSsssSstk","....kBbSsssSstk","...kBbbttttSstk","..kBbbbbbbnwwwWk",".kBbbbbbbnkwwwWk","kBbbbbbbnkkwwwWk","Bbbbbbbnk.kWWWk","Bbbbbbbnk.ktstk","Bbbbbbnk...ktk","nbbbbnk.....k","knnnnk..g...g",".kkkg...g...g",".g..g...g...g"],
 s_breath:["","............kkk","...........kwwbk","..........kwkkwbk","...........k.kwbk","..kkkkkkkkkkkwbk",".kBBBBBBBwwwwkkkkk","..kbbbbbbbbbbkkwwbk","...kkkkkkkkkk..kkwbk","................kwbk",".kkkkkkkkkkkkkkkwbk","kBBBBBBBBBBBwwwwkk",".kbbbbbbbbbbbbbbk","..kkkkkkkkkkkkkk","","....kkkkkkk","...kBBBwwwwkkk","....kbbbbbbkwbk",".....kkkkkkkkwk","..........kbwk"],
 s_link:["","............kkkkk","...........kwwwwpk","..........kwWpppWpk",".........kwWpkkkwpk","........kwWpk..kwpk","......kkwWpk...kwpk",".....kkkwpk...kwWpk","....kkGGwpkk.kwWpk","...kkGgopWpkkwWpk","..kkGgokggWwwWpk",".kkGgokkkgppppk","kkGgokk.kkGokk","kkGokk.kkGgokk","kkGokkkkGgokk","kkGokkkGgokk","kkogGGGgokk",".kkoooookk","..kkkkkkk","...kkkkk"],
 s_book:["","...kkkkkkkkkkkkk.gg","..kBBBBBBBBBBBBnkgg","..kBGbbbbbbbbbbngg","..kBbbbbbbbbbbbgg","..kBGbwwwwwwwWbnk","..kBbbwkkkkkwWbnk","..kBGbwkkkwwwWbnk","..kBbbWWWWWWWWbnk","..kBGbbbbbbbbbbnk","..kBbbbbbbbbbbbnk","..kBGbbbbbbbbbbnk","..kBbbbbbbbbbbbnk","..kBGbbbbbbbbbbnk","..kBbbbbbbbbbbbwk","..kBGbbbbbbbbbbwk","..kBbbbbbbbbbbbwk","..knnnnwwwwwwwwnk","...kkkkkkkkkkkkk",""],
 s_bolt:["............kk","...........kGok","..........kGok",".........kGwok","........kGgok","..r....kGgwok",".r.r...kGggok","..r...kGggokkkkk",".....kGgwggGGGGok","....kGggggggggok","...koooooggggok","....kkkkkGggok","........kGgok",".......kGgok.....r",".......kGgok....r.r",".......kGok......r",".......kok","......kok",".......k",""],
 s_iron:["....kwpk","...kwWWpk","..kwWWWWpk","..kwWWWWpk....G","..kwWWWWpk...GGG","..kGGGGGok....G","..kooooook","..kwWWWWpk","..kwWWWWpk........G","..kwWWWWpk.......GGG","..kGGGGGok........G","..kooooook","..kpWWWWpkkkkkk","...kwwwwwwwwwwpk","...kwWWWWWWWWWWpk","...kwWWWWWWWWWWWpk","...kppppppppppppk","....kkkkkkkkkkkk","",""],
 s_school:["..........G",".........kk","........kRdk",".......kRrrdk","......kRrrrrdk",".....kRrrGorrdk","....kRrrGwgorrdk","...kRrrGggrgorrdk","G.kRrrrGgrrgorrrdk.G",".GRrrroooooooorrrdG","kddddddddddddddddddk",".kGGGGGGGGGGGGGGGok",".kooooooooooooooook","..kwwWkkRRRdkkwwWk","..kwwWkkRrrdkkwwWk","..kwwWkkRrrdkkwwWk","..kwwWkkRrrdkkwwWk",".kkWWWkkddddkkWWWkk","khhhhhhhhhhhhhhhhhhk",".kkkkkkkkkkkkkkkkkk"],
 s_band:["..kkkkkkkk",".kwwwwwwwwk","kwwwwrrwwwwk","kwwwwrrwwwwk","kwwrrrrrrwwk","kwwrrrrrrwwk","kwwwwrrwwwwk","kwwwwrrwwwwk",".kWWWWWWWWk","..kkkkkkkk"],
 s_smile:["",".........kk","......kkkGokkk",".....kGGGggGGok","....kGggggggggok","...kGggggggggggok","..kGgggkggggkgggok","..kGggkgkggkgkggok","..kGggkgkggkgkggok",".kGggggggggggggggok",".kogrggggggggggrgok","..kGgkggggggggkgok","..kGggkwwwwwwkggok","..kogggkwwwwkgggok","...kogggkkkkgggok","....koggggggggok",".....koooggoook","......kkkookkk",".........kk",""],
 s_fin:["",".........kk",".k......kRdk......k","kdkk....kRdk....kkdk",".kddkk.kRrrdk.kkRdk","..kRRdkkRrrdkkRRdk","..kdrrRRrGorRRrrdk","...kRrrrGggorrrdk","...kRoGGggwgGGodk","...kRroggwwggordk",".kkRrrrGgwwworrrdkk","kddrrrrGggwgorrrrddk",".kkdddrGgoogordddkk","...kkkRoorroodkkk",".....korrrrrrok",".....kRrrddrrdk","....kRrddkkddrdk","....kRdkk..kkddk","....kdk......kdk",".....k........k"],
 s_undo:["",".......kk","....kkkGok","..kkGGGgokkkkk",".koGggggooGGGok","..koggggokogggok","...kogggokkooggok","....koogok.kkoggok",".....kkook...kGgok","...kk..kok...kogok","..kGok..k.....kGok","..kGok........kGok","..kGgok......kGgok","..kGgok......kGgok","..koggokk..kkGggok","...koggGokkGGggok","....kogggGGgggok",".....kooooooook","......kkkkkkkk",""]});
/* what each move looks like */
const SM_OF={
 v_naga:"ts_fast ploy_2a3",
 v_broom:"ts_low",
 v_croc:"ts_croc",
 v_thunder:"ts_thunder ts_bolt kati_1b1 kati_1b5 cy_flash mali_0a1 f_thunder fah_0a1 fah_0a5 fah_1b5",
 v_wind:"ts_wind kati_0a5 cy_gale mali_1a1 mali_1a2",
 v_sky:"kati_0a1 kati_0a3 kati_2b5 cy_soar mali_0a3 f_cut f_sky f_heaven",
 v_ring:"ts_ring",
 v_monkey:"cy_hanuman lb_read rin_1b3",
 v_elephant:"ts_trunk kati_1a5 cy_erawan mali_0b5 mali_2b2 lb_jab",
 v_bow:"ts_jab p_wall fah_0a3",
 v_knife:"ts_elbow kati_1a3 fah_0a2 mali_0a4 rin_0a1",
 v_fire:"k_blood heart kati_2a5 fah_1b2 fah_1b3 reckless fah_1a5 sh3b1 sh5a5 sh5a3",
 v_heart:"m_heart kati_2a2 kati_2a4 m_smile fah_2b2 sh5b4 sh3b2",
 v_wall:"ts_iron ts_fort mali_2a4 ploy_2a5 sh_ir4 rin_0b2 kati_2b2",
 v_post:"ts_heart kati_2a1 kati_2a3 cy_root mali_2a2 lb_teep kr_sweep rin_2a1 rin_2a3 kati_0b5",
 v_shield:"cy_guard mali_2a1 sh_ir1 sh5b1 ploy_2a1 ploy_2a2 ts_step kati_2b4",
 v_mountain:"kati_0a2 cy_meru mali_2a5 kr_thunder sh5b5",
 v_jasmine:"cy_bloom mali_1a3 mali_2b3 mali_2b5",
 v_garland:"cy_gate mali_2b1",
 v_wing:"mali_0a5 rin_0b1",
 v_giant:"kati_1a1 lb_giant rin_2b3 lb_fold",
 v_chess:"lb_three rin_1a1 rin_1a3 rin_1a5 rin_1b5 sh4b1 sh4b3 sh4b5",
 v_book:"r_note lb_book rin_0a5 rin_1a2 rin_0a4 sh_tc3",
 v_kris:"mali_2a3 rin_0a3 lb_kris",
 v_lamp:"lb_feint",
 v_tiger:"lb_tiger kr_tiger p_read p_note p_sister ploy_1a5 ploy_1b5 ploy_2b1 ploy_2b2 ploy_2b3 ploy_2b5 tiger fah_2b3",
 v_buffalo:"kr_swing kr_buffalo ploy_0a1 ploy_0a5 ploy_0a2",
 v_deer:"ploy_1a3",
 v_crown:"p_crown fah_2a5 kr_genius ploy_0b5",
 v_spear:"kati_2b1 kati_2b3 lb_range",
 v_gate:"cy_tee mali_0b4 rin_2a5",
 v_ice:"lb_calm p_cold",
 v_tornado:"f_storm fah_rush f_tornado f_hurricane mali_1a5",
 v_star:"sh_tc1 sh4a1 sh4a3 sh4a5 sh4a4 f_star fah_2b5 fah_0b5 f_show",
 v_target:"ploy_0b1 sh_tc2 lb_plan sh3b4 fah_2a3",
 v_eye:"kati_0b2 kati_1b2 rin_1b2 sh4a2 rin_1b4",
 v_smile:"grin f_smile fah_2a1 fah_2a2 fah_2b1 fah_2b4 fah_0b4 f_taunt",
 v_fan:"mali_1b3 mali_1b5 fah_0b2",
 v_note:"f_party fah_0b3 f_flex",
 v_lungs:"cy_breath mali_1b2 sh_ir2 sh5a1 sh5a2 sh5a4 fah_1a2",
 v_iron:"k_shin k_grind p_iron kati_1a2 mali_0b2 ploy_1a2 ploy_1b2 sh5b2",
 v_hour:"r_pace rin_0a2 kati_0b1 sh_ir3 sh5b3 rin_1a4",
 v_rope:"kr_clinch captain ploy_1b1 ploy_1b3 ploy_1b4 mali_0b1 kr_neck ploy_0a3 ploy_1a1",
 v_moon:"lb_shadow rin_0b5 rin_1b1",
 v_feather:"mali_1b1 cy_poise cy_knee mali_0a2 mali_2b4 mali_1b4 mali_1a4 rin_2a2 rin_2b1 rin_2b2 kati_0b3 sh_ko3",
 v_gourd:"cy_spin",
 v_trophy:"sh_tc4 lb_proof",
 v_hammer:"kr_hook sh_ko1 ploy_0b2 ploy_0b3 ploy_0b4 sh3a1 sh3b5",
 v_bomb:"sh_ko4 sh3a2 sh3a3 sh3a5 sh_ko2 sh3b3",
 v_flag:"f_blitz fah_1a3 fah_1a4 fah_1b1",
 v_glove:"kati_1b3 fah_1a1 kr_knee cy_kick",
 v_link:"kati_0a4 kati_0b4 kati_1a4 kati_1b4 rin_0b4 rin_2a4 ploy_0a4 ploy_1a4 ploy_2a4 ploy_2b4 fah_0a4 fah_1b4 fah_2a4 sh3a4 sh4b4",
 v_bolt:"rin_0b3 fah_0b1 mali_0b3",
 v_hand:"sh4b2",
 v_ring2:"lb_circle rin_2b5 rin_2b4"};
const SM_ID={};for(const k in SM_OF)for(const id of SM_OF[k].split(" "))SM_ID[id]=k;
const skMotif=s=>{if(SM_ID[s.id])return SM_ID[s.id];if(s.passive)return s.feed!=null?"v_link":"v_bolt";const k=skillKind(s);return k.k==="def"?"v_shield":k.k==="rec"?"v_heart":({punch:"v_glove",kick:"v_wind",knee:"v_hammer",elbow:"v_knife"})[k.w]||"v_glove";};
/* how each picture moves (css: .mv-*) */
const SM_MV={v_naga:"wind",v_croc:"grab",v_thunder:"blink",v_wind:"wind",v_broom:"kick",v_knife:"cut",v_kris:"cut",v_spear:"push",v_bow:"push",v_fire:"wind",v_shield:"block",v_wall:"block",v_mountain:"block",v_iron:"block",v_post:"block",v_tornado:"wind",v_ring:"hop",v_monkey:"hop",v_chess:"hop",v_feather:"wind",v_wing:"up",v_hammer:"kick",v_bomb:"beat",v_glove:"push",v_buffalo:"push",v_tiger:"grab",v_elephant:"grab",v_eye:"blink",v_lamp:"blink",v_gourd:"cut",v_flag:"wind",v_fan:"wind"};
const skPic=(s,go)=>{const m=skMotif(s);return `<span class="q-ic mv-${SM_MV[m]||"beat"}${go?" "+go:""}">${PIC(m)}</span>`;};
/* the three tabs of each family */
const SK_LI={kati:["v_naga","v_thunder","v_shield"],mali:["v_elephant","v_wind","v_shield"],rin:["v_lamp","v_chess","v_giant"],ploy:["v_buffalo","v_rope","v_tiger"],fah:["v_knife","v_tornado","v_smile"]};
const skPips=(r,can)=>`<span class="q-pp" aria-hidden="true">${[1,2,3].map(i=>`<i class="${i<=r?"on":can&&i===r+1?"nx":""}"></i>`).join("")}</span>`;

/* which tab is open on each side; the first time, one where something can be raised, else the one she has built most */
/* which family a line belongs to: her school (0-2), the open lines (3-5), the four regions (6, only once that chapter runs: rgfin.js) */
const skFam=li=>li<3?"a":li<6?"b":"c",skHas4=f=>typeof sk4Run==="function"&&sk4Run(G)&&skillList(f.id).some(s=>s.rg4);
function skOpen(f,mine){const M=UI.skTwo&&UI.skTwo.id===f.id?UI.skTwo:(UI.skTwo={id:f.id}),q=UI.skLine;if(q&&q.id===f.id){const k=skFam(q.li);M[k]=q.li;M.fam=k;UI.skLine=null;}if(!M.fam)M.fam="a";
  const L=skillList(f.id),R=(k,A)=>{if(M[k]!=null)return;const c=mine&&A.find(li=>L.some(s=>s.line===li&&skState(f,s,mine).st==="can"));if(c!=null&&c!==false){M[k]=c;return;}
    const p=A.map(li=>skLineN(f,L,li));M[k]=A[p.indexOf(Math.max(...p))];};
  R("a",[0,1,2]);R("b",[3,4,5]);M.c=6;if(M.fam==="c"&&!skHas4(f))M.fam="a";return M;}
const skLineN=(f,L,li)=>L.reduce((n,s)=>s.line===li?n+((f.skills&&f.skills[s.id])||0):n,0);
/* point at a move: its tab opens too. Tap it again and the bar goes away */
function skAim(id,v,keep){const s=skillDef(id,v);if(!s)return;if(!keep&&UI.skSel===id+":"+v){UI.skSel=null;return;}UI.skSel=id+":"+v;UI.skAimT=performance.now();if(!UI.skTwo||UI.skTwo.id!==id)UI.skTwo={id};UI.skTwo[skFam(s.line)]=s.line;UI.skTwo.fam=skFam(s.line);}
const skPicked=(f,M)=>{const k=UI.skSel&&UI.skSel.startsWith(f.id+":")?UI.skSel.slice(f.id.length+1):null;return k&&skillList(f.id).find(s=>s.id===k&&s.line===M[M.fam])||null;};

/* the last part of a move's text holds its numbers, all of them per step: "+3%" at step 2 reads "+6%" */
function skNums(s,r,next){const T=s.desc.split(" \u00b7 ").pop(),RX=/([+\u2212-]?)(\d+(?:\.\d+)?)(%?)/g,out=[];let m,at=0;const v=(m,k)=>m[1]+String(+(m[2]*k).toFixed(2))+m[3];
  while(m=RX.exec(T)){if(!m[1]&&!m[3])continue;const lab=T.slice(at,m.index).replace(/^[\s,、，]+/,"");at=m.index+m[0].length;out.push([lab,r?v(m,r):"",next?v(m,r+1):""]);}
  const rest=T.slice(at).trim();if(!out.length)return [[T,"",""]];if(rest)out[out.length-1][3]=rest;return out;}
const skNumsHTML=(s,r,next)=>skNums(s,r,next).map(([l,a,b,x])=>`<span>${l?`${l.trim()} `:""}<i>${a?`<b>${a}</b>`:""}${a&&b?" ▸ ":""}${b?`<b class="nx">${b}</b>`:""}</i>${x?" "+x:""}</span>`).join("");
/* the line that says what the body does (not every move has one) */
function skTale(s){if(s.passive)return "";const P=s.desc.split(" \u00b7 "),t=P[P.length-2];if(!t||/^Lv\.?\s?\d/.test(t)||(s.shared&&s.br==null)||(s.br==null&&s.row===5&&P.length<4))return "";return t;}
const skRoot=(f,s)=>s.br==null?null:((SK_ROOTS[s.line<3?f.id:"build"]||SK_ROOTS[REQ_ALIAS[f.id]]||[])[s.line%3]||[])[s.br];

/* the school's colour, darkened just enough for white words on it to stay easy to read (a yellow never gets there: it keeps its colour and takes dark words) */
const skLum=c=>{const v=[1,3,5].map(i=>{const x=parseInt(c.substr(i,2),16)/255;return x<=.03928?x/12.92:((x+.055)/1.055)**2.4;});return .2126*v[0]+.7152*v[1]+.0722*v[2];},skDim=(c,k)=>"#"+[1,3,5].map(i=>Math.round(parseInt(c.substr(i,2),16)*k).toString(16).padStart(2,"0")).join(""),skInk=c=>1.05/(skLum(c)+.05)<4.4?"#2a1b02":"#fff";
const skSchool=L=>{const S=SCHOOLS[(L.find(s=>s.school&&s.school!=="build")||{}).school]||{name:"",color:"#e23b4e"};let c=S.color;if(/^#[0-9a-f]{6}$/i.test(c)){const k=[1,.94,.88,.82,.76,.7].find(k=>skInk(skDim(c,k))==="#fff");c=skDim(c,k||.95);}return {name:S.name,color:c};};
/* ---------- the two families (Man: "if it is too tight show one at a time, the whole width, and give these two tabs icons") ----------
   two big tabs, the open one runs into its three branches and the tree under them */
function skFamHTML(f,mine,L,M){const N=(SK_LINES[f.id]||SK_LINES[REQ_ALIAS[f.id]]||["Line 1","Line 2","Line 3"]).concat(SK_SHARED),sc=skSchool(L),up=li=>mine&&L.some(s=>s.line===li&&skState(f,s,mine).st==="can"),A={a:[0,1,2],b:[3,4,5],c:[6]},rg=skHas4(f),FC={a:sc.color,b:SK_BC,c:SK_RC},pl='<em class="q-plus">+</em>',
  fam=(k,ic,n,t,c)=>`<button data-act="skfam" data-id="${f.id}" data-v="${k}" aria-pressed="${M.fam===k}" style="--qc:${c};--qi:${skInk(c)}"><i class="q-ic">${PIC(ic)}</i><span><b>${n}</b><small>${t}</small></span>${M.fam!==k&&A[k].some(up)?pl:""}</button>`;
  return `<div class="q-fam" style="--qc:${FC[M.fam]}"><div class="q-f2${rg?" n3":""}" role="group" aria-label="Choose a path">${fam("a","v_gate","School",` ${sc.name}`,sc.color)}${fam("b","v_glove","Training path","Open to all",SK_BC)}${rg?fam("c","v_mountain","Four Regions","From four regions",SK_RC):""}</div>
   ${M.fam==="c"?`<div class="q-rg4">${sk4Head()}</div>`:`<div class="q-tabs" role="group" aria-label="${M.fam==="b"?"Training path":"School"}">${A[M.fam].map(i=>`<button data-act="skline" data-id="${f.id}" data-v="${i}" aria-pressed="${M[M.fam]===i}"><b>${skShort(N[i])}</b>${M[M.fam]!==i&&up(i)?pl:""}</button>`).join("")}</div>`}</div>`;}
const SK_BC="#e9d9b2",SK_RC="#2f7f86";

/* ---------- one tree ---------- */
const QX=[50,20,80],QRH=94,QTL=30;
/* c l r l r c, then the two roots side by side all the way down */
function skTreeCol(f,li,mine,sel,k,qc){const L=skillList(f.id).filter(s=>s.line===li),eq=equipped(f),T=L.filter(s=>s.br==null).sort((a,b)=>a.row-b.row),six=T.length>4,rr=li===6?2:six?4:3,lang=window.LANG||"th",rh=QRH+(lang==="en"?15:0),pos={};
  T.forEach((s,i)=>pos[s.id]=li===6?[1+i%2,i>>1]:six?[[0,0],[1,1],[2,1],[1,2],[2,2],[0,3]][i]:[[0,0],[1,1],[2,1],[1,2]][i]);let end=rr;
  for(const s of L)if(s.br!=null){pos[s.id]=[s.br?2:1,rr+s.nd-1];end=Math.max(end,rr+s.nd);}
  const Y=r=>14+r*rh+(r>=rr?QTL:0),rk=s=>(f.skills&&f.skills[s.id])||0,by=Object.fromEntries(L.map(s=>[s.id,s]));
  const V=(x,y0,y1,c,e)=>`<i class="q-w ${c}" ${e} style="left:${QX[x]}%;top:${Math.min(y0,y1)}px;height:${Math.abs(y1-y0)}px"></i>`,H=(a,b,y,c,e)=>{const p=Math.min(QX[a],QX[b]),q=Math.max(QX[a],QX[b]);return `<i class="q-w h ${c}" ${e} style="left:${p}%;top:${y}px;width:${+(q-p).toFixed(2)}%"></i>`;};
  let w="";for(const s of L){const p=by[s.pre];if(!p)continue;const [x1,r1]=pos[p.id],[x2,r2]=pos[s.id],y1=Y(r1)+25,y2=Y(r2)+25,c=rk(p)?"on":"",e=`data-e="${s.id}"`,ym=Y(r2)-10-(r2===rr?QTL:0);
    w+=x1===x2?V(x1,y1,y2,c,e):r1===r2?H(x1,x2,y1-2,c,e):V(x1,y1,ym,c,e)+H(x1,x2,ym-2,c,e)+V(x2,ym,y2,c,e);}
  let n=0;const nd=L.map(s=>{const t=skState(f,s,mine),[x,r]=pos[s.id],lv=t.st==="lock"&&t.B&&t.B.find(b=>b.t==="lv"),r4=t.st==="lock"&&t.B&&t.B.find(b=>b.t==="rg"),has=t.r>0,can=t.st==="can",on=eq.includes(s.id)&&mine,pk=s===sel;
    return `<button class="q-nd ${has?"has":can?"can":"lock"}${s.passive?" pas":""}${s.nd===5?" leg":""}${on?" eq":""}${pk?" pk":""}" style="left:${QX[x]}%;top:${Y(r)}px" data-act="sksel" data-id="${f.id}" data-v="${s.id}" aria-pressed="${pk}" aria-label="${s.name} rank ${t.r}/3">
      <span class="q-o"><span class="q-cr"><span>${skPic(s,pk?"go":can?"wk":"")}</span></span>${has||can?skPips(t.r,can):lv?`<em class="q-lv">Lv.${lv.v}</em>`:""}</span><b class="q-nn">${s.name}</b>${r4?`<em class="q-r4">${sk4Tag(r4)}</em>`:""}</button>`;}).join("");
  const R=skRoot(f,{line:li,br:0}),R1=skRoot(f,{line:li,br:1}),lab=R&&R1&&L.some(s=>s.br!=null)?`<span class="q-rt a" style="top:${Y(rr)-QTL}px">${R.n}</span><span class="q-rt b" style="top:${Y(rr)-QTL}px">${R1.n}</span>`:"";
  return `<div class="q-col ${k}"><div class="q-tr" style="height:${Y(end)-6}px">${w}${lab}${nd}</div></div>`;}

/* ---------- the move you tapped: takes the place of the two rows above, so the tree never shrinks or jumps ---------- */
function skBarHTML(f,mine,s){const t=skState(f,s,mine),on=equipped(f).includes(s.id),R=skRoot(f,s),c=SK_COST[skillKind(s).k]||SK_COST.atk,cost=c[Math.max(0,t.r-1)],tale=skTale(s);
  const why=t.st==="lock"&&t.B?t.B.map(b=>b.t==="pre"?`Needs "${skillDef(f.id,b.id).name}" first`:b.t==="lv"?`Needs Lv.${b.v}`:b.t==="stat"?`${SK_AN[b.k]} ${fmtA(b.have)}/${fmtA(b.v)}`:b.t==="rg"?sk4Why(b):"").filter(Boolean).join(" · "):t.st==="nosp"?"No points · level up for more":"";
  const eqb=mine&&t.r&&!s.passive;
  return `<div class="q-det${s.passive?" pas":""}" role="region" aria-label="${s.name}"><button class="q-cl" data-act="skoff" aria-label="Close details">✕</button><span class="q-big">${skPic(s,"go")}</span><div class="q-tx"><div class="q-nm"><b>${s.name}</b>${skPips(t.r,t.st==="can")}</div>
    <small class="q-kd">${s.passive?"Passive, always on":cost?`Tap in a fight · energy ${cost}`:"Tap in a fight · free"}${R?` · ${s.nd===5?"Legendary":R.n}`:""}</small><div class="q-fx">${skNumsHTML(s,t.r,mine&&t.r<3)}</div>${tale?`<small class="q-tale">${tale}</small>`:""}</div>
   ${mine?`<div class="q-bt">${eqb?`<button class="btn q-eqb${on?" on":""}" data-act="equip" data-id="${f.id}" data-v="${s.id}">${on?"Unequip":"Equip"}</button>`:""}${t.st==="can"?`<button class="btn gold q-go" data-act="learn" data-id="${f.id}" data-v="${s.id}" aria-label="Upgrade ${s.name} to rank ${t.r+1}">${t.r?`Raise to ${t.r+1}`:"Learn this move"}<i>${PIC("star")}1</i></button>`:t.st==="max"?"<span class=\"q-full\">Mastered</span>":`<span class="q-why">${why||"Can't raise it yet"}</span>`}</div>`:""}</div>`;}

/* ---------- what she carries into the ring, and the points (Man, 27 Dec: "I like this part, mix it in" · "and find a place for the finisher, the wai khru and the rest") ----------
   three big slots with a picture and a name, one row for the three things that are not on a tree, then the points with one button */
const skSheet=(k,f,t,h)=>`<div class="skpop-ov" data-act="skshbg"><div class="px skpop q-sheet sh-${k}" role="dialog" aria-modal="true" aria-label="${t}"><div class="skdet-h trqh"><div><b>${t}</b></div><button class="skx" data-act="skshx" aria-label="Close details">✕</button></div>${h}</div></div>`;
function skPowerHTML(f,mine){const L=TRAITS[f.id];if(!L||!traitOf(f))return "";const cur=traitOf(f),me=f.camp==="player",lv=traitLv(f),up=mine&&me&&lv<TR_MAX,b=traitBlock(f),T=L.find(t=>t.id===cur);
  const extra=t=>t.id==="grit"&&f.grit?` <b class="goldt">Built up +${Math.round(f.grit*100)}%</b>`:"";
  return `<div class="q-cap n${L.length}" role="group" aria-label="Choose a hidden power">${(mine?L:[T]).map(t=>{const on=cur===t.id,h=`<b>${t.name}</b>`;return mine?`<button data-act="trait" data-id="${f.id}" data-v="${t.id}" aria-pressed="${on}">${h}</button>`:`<span aria-pressed="true">${h}</span>`;}).join("")}</div><div class="q-capb">
   ${me?`<div class="q-lvr"><b>Lv.${lv}</b><span class="q-tp" role="img" aria-label="Lv.${lv}/${TR_MAX}">${Array.from({length:TR_MAX},(_,i)=>`<i class="${i<lv?"on":""}"></i>`).join("")}</span></div>`:""}
   <p class="skc-d">${T.desc}${extra(T)}</p>${me?`<p class="meta">${trStrength(lv,Math.round(traitK(f)*100))}</p>`:""}
   ${up?`<button class="btn gold" data-act="trup" data-id="${f.id}" ${b?"disabled":""}>+ Raise hidden power · ${TR_COST} pts</button>`:""}</div>`;}
/* fighters without a tree keep it as a box on the page */
const traitHTML=(f,mine)=>{const h=skPowerHTML(f,mine);return h?`<div class="q-flat"><b>Hidden power</b>${h}</div>`:"";};
const skPerk=f=>typeof REGION!=="undefined"&&REGION.perkCard?REGION.perkCard(f):"";
/* (Man, 27 Dec, drawing over the page: "no edges, buttons don't look like buttons · some things belong together, like the style and the raise button · the hidden power should be raised and switched right there")
   Three framed groups. Anything that can be pressed is one of the game's raised keys; anything that cannot is flat. */
const skGrp=(t,h,c)=>`<section class="q-g ${c||""}"><b class="q-gl">${t}</b>${h}</section>`;
function skPowRow(f,mine){const L=TRAITS[f.id],cur=traitOf(f);if(!L||!cur)return "";const me=f.camp==="player",lv=traitLv(f),b=traitBlock(f),T=L.find(t=>t.id===cur),up=mine&&me&&lv<TR_MAX;
  return skGrp(`Hidden power ${me?` <i>Lv.${lv}</i>`:""}`,`<div class="q-pr"><div class="q-cap n${L.length}" role="group" aria-label="Choose a hidden power">${(mine?L:[T]).map(t=>mine?`<button data-act="${cur===t.id?"sksh":"trait"}" data-id="${f.id}" data-v="${cur===t.id?"pow":t.id}" aria-pressed="${cur===t.id}"><b>${t.name}</b></button>`:`<span aria-pressed="true"><b>${t.name}</b></span>`).join("")}</div>
    ${up?`<button class="btn gold q-pu" data-act="trup" data-id="${f.id}" ${b?"disabled":""} aria-label="Raise hidden power, costs ${TR_COST} points">Up<i>${PIC("star")}${TR_COST}</i></button>`:me&&mine?"<span class=\"q-full\">Max</span>":""}<button class="q-hlp" data-act="sksh" data-v="pow" data-id="${f.id}" aria-label="What hidden power does">?</button></div>`,"q-pow");}
function skTopHTML(f,mine,sel){const fc=typeof sk4Run==="function"&&sk4Run(G)&&FINM[f.id]&&f.camp==="player"?finCarried(G,f):null,eq=equipped(f),nw=Object.keys(G.ramNew||{}).length,sg=SIGNATURE[f.id],own=sg&&hasSignature(f),pk=skPerk(f);
  const x=(k,l,v,c,d)=>`<button class="q-x ${c||""}" data-act="sksh" data-v="${k}" data-id="${f.id}"><small>${l}</small><b>${v}</b>${d||""}</button>`;
  const X=[sg||pk?x("sig","Finisher",fc?fc.n:sg?own?sg.name:`♥ ${Math.round(f.bond||0)}/60`:"Signature move",sg&&!own&&!fc?"no":"gold"):"",
    mine?x("ram","Wai khru",`${ramEquip(f).length}/3 set`,"",nw?'<i class="tdot2"></i>':""):""].filter(Boolean),xs=X.length?`<div class="q-xs n${X.length}">${X.join("")}</div>`:"";
  const slots=`<div class="q-sl" role="group" aria-label="Carried into the ring">${[0,1,2].map(i=>{const s=eq[i]&&skillDef(f.id,eq[i]);return s?`<button class="q-s${sel&&sel.id===s.id?" on":""}" data-act="sksel" data-id="${f.id}" data-v="${s.id}">${skPic(s)}<b>${s.name}</b></button>`:`<button class="q-s no" data-act="skput" data-id="${f.id}"><i>+</i><span>Add move ${i+1}</span></button>`;}).join("")}</div>`;
  return `${mine||xs?skGrp(mine?"Carried into the ring":"Finisher",`${mine?slots:""}${xs}`):""}${skPowRow(f,mine)}`;}
/* (Man: "let me set which kind of boxer the automatic button builds, then it follows that" · "and don't forget reset") f.skAim = the school line to build, kept on the fighter; unset = the style she has now */
const skAimOf=f=>styleLines(f)?(f.skAim!=null?f.skAim:heroLine(f)):-1;
function skPointsHTML(f,rdy){const li=skAimOf(f),x=li<0?null:styleLines(f)[li];
  return `<div class="q-pt${rdy?" rdy":""}"><span class="q-star">${PIC("star")}<b class="num">${f.sp}</b><small>pts</small></span>${x?`<button class="q-way st-${x.st}" data-act="sksh" data-v="way" data-id="${f.id}"><small>Style</small><b>${FSTYLE[x.st]} ▾</b></button>`:""}
    ${rdy?`<button class="btn gold q-auto" data-act="skauto" data-id="${f.id}">Auto-raise</button>`:`<small class="q-none">${f.sp>0?"Train more stats to raise more moves":"Level up to earn more points"}</small>`}${skPointsSpent(f)?`<button class="q-rst" data-act="skresetask" data-id="${f.id}" aria-label="Reset skills"><small>Reset</small></button>`:""}</div>`;}
function skWayHTML(f){const L=styleLines(f),li=skAimOf(f),x=L[li],s=x.cur?null:flStySim(f,li),ic=SK_LI[f.id]||SK_LI[REQ_ALIAS[f.id]]||SK_LI.kati,rdy=skReady(f);
  return `<div class="q-ways" role="radiogroup" aria-label="What kind of boxer should she be?">${L.map(w=>`<button role="radio" aria-checked="${w.i===li}" data-act="skway" data-id="${f.id}" data-v="${w.i}"><i class="q-ic">${PIC(ic[w.i])}</i><span><b>${FSTYLE[w.st]}</b><small>Points go into: ${esc(w.name)}</small></span><em>${w.cur?"Now":`${w.need} pts`}</em></button>`).join("")}</div>
   <div class="shw"><span>Strong vs</span><i>${(FSTYLE_BEATS[x.st]||[]).map(flBd).join("")}</i><span>Loses to</span><i>${Object.keys(FSTYLE_BEATS).filter(k=>FSTYLE_BEATS[k].includes(x.st)).map(flBd).join("")}</i></div>
   <p class="meta">"Auto-raise" always spends points this way</p>
   ${rdy?`<button class="btn gold" data-act="skauto" data-id="${f.id}">Raise this style now · ${f.sp} pts</button>`:""}
   ${s&&s.mode==="reset"?`<button class="btn" data-act="flsty" data-id="${f.id}" data-v="${li}">Reset and switch style now · ${s.cost?fmt(s.cost):"first reset is free"}</button>`:""}`;}
function skSheetHTML(f,mine){const k=UI.skSh;if(!k)return "";if(k==="pow"){const L=TRAITS[f.id]||[],me=f.camp==="player",cur=traitOf(f);return skSheet(k,f,"Hidden power",`${L.map(t=>`<div class="q-pwx${t.id===cur?" on":""}"><b>${t.name}${t.id===cur?" <i>In use</i>":""}</b><p class="skc-d">${t.desc}${t.id==="grit"&&f.grit?` <b class="goldt">Built up +${Math.round(f.grit*100)}%</b>`:""}</p></div>`).join("")}${me?`<p class="meta">Lv.${traitLv(f)}/${TR_MAX} · ${trStrength(traitLv(f),Math.round(traitK(f)*100))}</p>`:""}`);}
  if(k==="way"&&mine&&skAimOf(f)>=0)return skSheet(k,f,"What kind of boxer should she be?",skWayHTML(f));
  if(k==="ram"&&mine)return skSheet(k,f,"Wai khru postures",ramCardHTML(f));
  if(k==="sig"){const s=SIGNATURE[f.id],on=s&&hasSignature(f);return skSheet(k,f,"Finisher",`${typeof finCard==="function"?finCard(f,mine):""}${s?`<div class="q-sg${on?" on":""}"><span class="q-big">${PIC("s_fin")}</span><div><b>${s.name}</b><p class="skc-d">${s.desc}</p></div></div>${on?"<p class=\"meta\">Fires by itself in the ring. Takes no slot</p>":`<div class="q-lvr"><b>♥ ${Math.round(f.bond||0)}/60</b><span class="q-hb"><i style="width:${Math.min(100,(f.bond||0)/60*100)}%"></i></span></div><p class="meta">Unlocks at 60 closeness</p>`}`:""}${skPerk(f)}`);}
  return "";}

/* top = what she takes into the ring; middle = one family, its branch and its tree; bottom = the points, or the move you tapped with its button, right under the thumb */
function skPageHTML(f,mine){const L=skillList(f.id),M=skOpen(f,mine),s=skPicked(f,M),k=M.fam,c=k==="b"?SK_BC:k==="c"?SK_RC:skSchool(L).color;
  return `<div class="q-scrl" data-sk="skpage"><div class="q-top">${skTopHTML(f,mine,s)}</div><div class="q-side">${skFamHTML(f,mine,L,M)}<div class="q-scr${s?" dt":""}" data-sk="sktree" style="--qc:${c}">${skTreeCol(f,M[k],mine,s,k)}</div></div></div>
   <div class="q-dock">${mine?skGrp("Raise skills",skPointsHTML(f,skReady(f))):""}${s?skBarHTML(f,mine,s):""}</div>
   ${skSheetHTML(f,mine)}`;}
/* on a short phone the whole page scrolls: choosing a branch brings the two tabs to the top, and a tapped move is kept clear of the panel under it */
function skKeep(v){const P=document.querySelector(".q-scrl"),F=document.querySelector(".q-fam"),S=document.querySelector(".q-scr");if(!P||!F||!S)return;const page=getComputedStyle(P).display!=="contents"&&P.scrollHeight>P.clientHeight+4&&getComputedStyle(P).overflowY==="auto";
  if(!v){if(page){const y=F.offsetTop-P.offsetTop;if(P.scrollTop<y)P.scrollTop=y;else P.scrollTop=y;}else S.scrollTop=0;return;}
  const n=document.querySelector(`.q-nd[data-v="${CSS.escape(v)}"]`),D=document.querySelector(".q-det");if(!n)return;const a=n.getBoundingClientRect(),top=F.getBoundingClientRect().bottom+4,d=D&&D.getBoundingClientRect(),bot=Math.min(d&&d.right>a.left&&d.left<a.right?d.top:innerHeight,S.getBoundingClientRect().bottom>top+90?S.getBoundingClientRect().bottom:innerHeight)-6,E=page?P:S;
  if(page&&P.scrollTop<F.offsetTop-P.offsetTop&&a.bottom>bot){P.scrollTop=F.offsetTop-P.offsetTop;return skKeep(v);}if(a.bottom>bot)E.scrollTop+=a.bottom-bot;else if(a.top<top)E.scrollTop-=top-a.top;}
Object.assign(ACT,{
  skfam:d=>{const f=G.F[d.id];if(!f)return;if(!UI.skTwo||UI.skTwo.id!==d.id)UI.skTwo={id:d.id};UI.skTwo.fam=d.v;UI.skSel=null;AU.sfx("ui");render();skKeep();},
  skoff:()=>{UI.skSel=null;AU.sfx("ui");render();},
  sksh:d=>{UI.skSh=d.v;AU.sfx("ui");render();},skshx:()=>{UI.skSh=null;render();},
  skway:d=>{const f=G.F[d.id];if(!f)return;f.skAim=+d.v;AU.sfx("ui");save();render();},
  skshbg:(d,e)=>{if(e.target.classList.contains("skpop-ov")){UI.skSh=null;render();}},
  /* an empty slot: put in the move you are looking at, else the first one she knows and does not carry */
  skput:d=>{const f=G.F[d.id];if(!f)return;const eq=equipped(f),ok=s=>s&&!s.passive&&f.skills[s.id]>0&&!eq.includes(s.id),k=UI.skSel&&UI.skSel.startsWith(d.id+":")?skillDef(d.id,UI.skSel.slice(d.id.length+1)):null,s=ok(k)?k:skillList(d.id).find(ok);
    if(!s){popToast("Learn a move first, then equip it");return;}skAim(d.id,s.id,1);ACT.equip({id:d.id,v:s.id});}
});
{const _f=ACT.fighter;ACT.fighter=function(d){if(!(UI.modal&&UI.modal.type==="fighter"&&UI.modal.id===d.id)){UI.skTwo=null;UI.skSel=null;}UI.skSh=null;return _f.apply(this,arguments);};
 const _y=ACT.flsty;ACT.flsty=function(){UI.skSh=null;return _y.apply(this,arguments);};
 const _l=ACT.skline;ACT.skline=function(){const r=_l.apply(this,arguments);skKeep();return r;};["skput"].forEach(k=>{const o=ACT[k];ACT[k]=function(d){const r=o.apply(this,arguments);if(UI.skSel)skKeep(UI.skSel.split(":")[1]);return r;};});const _s=ACT.sksel;ACT.sksel=function(d){const r=_s.apply(this,arguments);if(UI.skSel){skKeep(d.v);const D=document.querySelector(".q-det");if(!JUICE_RM())mcAnim(D,[{transform:"translateY(40%)"},{transform:"none"}],{duration:130,easing:"steps(5)"});}return r;};
 const _p=ACT.ptab;ACT.ptab=function(){UI.skSh=null;return _p.apply(this,arguments);};}

/* ================= raising a move (Man: "there should be an animation when a skill goes up, and cool sounds") =================
   0 the point leaves the counter and the picture shakes while it charges · .23 s it hits: the picture bursts, the step pops in, and a strip shows her doing that very move with that weapon's sound ·
   then light runs down the line to whatever it opened. The third step gets a gong and gold. About 1.2 s, nothing waits for it: tap again and the next one starts at once, a note higher.
   Nothing here takes a tap, and "reduce motion" keeps only the sound. */
const SKF={run:0,tm:[],n:0,at:0,snd:null};
const skLater=(ms,fn)=>SKF.tm.push(setTimeout(()=>{try{fn();}catch(e){}},ms));
function skStop(){SKF.run++;SKF.tm.forEach(clearTimeout);SKF.tm=[];document.querySelectorAll(".skfx,.skcut").forEach(e=>e.remove());document.querySelectorAll(".q-hide,.q-wait,.q-dim").forEach(e=>e.classList.remove("q-hide","q-wait","q-dim"));}
const skCan=(f,M)=>new Set(skillList(f.id).filter(s=>skState(f,s,true).st==="can").map(s=>s.id));
/* what she had just before, so the show can never say more than what happened */
function skSnap(id){const f=G.F[id];return {sk:{...(f.skills||{})},can:skCan(f),lv:traitLv(f),k:traitK(f),sp:f.sp};}

/* ---------- sounds: one press = one little piece, timed to the picture ---------- */
const SK_HIT={
  kick(D,T){SV.n(D,T-.13,"bandpass",480,.9,.36,.18,2700,.09);SV.n(D,T,"bandpass",1700,.8,.55,.07);SV.n(D,T,"lowpass",720,.7,.6,.11);SV.o(D,T,"sine",150,.62,.002,.22,46);SV.n(D,T+.004,"highpass",3900,.7,.24,.035);},
  punch(D,T){SV.n(D,T-.07,"bandpass",900,.9,.24,.09,2500,.05);SV.o(D,T,"sine",190,.7,.001,.17,50);SV.n(D,T,"lowpass",1350,.8,.7,.07);SV.n(D,T+.003,"bandpass",2600,1.1,.2,.03);},
  knee(D,T){SV.n(D,T-.09,"bandpass",380,.8,.28,.12,1300,.06);SV.o(D,T,"sine",112,.72,.002,.24,40);SV.n(D,T,"lowpass",520,.8,.7,.12);SV.o(D,T+.1,"sine",96,.36,.002,.18,40);SV.n(D,T+.1,"lowpass",420,.8,.35,.09);},
  elbow(D,T){SV.n(D,T-.06,"highpass",2900,.9,.24,.08,8200,.04);SV.n(D,T,"highpass",6000,.8,.45,.06);SV.o(D,T,"sawtooth",1900,.07,.001,.13,480);SV.bell(D,T,96,.06);SV.o(D,T,"sine",170,.42,.001,.12,62);},
  def(D,T){SV.bell(D,T,64,.2);SV.bell(D,T,71,.09);SV.n(D,T,"lowpass",620,.7,.5,.09);SV.o(D,T,"sine",116,.42,.002,.24,60);SV.wood(D,T,.2,1);SV.wood(D,T+.07,.1,1);},
  rec(D,T){SV.n(D,T-.16,"bandpass",520,.7,.2,.6,2300,.22);[60,64,67,72].forEach((m,i)=>SV.ep(D,T+i*.045,m,.13,1.2));},
  pas(D,T){SV.n(D,T,"highpass",5200,.8,.1,.04);SV.wood(D,T,.2,1);[84,88,91].forEach((m,i)=>SV.o(D,T+i*.045,"square",scHz(m),.045,.002,.07));},
  auto(D,T){SK_HIT.punch(D,T);SK_HIT.elbow(D,T+.15);SK_HIT.kick(D,T+.31);},
  pow(D,T){SV.o(D,T-.2,"sawtooth",62,.13,.16,.75,196);SV.n(D,T-.18,"bandpass",260,.8,.34,.8,2600,.3);SV.o(D,T,"sine",92,.6,.002,.4,38);SV.bell(D,T,57,.2);[0,.07,.14].forEach(d=>SV.tum(D,T+d,.26));}
};
FXN.skup=(D,t)=>{const S=SKF.snd||{},h=S.h||.23,T=t+h,n=Math.min(7,S.n||0),up=[0,2,4,7,9,12,14,16][n];
  SV.o(D,t,"triangle",210+n*40,.12,.02,h,940+n*70);SV.n(D,t,"bandpass",760,1.3,.09,h,3900,.04);(SK_HIT[S.w]||SK_HIT.punch)(D,T);
  if(S.r>=3){SV.bell(D,T,43,.42);SV.bell(D,T+.004,50,.2);SV.bell(D,T+.01,62,.07);SV.ching(D,T,.2);SV.ching(D,T+.5,.12);[0,.13,.25,.35,.44].forEach((d,i)=>SV.tum(D,T+d,.16+i*.05));[72,76,79,84,88].forEach((m,i)=>SV.mal(D,T+.16+i*.075,m,.2));SV.bell(D,T+.55,91,.06);SC.duck(.3,1.3);}
  else{(S.r===2?[72,76,81]:[72,79]).forEach((m,i)=>SV.mal(D,T+.09+i*.07,m+up,.19));if(S.w==="pow")SV.bell(D,T+.2,88,.05);SC.duck(.5,.6);}
  for(let i=0;i<(S.open||0);i++){SV.mal(D,T+(S.od||.3)+i*.1,84+i*4,.13);SV.bell(D,T+(S.od||.3)+i*.1,91+i*2,.035);}
  for(let i=1;i<(S.many||0);i++)SV.mal(D,T+i*.07,[72,74,76,79,81,84,86,88,91,93][i%10],.13);};
FXN.skeq=(D,t)=>{SV.n(D,t,"bandpass",900,1,.12,.1,2600,.05);SV.wood(D,t+.13,.3);SV.wood(D,t+.19,.26,1);SV.o(D,t+.13,"sine",150,.3,.002,.1,70);SV.bell(D,t+.19,79,.05);};

/* ---------- the strip: she does the move ---------- */
const SK_COL={kick:"#ff5a3c",punch:"#ff8a2a",knee:"#ff4d6d",elbow:"#ffd34a",def:"#5ab0ff",rec:"#4fe08a",pas:"#c08aff",auto:"#ffd34a",pow:"#ff9a3c"};
const skKind=s=>{if(s.passive)return "pas";const k=skillKind(s);return k.k==="def"?"def":k.k==="rec"?"rec":SK_HIT[k.w]?k.w:"punch";};
function skCut(f,o){const run=SKF.run,M=document.querySelector(".q-page"),sc=document.querySelector(".q-scr");if(!M||!sc)return;const B=M.getBoundingClientRect(),S=sc.getBoundingClientRect(),H=Math.min(132,Math.max(92,S.height*.42)),top=o.y!=null&&o.y>S.top+S.height*.5?S.top+4:S.bottom-H-8;
  const el=document.createElement("div");el.className="skcut"+(o.max?" max":"");el.setAttribute("aria-hidden","true");el.style.cssText=`left:${B.left}px;top:${Math.round(top)}px;width:${B.width}px;height:${Math.round(H)}px;--cc:${o.col}`;
  el.innerHTML=`<canvas></canvas><div class="skct"><small>${o.tag}</small><b>${o.name}</b>${o.fx?`<span class="skcf">${o.fx.map(([l,a,b])=>`<i>${l?l+" ":""}<u data-a="${a}" data-b="${b}">${a||"0"}</u></i>`).join("")}</span>`:""}</div>`;document.body.appendChild(el);
  if(!o.quick)mcAnim(el,[{clipPath:"inset(48% 0 48% 0)"},{clipPath:"inset(0 0 0 0)"}],{duration:110,easing:"steps(5)"});
  const cv=el.querySelector("canvas"),d=Math.min(3,window.devicePixelRatio||1),W=cv.width=Math.round(B.width*d),h0=cv.height=Math.round(H*d),x=cv.getContext("2d");if(!x)return;const g=Math.max(2,Math.round(2.6*d)),t0=performance.now(),hit=o.hit,L=o.len,sp=o.sheet,fh=h0*1.06,foot=h0*1.0,cx=W*.27,cy=foot-fh*.46,sh=sheetFor(f);
  const seq=o.k==="auto"?[["punch",0,"punch"],["elbow",150,"punch"],["kick",310,"knee"]]:[[o.k,0,o.k==="def"?"guard":o.k==="rec"||o.k==="pas"||o.k==="pow"?"win":o.k==="kick"||o.k==="knee"?"knee":"punch"]];
  const calm=["def","rec","pas","pow"].includes(o.k),draw=()=>{if(SKF.run!==run||!cv.isConnected)return;const e0=performance.now()-t0,q0=e0-hit,q=q0<0?q0:q0<70?q0*.25:q0-52,e=e0;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,W,h0);
    /* the ground of the strip: speed lines for a strike, a slow rise for the rest; it jolts as the move lands */
    x.fillStyle="#120b24";x.fillRect(0,0,W,h0);const jl=q0>=0&&q0<(o.max?300:170)?(1-q0/(o.max?300:170))*(o.max?3.2:2):0;if(jl)x.translate(Math.round((Math.random()-.5)*2*jl)*g,Math.round((Math.random()-.5)*2*jl)*g);
    x.globalAlpha=q0<0?.2:.34;x.fillStyle=o.col;x.fillRect(-g*4,Math.round(h0*.1),W+g*8,Math.round(h0*.8));x.globalAlpha=1;if(o.max&&q0>0)sxRays(x,cx,cy,W,e,g,.3);
    for(let i=0;i<22;i++){const len=W*(.08+((i*37)%30)/110),y=Math.round(h0*(.05+((i*53)%90)/100)/g)*g;if(!calm){const v=q0<0?.35:1.25,X=W-((e*(v+(i%4)*.35)*d+i*173)%(W+len*2))+len*.2;x.globalAlpha=i%3?.3:.6;x.fillStyle=i%3?o.col:"#fff";x.fillRect(X,y,len,g);}else{const Y=h0-((e*(.1+(i%4)*.05)*d+i*61)%(h0*1.3)),X=Math.round(W*((i*71)%100)/100/g)*g;x.globalAlpha=i%3?.34:.6;x.fillStyle=i%3?o.col:"#fff";x.fillRect(X,Y,g,g*(3+i%4));}}
    x.globalAlpha=1;x.fillStyle="rgba(8,4,18,.45)";x.beginPath();x.ellipse(cx,foot-h0*.03,fh*.24,h0*.035,0,0,7);x.fill();
    /* she gathers herself, then the move; the striking frame is the third of its row and is held */
    let cur=seq[0];for(const s of seq)if(q>=s[1]-55)cur=s;const u=q-cur[1];let row=cur[2],col=0,dx=0,dy=0,sx=1,sy=1;
    if(u<0){const w=Math.min(1,e/Math.max(60,hit*.7));row="guard";sx=1+.07*w;sy=1-.08*w;dx=(calm?0:-fh*.1*w)+(Math.floor(e/24)%2?1:-1)*g*.5;
      for(let i=0;i<12;i++){const a=i*.524+e/260,R=fh*(.62-.5*((e/hit+i*.13)%1));x.fillStyle=i%3?o.col:"#fff";x.fillRect(Math.round((cx+dx+Math.cos(a)*R)/g)*g,Math.round((cy+Math.sin(a)*R*.8)/g)*g,g*(i%2+1),g*(i%2+1));}}
    else if(!calm){col=u<26?1:u<(seq.length>1?120:380)?2:3;dx=fh*.2*Math.min(1,u/34)*(u>380?Math.max(.4,1-(u-380)/400):1);if(cur[0]==="knee")dy=-fh*.1*Math.sin(Math.min(1,u/260)*Math.PI);if(u<70){sx=1.1;sy=.95;}}
    else{col=Math.floor(e/130)%4;if(o.k==="def")dx=-fh*.06*Math.max(0,1-u/180);else dy=-fh*.07*Math.max(0,Math.sin(Math.min(1,u/300)*Math.PI));}
    const fr=(im,r,c,a,ox=0)=>{x.save();x.translate(cx+dx+ox,foot+dy);x.scale(sx,sy);drawFrame(x,im,r,c,0,0,fh,false,a);x.restore();};x.imageSmoothingEnabled=true;const sK=sp&&sp.complete&&sp.naturalWidth;
    if(o.k==="pow")skFxDraw(x,{k:"pow",t:q,cx,cy,h:fh,g,col:o.col});
    if(sK){const n=Math.min(7,Math.max(0,Math.floor((q+o.hi*56)/56)));drawFrame(x,sp,Math.floor(n/4),n%4,cx+fh*.04,foot,fh);}
    else{if(!calm&&u>=0&&u<260){const gh=silFrame(sh,ROW[row],col,o.col);if(gh)for(let i=4;i>=1;i--)fr(gh,0,0,(.46-.09*i)*(1-u/260),-i*fh*.075);}
      if(o.k==="pow"||o.max){const ol=silFrame(sh,ROW[row],col,o.max?"#ffe07a":o.col);if(ol)for(const a of [-1,1])fr(ol,0,0,1,a*g);}
      fr(sh,ROW[row],col,1);if(u>=0&&u<60){x.save();x.globalCompositeOperation="lighter";fr(sh,ROW[row],col,.8);x.restore();}}
    for(const s of seq)if(s[0]!=="pow")skFxDraw(x,{k:s[0],th:s===seq[seq.length-1]?o.th:"",t:q-s[1],cx:cx+fh*.12,cy,h:fh,g,col:SK_COL[s[0]]&&!o.max?SK_COL[s[0]]:o.col,max:o.max});
    if(o.k==="pow"&&o.th)skFxDraw(x,{k:"",th:o.th,t:q,cx,cy,h:fh,g,col:o.col});
    if(o.max&&q>0)for(let i=0;i<26;i++){const v=q/1000,X=cx+(sxR(i)-.35)*W*.95*Math.min(1,v*3.2),Y=h0*.55-(1.2+sxR(i+40))*v*h0*1.5+v*v*h0*2.5;x.fillStyle=["#ffd34a","#fff","#ff5a6e","#ffe9a0"][i%4];x.fillRect(Math.round(X/g)*g,Math.round(Y/g)*g,g*(1+(Math.floor(e/90)+i)%2),g*(2-(Math.floor(e/90)+i)%2));}
    if(q0>=0&&q0<54){x.globalAlpha=.62*(1-q0/54);x.fillStyle="#fff";x.fillRect(-g*4,-g*4,W+g*8,h0+g*8);x.globalAlpha=1;}
    if(e<L)requestAnimationFrame(draw);};draw();
  /* the numbers run up as it lands */
  const U=[...el.querySelectorAll("u[data-b]")],num=s=>{const m=/([+\u2212-]?)(\d+(?:\.\d+)?)(.*)/.exec(s||"");return m?[m[1],+m[2],m[3]]:["",0,""];};
  skLater(hit,()=>{el.classList.add("hit");const t1=performance.now(),st=()=>{if(SKF.run!==run)return;const k=Math.min(1,(performance.now()-t1)/360),z=1-Math.pow(1-k,3);U.forEach(u=>{const a=num(u.dataset.a),b=num(u.dataset.b),dp=/\./.test(u.dataset.b)?1:0;u.textContent=b[0]+(k<1?(a[1]+(b[1]-a[1])*z).toFixed(dp):b[1])+b[2];});if(k<1)requestAnimationFrame(st);};st();});
  skLater(L-110,()=>{mcAnim(el,[{clipPath:"inset(0 0 0 0)"},{clipPath:"inset(48% 0 48% 0)"}],{duration:110,easing:"steps(5)",fill:"forwards"});});skLater(L,()=>el.remove());}

/* ---------- on the tree ---------- */
const skEl=(c,x,y,h)=>{const e=document.createElement("i");e.className="skfx "+c;e.style.left=x+"px";e.style.top=y+"px";if(h)e.innerHTML=h;document.body.appendChild(e);return e;};
const skMid=e=>{const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2];};
function skBurst(n,col,big){const o=n.querySelector(".q-o")||n,[x,y]=skMid(o.querySelector(".q-cr")||o);
  mcAnim(o,[{transform:"scale(1.42)"},{transform:"scale(.9)",offset:.45},{transform:"scale(1.08)",offset:.72},{transform:"scale(1)"}],{duration:300,easing:"steps(9)"});
  const r=skEl("skring"+(n.classList.contains("pas")?" sq":""),x,y);r.style.setProperty("--cc",big?"#ffe07a":col);const a=mcAnim(r,[{transform:"translate(-50%,-50%) scale(.8)",opacity:1},{transform:"translate(-50%,-50%) scale(2.3)",opacity:0}],{duration:big?460:320,easing:"steps(10)",fill:"both"});if(a)a.onfinish=()=>r.remove();else r.remove();
  const N=big?16:10;for(let i=0;i<N;i++){const an=i/N*6.283+.2,L=(big?70:46)*(.7+((i*37)%40)/80),e=skEl("skbit",x,y);e.style.background=i%3?(big?"#ffd34a":col):"#fff";const b=mcAnim(e,[{transform:"translate(-50%,-50%)"},{transform:`translate(calc(-50% + ${Math.cos(an)*L}px),calc(-50% + ${Math.sin(an)*L}px))`,opacity:1,offset:.7},{transform:`translate(calc(-50% + ${Math.cos(an)*L*1.1}px),calc(-50% + ${Math.sin(an)*L*1.1+14}px))`,opacity:0}],{duration:big?560:400,easing:"cubic-bezier(.1,.7,.4,1)",fill:"both"});if(b)b.onfinish=()=>e.remove();else e.remove();}
  const P=n.querySelectorAll(".q-pp i.on"),p=P[P.length-1];mcAnim(p,[{transform:"scale(2)",background:"#fff"},{transform:"scale(1)"}],{duration:260,easing:"steps(7)"});}
/* light runs along the real lines, piece by piece, and the move at the end wakes up */
function skFlow(id,d){const W=[...document.querySelectorAll(`.q-w[data-e="${CSS.escape(id)}"]`)],n=document.querySelector(`.q-nd[data-v="${CSS.escape(id)}"]`);let t=d;if(!n)return;
  W.forEach((w,i)=>{const r=w.getBoundingClientRect(),h=w.classList.contains("h"),nx=W[i+1]&&W[i+1].getBoundingClientRect(),right=!nx||nx.left>r.left+r.width/2,D=h?80:60,at=t;t+=D;skLater(at,()=>{w.classList.remove("q-dim");const q=w.getBoundingClientRect(),e=skEl("sklight",q.left,q.top);e.style.width=q.width+"px";e.style.height=q.height+"px";const A=mcAnim(e,[{clipPath:h?(right?"inset(-3px 100% -3px 0)":"inset(-3px 0 -3px 100%)"):"inset(0 -3px 100% -3px)"},{clipPath:"inset(-3px)",offset:.45},{clipPath:"inset(-3px)",opacity:0}],{duration:D*2.6,fill:"both"});if(A)A.onfinish=()=>e.remove();else e.remove();});});
  skLater(t,()=>{n.classList.remove("q-wait");const o=n.querySelector(".q-o");mcAnim(o,[{transform:"scale(.7)"},{transform:"scale(1.25)",offset:.5},{transform:"scale(1)"}],{duration:260,easing:"steps(8)"});const [x,y]=skMid(o),r=skEl("skring"+(n.classList.contains("pas")?" sq":""),x,y);r.style.setProperty("--cc","#4fc07a");const a=mcAnim(r,[{transform:"translate(-50%,-50%) scale(.9)",opacity:1},{transform:"translate(-50%,-50%) scale(1.7)",opacity:0}],{duration:300,easing:"steps(8)",fill:"both"});if(a)a.onfinish=()=>r.remove();else r.remove();});}

function skShow(id,P){const f=G.F[id];if(!f)return;skStop();const L=skillList(id),up=L.filter(s=>((f.skills||{})[s.id]||0)>(P.sk[s.id]||0)),pow=traitLv(f)>P.lv,now=performance.now();if(!up.length&&!pow)return;
  SKF.n=now-SKF.at<1700?Math.min(7,SKF.n+1):0;SKF.at=now;const quick=SKF.n>0,h=quick?120:230,many=up.length>1||(up[0]&&f.skills[up[0].id]-(P.sk[up[0].id]||0)>1),steps=up.reduce((n,s)=>n+f.skills[s.id]-(P.sk[s.id]||0),0);
  const s=up.slice().sort((a,b)=>(b.row||0)+(b.nd||0)*2-(a.row||0)-(a.nd||0)*2)[0],r=s?f.skills[s.id]:0,k=pow?"pow":many?"auto":skKind(s),max=!pow&&r>=3&&!many,col=pow?SK_COL.pow:SK_COL[k];
  const nodeOf=v=>document.querySelector(`.q-nd[data-v="${CSS.escape(v)}"]`),open=pow?[]:[...skCan(f)].filter(v=>!P.can.has(v)&&!(f.skills[v]>0)&&!up.some(q=>q.id===v)&&nodeOf(v)),live=document.getElementById("live");
  if(live)live.textContent=pow?`Hidden power Lv.${traitLv(f)}`:many?`Skills learned: ${steps} steps`:`${s.name} rank ${r}`;
  SKF.snd={w:k,r:many?2:pow?2:r,n:SKF.n,h:h/1000,open:Math.min(3,open.length),od:.32,many:many?Math.min(9,steps):0};AU.sfx("skup");
  try{window.MTM_STATS&&MTM_STATS.track("skill_up",{who:id,k:pow?"power":many?"auto":skillKind(s).k,r:pow?traitLv(f):many?steps:r,way:many?(typeof fightStyle==="function"?fightStyle(f):""):""});}catch(e){}
  if(JUICE_RM()){popToast(pow?`Hidden power Lv.${traitLv(f)}`:many?`Skills learned: ${steps} steps`:`${s.name} rank ${r}`,"ok");return;}
  buzz(max?[20,60,40]:18);
  /* the counter drops, a point flies to the picture */
  const star=document.querySelector(".q-star")||document.querySelector(".q-go"),N=pow?document.querySelector('.q-pow .q-cap [aria-pressed="true"]'):null,vis=up.map(q=>[q,nodeOf(q.id)]).filter(q=>q[1]);
  const sc=document.querySelector(".q-scr");if(!many&&vis[0]&&sc){const a=vis[0][1].getBoundingClientRect(),b=sc.getBoundingClientRect();if(a.top<b.top+4||a.bottom>b.bottom-4){sc.scrollTop+=a.top-(b.top+b.height*.3);}}
  const fly=(to,d,n)=>{if(!star||!to)return;const [x0,y0]=skMid(star),[x1,y1]=skMid(to.querySelector&&to.querySelector(".q-cr")||to);for(let i=0;i<n;i++){const e=skEl("skpt",0,0,PIC("star")),mx=(x0+x1)/2+(i%2?1:-1)*(20+i*8),my=Math.min(y0,y1)-26;const A=mcAnim(e,[{transform:`translate(${x0-9}px,${y0-9}px) scale(1.2)`},{transform:`translate(${mx-9}px,${(y0+y1)/2-9}px) scale(1.3)`,offset:.5},{transform:`translate(${x1-9}px,${y1-9}px) scale(.5)`}],{duration:h-d,delay:d+i*16,easing:"cubic-bezier(.4,0,.9,.7)",fill:"both"});if(A)A.onfinish=()=>e.remove();else e.remove();}};
  mcAnim(document.querySelector(".q-star b"),[{transform:"scale(1.5)"},{transform:"scale(1)"}],{duration:220,easing:"steps(6)"});
  if(pow){skLater(0,()=>{});if(N){fly(N,0,5);mcAnim(N,[{transform:"translateX(-2px)"},{transform:"translateX(2px)"}],{duration:46,iterations:Math.ceil(h/46),direction:"alternate"});skLater(h,()=>skBurst(N,SK_COL.pow,true));}}
  else vis.slice(0,10).forEach(([q,n],i)=>{const d=many?i*70:0;n.classList.add("q-hide");if(!many||i<6)fly(n,Math.min(h-60,0),many?1:2);const c=n.querySelector(".q-cr");if(!many)mcAnim(c,[{transform:"translate(-2px,1px)"},{transform:"translate(2px,-1px)"}],{duration:44,iterations:Math.ceil(h/44),direction:"alternate"});
    skLater(h+d,()=>{n.classList.remove("q-hide");skBurst(n,SK_COL[skKind(q)],f.skills[q.id]>=3);});});
  open.slice(0,4).forEach((v,i)=>{const n=nodeOf(v),pr=L.find(q=>q.id===v),fresh=pr&&up.some(q=>q.id===pr.pre);n.classList.add("q-wait");document.querySelectorAll(`.q-w[data-e="${CSS.escape(v)}"]`).forEach(w=>fresh&&w.classList.add("q-dim"));skFlow(v,h+(many?Math.min(6,vis.length)*70:160)+i*110);});
  /* the strip */
  const S=!pow&&!many&&(SPECIALS[id]||[]).find(m=>!m.dodge&&(m.sk===s.id||(max&&m.w===k))),sheet=S?img(spriteFile(loyImg(id,S.img,f))):null,T=(TRAITS[id]||[]).find(t=>t.id===traitOf(f)),ny=!pow&&vis[0]?skMid(vis[0][1])[1]:null,nm=s&&!many?skNums(s,r-1||0,true):null;
  if(document.querySelector(".q-sheet")){return;}
  skCut(f,{k,col:max?"#ffb52e":col,max,hit:h,len:max?1750:many?1500:quick?1000:1250,quick,y:many?null:ny,th:s&&!many&&!pow?SX_ID[s.id]:"",sheet,hi:S?(SP_HIT[S.img]!=null?SP_HIT[S.img]:5):5,
    tag:pow?`Hidden power Lv.${P.lv} ▸ ${traitLv(f)}`:many?`Style: ${FSTYLE[fightStyle(f)]}`:max?"Mastered!":r===1?"New move!":`Rank ${r-1} ▸ ${r}`,name:pow?(T?T.name:"Hidden power"):many?`Raised ${steps} steps`:s.name,
    fx:pow?[["Works at",Math.round(P.k*100)+"%",Math.round(traitK(f)*100)+"%"]]:many?up.slice(0,2).map(q=>[q.name,"",""]).filter(q=>0):nm.slice(0,3).filter(q=>q[2]).map(([l,a,b])=>[l.trim(),r>1?a:"",b])});}
/* put on: the picture jumps from the panel into its slot */
{const _e=ACT.equip;ACT.equip=function(d){const f=G.F[d.id],a=f?equipped(f).includes(d.v):true,big=document.querySelector(".q-det .q-big"),from=big&&skMid(big),r=_e.apply(this,arguments);if(!f||a||!equipped(f).includes(d.v)||!hasTree(d.id))return r;
  AU.sfx("skeq");const i=equipped(f).indexOf(d.v),slot=document.querySelectorAll(".q-sl .q-s")[i];if(!slot||JUICE_RM())return r;const s=skillDef(d.id,d.v),[x1,y1]=skMid(slot),[x0,y0]=from||[x1,y1+60],e=skEl("skput",0,0,PIC(skMotif(s)));slot.classList.add("q-hide");
  const A=mcAnim(e,[{transform:`translate(${x0-20}px,${y0-20}px) scale(1)`},{transform:`translate(${(x0+x1)/2-20}px,${Math.min(y0,y1)-34}px) scale(1.35)`,offset:.55},{transform:`translate(${x1-20}px,${y1-26}px) scale(.8)`}],{duration:140,easing:"linear",fill:"both"}),done=()=>{e.remove();slot.classList.remove("q-hide");mcAnim(slot,[{transform:"scale(1.18,.86)"},{transform:"scale(.95,1.08)",offset:.5},{transform:"none"}],{duration:220,easing:"steps(7)"});};if(A)A.onfinish=done;else done();buzz(12);return r;};}
/* the special-move pictures are fetched while the page is open, so the first third step already has them */
{const _t=skPageHTML;skPageHTML=function(f,mine){if(mine&&SPECIALS[f.id])try{SPECIALS[f.id].forEach(m=>img(spriteFile(loyImg(f.id,m.img,f))));}catch(e){}return _t(f,mine);};}
/* a tap anywhere else lets the strip go */
if(typeof document!=="undefined"&&document.addEventListener)document.addEventListener("pointerdown",e=>{if(!document.querySelector(".skcut"))return;const b=e.target.closest&&e.target.closest("[data-act]");if(b&&(b.dataset.act==="learn"||b.dataset.act==="trup"))return;const c=document.querySelector(".skcut");if(performance.now()-SKF.at>420&&c)c.remove();},true);
