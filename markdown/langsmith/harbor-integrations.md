<!-- 원문: https://docs.langchain.com/langsmith/harbor-integrations | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# Harbor 통합

Harbor를 사용해 LangSmith에서 평가, Deep Agents, 샌드박스를 실행합니다.

LangSmith에서 [Harbor](https://harborframework.com/docs)를 실행 계층으로 사용해 에이전트 평가를 한곳에서 실행하고, 추적하고, 비교하고, 비용을 산정하세요. Harbor는 [Terminal-Bench](https://www.tbench.ai)의 제작자들이 만든, 샌드박스 환경에서 에이전트와 언어 모델을 평가하고 최적화하는 프레임워크입니다. 각 시행(trial)을 격리된 컨테이너에서 실행하므로 여러 환경에서 평가와 롤아웃을 한 번에 병렬화할 수 있습니다.

LangSmith는 세 지점에서 Harbor와 통합됩니다.

- **LangSmith 평가**: `--plugin langsmith`로 모든 Harbor 작업을 LangSmith에 실험으로 기록합니다.
- **Deep Agents**: `--agent langgraph`로 LangGraph 또는 Deep Agents로 만든 에이전트를 Harbor에서 실행합니다.
- **샌드박스**: `--env langsmith`로 각 Harbor 시행을 LangSmith 샌드박스에서 실행합니다.

이 페이지는 LangSmith 전용 Harbor 플래그를 다룹니다. 전체 CLI는 `harbor run --help`를 실행하거나 [Harbor 문서](https://harborframework.com/docs)를 참고하세요.

!!! tip

    [`langchain-eval-engineering`](https://github.com/langchain-ai/langchain-skills/tree/main/skills/langchain-eval-engineering) 스킬은 코딩 에이전트가 Harbor 태스크, 환경, 검증기를 설계하도록 돕습니다. 설치하려면 [LangSmith 스킬](skills.md)을 참고하세요.

## 사전 준비

- [LangSmith 계정](https://smith.langchain.com)과 [API 키](create-account-api-key.md).
- `pip`가 있는 Python 3.12 이상.
- `ANTHROPIC_API_KEY`처럼 에이전트가 호출하는 모델의 제공자 API 키.

### 설치

`langsmith` extra와 함께 Harbor를 설치합니다. 이 extra에는 LangSmith 플러그인, 환경, 에이전트가 사용하는 `harbor-langsmith` 패키지가 포함되어 있습니다.

```bash
pip install "harbor[langsmith]"
```

### 인증

Harbor는 LangSmith 자격 증명으로 인증합니다. API 키와 그 키가 속한 엔드포인트를 설정하세요.

```bash
export LANGSMITH_API_KEY="<LANGSMITH_API_KEY>"
export LANGSMITH_ENDPOINT="<LANGSMITH_ENDPOINT>"
```

`LANGSMITH_ENDPOINT`의 기본값은 `https://api.smith.langchain.com`(GCP US)입니다. [BYOC](https://docs.langchain.com/langsmith/byoc)에서는 데이터 플레인 URL로, [셀프 호스팅](https://docs.langchain.com/langsmith/self-hosted)에서는 인스턴스 URL로, 다른 Cloud 리전에서는 [해당 리전의 API URL](create-account-api-key.md#configure-the-sdk)로 설정하세요.

또는 키를 내보내는 대신 [LangSmith SDK 프로필](profile-configuration.md)을 선택합니다.

```bash
export LANGSMITH_PROFILE=prod
```

## 빠른 시작

Harbor 작업을 LangSmith에 실험으로 기록합니다.

```bash
harbor run -d "terminal-bench@2.0" \
  --agent <agent> \
  --model <provider:model> \
  --plugin langsmith
```

`<agent>`를 Harbor 에이전트로, `<provider:model>`을 설치된 `langchain-*` 제공자가 해석할 수 있는 `provider:model` 형식의 모델(예: `anthropic:claude-opus-4-8`)로 바꾸세요. 사용할 수 있는 에이전트를 나열하려면 `harbor run --help`를 실행하고, 전체 `langgraph` 실행은 [Deep Agents](#deep-agents)를 참고하세요.

[Datasets & Experiments](manage-datasets.md)를 열고 `terminal-bench@2.0`처럼 Harbor가 동기화한 데이터셋을 선택한 다음, Experiments 탭을 열어 실행을 확인하세요.

## LangSmith 평가

LangSmith 플러그인은 모든 Harbor 작업을 LangSmith에 기록하므로 Datasets & Experiments에서 결과를 보고 비교할 수 있습니다. 플러그인은 Deep Agents뿐 아니라 모든 Harbor 에이전트에서 동작합니다. `--plugin langsmith`로 활성화하세요. [빠른 시작](#quickstart)은 기본 호출을 보여 주며, 이 절에서는 플러그인이 기록하는 내용과 구성 방법을 다룹니다.

실험과 함께 전체 에이전트 트레이스를 캡처하려면 LangSmith로 추적하는 에이전트를 선택하세요. 에이전트가 LangSmith로 추적하지 않아도 플러그인은 에이전트 트레이스 없이 결과와 피드백이 포함된 데이터셋과 실험을 만듭니다.

모호함을 없애야 할 때는 짧은 플러그인 이름 대신 전체 임포트 경로를 전달하세요.

```bash
harbor run ... --plugin harbor_langsmith:LangSmithPlugin
```

플러그인에는 `LANGSMITH_API_KEY`가 필요합니다.

### 플러그인이 기록하는 내용 보기

작업이 실행되는 동안 플러그인은 API를 통해 LangSmith에 다음을 씁니다.

- **데이터셋**: 작업에서 참조 데이터셋을 동기화합니다. 기본 이름은 `terminal-bench@2.0`처럼 데이터셋이나 태스크에서 가져옵니다. 각 태스크는 태스크 이름, 지시문, 태스크 ID를 입력으로 하는 예제가 됩니다.
- **실험**: 작업마다 이름이 `<name>-<job-id-prefix>`인 실험을 하나 만들고 참조 데이터셋에 연결합니다.
- **실행**: 시행마다 태스크 이름, 지시문, 에이전트, 모델을 입력으로 하는 루트 실행과, 환경, 에이전트, 검증 단계의 자식 실행을 만듭니다.
- **피드백**: `reward`처럼 검증기 보상 키마다 피드백 점수를 하나씩 첨부하고, 시행에서 예외가 발생하면 `harbor_error` 피드백을 첨부합니다.
- **출력**: 각 시행 실행의 토큰 수를 `tokens`(`input`, `cache`, `output`)에, 실행 비용을 `cost_usd`에 기록합니다.

### LangSmith에서 결과 보기

LangSmith에서 [Datasets & Experiments](manage-datasets.md)를 열고 `terminal-bench@2.0`처럼 플러그인이 동기화한 데이터셋을 선택한 다음 Experiments 탭을 여세요. 각 Harbor 작업은 실험으로 나타나며, `reward` 및 `harbor_error` 피드백, 각 실행에 기록된 토큰 수와 비용, 지연 시간으로 [실험을 비교](analyze-an-experiment.md)할 수 있습니다.

### 에이전트의 파일 변경 사항 보기

LangSmith 플러그인을 사용하는 작업에 `--record`를 추가하면 에이전트 실행 전후로 각 시행의 작업 공간에 있는 파일도 캡처합니다. 플러그인은 두 스냅샷을 시행 실행에 첨부하므로, 컨테이너를 열지 않고도 에이전트가 추가, 편집, 삭제한 파일을 볼 수 있습니다. 시행 실행을 열고 **Environment** 섹션을 펼쳐 변경된 파일과 차이를 살펴보세요.

```bash
harbor run ... --plugin langsmith --record
```

### 플러그인 입력 구성하기

플러그인은 각 입력을 먼저 생성자 키워드 인수에서 읽고, 없으면 환경 변수를 사용합니다. 환경 변수로 입력을 설정하세요.

- **`HARBOR_LANGSMITH_DATASET`**: 데이터셋 이름. 기본값은 작업에서 도출한 이름입니다.
- **`HARBOR_LANGSMITH_EXPERIMENT`**: 실험의 기본 이름. 기본값은 작업 이름입니다.
- **`LANGSMITH_ENDPOINT`**: LangSmith API 엔드포인트. 기본값은 `https://api.smith.langchain.com`입니다.
- **`LANGSMITH_WORKSPACE_ID`**: 대상 워크스페이스.
- **`HARBOR_LANGSMITH_SYNC_DATASET`**: 데이터셋과 예제 동기화를 비활성화하려면 `false`로 설정하세요.
- **`HARBOR_LANGSMITH_FAIL_FAST`**: LangSmith API 오류 시 작업을 계속하는 대신 예외를 발생시키려면 `true`로 설정하세요.

또는 명령줄에서 `--pk`로, 작업 구성 파일에서는 `kwargs:` 아래에 같은 입력을 플러그인 kwargs로 설정하세요. kwargs는 생성자 옵션인 `dataset_name`, `experiment_name`, `endpoint`, `api_key`, `workspace_id`, `sync_dataset`, `fail_fast`와 같습니다.

## Deep Agents

Harbor는 `LANGSMITH_PROJECT`를 샌드박스로 전달하지만 [에이전트 주소 지정](log-traces-to-agent.md) 변수는 전달하지 않습니다. 독립적인 트레이스를 [에이전트](create-an-agent.md)로 보내려면 `LANGSMITH_PROJECT`를 에이전트 환경의 [`tracer_session_name`](create-an-agent.md#use-an-environment-project)으로 설정하세요. 데이터셋에 연결된 실험은 위의 평가 흐름을 사용합니다.

`langgraph` 통합은 LangGraph 코드나 Deep Agents 코드를 Harbor에서 실행합니다. `--agent langgraph`로 선택하세요. Harbor는 시행마다 프로젝트를 샌드박스에 준비하고, 의존성을 설치하고, 컨테이너 안에서 그래프를 실행합니다.

LangSmith 자격 증명과 모델 자격 증명을 설정한 다음 Harbor를 실행하세요. `harbor run`은 `harbor job start`의 별칭이며, 작업을 만들고 환경을 띄우고 LangGraph 에이전트를 실행합니다.

```bash
export LANGSMITH_PROFILE=prod
export LANGSMITH_TRACING=true
export LANGSMITH_PROJECT=<environment-tracer-session-name>
export FIREWORKS_API_KEY="<FIREWORKS_API_KEY>"

harbor run \
  -t hello-world/hello-world \
  --agent langgraph \
  --model fireworks:accounts/fireworks/models/glm-5p2 \
  --ak project_path=./deep-agent \
  --ak graph=deep_agent
```

### 평가 대상 선택하기

태스크는 고정된 구조를 가진 디렉터리 하나입니다. 구성을 위한 `task.toml`, 프롬프트를 위한 `instruction.md`, 샌드박스를 빌드할 Dockerfile이 있는 `environment/`, 보상을 쓰는 검증기가 있는 `tests/`로 이루어집니다. 데이터셋은 이런 태스크 디렉터리가 여러 개 모인 것입니다.

태스크나 데이터셋은 로컬이나 원격에 있을 수 있습니다. Harbor가 자체 태스크 디렉터리 폴더를 가리키게 하거나 Harbor의 레지스트리에서 가져오세요.

작업이 대상으로 실행할 태스크는 세 가지 입력으로 선택합니다.

- **`-t org/name[@ref]`**: 레지스트리의 단일 태스크. 원격 태스크는 레지스트리 조회로 가져온 다음 고정된 커밋에서 `~/.cache/harbor/tasks`로 복제됩니다.
- **`-d name@version`**: 여러 태스크로 이루어진 전체 벤치마크 데이터셋. 각 태스크는 레지스트리에서 해석되어 캐시로 복제됩니다.
- **`-p <dir>`**: 태스크 하나 또는 여러 태스크가 있는 루트 폴더의 로컬 경로. 로컬 경로는 다운로드나 캐시 복사 없이 그 자리에서 읽습니다.

`-i`와 `-x`(glob 포함 및 제외)로 선택한 태스크를 필터링하고 `-l`로 개수를 제한하세요.

태스크 디렉터리의 구조는 다음과 같습니다.

```text
hello-world/
├── task.toml         # timeouts, CPU, and memory
├── instruction.md    # the prompt given to the agent
├── environment/
│   └── Dockerfile    # image the sandbox is built from
├── tests/
│   ├── test.sh       # writes the reward to /logs/verifier/reward.txt
│   └── test_state.py # the assertions
└── solution/         # optional, used only by the oracle agent
```

데이터셋은 태스크 디렉터리의 디렉터리입니다.

```text
terminal-bench/
├── hello-world/      # each subdirectory is a full task
├── fix-bug/          # (task.toml + instruction.md + environment/ + tests/)
└── parse-csv/
```

### 에이전트 구성하기

`--ak`로 에이전트 kwargs를 전달합니다.

- **`--agent langgraph`**: LangGraph 에이전트를 선택합니다.
- **`--model <provider:model>`**: 실행할 모델. 기본값이 없으므로 필수입니다. 에이전트는 [init_chat_model](https://reference.langchain.com/python/langchain/chat_models/base/init_chat_model)로 모델을 해석하므로, `anthropic:claude-opus-4-8`처럼 설치된 `langchain-*` 제공자가 해석할 수 있는 `provider:model` 형식이어야 합니다. `provider/model` 값은 `provider:model`로 정규화됩니다. 모델은 `configurable['model']`이나 `HARBOR_MODEL` 환경 변수에서 가져오며, 해석할 수 없거나 값이 없으면 `ValueError`가 발생합니다.
- **`--ak project_path=<dir>`**: `langgraph.json`이 있는 로컬 디렉터리.
- **`--ak graph=<name>`**: `langgraph.json`에서 실행할 그래프.
- **`--ak config=<file>`**: `project_path` 안에서 그래프를 선언하는 구성 파일 이름. 기본값은 `langgraph.json`입니다.
- **`--ak configurable='{...}'`**: `config["configurable"]`에 전달되어 호출 시점에 그래프가 읽는 LangGraph 실행별 구성. 자주 쓰는 키는 `model`, `model_kwargs`, `cwd`입니다.
- **`--ak model_kwargs='{...}'`**: `configurable`에 중첩된 `model_kwargs` 키의 축약형. 예: `{"temperature": 0, "max_tokens": 8000}`.
- **`--ak dependency_overrides='[...]'`**: 에이전트 가상 환경에 설치할 pip 패키지. 이 목록은 `langgraph.json`에 선언된 의존성을 대체하므로 프로젝트를 편집하지 않고도 버전을 고정하거나 바꿀 수 있습니다. 예: `'["deepagents==0.6.10"]'`.

### langgraph.json이 에이전트와 의존성을 가리키게 하기

에이전트는 `project_path`의 `langgraph.json` 파일에서 그래프를 로드합니다. 이 파일은 그래프 진입점과, Harbor가 샌드박스 가상 환경에 설치하는 pip 의존성을 선언합니다.

```json
{
  "dependencies": [
    "deepagents>=0.6.10,<0.7.0",
    "langchain-anthropic>=1.4.6,<1.5.0",
    "langchain-openai>=1.3.0,<1.4.0"
  ],
  "graphs": {
    "deep_agent": "./agent.py:make_graph",
    "research_agent": "./agent.py:make_research_graph"
  }
}
```

프로젝트는 `--ak graph`로 선택하는 두 그래프를 노출합니다. 둘 다 [create_deep_agent](https://reference.langchain.com/python/deepagents/graph/create_deep_agent)로 Deep Agent를 만들며 입력만 다릅니다.

- **`deep_agent`**는 모델만으로 만든 Deep Agent인 `make_graph`로 해석됩니다.
- **`research_agent`**는 리서치 시스템 프롬프트가 있는 같은 Deep Agent인 `make_research_graph`로 해석됩니다.

각 그래프는 `--model`의 모델(`configurable.model`에서 읽음)을 `create_deep_agent`에 전달하고, 이 함수가 `init_chat_model()`로 해석합니다.

```python
from deepagents import create_deep_agent

def make_graph(config):
    return create_deep_agent(model=config["configurable"]["model"])

def make_research_graph(config):
    return create_deep_agent(
        model=config["configurable"]["model"],
        system_prompt="You are a research assistant.",
    )
```

`configurable.model`을 읽는 팩토리 함수는 그래프를 특정 모델에 종속되지 않게 하지만, 항상 같은 모델을 실행해야 한다면 그래프에 모델을 하드코딩할 수도 있습니다. 고정된 모델을 사용하려면 `langgraph.json`이 팩토리 대신 컴파일된 그래프를 가리키게 하세요.

```python
from deepagents import create_deep_agent

graph = create_deep_agent(model="fireworks:accounts/fireworks/models/glm-5p2")
```

### 샌드박스 안에서 에이전트 실행하기

Harbor는 전체 에이전트를 시행 컨테이너 안에서 실행합니다.

??? note "단일 시행 수명 주기"

    1. **파싱과 준비**: `harbor run`이 플래그를 파싱해 작업 구성으로 만듭니다. 시행이 실행되기 전에 작업 팩토리가 태스크를 해석하고 캐시하고, 환경 리소스 제한을 검증하고, 지표를 해석합니다. 캐싱은 원격 태스크에만 적용되므로 `-p` 로컬 태스크는 그 자리에서 읽습니다.
    2. **팬아웃**: Harbor는 `n_attempts × tasks × agents`로 시행 목록을 만든 다음, `-r` 재시도와 함께 `-n` 제한까지 시행을 동시에 실행합니다. 병렬 처리는 시행 단위이므로 서로 다른 태스크, 에이전트, 시도가 각자의 샌드박스에서 함께 실행됩니다.
    3. **시행 만들기**: 시행은 캐시된 태스크를 로드하고, `project_path`, `graph`, `model`로 LangGraph 에이전트를 만들고, 환경을 시작하지 않은 채 구성합니다.
    4. **환경 시작하기**: 환경이 시작되고 컨테이너를 띄웁니다. Docker 환경에서는 이미지를 빌드하거나 재사용하고 컨테이너를 실행합니다.
    5. **에이전트 설치하기**: Harbor는 컨테이너에 가상 환경을 만들고, `project_path`를 업로드하고, 컨테이너 안에서 `langgraph.json` 의존성을 pip로 설치합니다.
    6. **실행과 검증**: Harbor는 LangGraph 러너를 통해 컨테이너 안에서 그래프를 실행한 다음, `/logs/verifier/reward.txt`에 보상을 쓰는 `tests/test.sh`를 실행합니다.
    7. **마무리**: Harbor는 컨테이너를 중지하고 삭제한 뒤 시행 결과를 씁니다. 작업은 모든 시행 결과를 하나의 작업 결과로 집계합니다.

Deep Agents 구축에 대한 자세한 내용은 [Deep Agents 문서](https://docs.langchain.com/oss/python/deepagents/overview)를 참고하세요.

## 샌드박스

`langsmith` Harbor 환경은 각 시행을 LangSmith 샌드박스에서 실행합니다. 다른 샌드박스 제공자와 마찬가지로 LangSmith 인프라에서 Harbor 작업을 실행하려면 `--env langsmith`로 선택하세요. 시행마다 자체 샌드박스가 있으며 Harbor는 시행이 끝나면 이를 삭제합니다.

### 평가 실행하기

`--env langsmith`로 LangSmith 환경을 선택해 Harbor 작업을 실행합니다.

```bash
harbor run -d "<org/name>" \
  --model "<model>" \
  --agent "<agent>" \
  --env langsmith \
  -n "<n-parallel-trials>"
```

Harbor는 시행마다 LangSmith 샌드박스를 하나씩 만들고 그 안에서 에이전트와 검증기를 실행합니다.

### 샌드박스 환경 구성하기

LangSmith 환경은 파일 시스템 스냅샷에서 각 샌드박스를 부팅합니다. Harbor 태스크에서 다음 중 하나를 제공하세요.

- **미리 빌드된 이미지**: `task.toml`에 `[environment].docker_image`를 설정합니다. Harbor는 그 이미지의 스냅샷을 재사용하거나 만듭니다.
- **기존 스냅샷**: 이미 만든 [스냅샷](sandbox-snapshots.md)에서 부팅하려면 `environment.kwargs.snapshot_name`을 전달합니다.
- **Dockerfile**: `environment/Dockerfile`을 포함합니다. Harbor는 태스크의 `environment/` 디렉터리를 빌드 컨텍스트로 사용해 [Dockerfile로 빌드하는 흐름](sandbox-snapshots.md#build-a-snapshot-from-a-dockerfile)으로 스냅샷을 빌드합니다.

명령줄에서 `--ek`로 전달하는 환경 kwargs로 샌드박스 수명 주기를 조정합니다.

```bash
harbor run -d "<org/name>" \
  --model "<model>" \
  --agent "<agent>" \
  --env langsmith \
  -n "<n-parallel-trials>" \
  --ek idle_ttl_seconds=0 \
  --ek delete_after_stop_seconds=7200
```

- **`idle_ttl_seconds`**: 이 시간(초)이 지나면 유휴 샌드박스를 중지합니다. 유휴 타임아웃을 비활성화하려면 `0`으로 설정하세요.
- **`delete_after_stop_seconds`**: 이 시간(초)이 지나면 중지된 샌드박스를 삭제합니다.

## 문제 해결

- **작업이 인증 오류로 시작되지 않음**: `LANGSMITH_API_KEY`가 설정되어 있는지, 또는 `LANGSMITH_PROFILE`이 구성된 프로필을 가리키는지 확인하세요.
- **에이전트가 모델에 대해 `ValueError`를 발생시킴**: `--model`을 `provider:model` 형식으로 전달하고, `init_chat_model()`이 해석할 수 있도록 해당하는 `langchain-*` 제공자 패키지를 설치하세요.

## 함께 보기

- [LangSmith Managed Agents 평가하기](https://docs.langchain.com/langsmith/python/managed-agents-evals)
- [Deep Agents 문서](https://docs.langchain.com/oss/python/deepagents/overview)
- [Datasets & Experiments](manage-datasets.md)
- [실험 분석하기](analyze-an-experiment.md)
- [샌드박스 스냅샷](sandbox-snapshots.md)
- [Harbor 문서](https://harborframework.com/docs)
