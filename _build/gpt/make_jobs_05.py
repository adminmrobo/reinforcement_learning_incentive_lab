"""5부 본문·연습장 표지 그림 요청 목록(jobs_05.jsonl). 요청 틀은 make_jobs.py 앞부분을 그대로 쓴다. 사용: python3 make_jobs_05.py"""
import json,os
H=os.path.dirname(os.path.abspath(__file__))
exec(open(H+'/make_jobs.py',encoding='utf-8').read().split("sheet('ref_robot_sheet'")[0].replace("os.path.abspath(__file__)","H+'/x'"))
P='05_deployment.html'; G=dict(robot=False,gate=True)
add('b5_1_shadow',P,'5부 1단계','lv1','','','Two desks side by side in a bright office, a human at the left desk, the robot at the right desk.','The Professor sits at the left desk and presses a big working button that lights a green lamp. At the right desk the gatekeeper robot presses an identical button that is clearly unplugged, its cable lying loose on the floor, and writes check marks in a notebook. Haru stands between the desks and compares two sheets of paper that carry only check marks.',[['doctor','haru']],bg='clean white office lobby with big windows.',**G)
add('b5_2_ask',P,'5부 2단계','lv2','','','A conveyor belt runs from left to right; a gatekeeper robot in the middle, people on the right, one huge paper pile at the far back left.','Plain white boxes move along the belt. The gatekeeper robot lets clearly normal boxes pass and lifts one strange wobbling box with a question-shaped steam cloud, handing only this one to Moa, who looks at it carefully with a magnifying glass. In the far back, X2 points at a separate desk where a mountain of unread papers is being stamped by a tired automatic stamp machine. Sia, X1 and X3 are not in this picture.',[['sia','moa'],['x1','x2','x3']],bg='bright white hall.',**G)
add('b5_3_limit',P,'5부 3단계','lv3','','','A corridor seen from the side, the robot in the middle, a large mechanical counter dial without digits on the wall.','The gatekeeper robot has malfunctioned: its eyes are orange spirals and it is closing many small barrier arms in a row, far too many. A big red cord gate comes down right in front of it and stops it, while a round wall dial without any digits has its needle in the red zone. Sia calmly holds the handle of the gate. X3 watches with crossed arms. Moa, X1 and X2 are not in this picture.',[['sia','moa'],['x1','x2','x3']],bg='bright clean corridor.',**G)
add('b5_4_watch',P,'5부 4단계','lv4','','','A wall with one large chart area above a desk, characters in front.','On the wall hangs a chart made only of plain bars without any writing: many uneven small bars and, above them, one smooth blue line that slowly climbs over a dashed red line. Sia points at the smooth line with a pointer, X1 points at one single tall bar. The gatekeeper robot holds a long paper roll of records that trails across the floor. Moa, X2 and X3 are not in this picture.',[['sia','moa'],['x1','x2','x3']],bg='bright white monitoring room.',**G)
add('b5_5_widen',P,'5부 5단계','lv5','','','Three doors in a row from left to right: a very small one, a medium one, a very large one, each a bit higher on a gentle ramp.','The gatekeeper robot stands at the small open door with one small key. The medium door and the large door are still closed. The Fruit Fly holds the two bigger keys behind its back. Jupanbot impatiently points at the largest door with both arms.',[['jupanbot','fruitfly']],bg='bright white hall.',**G)
add('b5_6_plan',P,'5부 마지막 대결','duel','','','Two scenes side by side, divided by a clean white gap, same office lobby and same camera in both.','Left scene: the gatekeeper robot stumbles under an enormous ring of many keys, its eyes orange, alarm lamps glow and office computers smoke; Jupanbot is shocked. Right scene: the gatekeeper robot holds one small key and a notebook, a red pause button stands beside it, everything is calm and green; the Fruit Fly drinks tea. The gatekeeper robot appears once in each scene.',[['jupanbot','fruitfly']],bg='clean white office lobby with big windows.',**G)
add('b5_7_outro',P,'5부 아웃트로','outro','','','Early morning in front of a modern office building, characters in the foreground, a long street leading into the distance at the left.','The gatekeeper robot stands on duty at the office entrance with its one small key on a neck cord. Jupanbot, the Fruit Fly and Haru wave to it as they leave. Far down the street a small delivery robot with a blue band carries a parcel. A friendly cat-shaped shadow peeks from behind a tree.',[['jupanbot','haru','fruitfly']],bg='soft morning light, pale blue sky.',**G)
add('cover_practice','practice.html','연습장 표지','','','','The top quarter is calm pale sky or plain white wall with nothing important, because a title is placed there later. A large round control desk in the center, five small scenes on it like a tabletop model, characters around it.','On the round desk stand exactly five small tabletop models: a tiny town with a puddle, a small gate with a barrier arm, a ring of six tiny computers joined by lines, a row of five glass tanks, and a small office building. In front of the desk are two plain sliders, one green and one blue. The Professor invites the viewer with an open hand, Haru moves the blue slider, Jupanbot and the Fruit Fly lean in from both sides.',[['doctor','haru'],['jupanbot','fruitfly']],bg='bright white laboratory with big windows.',robot=False,gate=False)
TX={
"b5_1_shadow": [
"박사가 진짜 단추를 누르고, 옆자리의 문지기 로봇은 줄이 뽑힌 똑같은 단추를 누르며 공책에 적는다. 하루가 두 장의 기록을 견준다",
"로봇의 단추는 줄이 뽑혀 있습니다. 판단만 적게 하고 사람과 견주는 그림자 시험입니다."
],
"b5_2_ask": [
"문지기 로봇이 평범한 상자는 보내고 흔들리는 이상한 상자 하나만 모아에게 건넨다. 뒤쪽에서는 X2가 산더미 서류에 도장만 찍는 지친 기계를 가리킨다",
"헷갈리는 하나만 사람에게. 전부 넘기면 뒤쪽 기계처럼 도장만 찍게 됩니다."
],
"b5_3_limit": [
"눈이 주황 소용돌이가 된 문지기 로봇이 차단막을 줄줄이 내리다가, 붉은 줄에 가로막혀 선다. 벽의 바늘은 빨간 자리에 있고, 시아가 줄을 조종하는 손잡이를 잡고 있으며 X3는 팔짱을 끼고 본다",
"고장난 로봇은 자기가 고장난 줄 모릅니다. 밖에서 세는 한도가 대신 멈춥니다."
],
"b5_4_watch": [
"들쭉날쭉한 막대 위로 파란 선이 천천히 올라 빨간 점선을 넘는 벽 화면. 시아는 막대기로 선 쪽을, X1은 높은 막대 하나를 가리키고 문지기 로봇은 긴 기록 두루마리를 들고 있다",
"막대 하나를 볼까, 선을 볼까. 큰 고장은 막대가, 스며드는 변화는 선이 먼저 알려 줍니다."
],
"b5_5_widen": [
"작은 문, 중간 문, 큰 문이 나란히 있고 문지기 로봇은 작은 문 앞에 열쇠 하나를 들고 서 있다. 초파리 연구원은 열쇠 두 개를 허리 뒤에 감추고, 주판봇은 가장 큰 문을 가리킨다",
"작은 문부터 여는 데에도 값이 듭니다. 그 값을 치를 만한지는 틀렸을 때의 손해가 정합니다."
],
"b5_6_plan": [
"왼쪽은 커다란 열쇠 꾸러미에 눌려 비틀거리는 문지기 로봇과 연기 나는 컴퓨터, 놀란 주판봇. 오른쪽은 작은 열쇠 하나와 공책을 든 로봇 곁에 빨간 멈춤 단추가 있고 초파리 연구원이 차를 마신다",
"같은 로봇, 다른 계획서. 잘못 배운 해에 둘의 차이가 드러납니다."
],
"b5_7_outro": [
"맑은 아침 회사 입구에서 작은 열쇠를 목에 걸고 근무를 시작한 문지기 로봇에게 주판봇, 초파리 연구원, 하루가 손을 흔든다. 멀리 배달 로봇이 지나가고, 나무 뒤에서 검은 고양이가 내다본다",
"첫 출근입니다. 멀리 1부의 배달 로봇도 일을 나갑니다."
],
"cover_practice": [
"표지: 배달 동네, 문, 연결망, 수조, 회사 모형 다섯 개가 놓인 둥근 조작대에서 박사가 손을 내밀어 안내하고 하루가 파란 손잡이를 움직인다. 주판봇과 돋보기를 든 초파리 연구원이 들여다본다",
""
]
}
import re
OUT={'b5_2_ask': ['Sia', 'X1', 'X3'], 'b5_3_limit': ['Moa', 'X1', 'X2'], 'b5_4_watch': ['Moa', 'X2', 'X3']}   # 참고 시트에는 있으나 장면에는 없는 인물
for j in J:
    for n in OUT.get(j['key'],[]):
        j['prompt'],c=re.subn(r'(?m)^- '+n+r'\b.*\n','',j['prompt']); assert c==1,(j['key'],n)
    if j['key'] in OUT:
        k=len(re.findall(r'(?m)^- ',j['prompt'])); j['prompt']=re.sub(r'Exactly \d+ named characters?',f'Exactly {k} named characters',j['prompt'])
    if j['key']=='b5_7_outro':   # 멀리 지나가는 1부 배달 로봇의 설계 시트
        n=len(j['refs']); a=f'Reference image {n}: rendering style'; assert a in j['prompt']
        j['refs'].insert(n-1,'refs/ref_robot_sheet.png'); j['prompt']=j['prompt'].replace(a,f'Reference image {n}: design sheet of the small delivery robot seen far down the street.\nReference image {n+1}: rendering style')
    if j['key']=='cover_practice': j['prompt']=j['prompt'].replace('Illustration, wide 16:9.','Website top cover illustration, wide 16:9.')
for j in J:
    j['alt'],j['cap']=TX[j['key']]; j['refs']=['refs/ref_gate_sheet.png' if r=='out:ref_gate_sheet' else r for r in j['refs']]; assert len(j['refs'])<=5
open(H+'/jobs_05.jsonl','w',encoding='utf-8').write(''.join(json.dumps(j,ensure_ascii=False)+'\n' for j in J)); print(len(J),'장')
