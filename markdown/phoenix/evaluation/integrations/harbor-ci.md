<!-- 원문: https://arize.com/docs/phoenix/evaluation/integrations/harbor-ci | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Harbor로 CI에서 에이전트 평가하기

풀 리퀘스트마다 태스크당 k번 시도로 Harbor 태스크를 실행하고, 모든 시도를 Phoenix에 기록하고, pass@1이나 pass@k로 CI를 실패시킵니다.

[Harbor](https://harborframework.com/)는 새 샌드박스에서 태스크에 대해 에이전트를 실행하고, 검증기는 에이전트가 남긴 결과를 채점합니다. Phoenix 플러그인은 각 에이전트 설정을 실험으로 기록하며, 모든 시도마다 실행과 트레이스가 하나씩 있습니다. 게이트 스크립트는 pass@1이나 pass@k가 임계값 아래로 떨어지면 CI 작업을 실패시킵니다.

Python 테스트 사례는 [pytest](pytest.md)를 참고하세요. TypeScript는 [Vitest와 Jest](vitest-jest.md)를 참고하세요. 여러 방식을 비교하려면 [CI에서 평가하기](overview.md)를 참고하세요. 모든 플러그인 설정은 [Harbor로 실험 실행하기](../../integrations/evaluation-integrations/harbor.md)를 참고하세요.

## 요구 사항

- Python 3.12~3.14
- `harbor` 추가 기능이 포함된 `arize-phoenix-client`. Harbor 0.21.0 이상을 설치합니다
- Phoenix 서버 15.0 이상
- Harbor를 실행하는 머신의 Docker 또는 클라우드 샌드박스 제공자

```bash
pip install "arize-phoenix-client[harbor]"
```

## 태스크 작성하기

태스크는 디렉터리입니다. 한 스위트의 태스크를 `agent-tasks/` 같은 하나의 디렉터리에 넣으세요. 플러그인은 그 이름을 따서 Phoenix 데이터셋의 이름을 지정합니다.

```text
agent-tasks/
└── fix-migration/
    ├── task.toml           # timeouts and resources
    ├── instruction.md      # what the agent must do
    ├── environment/
    │   └── Dockerfile      # the sandbox the agent starts in
    ├── solution/
    │   └── solve.sh        # a reference solution, used by the oracle agent
    └── tests/
        └── test.sh         # the verifier
```

검증기는 에이전트가 멈춘 뒤 샌드박스에서 실행됩니다. 테스트가 통과하면 `/logs/verifier/reward.txt`에 `1`을, 실패하면 `0`을 씁니다. 이 예제는 `Dockerfile`이 pytest를 설치한다고 가정합니다.

```bash title="agent-tasks/fix-migration/tests/test.sh"
#!/bin/bash
if python -m pytest /tests/test_migration.py; then
  echo 1 > /logs/verifier/reward.txt
else
  echo 0 > /logs/verifier/reward.txt
fi
```

pass@k를 위해 `reward`를 이진으로 유지하세요. 더 많은 점수를 기록하려면 대신 `/logs/verifier/reward.json`을 쓰세요(예: `{"reward": 1, "migration_applied": 1}`). 각 키는 Phoenix에서 평가가 되며, 게이트는 `reward`만 읽습니다. 태스크 형식은 [Harbor 문서](https://harborframework.com/docs/)를 참고하세요.

태스크를 신뢰하기 전에 결과를 아는 두 경우로 검증기를 확인하세요. `oracle` 에이전트는 `solution/`을 실행하며 `reward=1`을 받아야 합니다. `nop` 에이전트는 아무것도 하지 않으며 `reward=0`을 받아야 합니다.

```bash
harbor run -p agent-tasks -a oracle --plugin arize-phoenix --yes
harbor run -p agent-tasks -a nop --plugin arize-phoenix --yes
```

## 태스크 실행하기

작업 설정을 파일에 넣습니다. 이 작업은 `agent-tasks/`의 모든 태스크에 두 에이전트를 각각 3번씩 시도합니다.

```yaml title="harbor-job.yaml"
n_attempts: 3
n_concurrent_trials: 4
datasets:
  - path: agent-tasks
agents:
  - name: claude-code
    model_name: anthropic/claude-sonnet-4-5
  - name: codex
    model_name: openai/gpt-5-mini
```

Phoenix 대상과 에이전트의 모델 제공자 API 키를 설정합니다. 그런 다음 Phoenix 플러그인으로 작업을 실행합니다.

```bash
export PHOENIX_COLLECTOR_ENDPOINT=http://localhost:6006
export PHOENIX_API_KEY=<your-api-key>
export ANTHROPIC_API_KEY=<your-anthropic-key>
export OPENAI_API_KEY=<your-openai-key>
harbor run -c harbor-job.yaml --job-name local-check --plugin arize-phoenix --yes
```

Harbor는 작업을 `jobs/local-check/`에 씁니다. Phoenix에는 에이전트마다 실험이 하나씩 생기고, 각 태스크는 3번 반복됩니다. 새 `--job-name`은 새 작업을 시작합니다. 이름이 같은 작업이 있으면 Harbor가 그 작업을 재개합니다.

태스크가 4개이면 작업은 에이전트마다 12번 시도합니다. 타임아웃은 보상 0을 받으며, Phoenix는 오류와 `infra_ok=0`도 기록합니다. pass@1과 pass@k가 이 시도를 채점하는 방식은 [CI에서 평가하기](overview.md#test-agents-with-harbor)를 참고하세요.

## pass@1과 pass@k에 게이트 두기

`harbor run`은 시도가 테스트에 실패해도 코드 0으로 종료되므로 CI 작업에 게이트가 필요합니다. 이 스크립트는 Harbor가 작업 디렉터리에 저장하는 시도 결과를 읽습니다. 각 에이전트 설정의 pass@1과 pass@k를 계산하며, 여기서 k는 태스크당 시도 횟수입니다. 값이 임계값보다 낮으면 코드 1로 종료됩니다.

```python title="scripts/check_harbor_job.py"
"""Fail the CI job when a Harbor job misses its pass@1 or pass@k threshold."""

import argparse
import json
import sys
from collections import defaultdict
from pathlib import Path

parser = argparse.ArgumentParser()
parser.add_argument("job_dir", type=Path)
parser.add_argument("--min-pass-at-1", type=float, default=0.0)
parser.add_argument("--min-pass-at-k", type=float, default=0.0)
args = parser.parse_args()

# For each agent configuration and task: 1 for each trial with reward 1, otherwise 0.
outcomes = defaultdict(lambda: defaultdict(list))
for result_path in args.job_dir.glob("*/result.json"):
    trial = json.loads(result_path.read_text())
    agent = trial["agent_info"]
    model = (agent.get("model_info") or {}).get("name")
    rewards = (trial.get("verifier_result") or {}).get("rewards") or {}
    outcomes[f"{agent['name']} {model}"][trial["task_name"]].append(int(rewards.get("reward") == 1))

if not outcomes:
    sys.exit(f"No trial results in {args.job_dir}")

failed = False
for agent_config, tasks in sorted(outcomes.items()):
    num_trials = sum(len(trials) for trials in tasks.values())
    k = min(len(trials) for trials in tasks.values())
    pass_at_1 = sum(sum(trials) for trials in tasks.values()) / num_trials
    pass_at_k = sum(any(trials) for trials in tasks.values()) / len(tasks)
    passed = pass_at_1 >= args.min_pass_at_1 and pass_at_k >= args.min_pass_at_k
    failed |= not passed
    print(f"{'PASS' if passed else 'FAIL'} {agent_config}: pass@1 {pass_at_1:.2f}, pass@{k} {pass_at_k:.2f}")

sys.exit(1 if failed else 0)
```

```bash
python scripts/check_harbor_job.py jobs/local-check --min-pass-at-1 0.6 --min-pass-at-k 0.75
```

다이어그램에 있는 작업의 출력은 다음과 같습니다.

```text
PASS claude-code claude-sonnet-4-5: pass@1 0.67, pass@3 0.75
FAIL codex gpt-5-mini: pass@1 0.50, pass@3 1.00
```

실패의 비용을 바탕으로 임계값을 선택하세요. 에이전트가 계속 통과해야 하는 태스크에는 높은 pass@1 임계값을 사용하세요. 아직 개선 중인 더 어려운 태스크에는 pass@k를 사용하거나 임계값을 두지 마세요. Harbor의 자체 작업 요약은 검증기가 이진 보상 키를 정확히 하나만 쓸 때에만 Pass@k 열을 표시합니다. 이 스크립트는 검증기가 더 많은 키를 쓸 때에도 동작합니다.

## CI에서 실행하기

GitHub에서 호스팅하는 Ubuntu 러너에는 Docker가 있으므로 Harbor가 러너에서 샌드박스를 빌드할 수 있습니다. Phoenix 엔드포인트, Phoenix API 키, 모델 제공자 키를 [저장소 비밀](https://docs.github.com/en/actions/security-for-github-actions/security-guides/using-secrets-in-github-actions)로 저장하세요.

```yaml title=".github/workflows/agent-evals.yml"
name: agent-evals
on: pull_request

jobs:
  harbor:
    runs-on: ubuntu-latest
    env:
      HARBOR_JOB: ci-${{ github.run_id }}-${{ github.run_attempt }}
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: "3.12"
      - run: pip install "arize-phoenix-client[harbor]"
      - run: harbor run -c harbor-job.yaml --job-name "$HARBOR_JOB" --plugin arize-phoenix --yes
        env:
          PHOENIX_COLLECTOR_ENDPOINT: ${{ secrets.PHOENIX_COLLECTOR_ENDPOINT }}
          PHOENIX_API_KEY: ${{ secrets.PHOENIX_API_KEY }}
          ANTHROPIC_API_KEY: ${{ secrets.ANTHROPIC_API_KEY }}
          OPENAI_API_KEY: ${{ secrets.OPENAI_API_KEY }}
      - run: python scripts/check_harbor_job.py "jobs/$HARBOR_JOB" --min-pass-at-1 0.6 --min-pass-at-k 0.75
```

작업 이름에 워크플로 실행 ID가 포함되므로 각 CI 실행은 새 Harbor 작업이자 Phoenix의 새 실험 집합입니다.

!!! warning

    플러그인을 사용하면 Phoenix 기록이 Harbor 작업의 일부가 됩니다. 작업을 시작할 때 Phoenix에 연결할 수 없으면 어떤 시도도 실행되기 전에 작업이 중지되고 CI 작업이 실패합니다. 러너가 엔드포인트에 접근할 수 있어야 합니다. 러너에서 `localhost`는 러너 자신입니다.

## Phoenix의 결과

**Datasets & Experiments**를 열고 `agent-tasks` 데이터셋, **Experiments** 탭을 차례로 엽니다. 각 CI 실행은 에이전트 설정마다 실험을 하나씩 추가합니다. 기본 실험 이름은 `{job.name} · {agent.name} · {agent.model}`입니다.

- 보상이 0 또는 1이면 실험의 평균 `reward`가 pass@1입니다.
- 각 태스크에 3번의 반복이 표시되므로 어떤 시도가 실패했는지 볼 수 있습니다.
- `infra_ok=0`은 타임아웃이나 샌드박스 실패 같은 오류가 있는 시도를 표시합니다. 보상을 읽기 전에 먼저 읽으세요.
- 각 실행은 트레이스로 연결됩니다. 트레이스를 열어 보상으로 이어진 모델 호출과 도구 호출을 확인하세요.

두 커밋을 비교하려면 두 CI 실행의 실험을 선택하세요. 플러그인이 Harbor 객체를 Phoenix 기록에 매핑하는 방식은 [Harbor 데이터가 Phoenix에 매핑되는 방식](../../integrations/evaluation-integrations/harbor.md#how-harbor-data-maps-to-phoenix)을 참고하세요.

## 다음 단계

- [Harbor로 실험 실행하기](../../integrations/evaluation-integrations/harbor.md): 플러그인 설정, 트레이스 모드, 점수 세부 정보를 다룹니다.
- [Harbor로 샌드박스에서 실행 가능한 에이전트 테스트하기](https://arize.com/docs/phoenix/learn/harbor-agent-tests): 실제 구매 태스크를 사용하는 단계별 학습입니다.
- [pytest로 CI에서 평가하기](pytest.md): Python 테스트 사례를 실험으로 기록합니다.
- [Vitest와 Jest로 CI에서 평가하기](vitest-jest.md): TypeScript 테스트 사례를 실험으로 기록합니다.
