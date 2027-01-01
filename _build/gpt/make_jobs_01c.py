"""1부 3차원 연결편 그림 요청 목록(jobs_01c.jsonl). 요청 틀은 make_jobs.py 앞부분을 그대로 쓴다. 사용: python3 make_jobs_01c.py"""
import json,os
H=os.path.dirname(os.path.abspath(__file__))
exec(open(H+'/make_jobs.py',encoding='utf-8').read().split("sheet('ref_robot_sheet'")[0].replace("os.path.abspath(__file__)","H+'/x'"))
P='01c_honey_box.html'; G=dict(robot=False,gate=True)
add('cover_01c',P,'1부 3차원 연결편 표지','','','','The top quarter is calm plain white wall with nothing important, because a title is placed there later. The transparent cube is large and centered, characters on both sides.','The world is a large transparent cube drawn with thin dotted lines in a white room. A flat vertical spider-web wall cuts the cube in the middle and has exactly one round hole near the top. A glowing golden drop of honey floats in the far top right corner. The Fruit Fly flies inside the cube on the left side of the web wall. Haru stands on the left and shows the cube proudly, the Professor stands on the right and holds up a blank score card with one plus sign shape made of gold coins. Jupanbot peeks from behind.',[['doctor','haru'],['jupanbot','fruitfly']],bg='bright white room.',robot=False,gate=False)
add('bc_1_box',P,'1부 3차원 연결편 1단계','lv1','','','The transparent cube fills the picture, two characters in front.','The world is a large transparent cube drawn with thin dotted lines in a white room. A flat vertical spider-web wall cuts the cube in the middle and has exactly one round hole near the top. A glowing golden drop of honey floats in the far top right corner. The Fruit Fly follows a glowing blue trail that starts at the near bottom left corner, goes up, passes through the single hole and reaches the honey. Haru points at the hole, Jupanbot moves beads on its abacus.',[['jupanbot','haru','fruitfly']],bg='bright white room.',robot=False,gate=False)
add('bc_2_hurry',P,'1부 3차원 연결편 2단계','lv2','','','The transparent cube on the right, characters outside on the left.','The world is a large transparent cube drawn with thin dotted lines in a white room. A flat vertical spider-web wall cuts the cube in the middle and has exactly one round hole near the top. A glowing golden drop of honey floats in the far top right corner. Jupanbot stands outside the cube and blows a whistle while holding a big stopwatch without digits. Inside, the Fruit Fly panics and dives straight into the spider-web wall right in front of it, ignoring the honey far away. X1 shakes its head outside. X2 and X3 are not in this picture.',[['jupanbot','fruitfly'],['x1','x2','x3']],bg='bright white room.',robot=False,gate=False)
add('bc_3_trap',P,'1부 3차원 연결편 3단계','lv3','','','Close view of the web wall, one character on each side of it.','The world is a large transparent cube drawn with thin dotted lines in a white room. A flat vertical spider-web wall cuts the cube in the middle and has exactly one round hole near the top. A glowing golden drop of honey floats in the far top right corner. The Fruit Fly is pressed against the web wall at its top corner far away from the hole, reaching with one arm toward the honey that floats just behind the web, very near but unreachable, with many small loop trails around it. Outside, Moa cheerfully gives thumbs up, while X2 points at the hole on the other side. X1 and X3 are not in this picture.',[['moa','fruitfly'],['x1','x2','x3']],bg='bright white room.',robot=False,gate=False)
add('bc_4_small',P,'1부 3차원 연결편 4단계','lv4','','','The transparent cube, a tiny honey drop near the front left corner and the large honey far away.','The world is a large transparent cube drawn with thin dotted lines in a white room. A flat vertical spider-web wall cuts the cube in the middle and has exactly one round hole near the top. A glowing golden drop of honey floats in the far top right corner. Very close to the near bottom left corner floats a second, tiny honey drop. The Fruit Fly sits comfortably on a tiny cushion next to the tiny drop and eats, its back turned to the far big honey. Haru holds a telescope and looks toward the big honey. Jupanbot is not in this picture.',[['jupanbot','haru','fruitfly']],bg='bright white room.',robot=False,gate=False)
TX={
"cover_01c": [
"표지: 거미줄 벽이 가운데를 나눈 투명한 상자 안에서 초파리가 돋보기를 들고 날고, 왼쪽에 하루와 주판봇, 오른쪽에 금화 점수표를 든 박사가 서 있다",
""
],
"bc_1_box": [
"투명한 상자 안에서 초파리가 거미줄 벽의 하나뿐인 구멍을 지나 꿀까지 파란 길을 그리며 난다. 하루가 구멍을 가리키고 주판봇이 주판알을 움직인다",
"구멍은 하나, 가장 짧은 길은 18걸음입니다."
],
"bc_2_hurry": [
"밖에서 호루라기를 불며 초시계를 든 주판봇, 상자 안에서 꿀을 두고 바로 앞 거미줄로 뛰어드는 초파리, 두 팔을 엇갈려 말리는 X1",
"재촉이 심해지자 가장 빨리 끝나는 곳으로 갔습니다."
],
"bc_3_trap": [
"거미줄 너머 바로 앞의 꿀로 손을 뻗은 채 맴도는 초파리. 밖에서 모아는 엄지를 들어 응원하고 X2는 저 위쪽 구멍을 가리킨다",
"꿀은 거미줄 너머에 있습니다. 직선으로는 네 걸음, 구멍으로 돌아가면 열여섯 걸음입니다."
],
"bc_4_small": [
"출발점 옆 작은 꿀 곁에 방석을 깔고 앉아 꿀단지를 든 초파리, 상자 밖에서 먼 큰 꿀을 망원경으로 보는 하루",
"먼저 맛본 작은 꿀이 눈을 가렸습니다."
]
}
import re
OUT={'bc_2_hurry': ['X2', 'X3'], 'bc_3_trap': ['X1', 'X3'], 'bc_4_small': ['Jupanbot']}   # 참고 시트에는 있으나 장면에는 없는 인물
for j in J:
    for n in OUT.get(j['key'],[]):
        j['prompt'],c=re.subn(r'(?m)^- '+n+r'\b.*\n','',j['prompt']); assert c==1,(j['key'],n)
    if j['key'] in OUT:
        k=len(re.findall(r'(?m)^- ',j['prompt'])); j['prompt']=re.sub(r'Exactly \d+ named characters?',f'Exactly {k} named characters',j['prompt'])
    if j['key'].startswith('cover'): j['prompt']=j['prompt'].replace('Illustration, wide 16:9.','Website top cover illustration, wide 16:9.')
for j in J:
    j['alt'],j['cap']=TX[j['key']]; j['refs']=['refs/ref_gate_sheet.png' if r=='out:ref_gate_sheet' else r for r in j['refs']]; assert len(j['refs'])<=5
open(H+'/jobs_01c.jsonl','w',encoding='utf-8').write(''.join(json.dumps(j,ensure_ascii=False)+'\n' for j in J)); print(len(J),'장')
