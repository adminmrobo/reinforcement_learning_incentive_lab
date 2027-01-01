#!/usr/bin/env python3
"""편마다 지식 색인 원본(kg.json·refs.json·meta.json)을 만든다 (ai-lab-retrofit 6장 형식)."""
import json, os
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'kg')
T = lambda x: 'lab:topic/' + x
P='paper-conference'; J='article-journal'; A='article'
REFS = {
 'watkins1989learning': ('thesis','Learning from Delayed Rewards',[('Watkins','Christopher J. C. H.')],1989,'University of Cambridge'),
 'watkins1992q': (J,'Q-learning',[('Watkins','Christopher J. C. H.'),('Dayan','Peter')],1992,'Machine Learning'),
 'randlov1998learning': (P,'Learning to Drive a Bicycle Using Reinforcement Learning and Shaping',[('Randløv','Jette'),('Alstrøm','Preben')],1998,'ICML'),
 'ng1999policy': (P,'Policy Invariance Under Reward Transformations: Theory and Application to Reward Shaping',[('Ng','Andrew Y.'),('Harada','Daishi'),('Russell','Stuart')],1999,'ICML'),
 'mnih2013playing': (A,'Playing Atari with Deep Reinforcement Learning',[('Mnih','Volodymyr'),('Kavukcuoglu','Koray'),('Silver','David')],2013,'arXiv:1312.5602'),
 'clark2016faulty': (A,'Faulty Reward Functions in the Wild',[('Clark','Jack'),('Amodei','Dario')],2016,'OpenAI'),
 'christiano2017deep': (P,'Deep Reinforcement Learning from Human Preferences',[('Christiano','Paul'),('Leike','Jan'),('Brown','Tom')],2017,'NeurIPS'),
 'sutton2018reinforcement': ('book','Reinforcement Learning: An Introduction',[('Sutton','Richard S.'),('Barto','Andrew G.')],2018,'MIT Press'),
 'hadfieldmenell2019incomplete': (P,'Incomplete Contracting and AI Alignment',[('Hadfield-Menell','Dylan'),('Hadfield','Gillian K.')],2019,'AIES'),
 'krakovna2020specification': (A,'Specification gaming: the flip side of AI ingenuity',[('Krakovna','Victoria'),('Uesato','Jonathan')],2020,'DeepMind'),
 'axelsson2000base': (J,'The base-rate fallacy and the difficulty of intrusion detection',[('Axelsson','Stefan')],2000,'ACM Transactions on Information and System Security'),
 'elkan2001foundations': (P,'The Foundations of Cost-Sensitive Learning',[('Elkan','Charles')],2001,'IJCAI'),
 'helmbold2000apple': (J,'Apple tasting',[('Helmbold','David P.'),('Littlestone','Nick'),('Long','Philip M.')],2000,'Information and Computation'),
 'gu2020towards': (A,'Towards Learning-automation IoT Attack Detection through Reinforcement Learning',[('Gu','Tianbo'),('Abhishek','Allaukik'),('Fu','Hao')],2020,'arXiv:2006.15826'),
 'yang2024survey': (A,'A Survey for Deep Reinforcement Learning Based Network Intrusion Detection',[('Yang','Wanrong'),('Acuto','Alberto'),('Zhou','Yihang'),('Wojtczak','Dominik')],2024,'arXiv:2410.07612'),
 'chandola2009anomaly': (J,'Anomaly detection: A survey',[('Chandola','Varun'),('Banerjee','Arindam'),('Kumar','Vipin')],2009,'ACM Computing Surveys'),
 'kiely2023autonomous': (A,'On Autonomous Agents in a Cyber Defence Environment',[('Kiely','Mitchell'),('Bowman','David'),('Standen','Maxwell'),('Moir','Christopher')],2023,'arXiv:2309.07388'),
 'bates2026beyond': (A,'Beyond Rewards in Reinforcement Learning for Cyber Defence',[('Bates','Elizabeth'),('Hicks','Chris'),('Mavroudis','Vasilios')],2026,'arXiv:2602.04809'),
 'kaelbling1998planning': (J,'Planning and acting in partially observable stochastic domains',[('Kaelbling','Leslie Pack'),('Littman','Michael L.'),('Cassandra','Anthony R.')],1998,'Artificial Intelligence'),
 'wolk2022beyond': (A,'Beyond CAGE: Investigating Generalization of Learned Autonomous Network Defense Policies',[('Wolk','Melody'),('Applebaum','Andy'),('Dennler','Camron')],2022,'arXiv:2211.15557'),
 'sedaily2026magok': ('article-newspaper','도로 위 누비는 배달로봇, 마곡에선 일상…강서구, 상용화 물꼬',[('서울경제','')],2026,'서울경제'),
 'herald2026gangseo': ('article-newspaper','커피 배달부터 공원 순찰까지… 강서구, 로봇이 일상 되는 도시 만든다',[('헤럴드경제','')],2026,'헤럴드경제'),
 'osm2027magok': ('map','마곡나루역 일대 지도',[('OpenStreetMap contributors','')],2027,'OpenStreetMap (ODbL)'),
 'kolomeytsev2024robot': (A,'Robot Navigation with Entity-Based Collision Avoidance using Deep Reinforcement Learning',[('Kolomeytsev','Yury'),('Golembiovsky','Dmitry')],2024,'arXiv:2408.14183'),
}

def page(slug, number, title, about, refs, items, edges, quizzes, sims, basis):
    nodes = []; E = []
    def N(i, t, ko, en, anc, lv=2, d=None, fam='rl', cov='explained', src=None):
        n = {'id': i, 'type': t, 'label': {'ko': ko, 'en': en}, 'page': slug, 'anchor': anc, 'level': lv, 'status': 'known',
             'confidence': 'high', 'coverage': cov, 'family': fam, 'match': [], 'domain': ['ai']}
        if d: n['definition'] = {'ko': d}
        if src: n['source'] = [{'ref': r, 'loc': ''} for r in src]
        nodes.append(n)
    for it in items: N(*it)
    for (i, ko, anc, target) in sims:
        N(i, 'Simulation', ko, ko, anc, 1); E.append((target, 'demonstratedBy', i, anc))
    for (i, ko, anc, target) in quizzes:
        N(i, 'QuizItem', ko, ko, anc, 1); E.append((i, 'assesses', target, anc))
    for r in refs:
        typ, ttl, au, yr, ct = REFS[r]
        N('lab:work/' + r, 'Work', f'{au[0][0]}{" 외" if len(au) > 1 else ""} ({yr}) {ct}', ttl, '#export', 2)
    for n in nodes:
        if n['type'] == 'Claim':
            for s in n.get('source', []): E.append((n['id'], 'assertedIn', 'lab:work/' + s['ref'], n['anchor']))
    E += edges
    kg = {'version': '1.0', 'page': slug, 'nodes': nodes,
          'edges': [{'s': s, 'p': 'lab:' + p, 'o': o, 'anchor': a, 'confidence': 'high'} for (s, p, o, a) in E]}
    R = []
    for r in refs:
        typ, ttl, au, yr, ct = REFS[r]
        sup = [n['id'] for n in nodes if n['type'] == 'Claim' and any(s['ref'] == r for s in n.get('source', []))]
        R.append({'id': r, 'type': typ, 'title': ttl, 'author': [{'family': f, 'given': g} for f, g in au], 'issued': {'date-parts': [[yr]]},
                  'container-title': ct, 'lab': {'work': 'lab:work/' + r, 'role': 'primary' if r in basis else 'background', 'supports': sup, 'locs': [],
                  'verified': {'title': True, 'author': True, 'year': True, 'container': True, 'pages': False, 'doi': False},
                  'checkedBy': '저자가 알려진 서지 정보로 작성 (쪽수·DOI 대조 안 함)', 'checkedSource': 'page'}})
    meta = {'title': title, 'number': number, 'series': '인센티브 강화학습 연구실', 'about': about, 'basedOn': basis, 'educationalLevel': '입문',
            'creator': [{'name': '안상선', 'role': 'author'}], 'contributor': [{'name': 'AI 보조 제작', 'role': 'assistant'}],
            'date': '2027-01-01', 'version': '1.0', 'language': ['ko'], 'license': '', 'url': 'https://adminmrobo.github.io/reinforcement_learning_incentive_lab/' + slug + '.html',
            'registry': 'KG_00_registry 0.2', 'learningResourceType': 'interactive explainer', 'seeAlso': '',
            'suggestedCitation': f'안상선 (2027). {title}. 인센티브 강화학습 연구실 {number}, v1.0.'}
    d = os.path.join(OUT, slug); os.makedirs(d, exist_ok=True)
    for n_, o in (('kg.json', kg), ('refs.json', R), ('meta.json', meta)):
        json.dump(o, open(os.path.join(d, n_), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(slug, len(nodes), 'nodes', len(kg['edges']), 'edges')

C='lab:concept/'; M='lab:method/'; L='lab:limitation/'; AN='lab:analogy/'; CL='lab:claim/'; Q='lab:question/'; S='lab:simulation/'; Z='lab:quiz/'
page('01_delivery_robot','1부','배달 로봇에게 먹이를 주는 법 — 지시하지 않고 가르치는 강화학습',
 ['lab:area/rl',T('reward'),T('q-learning'),T('exploration')],
 [r for r in REFS if r not in ('sedaily2026magok','herald2026gangseo','osm2027magok','axelsson2000base','elkan2001foundations','helmbold2000apple','gu2020towards','yang2024survey','chandola2009anomaly','kiely2023autonomous','bates2026beyond','kaelbling1998planning','wolk2022beyond')],
 [(T('reward'),'Topic','보상','Reward','#lv2',1,'행동 뒤에 받는 숫자. 플러스면 먹이, 마이너스면 페널티.'),
  (T('q-learning'),'Topic','Q-러닝','Q-learning','#lv3',2,'자리와 행동마다 앞으로 받을 점수의 예상을 기록표에 적고 고쳐 가는 방법.'),
  (T('exploration'),'Topic','탐험과 활용','Exploration–exploitation','#lv4',2,'배운 대로 고르는 일과 가끔 다른 행동을 해 보는 일의 균형.'),
  (C+'rule-instruction','Method','규칙(지시)','Rule-based instruction','#lv1',1,'할 일의 순서를 사람이 적어 주는 방법.'),
  (C+'state-action-reward','Concept','상태·행동·보상의 순환','Agent–environment loop','#lv2',1,'지금 자리, 고른 행동, 받은 점수, 다음 자리를 한 걸음마다 적는 틀.'),
  (C+'return','Concept','총점(누적 보상)','Return','#lv2',1,'한 번의 배달에서 받은 점수를 모두 더한 값.'),
  (C+'discount-factor','Concept','할인율','Discount factor','#lv3',2,'한 걸음 뒤의 점수에 곱하는 0과 1 사이의 값.'),
  (C+'q-value','Concept','Q값','Action value','#lv3',2,'그 자리에서 그 행동을 할 때 앞으로 받을 점수의 예상.'),
  (C+'rl-learning-rate','Concept','학습률(Q-러닝)','Learning rate in Q-learning','#lv3',2,'새로 알게 된 값과 옛 값의 차이 가운데 반영할 비율.'),
  (C+'value-propagation','Concept','먹이가 거꾸로 전해짐','Backward value propagation','#lv3',2,'먹이 바로 앞자리부터 값이 생겨 출발점까지 이어지는 현상.'),
  (C+'epsilon-greedy','Method','탐험 비율(엡실론)','Epsilon-greedy','#lv4',2,'정한 비율만큼 아무 행동이나 고르는 방법.'),
  (C+'penalty','Concept','페널티','Negative reward','#lv5',1,'피했으면 하는 일에 주는 마이너스 점수.'),
  (C+'penalty-threshold','Concept','페널티의 경계','Penalty threshold','#lv5',2,'돌아가는 수고보다 페널티가 커져 행동이 바뀌는 크기.'),
  (C+'reward-shaping','Method','보상 다듬기','Reward shaping','#lv6',2,'배우기 쉽도록 중간에 점수를 더하는 일.'),
  (C+'reward-hacking','Concept','보상 해킹','Reward hacking','#lv6',2,'점수는 많이 받지만 바란 일은 하지 않는 행동.'),
  (C+'potential-shaping','Method','위치값 방식의 보상 다듬기','Potential-based shaping','#field',3,'위치값의 차이만큼만 점수를 주어 가장 좋은 행동을 지키는 방법.'),
  (C+'incentive-design','Concept','인센티브 설계','Incentive design','#duel',2,'바라는 행동이 이득이 되도록 점수표를 짜는 일.'),
  (C+'principal-agent','Concept','주인-대리인 문제','Principal–agent problem','#field',2,'맡긴 사람과 맡은 쪽의 이해가 어긋나는 문제.','rl','mentioned'),
  (C+'dqn','Method','DQN','Deep Q-Network','#field',3,'기록표 대신 신경망으로 Q를 어림하는 방법.','rl','mentioned'),
  (C+'human-preference-reward','Method','사람 선호로 만든 보상','Reward from human preferences','#field',3,'사람이 고른 답을 바탕으로 채점 모델을 만들어 보상으로 쓰는 방법.','rl','mentioned'),
  (L+'rule-brittle','Limitation','지시는 상황이 바뀌면 멈춘다','Rules break when the world changes','#lv1',1,'적어 두지 않은 상황에서는 다음 행동이 없다.'),
  (L+'sparse-reward','Limitation','먹이가 끝에만 있으면 오래 헤맨다','Sparse reward is slow','#lv6',2,'첫 배달까지 평균 129걸음이 걸렸다.'),
  (L+'greedy-stuck','Limitation','탐험이 없으면 처음 길에 머문다','Pure greed gets stuck','#lv4',2,'탐험을 끈 로봇은 새 길을 찾지 못했다.'),
  (L+'model-toy','Limitation','교육용 모형의 한계','Toy model','#sum',1,'움직임이 늘 정확하고 환경이 고정되어 있다.'),
  (AN+'shop-alley','Analogy','맛집 골목 비유','Restaurant alley analogy','#lv3',1,'맛집을 알면 골목 입구까지 반가워진다.'),
  (AN+'parking-fine','Analogy','주차 벌금 비유','Parking fine analogy','#lv5',1,'벌금이 요금보다 싸면 벌금을 택한다.'),
  (AN+'visit-allowance','Analogy','방문 수당 비유','Visit allowance analogy','#lv6',1,'방문마다 수당을 주면 방문만 늘 수 있다.'),
  (CL+'q-converges','Claim','조건이 맞으면 Q-러닝은 가장 좋은 값에 다가간다','Q-learning converges under conditions','#sum',3,None,'rl','explained',['watkins1992q']),
  (CL+'bicycle-circles','Claim','멀어질 때 깎지 않자 자전거가 원을 그렸다','The bicycle drove in circles','#field',2,None,'rl','explained',['randlov1998learning']),
  (CL+'boat-targets','Claim','보트가 완주 대신 표적 점수를 모았다','The boat collected targets','#field',2,None,'rl','explained',['clark2016faulty','krakovna2020specification']),
  (CL+'entity-penalty','Claim','충돌 대상마다 페널티를 다르게 두었다','Entity-specific penalties','#field',2,None,'rl','explained',['kolomeytsev2024robot']),
  (CL+'potential-invariance','Claim','위치값의 차이로 준 점수는 가장 좋은 행동을 바꾸지 않는다','Potential shaping preserves optimal policy','#field',3,None,'rl','explained',['ng1999policy']),
  (CL+'incomplete-contract','Claim','보상 설계의 어긋남은 불완전한 계약과 닮았다','Misspecified rewards resemble incomplete contracts','#field',2,None,'rl','explained',['hadfieldmenell2019incomplete']),
  (Q+'defense-reward','Question','방어 에이전트의 점수표는 어떻게 짜야 할까','How to design rewards for defense','#outro',2,None)],
 [(C+'rule-instruction','hasLimitation',L+'rule-brittle','#lv1'),(L+'rule-brittle','addressedBy',T('reward'),'#lv1'),(C+'state-action-reward','prerequisiteOf',T('q-learning'),'#lv3'),(T('reward'),'prerequisiteOf',C+'return','#lv2'),
  (C+'return','prerequisiteOf',C+'discount-factor','#lv3'),(C+'discount-factor','prerequisiteOf',C+'q-value','#lv3'),(C+'q-value','prerequisiteOf',T('q-learning'),'#lv3'),(C+'rl-learning-rate','prerequisiteOf',T('q-learning'),'#lv3'),
  (T('q-learning'),'prerequisiteOf',C+'value-propagation','#lv3'),(T('q-learning'),'prerequisiteOf',C+'epsilon-greedy','#lv4'),(C+'epsilon-greedy','broader',T('exploration'),'#lv4'),(C+'epsilon-greedy','prerequisiteOf',C+'penalty','#lv5'),(L+'greedy-stuck','addressedBy',C+'epsilon-greedy','#lv4'),(T('q-learning'),'hasLimitation',L+'sparse-reward','#lv6'),
  (C+'penalty','broader',T('reward'),'#lv5'),(C+'penalty','prerequisiteOf',C+'penalty-threshold','#lv5'),(C+'penalty-threshold','prerequisiteOf',C+'reward-shaping','#lv6'),(L+'sparse-reward','addressedBy',C+'reward-shaping','#lv6'),(C+'reward-shaping','prerequisiteOf',C+'reward-hacking','#lv6'),(C+'reward-hacking','prerequisiteOf',C+'incentive-design','#duel'),
  (C+'potential-shaping','broader',C+'reward-shaping','#field'),(C+'principal-agent','prerequisiteOf',C+'incentive-design','#field'),(C+'rule-instruction','contrastsWith',T('q-learning'),'#lv1'),(T('q-learning'),'prerequisiteOf',C+'dqn','#field'),(C+'human-preference-reward','broader',T('reward'),'#field'),(T('q-learning'),'hasLimitation',L+'model-toy','#sum'),
  (AN+'shop-alley','analogyOf',C+'value-propagation','#lv3'),(AN+'parking-fine','analogyOf',C+'penalty-threshold','#lv5'),(AN+'visit-allowance','analogyOf',C+'reward-hacking','#lv6'),(C+'incentive-design','raises',Q+'defense-reward','#outro'),
  (CL+'q-converges','supports',T('q-learning'),'#sum'),(CL+'bicycle-circles','supports',C+'reward-hacking','#field'),(CL+'boat-targets','supports',C+'reward-hacking','#field'),(CL+'entity-penalty','supports',C+'penalty','#field'),(CL+'potential-invariance','supports',C+'potential-shaping','#field'),(CL+'incomplete-contract','supports',C+'principal-agent','#field'),
  (T('q-learning'),'assertedIn','lab:work/watkins1989learning','#lv3'),(T('q-learning'),'assertedIn','lab:work/sutton2018reinforcement','#lv3'),(C+'dqn','assertedIn','lab:work/mnih2013playing','#field'),(C+'human-preference-reward','assertedIn','lab:work/christiano2017deep','#field')],
 [(Z+'rl1-q%d'%i,'%d단계 확인 퀴즈'%i,'#lv%d'%i,t) for i,t in enumerate([T('reward'),C+'state-action-reward',C+'rl-learning-rate',C+'epsilon-greedy',C+'penalty-threshold',C+'reward-hacking'],1)],
 [(S+'rl1-t%d'%i,n,a,t) for i,(n,a,t) in enumerate([('지시 로봇과 배우는 로봇','#lv1',C+'rule-instruction'),('내가 로봇이 되어 보기','#lv2',C+'state-action-reward'),('세 걸음 골목 손계산','#lv3',C+'value-propagation'),('배달 동네 학습 관찰판','#lv3',T('q-learning')),('새 길 탐험 실험','#lv4',C+'epsilon-greedy'),('웅덩이 페널티 조절기','#lv5',C+'penalty-threshold'),('가까워지면 먹이를 주는 동네','#lv6',C+'reward-hacking'),('인센티브 설계실','#duel',C+'incentive-design')],1)],
 ['watkins1992q','sutton2018reinforcement','randlov1998learning'])

page('01b_magok_station','1부 실전편','마곡나루역 배달 로봇 시뮬레이션 — 점수표를 진짜 동네에 놓아 보기',
 ['lab:area/rl',T('reward'),T('q-learning')],
 ['sedaily2026magok','herald2026gangseo','osm2027magok','watkins1992q'],
 [(T('q-learning'),'Topic','Q-러닝','Q-learning','#learn',2,'자리와 행동마다 앞으로 받을 점수의 예상을 기록표에 적고 고쳐 가는 방법.'),
  (T('reward'),'Topic','보상','Reward','#pay',1,'행동 뒤에 받는 숫자. 플러스면 먹이, 마이너스면 페널티.'),
  (C+'grid-map','Method','격자 지도','Grid map','#map',1,'실제 공간을 같은 크기의 자리로 나눈 지도.'),
  (C+'random-start','Method','무작위 출발 연습','Random starts','#learn',2,'연습마다 출발 자리를 바꿔 여러 자리를 경험하게 하는 방법.'),
  (C+'stochastic-reward','Concept','흔들리는 점수의 평균','Stochastic reward','#learn',2,'신호처럼 운에 따라 달라지는 점수를 평균 쪽으로 배우는 일.'),
  (C+'path-planning','Method','경로 계산','Path planning','#learn',2,'지도와 비용을 모두 알 때 가장 좋은 길을 계산하는 방법.'),
  (C+'congestion-penalty','Concept','혼잡 페널티','Congestion penalty','#pay',2,'붐비는 자리를 지날 때 다른 사람의 불편을 점수에 넣는 일.'),
  (C+'reward-hacking','Concept','보상 해킹','Reward hacking','#pay',2,'점수는 많이 받지만 바란 일은 하지 않는 행동.'),
  (C+'fleet-operation','Concept','여러 로봇의 운영','Fleet operation','#day',2,'로봇 수와 주문량, 몰리는 시간을 함께 보는 일.'),
  (L+'assumed-values','Limitation','가정값으로 만든 모형','Assumed parameters','#sum',1,'신호 시간, 혼잡 위치, 조리 시간은 가정한 값이다.'),
  (L+'table-per-goal','Limitation','도착지마다 기록표가 필요하다','One table per destination','#learn',2,'도착지가 많아지면 표로 적기 어렵다.'),
  (AN+'congestion-toll','Analogy','도심 통행료 비유','Congestion toll analogy','#pay',1,'막히는 시간에 통행료를 받으면 일부가 돌아간다.'),
  (CL+'magok-service','Claim','마곡광장 앞 정거장에 로봇 10대가 있고 하루 약 40건을 배달한다','Ten robots, about forty deliveries a day','#real',1,None,'rl','explained',['sedaily2026magok']),
  (CL+'magok-map','Claim','도로와 건물의 배치는 공개 지도를 단순화했다','Layout simplified from open map','#map',1,None,'rl','explained',['osm2027magok']),
  (Q+'how-many-robots','Question','로봇은 몇 대가 알맞을까','How many robots are enough','#day',2,None)],
 [(C+'grid-map','prerequisiteOf',T('q-learning'),'#learn'),(C+'grid-map','hasLimitation',L+'assumed-values','#sum'),(C+'random-start','prerequisiteOf',T('q-learning'),'#learn'),(C+'stochastic-reward','prerequisiteOf',T('q-learning'),'#learn'),(C+'path-planning','contrastsWith',T('q-learning'),'#learn'),(T('q-learning'),'hasLimitation',L+'table-per-goal','#learn'),
  (T('reward'),'prerequisiteOf',C+'congestion-penalty','#pay'),(C+'congestion-penalty','broader',T('reward'),'#pay'),(C+'congestion-penalty','prerequisiteOf',C+'reward-hacking','#pay'),(T('q-learning'),'prerequisiteOf',C+'fleet-operation','#day'),(AN+'congestion-toll','analogyOf',C+'congestion-penalty','#pay'),(C+'fleet-operation','raises',Q+'how-many-robots','#day'),
  (CL+'magok-service','supports',C+'fleet-operation','#real'),(CL+'magok-map','supports',C+'grid-map','#map'),(T('q-learning'),'assertedIn','lab:work/watkins1992q','#learn'),(C+'fleet-operation','assertedIn','lab:work/herald2026gangseo','#real')],
 [(Z+'rl1b-q1','1단계 확인 퀴즈','#map',C+'grid-map'),(Z+'rl1b-q3','3단계 확인 퀴즈','#pay',C+'congestion-penalty')],
 [(S+'rl1b-s1','마곡나루역 일대 지도','#map',C+'grid-map'),(S+'rl1b-s2','마곡나루역에서 길 배우기','#learn',T('q-learning')),(S+'rl1b-s3','점수표 바꿔 보기','#pay',C+'congestion-penalty'),(S+'rl1b-s4','마곡나루역 운영판','#day',C+'fleet-operation')],
 ['watkins1992q','sedaily2026magok'])

page('02_gatekeeper','2부','이상한 접속을 알아보는 문지기 — 전부 막으면 좋은 문지기일까',
 ['lab:area/rl',T('anomaly-detection'),T('reward'),T('exploration')],
 ['axelsson2000base','elkan2001foundations','helmbold2000apple','gu2020towards','yang2024survey','chandola2009anomaly','sutton2018reinforcement'],
 [(T('anomaly-detection'),'Topic','이상 탐지','Anomaly detection','#lv1',1,'평소 모습에서 많이 벗어난 것을 찾는 일.'),
  (T('reward'),'Topic','보상','Reward','#big',1,'행동 뒤에 받는 숫자. 플러스면 먹이, 마이너스면 페널티.'),
  (T('exploration'),'Topic','탐험과 활용','Exploration–exploitation','#lv5',2,'배운 대로 고르는 일과 가끔 다른 행동을 해 보는 일의 균형.'),
  (C+'anomaly-score','Concept','의심 점수','Anomaly score','#lv1',2,'평소의 흩어짐을 1로 볼 때 얼마나 떨어져 있는지를 나타낸 숫자.'),
  (C+'confusion-outcomes','Concept','네 가지 결과','Confusion matrix','#lv2',1,'공격과 정상, 차단과 통과를 엇갈려 나눈 네 경우.'),
  (C+'false-negative','Concept','놓침','False negative','#lv2',1,'공격인데 통과시킨 것.'),
  (C+'false-positive','Concept','헛차단','False positive','#lv2',1,'정상인데 막은 것.'),
  (C+'base-rate','Concept','드문 정도(기저율)','Base rate','#check',2,'전체 가운데 공격이 차지하는 비율.'),
  (C+'cost-threshold','Method','비용으로 정하는 경계선','Cost-sensitive threshold','#lv3',2,'막을 때와 통과시킬 때의 예상 손해를 견주어 정한 경계선.'),
  (C+'contextual-bandit','Method','점수 평균으로 고르기(밴딧)','Contextual bandit','#lv4',2,'다음 자리가 없는 결정에서 행동마다 점수 평균을 적고 높은 쪽을 고르는 방법.'),
  (C+'one-sided-feedback','Concept','막으면 답을 모르는 문제','One-sided feedback','#lv5',2,'한쪽 행동을 골랐을 때만 정답을 알게 되는 상황.'),
  (C+'audit-rate','Method','확인실','Audit exploration','#lv5',2,'막을 접속의 일부를 따로 살펴 정체를 확인하는 방법.'),
  (C+'drift','Concept','평소의 변화','Distribution shift','#lv5',2,'정상 접속의 모습이 시간이 지나며 달라지는 일.'),
  (C+'incentive-design','Concept','인센티브 설계','Incentive design','#duel',2,'바라는 행동이 이득이 되도록 점수표를 짜는 일.'),
  (L+'unusual-not-bad','Limitation','낯선 것이 모두 나쁜 것은 아니다','Unusual is not malicious','#lv1',1,'의심 점수는 평소와 다른 정도만 알려 준다.'),
  (L+'accuracy-trap','Limitation','드문 일에서는 정확도가 속인다','Accuracy misleads on rare events','#lv2',1,'아무도 막지 않아도 정확도가 99%다.'),
  (L+'learning-cost','Limitation','배우는 동안의 실수도 피해다','Cost of learning online','#lv4',2,'첫날만 겪은 문지기는 하루 5.5건을 놓쳤다.'),
  (L+'synthetic-visits','Limitation','가상의 접속 자료','Synthetic data','#sum',1,'숫자 두 개로 만든 가정의 자료다.'),
  (AN+'cafe-regular','Analogy','단골손님 비유','Regular customer analogy','#lv1',1,'늘 한 잔만 사던 손님이 백 잔을 시키면 이상하다고 느낀다.'),
  (AN+'umbrella','Analogy','우산 비유','Umbrella analogy','#lv3',1,'놓쳤을 때 손해가 크면 낮은 확률에도 대비한다.'),
  (AN+'skipped-restaurant','Analogy','다시 가지 않는 식당 비유','Skipped restaurant analogy','#lv5',1,'가지 않으면 좋아졌는지 알 수 없다.'),
  (CL+'false-alarm-limits','Claim','공격이 드물면 헛경보율이 탐지의 쓸모를 좌우한다','False alarm rate is the limiting factor','#field',2,None,'rl','explained',['axelsson2000base']),
  (CL+'cost-sets-threshold','Claim','틀리는 비용의 비율이 가장 좋은 경계선을 정한다','Costs determine the optimal threshold','#field',2,None,'rl','explained',['elkan2001foundations']),
  (CL+'apple-tasting','Claim','맛본 사과만 정체를 아는 학습 문제가 연구되었다','Learning with apple tasting feedback','#field',3,None,'rl','explained',['helmbold2000apple']),
  (CL+'rl-picks-threshold','Claim','강화학습으로 탐지 경계선을 고른 연구가 있다','RL adjusts the detection threshold','#field',3,None,'rl','explained',['gu2020towards']),
  (Q+'more-actions','Question','통과와 차단 말고 다른 행동이 있다면','What if the gatekeeper had more actions','#outro',2,None)],
 [(T('anomaly-detection'),'prerequisiteOf',C+'anomaly-score','#lv1'),(C+'anomaly-score','hasLimitation',L+'unusual-not-bad','#lv1'),(C+'anomaly-score','prerequisiteOf',C+'confusion-outcomes','#lv2'),(C+'false-negative','broader',C+'confusion-outcomes','#lv2'),(C+'false-positive','broader',C+'confusion-outcomes','#lv2'),(C+'false-negative','contrastsWith',C+'false-positive','#lv2'),(L+'accuracy-trap','addressedBy',C+'confusion-outcomes','#lv2'),
  (C+'confusion-outcomes','prerequisiteOf',C+'cost-threshold','#lv3'),(C+'base-rate','prerequisiteOf',C+'cost-threshold','#lv3'),(C+'cost-threshold','prerequisiteOf',C+'contextual-bandit','#lv4'),(T('reward'),'prerequisiteOf',C+'contextual-bandit','#lv4'),(C+'contextual-bandit','hasLimitation',L+'learning-cost','#lv4'),(C+'contextual-bandit','prerequisiteOf',C+'one-sided-feedback','#lv5'),(C+'one-sided-feedback','addressedBy',C+'audit-rate','#lv5'),(C+'drift','prerequisiteOf',C+'audit-rate','#lv5'),(C+'audit-rate','broader',T('exploration'),'#lv5'),(C+'audit-rate','prerequisiteOf',C+'incentive-design','#duel'),(C+'contextual-bandit','hasLimitation',L+'synthetic-visits','#sum'),
  (AN+'cafe-regular','analogyOf',T('anomaly-detection'),'#lv1'),(AN+'umbrella','analogyOf',C+'cost-threshold','#lv3'),(AN+'skipped-restaurant','analogyOf',C+'one-sided-feedback','#lv5'),(C+'incentive-design','raises',Q+'more-actions','#outro'),
  (CL+'false-alarm-limits','supports',C+'base-rate','#field'),(CL+'cost-sets-threshold','supports',C+'cost-threshold','#field'),(CL+'apple-tasting','supports',C+'one-sided-feedback','#field'),(CL+'rl-picks-threshold','supports',C+'contextual-bandit','#field'),
  (T('anomaly-detection'),'assertedIn','lab:work/chandola2009anomaly','#field'),(T('anomaly-detection'),'assertedIn','lab:work/yang2024survey','#field'),(C+'contextual-bandit','assertedIn','lab:work/sutton2018reinforcement','#lv4')],
 [(Z+'rl2-q%d'%i,'%d단계 확인 퀴즈'%i,'#lv%d'%i,t) for i,t in enumerate([C+'anomaly-score',L+'accuracy-trap',C+'cost-threshold',C+'contextual-bandit',C+'one-sided-feedback'],1)],
 [(S+'rl2-t%d'%i,n,a,t) for i,(n,a,t) in enumerate([('하루 접속 1,000건 펼쳐 보기','#lv1',C+'anomaly-score'),('문지기 성적표','#lv2',C+'confusion-outcomes'),('경계선 저울','#lv3',C+'cost-threshold'),('문지기 키우기','#lv4',C+'contextual-bandit'),('평소가 바뀐 회사의 60일','#lv5',C+'audit-rate'),('문지기 설계실','#duel',C+'incentive-design')],1)],
 ['axelsson2000base','elkan2001foundations','helmbold2000apple'])

page('03_response','3부','문지기에게 행동을 맡기다 — 오늘의 행동이 내일을 바꾼다',
 ['lab:area/rl',T('reward'),T('q-learning'),C+'mdp'],
 ['kiely2023autonomous','bates2026beyond','kaelbling1998planning','wolk2022beyond','watkins1992q','sutton2018reinforcement'],
 [(T('reward'),'Topic','보상','Reward','#big',1,'행동 뒤에 받는 숫자. 플러스면 먹이, 마이너스면 페널티.'),
  (T('q-learning'),'Topic','Q-러닝','Q-learning','#lv2',2,'상태와 행동마다 앞으로 받을 점수의 예상을 기록표에 적고 고쳐 가는 방법.'),
  (C+'mdp','Concept','이어지는 결정(마르코프 결정 과정)','Markov decision process','#lv1',2,'상태, 행동, 점수, 다음 상태로 이어지는 결정 문제.'),
  (C+'state-transition','Concept','다음 상태','State transition','#lv1',1,'오늘의 상태와 행동에 따라 내일의 상태가 정해지는 일.'),
  (C+'myopic-policy','Concept','오늘만 보는 담당','Myopic policy','#lv1',1,'그날의 손해만 견주어 고르는 방식.'),
  (C+'discount-factor','Concept','할인율','Discount factor','#lv2',2,'하루 뒤의 점수에 곱하는 0과 1 사이의 값.'),
  (C+'value-iteration','Method','가치 반복','Value iteration','#field',3,'상태의 값을 더 바뀌지 않을 때까지 고쳐 정답을 계산하는 방법.'),
  (C+'reward-hacking','Concept','보상 해킹','Reward hacking','#lv3',2,'점수는 많이 받지만 바란 일은 하지 않는 행동.'),
  (C+'hero-bonus','Concept','사고가 있어야 받는 상','Perverse bonus','#lv3',2,'큰 사고를 해결할 때만 받아서 사고를 기다리게 만드는 상.'),
  (C+'partial-observability','Concept','가려진 상태','Partial observability','#lv4',2,'진짜 상태 대신 경보 같은 실마리만 보이는 상황.'),
  (C+'history-state','Method','지난 기록을 상태로 쓰기','History as state','#lv4',2,'최근 며칠의 경보를 기록표의 줄로 쓰는 방법.'),
  (C+'network-state','Concept','연결망의 상태','Joint network state','#lv5',2,'여러 컴퓨터의 형편을 한꺼번에 본 상태.'),
  (C+'incentive-design','Concept','인센티브 설계','Incentive design','#duel',2,'바라는 행동이 이득이 되도록 점수표를 짜는 일.'),
  (L+'long-learning','Limitation','먼 날의 점수는 배우는 데 오래 걸린다','Long horizons learn slowly','#lv2',2,'10,000일을 겪고도 200명 중 167명만 답을 찾았다.'),
  (L+'table-explosion','Limitation','컴퓨터가 늘면 표로 적을 수 없다','State space explosion','#lv5',2,'스무 대면 상태가 백만 가지를 넘는다.'),
  (L+'fixed-attacker','Limitation','상대가 정해진 확률로만 움직인다','Non-adaptive attacker','#sum',1,'담당을 보고 꾀를 내는 상대는 다루지 않았다.'),
  (AN+'dripping-tap','Analogy','물 새는 수도꼭지 비유','Dripping tap analogy','#lv1',1,'내버려 두면 어느 날 바닥이 젖는다.'),
  (AN+'dentist','Analogy','치과 미루기 비유','Dentist analogy','#lv2',1,'멀리 보는 사람만 오늘 예약한다.'),
  (AN+'rat-tail','Analogy','쥐꼬리 비유','Rat tail bounty analogy','#lv3',1,'쥐꼬리에 돈을 주면 쥐를 기르는 사람이 나온다.'),
  (AN+'cough','Analogy','사흘 기침 비유','Persistent cough analogy','#lv4',1,'이어지는 신호가 한 번의 신호보다 강하다.'),
  (CL+'cage-actions','Claim','방어 연습장에서 복구 행동에는 감점이 붙는다','Restore is penalised in CAGE','#field',2,None,'rl','explained',['kiely2023autonomous']),
  (CL+'sparse-aligned','Claim','목표에 맞고 자주 받는 단순한 점수가 더 믿을 만했다','Goal-aligned sparse rewards were more reliable','#field',3,None,'rl','explained',['bates2026beyond']),
  (CL+'pomdp-belief','Claim','실마리만 보일 때의 결정을 다루는 틀이 정리되었다','Planning under partial observability','#field',3,None,'rl','explained',['kaelbling1998planning']),
  (CL+'generalization-drop','Claim','배운 담당은 다른 연결망과 새 상대 앞에서 성적이 떨어졌다','Performance dropped off-distribution','#field',3,None,'rl','explained',['wolk2022beyond']),
  (Q+'adaptive-attacker','Question','상대가 우리를 보고 배운다면','What if the attacker learns','#outro',2,None)],
 [(C+'myopic-policy','contrastsWith',C+'mdp','#lv1'),(C+'state-transition','prerequisiteOf',C+'mdp','#lv1'),(C+'mdp','prerequisiteOf',C+'discount-factor','#lv2'),(C+'discount-factor','prerequisiteOf',T('q-learning'),'#lv2'),(T('q-learning'),'hasLimitation',L+'long-learning','#lv2'),(C+'mdp','prerequisiteOf',C+'value-iteration','#field'),(C+'value-iteration','contrastsWith',T('q-learning'),'#field'),
  (T('reward'),'prerequisiteOf',C+'hero-bonus','#lv3'),(C+'hero-bonus','broader',C+'reward-hacking','#lv3'),(C+'reward-hacking','prerequisiteOf',C+'incentive-design','#duel'),(C+'mdp','prerequisiteOf',C+'partial-observability','#lv4'),(C+'partial-observability','addressedBy',C+'history-state','#lv4'),(C+'mdp','prerequisiteOf',C+'network-state','#lv5'),(C+'network-state','hasLimitation',L+'table-explosion','#lv5'),(C+'network-state','hasLimitation',L+'fixed-attacker','#sum'),(C+'network-state','prerequisiteOf',C+'incentive-design','#duel'),
  (AN+'dripping-tap','analogyOf',C+'state-transition','#lv1'),(AN+'dentist','analogyOf',C+'discount-factor','#lv2'),(AN+'rat-tail','analogyOf',C+'hero-bonus','#lv3'),(AN+'cough','analogyOf',C+'history-state','#lv4'),(C+'incentive-design','raises',Q+'adaptive-attacker','#outro'),
  (CL+'cage-actions','supports',C+'network-state','#field'),(CL+'sparse-aligned','supports',C+'incentive-design','#field'),(CL+'pomdp-belief','supports',C+'partial-observability','#field'),(CL+'generalization-drop','supports',L+'fixed-attacker','#field'),
  (T('q-learning'),'assertedIn','lab:work/watkins1992q','#lv2'),(C+'mdp','assertedIn','lab:work/sutton2018reinforcement','#lv1')],
 [(Z+'rl3-q%d'%i,'%d단계 확인 퀴즈'%i,'#lv%d'%i,t) for i,t in enumerate([C+'state-transition',C+'discount-factor',C+'hero-bonus',C+'history-state',C+'network-state'],1)],
 [(S+'rl3-t%d'%i,n,a,t) for i,(n,a,t) in enumerate([('내가 맡은 서버의 30일','#lv1',C+'state-transition'),('할인율 조절기','#lv2',C+'discount-factor'),('상을 거는 점수표','#lv3',C+'hero-bonus'),('경보만 보고 일하는 담당','#lv4',C+'history-state'),('연결망 상황판','#lv5',C+'network-state'),('대응 담당 설계실','#duel',C+'incentive-design')],1)],
 ['bates2026beyond','kiely2023autonomous','kaelbling1998planning'])
