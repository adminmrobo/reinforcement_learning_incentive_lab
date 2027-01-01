#!/bin/bash
# 빌드 → 지식 색인 조립 → 점검. RS = ai-lab-retrofit 스킬 폴더
set -e
cd "$(dirname "$0")"; R=..; O=/tmp/rlbuild; mkdir -p $O
python3 gen_kg.py
python3 build.py src/index.html $R/index.html
python3 build.py src/practice.html $R/practice.html
for o in 01:01_delivery_robot 01b:01b_magok_station 01c:01c_honey_box 02:02_gatekeeper 03:03_response 04:04_opponent 05:05_deployment; do s=${o%%:*}; n=${o##*:}
python3 build.py src/$s.html $O/$n.html
python3 "$RS/tools/retrofit.py" $O/$n.html --kg $R/kg/$n/kg.json --refs $R/kg/$n/refs.json --meta $R/kg/$n/meta.json --backbone "$RS/data/backbone_ai.json" -o $R/$n.html >/dev/null
python3 "$RS/tools/check.py" $O/$n.html $R/$n.html --backbone "$RS/data/backbone_ai.json" --registry "$RS/data/KG_00_registry.json" --report $R/kg/$n/check_report.md | tail -5 || true
python3 - $R/$n.html $R/kg/$n/check_report.md <<'PY'
import sys
for p in sys.argv[1:]:
    s=open(p).read()
    for a,b in [('사다리 경로','개념 순서 경로'),('사다리 사슬','개념 순서 사슬'),('// 칸 수 계산','// 항목 수 계산'),('(빈칸으로 둠)','(공란으로 둠)'),('loc 칸이','loc 항목이')]: s=s.replace(a,b)
    open(p,'w').write(s)
PY
done
