<!-- 원문: https://arize.com/docs/phoenix/tracing/how-to-tracing/importing-and-exporting-traces/importing-atif-trajectories | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# ATIF 궤적 가져오기

저장된 ATIF 에이전트 궤적을 Phoenix 트레이스로 변환합니다.

[ATIF(Agent Trajectory Interchange Format)](https://www.harborframework.com/docs/agents/trajectory-format)는 에이전트 실행 트레이스를 기록하기 위한 개방형 스키마입니다. **Claude Code**, **OpenHands**, **Gemini CLI**, **Codex** 같은 에이전트 프레임워크는 코딩 에이전트 평가용 벤치마크 하네스인 [Harbor](https://www.harborframework.com/docs)를 통해 ATIF를 내보냅니다.

`phoenix-client` 패키지에는 ATIF v1.0부터 v1.7까지의 궤적 JSON을 OpenTelemetry 호환 스팬 트리로 변환해 Phoenix에 업로드하는 유틸리티가 포함되어 있으므로, Phoenix의 추적 UI로 에이전트 실행을 시각화하고 평가할 수 있습니다. 이 유틸리티는 트레이스만 업로드합니다. Harbor 플러그인은 실험 실행도 기록하고 트레이스에 연결합니다.

### 빠른 시작

```python
import json
from phoenix.client import Client
from phoenix.client.helpers.atif import upload_atif_trajectories_as_spans

# Load one or more ATIF trajectory dicts
with open("trajectory.json") as f:
    trajectory = json.load(f)

client = Client()
result = upload_atif_trajectories_as_spans(
    client, [trajectory], project_name="my-agent-eval"
)
print(result)  # Counts of spans received and queued
```

!!! info

    Phoenix가 다른 곳에서 실행 중이면 클라이언트를 만들기 전에 `PHOENIX_COLLECTOR_ENDPOINT`를 설정하세요(인증이 활성화되어 있으면 `PHOENIX_API_KEY`도 설정). [Phoenix에 연결하기](importing-existing-traces.md#connect-to-phoenix)를 참고하세요.

### 트레이스 계층 구조

각 궤적에는 AGENT 루트가 생깁니다. 새로운 에이전트 단계마다 `iteration N` CHAIN 스팬이 생기고, 그 LLM 스팬과 TOOL 스팬이 하위 스팬이 됩니다.

```text
assistant                  AGENT
  iteration 1              CHAIN
    gpt-4                  LLM
    search                 TOOL
  iteration 2              CHAIN
    gpt-4                  LLM
```

스팬은 ATIF의 에이전트, 모델, 도구 이름을 사용합니다. 컨텍스트 관리 단계는 `compaction N`을, 그 밖의 운영 시스템 단계는 `system event N`을 사용합니다. 원래 단계 ID는 `metadata.atif.step_id`에 남습니다.

멀티턴 궤적은 루트와 iteration 사이에 `turn N` AGENT 스팬을 추가합니다. 사용자 메시지는 에이전트 활동이 있은 뒤에만 새 턴을 시작합니다. 사용자 프롬프트, 시스템 프롬프트, `is_copied_context: true`로 표시된 단계는 실행 스팬을 만들지 않고 컨텍스트에 기여합니다.

`llm_call_count: 0`인 에이전트 단계는 LLM 스팬을 만들지 않습니다. 그래도 iteration CHAIN과 선언된 모든 TOOL 스팬은 생깁니다.

### 일괄 업로드와 하위 에이전트 연결

에이전트가 하위 에이전트에 작업을 위임하면 ATIF 궤적은 `subagent_trajectory_ref`로 서로를 참조합니다. 외부의 상위 문서와 하위 문서를 직접 불러와 상위 문서가 하위 문서보다 앞에 오도록 함께 업로드하세요. 변환기는 하위 궤적의 스팬을 상위 궤적의 일치하는 도구 스팬 아래에 자동으로 중첩합니다. 이 도우미는 참조된 파일을 읽거나 URL을 가져오지 않습니다.

```python
with open("parent_trajectory.json") as f:
    parent = json.load(f)
with open("child_trajectory.json") as f:
    child = json.load(f)

# Upload together so cross-references resolve
upload_atif_trajectories_as_spans(
    client, [parent, child], project_name="my-agent-eval"
)
```

참조의 관찰(observation)이 일치하는 `source_call_id`를 지정하면 결과 트레이스는 다음과 같습니다.

```text
orchestrator               AGENT
  iteration 1              CHAIN
    gpt-4                  LLM
    delegate_task          TOOL
      researcher           AGENT
        iteration 1        CHAIN
          gpt-4            LLM
```

일치하는 도구 호출이 없으면 하위 궤적은 참조하는 단계의 CHAIN에 연결되고, 그 단계에 스팬이 없으면 상위 루트에 연결됩니다. ATIF v1.7에 내장된 `subagent_trajectories`는 자동으로 포함되며 `trajectory_id`로 확인됩니다.

변환기는 업로드 전에 중복된 스팬 ID, 확인되지 않은 상위 스팬, 트레이스를 넘나드는 상위 링크, 순환을 거부합니다.

### 연속 궤적 병합

에이전트의 컨텍스트 윈도가 가득 차면 Harbor는 세션을 여러 궤적 파일로 나눕니다. 연속 파일의 `session_id`는 `-cont-N`으로 끝납니다. 모든 궤적 파일이 같은 배치에 포함되면 변환기가 연속 파일을 자동으로 감지해 병합하므로, 전체 에이전트 세션이 Phoenix에서 하나의 트레이스로 보입니다. Harbor 플러그인은 로컬의 `continued_trajectory_ref` 파일을 찾아 자동으로 병합합니다.

연속 루트는 `<agent> (continuation N)`이라는 이름을 사용하고 `metadata.is_continuation = True`를 가집니다. 복사된 기록은 LLM 입력에 기여하지만 중복된 실행 스팬을 만들지 않습니다.

### 메시지와 관찰

LLM 입력은 제공자 요청에서 복사한 것이 아니라 ATIF에서 재구성한 것입니다. 모든 LLM 스팬은 `metadata.atif.input_source = "reconstructed"`를 기록합니다. ATIF 소스 `user`, `system`, `agent`는 메시지 역할 `user`, `system`, `assistant`에 매핑됩니다. 변환기는 제공자 고유의 메시지 형식을 파싱하거나 도구 인수 키를 해석하지 않습니다.

관찰은 `source_call_id`가 선언된 호출과 일치할 때만 도구 응답이 됩니다. 그 호출에 대한 여러 결과는 순서를 유지합니다. 일치하는 호출이 없는 피드백은 메시지 역할을 지어내지 않고 `after_step_id`가 있는 `observation` 항목으로 `input.value`에 남습니다. `llm.input_messages`에는 역할이 알려진 메시지만 나타납니다.

구조화된 텍스트와 이미지 부분은 직렬화된 메시지와 도구 출력에 남습니다. 변환기는 미디어 바이트를 읽거나 업로드하지 않습니다. ATIF v1.8 오디오 필드는 지원되지 않습니다.

### 시간

ATIF 단계 타임스탬프는 지속 시간이 아니라 이벤트를 나타냅니다. 단계의 CHAIN은 직전의 새 이벤트부터 자체 타임스탬프까지를 포함합니다. 측정되지 않은 LLM 스팬과 TOOL 스팬은 단계 타임스탬프에 위치한 지속 시간 0의 이벤트입니다. 타임스탬프가 없거나 단조 증가하지 않아도 지속 시간을 지어내지 않습니다.

Harbor 플러그인은 측정값이 새 LLM 단계와 일치하면 `api_request_times_msec`에서 측정된 LLM 지속 시간을 추가할 수 있습니다. 일반 도우미는 임의의 지연 시간 필드를 해석하지 않습니다. 도구 호출 배열의 순서가 순차 실행을 뜻하지는 않습니다.

### 어트리뷰트 매핑

변환기는 ATIF 필드를 표준 [OpenInference](https://arize.com/docs/phoenix/resources/openinference) 어트리뷰트에 매핑합니다.

| ATIF 필드 | OpenInference 어트리뷰트 |
|---|---|
| `metrics.prompt_tokens` | `llm.token_count.prompt` |
| `metrics.completion_tokens` | `llm.token_count.completion` |
| `metrics.cached_tokens` | `llm.token_count.prompt_details.cache_read` |
| `metrics.cost_usd` | `llm.cost.total` |
| `agent.model_name` / 단계 `model_name` | `llm.model_name` |
| `agent.tool_definitions` | `llm.tools.{i}.tool.json_schema` |
| `reasoning_content` | `metadata.reasoning_content` |
| `session_id` | `session.id` |
| `trajectory_id` | 루트 스팬 `metadata.trajectory_id` |
| 단계 메시지 | `llm.input_messages` / `llm.output_messages` |
| 도구 호출 | `llm.output_messages.{i}.message.tool_calls` |
| 일치하는 `source_call_id`가 있는 관찰 | 도구 스팬 `output.value` |
| `final_metrics` | 루트 스팬 `metadata.final_metrics` |

`llm_call_count = 0`인 에이전트 단계는 LLM 추론이 아니라 결정적 오케스트레이션을 나타냅니다. Phoenix는 해당 단계에 대한 합성 LLM 스팬을 만들지 않고 관련 TOOL 스팬을 내보냅니다. LLM 스팬만 `llm.*` 어트리뷰트를 가지며, 루트 수준의 `final_metrics`는 토큰을 두 번 계산하지 않도록 메타데이터에 남습니다.

### 결정적 ID

같은 문서와 상위 관계에 대해 ID는 결정적입니다. 변환기는 세션과 문서의 식별 정보를 사용하며, 문서 ID가 없는 ATIF v1.7 문서에는 콘텐츠 해시를 사용합니다. 가능하면 별개의 문서에 서로 다른 `trajectory_id` 값을 지정하세요.

결정적 ID라고 해서 이 도우미의 업로드가 멱등인 것은 아닙니다. Phoenix는 기존 스팬 ID가 포함된 배치를 거부합니다. Harbor 플러그인은 저장된 ID를 조회하고 누락된 스팬만 업로드해 재생을 처리하지만, 독립 실행형 도우미는 그렇지 않습니다.

### 알려진 제한 사항

각 LLM 스팬은 재구성된 전체 대화 기록을 `input.value`에, 역할이 알려진 메시지를 `llm.input_messages`에 포함합니다. 매우 긴 세션(도구 호출이 많은 대략 16턴 이상)에서는 OpenTelemetry 어트리뷰트 크기 제한을 초과해 스팬 데이터가 잘리거나 거부될 수 있습니다. 이는 실시간 계측기의 동작과 같으며 플랫폼 전반의 알려진 제한 사항입니다.

## 다음 단계

- [프로젝트](../../llm-traces/projects.md): 궤적을 트레이스로 봅니다.
- [ATIF 도우미 레퍼런스](https://arize-phoenix.readthedocs.io/projects/client/api/helpers.html#module-client.helpers.atif): 변환기의 모든 매개변수를 다룹니다.
