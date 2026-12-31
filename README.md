# 인센티브 강화학습 연구실 — 지시하지 않고 가르치기

할 일을 하나하나 적어 주는 대신 **무엇에 점수를 줄지**를 정해 기계를 가르치는 강화학습 해설 시리즈입니다. 배달 로봇에서 시작해 이상 탐지와 해킹 방어 에이전트로 이어집니다.

- **바로 보기 (GitHub Pages):** https://adminmrobo.github.io/reinforcement_learning_incentive_lab/
- 글 · 안상선 ((주)M-Robo 대표) · 2027-01-01 · v1.0 · [저자 소개](https://adminmrobo.github.io/who_am_i/who_am_i.html)

## 차례

| 편 | 페이지 | 핵심 질문 | 상태 |
|---|---|---|---|
| 1부 | [배달 로봇에게 먹이를 주는 법](01_delivery_robot.html) | 길을 알려 주지 않고 점수만 주면 무엇을 배울까? | 공개 |
| 2부 | 이상한 접속을 알아보는 문지기 | 전부 막는 문지기는 좋은 문지기일까? | 준비 중 |
| 3부 | 문지기에게 행동을 맡기다 | 지켜보기·차단·복구 중 무엇을 고를까? | 준비 중 |
| 4부 | 상대가 배우기 시작하면 | 공격자가 방어 방식을 보고 움직인다면? | 준비 중 |
| 5부 | 방어 에이전트를 현장에 두려면 | 승인·권한·기록·평가를 어떻게 둘까? | 준비 중 |

## 1부에서 확인하는 것

학습률 0.5, 할인율 0.9, 탐험 비율 0.3으로 로봇 200대를 1,000번씩 학습시킨 결과입니다. 페이지 안에서 같은 값이 다시 계산됩니다.

| 점수표 | 배달 완료 | 웅덩이를 지남 |
|---|---|---|
| 도착 +1 | 100% | 99% |
| 도착 +1, 웅덩이 −0.1 | 100% | 80% |
| 도착 +1, 웅덩이 −0.3 | 100% | 3% |
| 도착 +1, 가까워질 때마다 +0.3 | **0%** | 100% |
| 도착 +1, 웅덩이 −0.5, 가까워짐 +0.3, 멀어짐 −0.3 | 100% | 100% |
| 도착 +1, 웅덩이 −0.5, 한 걸음 −0.04 | 100% | 0% |

## 저장소 구조

```
index.html               시리즈 차례
01_delivery_robot.html   1부 (단일 파일, 실험 도구 8개)
kg/01_delivery_robot/    지식 색인 원본과 점검 보고서
assets/img/              표지·공유 미리보기·썸네일
docs/REVIEW.md           검토 기록
_build/                  페이지 원본과 빌드·검사 스크립트
```

## 다시 만들기

```
cd _build
python3 sprites.py <fruitfly-lab-expressions/images>
RS=<ai-lab-retrofit 폴더> bash finalize.sh
node experiments.js                 # 본문 숫자 계산
python3 test_pages.py <chrome 경로>  # 화면·숫자 점검
```

- `rl.js` 배달 동네와 Q-러닝 엔진, `town.js` 동네 그림판. 페이지와 `experiments.js`가 같은 엔진을 씁니다.
- 외부 요청은 웹 글꼴뿐이고 브라우저 저장소를 쓰지 않습니다.

캐릭터 그림은 [fruitfly-lab-expressions](https://github.com/adminmrobo/fruitfly-lab-expressions)에서 가져왔으며, 저작권자의 허락 없이 사용할 수 없습니다.
