<!-- 원문: https://arize.com/docs/phoenix/integrations/evaluation-integrations/harbor | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Harbor로 실험 실행하기

Harbor 에이전트 평가를 Phoenix 데이터셋, 실험, 점수, ATIF 트레이스로 기록합니다.

| 언어 | 기록 대상 | 통합 |
| --- | --- | --- |
| 없음: Harbor CLI 옵션만 | 데이터셋, 실험, 평가로 기록되는 보상, ATIF 트레이스 | [`arize-phoenix-client`](https://github.com/Arize-ai/phoenix/tree/main/packages/phoenix-client/src/phoenix/client/harbor)의 `arize-phoenix` Harbor 플러그인 |

[Harbor](https://harborframework.com/)는 샌드박스 환경에서 태스크에 대해 AI 에이전트를 실행합니다. Phoenix 플러그인은 이러한 작업을 버전이 관리되는 데이터셋과 실험으로 기록합니다. Phoenix에서 에이전트, 모델, 반복을 비교한 다음 개별 점수의 배경이 되는 트레이스를 열 수 있습니다.

에이전트와 검증기를 실행하는 책임은 계속 Harbor에 있습니다. Phoenix는 결과로 얻은 태스크, 실행, 보상, 오류, 트레이스를 저장하고 표시합니다. 플러그인은 태스크를 다시 실행하거나 대체 보상을 계산하지 않습니다.

작업을 Phoenix에 기록하면 네 가지를 얻습니다.

- **에이전트 설정마다 하나의 실험.** 에이전트와 모델 조합 세 개를 실행하는 작업은 하나의 데이터셋에 실험 세 개를 만들므로 서로 비교하거나 이전 작업과 비교할 수 있습니다.
- **실험 평가로 기록되는 보상.** 각 검증기 보상은 해당 실행의 이름 있는 점수가 되며, 실패한 에이전트와 고장 난 샌드박스를 구분해 주는 `infra_ok` 점수가 옆에 표시됩니다.
- **모든 시도에 대한 트레이스.** 플러그인은 샌드박스 안에 추적 코드를 두지 않고 에이전트의 ATIF 궤적을 LLM 호출, 도구 호출, 하위 에이전트의 스팬 트리로 변환합니다.
- **보상 옆의 효율성.** 트레이스에 토큰 수가 있으므로 각 실험은 점수 옆에 토큰과 비용을 표시합니다. 두 에이전트가 모든 태스크를 통과하면 토큰, 비용, 반복 횟수를 비교해 어느 쪽이 더 적은 작업으로 도달했는지 확인하세요.

## Harbor 시도가 실행되는 방식

시도(trial)는 에이전트 하나가 태스크 하나를 한 번 시도하는 것입니다. 이벤트의 순서를 알면 Phoenix가 무엇을 받는지 이해할 수 있습니다.

[다이어그램: Harbor 시도 하나가 Phoenix 실험 실행이 되는 방식](https://storage.googleapis.com/arize-phoenix-assets/assets/images/docs-diagrams/harbor-trial-run.html?theme=light&layout=wide&v=e2da92952728b124)

태스크는 `environment/`, `instruction.md`, `tests/` 폴더가 있는 디렉터리입니다. 각 시도에서 Harbor는 다음을 수행합니다.

1. `environment/`에서 새 샌드박스 컨테이너를 빌드합니다.
2. 에이전트를 실행합니다. 에이전트는 `instruction.md`를 읽고 샌드박스의 파일과 서비스를 변경합니다.
3. 에이전트가 끝난 뒤 `tests/`를 샌드박스에 복사하므로 에이전트는 자신을 채점하는 확인 항목을 볼 수 없습니다.
4. 검증기를 실행합니다. 검증기는 샌드박스를 검사하고 보상을 `reward.txt`나 `reward.json`에 씁니다.

보상은 에이전트가 했다고 말한 것이 아니라 샌드박스에 남긴 것을 채점합니다. 플러그인은 그 보상을 변경 없이 Phoenix에 복사하고 에이전트의 궤적을 트레이스로 연결하므로, 낮은 점수에서 그 점수를 만든 단계로 바로 이동할 수 있습니다.

## 각 태스크를 k번 실행하기

에이전트는 태스크를 한 번 통과하고 다음번에는 실패할 수 있습니다. 이를 측정하려면 Harbor의 `-k` 옵션(작업 파일에서는 `n_attempts`)으로 각 태스크를 여러 번 실행하세요. 각 시도는 Phoenix의 실행 하나이며 태스크 예제의 반복으로 번호가 매겨집니다.

`reward`가 이진이면 두 숫자가 각 에이전트의 작업을 요약합니다.

- **pass@1**은 모든 시도 중 보상이 1인 비율입니다. Phoenix에서는 실험의 평균 `reward`입니다.
- **pass@k**는 k번의 시도 중 한 번 이상 통과한 태스크의 비율입니다.

두 숫자는 에이전트의 순위를 다르게 매길 수 있습니다. 예제 작업은 [CI에서 평가하기](../../evaluation/integrations/overview.md#test-agents-with-harbor)를 참고하세요. 이 값으로 CI를 실패시키려면 [Harbor로 CI에서 에이전트 평가하기](../../evaluation/integrations/harbor-ci.md)를 참고하세요.

## 플러그인을 사용할 때

Harbor가 벤치마크를 실행하고 다음을 원할 때 플러그인을 사용하세요.

- 같은 태스크 집합에서 에이전트나 모델 비교하기
- 반복되는 벤치마크 작업의 결과 추적하기
- 동작 점수와 인프라 실패 구분하기
- 점수가 매겨진 실행의 Agent Trajectory Interchange Format(ATIF) 트레이스 살펴보기
- 긴 작업이 일찍 멈췄을 때 완료된 결과 보관하기

Harbor만 사용하는 작업을 원한다면 플러그인을 생략하세요. 플러그인을 선택하면 Phoenix 기록이 작업 계약의 일부가 됩니다. 설정이나 결과 쓰기에 실패하면 기록되지 않은 시도로 계속하지 않고 작업을 멈춥니다.

풀 리퀘스트마다 Harbor 작업을 실행하고 pass@1이나 pass@k에 게이트를 두려면 [Harbor로 CI에서 에이전트 평가하기](../../evaluation/integrations/harbor-ci.md)를 참고하세요. 코드로 작성한 테스트 사례를 평가하려면 [pytest](../../evaluation/integrations/pytest.md) 또는 [Vitest와 Jest](../../evaluation/integrations/vitest-jest.md)를 사용하세요. 여러 방식을 비교하려면 [CI에서 평가하기](../../evaluation/integrations/overview.md)를 참고하세요. 단계별 예제는 [Harbor로 샌드박스에서 실행할 수 있는 에이전트 테스트하기](https://arize.com/docs/phoenix/learn/harbor-agent-tests)를 참고하세요.

!!! info

    이 통합에는 Python 3.12~3.14, Harbor 0.21.0 이상, Phoenix 서버 15.0 이상이 필요합니다.

## 설치와 실행

같은 Python 환경에 Phoenix 클라이언트와 Harbor를 설치합니다.

```bash
uv pip install "arize-phoenix-client[harbor]"
```

Phoenix 인스턴스에 대한 연결을 설정합니다. 셀프 호스팅 Phoenix는 기본적으로 `http://localhost:6006`을 사용합니다.

```bash
export PHOENIX_COLLECTOR_ENDPOINT=http://localhost:6006
export PHOENIX_API_KEY=<your-api-key>
```

인스턴스에 인증이 필요하지 않으면 `PHOENIX_API_KEY`를 생략할 수 있습니다. 엔드포인트 형식은 [환경 변수](https://arize.com/docs/phoenix/sdk-api-reference#environment-variables)를 참고하세요.

Harbor 작업에 플러그인을 추가합니다.

```bash
harbor run \
  -d terminal-bench/terminal-bench-2 \
  -a terminus-2 \
  -m openai/gpt-5-mini \
  --plugin arize-phoenix \
  --yes
```

## Phoenix에서 볼 수 있는 내용

작업이 시작될 때 플러그인은 확정된 태스크 집합에 대해 버전이 관리되는 데이터셋을 만들거나 재사용합니다. 각 Harbor 태스크는 데이터셋 예제가 되고, 각 에이전트 및 모델 설정은 자체 실험을 받습니다.

각 최종 논리적 시도가 끝나면 Phoenix는 다음을 기록합니다.

- 태스크의 데이터셋 예제에 연결된 실험 실행
- 마지막 ATIF 궤적에 포함된 경우 에이전트의 최종 텍스트 응답
- 실험 평가로 기록되는 Harbor 검증기 보상
- 실행 상태에 대한 `infra_ok` 평가
- Harbor가 예외를 기록한 경우 실행 오류
- 추적에 성공한 경우 ATIF 트레이스 링크

!!! tip

    Harbor 에이전트가 ATIF 궤적을 쓴다면 기본 `atif` 모드로 시작하세요. 추적 코드를 추가하거나 샌드박스에 Phoenix로의 네트워크 접근을 허용하지 않고도 에이전트 실행을 캡처합니다.

## Harbor 데이터가 Phoenix에 매핑되는 방식

| Harbor 객체 | Phoenix 객체 | 세부 정보 |
| --- | --- | --- |
| 데이터셋 | 데이터셋 | 플러그인은 작업이 시작될 때 확정된 전체 태스크 집합을 동기화합니다. |
| 태스크 | 데이터셋 예제 | 입력에는 태스크 ID, 이름, 지시, 순서가 있는 단계 지시가 있습니다. |
| 태스크 다이제스트 | 예제 메타데이터 | 다이제스트는 솔루션, 환경, 테스트, 단계를 포괄합니다. |
| 에이전트와 모델 | 실험 | 서로 다른 각 에이전트 및 모델 설정이 자체 실험을 받습니다. |
| 계획된 태스크 시도 | 반복 | 반복은 작업 계획에서 얻은, 1부터 시작하는 안정적인 번호를 사용합니다. |
| 최종 논리적 시도 | 실험 실행 | 물리적 재시도는 논리적 반복 번호를 유지합니다. 플러그인은 마지막 시도만 기록합니다. |
| 최종 에이전트 응답 | 실행 출력 | 마지막 ATIF 에이전트 턴의 텍스트가 실험 비교에서 Markdown으로 나타납니다. |
| 검증기 보상 | 실험 평가 | 플러그인은 각 Harbor 보상을 실험 실행의 이름 있는 CODE 평가로 기록합니다. |
| 시도 또는 단계 예외 | 실행 오류 | 오류는 동작 보상과 별도로 저장됩니다. |
| ATIF 궤적 | 트레이스 | 변환에 성공하면 시도 수준 트레이스 하나가 실험 실행에 연결됩니다. 여러 단계 시도에는 시도한 단계마다 스팬이 하나씩 포함됩니다. |

여러 단계 태스크를 포함해 각 Harbor 태스크는 데이터셋 예제 하나가 됩니다. 여러 단계 태스크에서는 예제 입력에 순서가 있는 단계 이름과 지시도 포함됩니다. 참조 출력은 선택 사항입니다. 명시적인 참조 파일이 없으면 데이터셋 예제의 `output`은 비어 있습니다.

마지막 ATIF 궤적이 텍스트로 된 에이전트 턴으로 끝나면 실행 출력은 Phoenix의 채팅 메시지 형식을 사용하고 실험 비교는 응답을 Markdown으로 렌더링합니다. 구조화된 ATIF 메시지에서는 플러그인이 텍스트 부분을 순서대로 잇고 미디어 부분은 생략합니다. 마지막 턴이 도구 호출이거나, 미디어만 있거나, 그 밖에 사용자에게 보여 줄 텍스트 응답이 아니면 출력을 비워 둡니다. 결과가 작성된 답변이 아니라 환경의 변화인 태스크에서는 이것이 정상입니다.

실행 출력 추출은 트레이스 업로드와 독립적입니다. `trace_mode=null`이어도 트레이스를 만들지 않고 저장된 마지막 ATIF 응답을 기록합니다. 궤적이 없거나 유효하지 않으면 출력이 비어 있습니다. 여러 단계 태스크는 마지막으로 시도한 단계를 사용하고, 이어진 궤적은 마지막 연속 부분을 사용하며, Harbor 재시도는 마지막 물리적 시도만 반영합니다.

성공한 실험 실행은 변경할 수 없습니다. 이전 플러그인 버전이 만든 실행은 작업이 재개될 때 기존 Harbor 메타데이터 출력을 유지합니다. 플러그인은 달라진 출력 형식을 충돌로 처리하지 않고 이를 인식해 재사용합니다.

### 실험 메타데이터

각 실험의 메타데이터는 Harbor 작업과 에이전트 설정을 설명하므로 모델 매개변수나 에이전트 설정만 다른 실험도 구분할 수 있습니다. `harbor_agent` 객체에는 다음 필드가 있습니다.

| 필드 | 타입 | 설명 |
| --- | --- | --- |
| `agent_name` | string | Harbor 에이전트 이름. |
| `model_name` | string 또는 null | 에이전트에 전달된 모델. |
| `import_path` | string 또는 null | 사용자 지정 에이전트의 임포트 경로. |
| `skills` | string 목록 | 에이전트에 제공된 스킬 소스. |
| `mcp_servers` | string 목록 | 에이전트에 제공된 MCP 서버의 이름. |
| `model_params` | object | `temperature`나 `max_tokens`처럼 에이전트 kwargs에 설정된 모델 매개변수. 설정하지 않은 매개변수는 생략됩니다. |
| `kwargs` | object | 비밀 이름의 키를 제거한 모든 에이전트 kwargs. |
| `redacted_kwargs` | string 목록 | 제거된 kwargs의 점으로 구분된 경로(예: `llm_kwargs.extra_headers`). 값은 절대 기록되지 않습니다. |
| `env_keys` | string 목록 | 에이전트 환경 변수의 이름. 값은 절대 기록되지 않습니다. |
| `override_timeout_sec` | number 또는 null | 에이전트 타임아웃 재정의. |
| `override_setup_timeout_sec` | number 또는 null | 에이전트 설정 타임아웃 재정의. |
| `max_timeout_sec` | number 또는 null | 최대 에이전트 타임아웃. |
| `resume_trajectory` | boolean | 여러 단계 태스크가 이전 단계의 세션을 재개하면 true. |
| `load_trajectory` | string 또는 null | 첫 단계 전에 불러온 궤적. |
| `extra_allowed_hosts` | string 목록 | 에이전트가 실행 중에 접근할 수 있는 추가 호스트. |
| `base_url` | string 또는 null | 포함된 자격 증명을 제외한 추론 엔드포인트. Harbor 0.25 이상이 필요합니다. |
| `model_api_format` | string 또는 null | `openai_responses` 같은 모델 API 형식. Harbor 0.25 이상이 필요합니다. |
| `skip_model_parsing` | boolean 또는 null | Harbor가 제공자를 해석하지 않고 모델 문자열을 그대로 전달하면 true. Harbor 0.25 이상이 필요합니다. |
| `model_api_key_name` | string 또는 null | 모델 API 키가 있는 환경 변수의 이름. 키 자체는 절대 기록되지 않습니다. Harbor 0.25 이상이 필요합니다. |

`model_params`는 `temperature`, `top_p`, `top_k`, `max_tokens`, `max_output_tokens`, `max_completion_tokens`, `max_thinking_tokens`, `reasoning_effort`, `seed`, `frequency_penalty`, `presence_penalty`, `stop` 키를 모읍니다. 플러그인은 각 키를 먼저 최상위 에이전트 kwargs에서, 다음으로 `llm_kwargs`에서, 그다음으로 `llm_call_kwargs`에서 읽습니다. 예를 들어 `--agent-kwarg temperature=0.2`는 `harbor_agent.model_params.temperature`로 기록됩니다.

플러그인은 이름에 `key`, `token`, `secret`, `password`, `auth`, `credential`, `cookie`, `header`, `signature`, `env` 같은 단어가 있는 모든 kwarg를 중첩 깊이와 관계없이 제외하고 그 경로를 `redacted_kwargs`에 나열합니다. 이 목록은 완전하지 않으며 의도적으로 넓게 일치하므로 `collect_token_ids` 같은 설정도 제외됩니다. `max_tokens` 같은 개수 필드는 유지됩니다. 플러그인은 URL에 포함된 자격 증명도 제거하고 비밀 이름의 URL 쿼리 매개변수 값을 `REDACTED`로 바꿉니다. 데이터클래스와 Pydantic 모델은 필드별로 가려지고, 다른 객체는 타입 이름으로 기록됩니다.

!!! warning

    플러그인은 이름으로 비밀을 판별합니다. 베어러 토큰이 있는 `extra_body` 필드처럼 중립적인 이름으로 저장된 자격 증명은 기록됩니다. 자격 증명은 에이전트 kwargs 대신 에이전트 환경으로 전달하세요.

이전 플러그인 버전이 만든 실험은 원래 메타데이터를 유지하며 새 필드가 없습니다.

### 선택적 참조 출력

실험 결과 옆에 예상 답변을 표시하려면 태스크의 `task.toml`에 다음 설정을 추가합니다.

```toml
[metadata.arize-phoenix]
reference_output_path = "tests/expected.json"
```

파일에는 JSON 문자열이나 JSON 객체가 있어야 합니다. 문자열은 예제 출력에서 어시스턴트 메시지가 됩니다.

```json
"117 traces"
```

```json
{"messages": [{"role": "assistant", "content": "117 traces"}]}
```

객체는 변경 없이 저장됩니다. 구조화된 예상 결과, 채팅 메시지, 기존 검증기 참조에 사용하세요.

```json
{"reference": "117 traces", "notes": "Count every trace in the seeded project."}
```

최상위 배열, 숫자, 불리언, null은 `{"count": 117}`처럼 객체로 감싸세요. 플러그인은 객체 키를 해석하거나 참조를 사용해 보상을 계산하지 않습니다.

경로는 에이전트 샌드박스나 작업의 작업 디렉터리가 아니라 Harbor를 실행하는 호스트에 다운로드된 태스크 루트를 기준으로 해석됩니다. 절대 경로, `..` 구성 요소, 태스크 루트 밖으로 해석되는 심볼릭 링크는 거부됩니다. 참조는 검증기 자산 옆의 `tests/` 아래에 두고 에이전트의 작업 공간에 복사하지 마세요. 플러그인은 설정 중에 파일을 읽으며, 참조를 얻기 위해 솔루션을 실행하지 않습니다.

같은 설정은 로컬 데이터셋에서 선택했거나 직접 전달한 태스크에서도 동작합니다.

```bash
harbor run -p ./tasks -a oracle --plugin arize-phoenix
harbor run -p ./tasks/fix-failing-test -a oracle --plugin arize-phoenix
```

레지스트리, 패키지, 저장소 데이터셋의 태스크에도 함께 전달됩니다. 각 태스크가 독립적으로 선택하므로 참조가 있는 태스크와 없는 태스크를 한 작업에 섞을 수 있습니다. 작업 전체에 적용되는 Phoenix 옵션은 필요하지 않습니다.

여러 단계 태스크에서는 위와 같이 루트 `task.toml`에 설정을 넣습니다. 전체 태스크에 참조 출력이 하나 있습니다. 예상 최종 결과를 설명해야 합니다. 유용하다면 객체로 예상 중간 결과도 설명할 수 있습니다.

```json
{"steps": {"collect": {"count": 117}, "summarize": {"answer": "117 traces"}}}
```

플러그인은 이 객체를 하나의 예제 출력으로 저장합니다. 단계별 예제로 나누거나 키를 단계 이름과 맞추지 않습니다.

설정을 생략하면 `expected.json`이라는 파일이 있더라도 참조가 비어 있습니다. 설정한 파일이 없거나, 읽을 수 없거나, 유효하지 않은 JSON이거나, 최상위 타입이 지원되지 않으면 시도가 시작되기 전에 설정이 중단됩니다. 오류에는 태스크와 설정된 경로가 표시됩니다. 참조 내용을 바꾸면 데이터셋 예제가 업데이트되고 새 데이터셋 버전이 만들어지며, 기존 실험은 원래 버전을 유지합니다.

### 데이터셋 버전

플러그인은 Harbor 태스크 ID를 안정적인 예제 ID로 사용합니다. 작업이 시작될 때마다 전체 태스크 집합을 동기화합니다.

- 변경되지 않은 태스크 집합은 현재 데이터셋 버전을 재사용합니다.
- 태스크를 추가, 제거, 변경하면 새 데이터셋 버전이 만들어집니다.
- 실험은 만들어질 때 사용한 데이터셋 버전에 고정됩니다.

플러그인은 지원되는 각 단일 소스 작업의 Phoenix 데이터셋 이름을 추론합니다. 추론된 이름은 Harbor 태스크 소스에 따라 다릅니다.

| Harbor 소스 | Phoenix 데이터셋 이름 |
| --- | --- |
| 이름 있는 레지스트리 데이터셋 | 선택한 데이터셋 이름 |
| 게시된 패키지 | 선택한 `<organization>/<dataset>` 이름 |
| 로컬 데이터셋 경로 | 해석된 디렉터리 이름 |
| 저장소 데이터셋 | 해석된 레지스트리 메타데이터 이름 |
| 직접 지정한 태스크 하나 | `harbor-task/<task-name>` |

`dataset=<name>`은 공유 컬렉션 이름이 없는 직접 태스크가 여러 개인 작업이거나 Phoenix에 표시되는 데이터셋 이름을 사용자 지정하려는 경우에만 제공하세요. 작업의 기존 명령에 다음 설정을 추가합니다.

```bash
--plugin-kwarg dataset=release-candidate-tasks
```

작업마다 태스크 컬렉션 하나를 사용하세요. 플러그인은 설정된 데이터셋과 직접 태스크를 섞거나 설정된 데이터셋이 여러 개인 작업을 거부합니다.

## 점수를 올바르게 읽기

Harbor 태스크는 서로 다른 검증기를 사용할 수 있으므로 플러그인은 요약 메트릭을 태스크별 진단과 분리합니다. Phoenix는 두 번째 평가자를 실행하지 않습니다. 플러그인은 Harbor가 반환한 보상을 각 실행의 실험 평가로 저장합니다.

| Phoenix 평가 | 범위 | 의미 |
| --- | --- | --- |
| `reward` | 최종 검증기가 리터럴 `reward` 키를 내보내는 실행 | Harbor의 일반적인 동작 점수. `0`점은 인프라 오류가 아니라 유효한 결과입니다. |
| `infra_ok` | 기록된 모든 실행 | Harbor가 시도나 단계 예외를 기록하지 않으면 `1`, 그렇지 않으면 `0`. |
| `<reward_key>` | 최종 검증기가 그 키를 내보내는 실행 | Harbor의 원래 숫자 척도로 된 시도 수준 보상 또는 진단. |
| `<step_name>.<reward_key>` | 단계 검증기가 그 키를 내보내는 실행 | 여러 단계 태스크를 진단하기 위한 단계 수준 점수. |

여러 단계 실행에는 검증기 보상과 예외가 동시에 있을 수 있습니다. Phoenix는 둘 다 유지합니다. 보상은 계속 사용할 수 있고, 실행에는 오류와 `infra_ok=0`이 있습니다.

여러 단계 태스크의 시도 수준 평가에는 확정된 `multi_step_reward_strategy`가 메타데이터에 포함됩니다. 태스크가 전략을 설정하지 않으면 Harbor는 `mean`을 사용하고, 명시적인 `final` 값은 `final`로 유지됩니다. 단계 평가와 `infra_ok`에는 이 메타데이터가 없습니다.

비교할 때는 집계를 계산하기 전에 `reward` 범위를 확인하세요. 그런 다음 `infra_ok`를 사용해 에이전트의 동작을 고장 난 환경, 타임아웃, 검증기 실패와 구분하세요. 단계 수준 점수는 여러 단계 태스크가 어디에서 실패했는지 보여 줍니다.

## ATIF 트레이스 이해하기

ATIF가 기본 트레이스 모드입니다. 플러그인은 최종 시도 후 저장된 궤적을 읽고, OpenInference 스팬으로 변환하고, 실험의 Phoenix 프로젝트에 업로드합니다. 샌드박스에는 Phoenix 엔드포인트나 Phoenix 자격 증명이 필요하지 않습니다.

Harbor 시도 하나는 트레이스 하나이자 Phoenix 세션 하나가 됩니다. 여러 단계 시도는 시도한 각 단계의 스팬을 추가합니다.

```text
harbor.trial <task>                  CHAIN
  harbor.step 1 <step name>          CHAIN, multi-step trials only
    <agent>                          AGENT
      turn 1                         AGENT, multi-turn trajectories only
        iteration 1                  CHAIN
          <model>                    LLM
          <tool>                     TOOL
            <subagent>               AGENT
```

단일 단계 궤적은 `harbor.trial` 루트에 직접 연결됩니다. 여러 단계의 각 `harbor.step` 스팬은 단계 지시, 시간, 예외 상태, 검증기 보상을 기록합니다. 그 궤적은 아래에 나타납니다. 이렇게 하면 Harbor가 그 단계의 궤적을 저장하지 않았더라도 시도한 단계가 보입니다.

에이전트, 모델, 도구 스팬은 ATIF의 이름을 사용합니다. 새로운 에이전트 작업은 `iteration N`을, 컨텍스트 관리 작업은 `compaction N`을, 기타 운영 시스템 단계는 `system event N`을 사용합니다. `llm_call_count: 0`인 에이전트 단계에는 LLM 스팬이 없지만 작업 스팬과 도구 스팬은 유지됩니다. 연속 부분의 루트는 `<agent> (continuation N)`을 사용합니다. 참조된 하위 에이전트는 `source_call_id`가 관계를 증명하면 일치하는 도구 호출에 연결되고, 그렇지 않으면 참조하는 작업에 연결됩니다.

변환기는 ATIF v1.0부터 v1.7까지 지원합니다. ATIF 메시지에서 LLM 입력을 재구성하고 `metadata.atif.input_source = "reconstructed"`로 표시하며, 제공자 고유의 메시지 형식은 구문 분석하지 않습니다. 사용자 프롬프트, 시스템 프롬프트, 복사된 컨텍스트는 중복 실행 스팬을 만들지 않고 그 입력에 반영됩니다. 관찰은 `source_call_id`가 호출과 일치할 때만 도구 결과가 됩니다. 한 호출에 대한 여러 결과는 순서를 유지합니다. 일치하지 않는 단계 관찰은 작업 스팬에 남고, 할당되지 않은 피드백은 메시지 역할이나 도구 연결을 지어내지 않고 재구성된 입력에 구조화된 상태로 남습니다. 구조화된 텍스트 및 이미지 부분은 직렬화된 메시지에 남지만 플러그인은 미디어 바이트를 읽거나 업로드하지 않습니다. ATIF v1.8의 오디오 필드는 지원되지 않습니다.

LLM 스팬만 `llm.*` 어트리뷰트를 가집니다. 변환기는 Phoenix가 같은 토큰을 두 번 세지 않도록 궤적 수준의 `final_metrics`를 에이전트 루트에 유지합니다. 생산자별 캐시 쓰기 토큰 수와 추론 토큰 수가 있으면 매핑합니다.

ATIF 타임스탬프는 작업의 전체 지속 시간이 아니라 이벤트를 나타냅니다. 플러그인은 모든 측정값을 하나의 LLM 단계에 매핑할 수 있을 때만 요청 시간을 사용합니다. 시간이나 동시성을 지어내는 대신 모호한 LLM 및 도구 지속 시간을 0으로 둡니다.

트레이스 검색과 변환은 최선 노력 방식입니다. 에이전트가 유효한 궤적을 저장하지 않으면 플러그인은 경고를 기록하고 트레이스 없이 실행과 평가를 기록합니다. 성공한 Phoenix 실행은 변경할 수 없으므로 재생으로 나중에 누락된 트레이스 링크를 추가할 수 없습니다.

에이전트에 ATIF 출력이 없거나 트레이스를 원하지 않을 때는 `trace_mode=null`을 사용하세요.

```bash
harbor run \
  -p ./tasks/customer-support \
  -a terminus-2 \
  -m openai/gpt-5-mini \
  --plugin arize-phoenix \
  --plugin-kwarg trace_mode=null \
  --yes
```

!!! note

    실시간 OpenTelemetry Protocol(OTLP) 지원은 후속 작업으로 미뤄졌습니다. 이 릴리스는 `atif`나 `null`을 받으며, Harbor 에이전트의 실시간 OpenTelemetry 트레이스를 실험 실행에 연결하지 않습니다.

## 실험 이름 지정하기

기본 실험 이름은 다음과 같습니다.

```text
{job.name} · {agent.name} · {agent.model}
```

에이전트 설정이 하나인 작업에서는 정확한 표시 이름을 설정합니다.

```bash
--plugin-kwarg experiment_name=release-candidate
```

에이전트 설정이 여러 개인 작업에서는 템플릿을 사용합니다.

```bash
--plugin-kwarg 'experiment_name_template={dataset.name} · {agent.name} · {agent.model}'
```

사용할 수 있는 필드는 `{job.name}`, `{job.id}`, `{dataset.name}`, `{agent.name}`, `{agent.model}`, `{agent.short_digest}`입니다.

에이전트 이름은 고유하지 않아도 됩니다. 이름은 같지만 유효 설정이 다른 두 에이전트는 각각 실험을 받습니다. 템플릿이 같은 실험 이름을 만들면 플러그인이 짧은 에이전트 설정 다이제스트를 덧붙여 구분합니다.

실험 표시 이름은 신원을 정의하지 않습니다. 플러그인은 Harbor 작업 ID와 유효 에이전트 설정으로 실험을 식별합니다. 같은 표시 이름을 재사용하고 싶더라도 새 벤치마크 실행에는 새 Harbor 작업을 사용하세요.

## 플러그인 설정하기

Harbor의 `--plugin-kwarg` 옵션으로 설정을 전달합니다.

| 설정 | 기본값 | 용도 |
| --- | --- | --- |
| `dataset` | Harbor에서 추론 | Phoenix 데이터셋 이름을 재정의합니다. 직접 태스크가 여러 개이면 필수입니다. |
| `endpoint` | `PHOENIX_COLLECTOR_ENDPOINT` | 이 작업의 Phoenix 기본 엔드포인트를 재정의합니다. |
| `api_key` | `PHOENIX_API_KEY` | Phoenix API 키를 재정의합니다. 키가 셸 기록에 남지 않도록 환경 변수를 사용하는 것이 좋습니다. |
| `trace_mode` | `atif` | `atif`를 사용하거나, 추적을 비활성화하려면 `null`을 전달합니다. |
| `experiment_name` | 설정 안 됨 | 정확한 이름 하나를 설정합니다. 에이전트 설정이 하나인 작업에서만 유효합니다. |
| `experiment_name_template` | `{job.name} · {agent.name} · {agent.model}` | 에이전트 설정마다 실험 이름을 하나씩 지정합니다. |

## 재개와 실패 동작

플러그인은 각 시도가 최종 상태에 도달하면 기록합니다. 실시간 진행 상황을 볼 수 있고 작업이 멈춰도 완료된 실행이 보존됩니다.

재개하거나 재생할 때 플러그인은 일치하는 실험을 복구하고, 일치하는 성공한 실행을 재사용하고, 실패한 실행을 다시 시도하고, 그 평가를 업서트합니다. 다른 Harbor 작업이 공유 데이터셋의 새 버전을 만들었더라도 복구된 실험은 원래 버전에 고정됩니다. 결정적인 태스크, 실행, 트레이스 식별자는 순차 수집 중에 중복 레코드를 막습니다.

하나의 Harbor 작업에는 프로세스를 하나만 실행하세요. 실험 복구는 여러 수집기 사이에서 원자적이지 않습니다.

플러그인은 다음과 같이 실패를 처리합니다.

- Phoenix 설정 실패는 Harbor가 시도에 컴퓨팅을 쓰기 전에 작업을 멈춥니다.
- 실행이나 평가 쓰기 실패는 작업을 멈춥니다. 완료된 시도의 레코드는 Phoenix에 남고 Harbor는 재개를 위해 최종 결과를 보관합니다.
- ATIF 데이터가 없거나 유효하지 않아도 작업은 멈추지 않습니다. 실행은 트레이스 없이 계속 사용할 수 있습니다.

## 현재 제한 사항

플러그인은 다음을 지원하지 않습니다.

- 기록된 에이전트 작업에 새 검증기를 실행하는 [Harbor 재채점 작업](https://harborframework.com/docs/run-jobs/regrade)
- 끝난 작업을 사후에 가져오기
- 후속 작업으로 미뤄진 실시간 OTLP 트레이스 연결
- 한 작업에 설정된 데이터셋이 여러 개인 경우
- 설정된 데이터셋과 직접 태스크를 섞는 경우
- 같은 Harbor 작업의 동시 수집

Harbor의 태스크, 데이터셋, 에이전트, 작업 설정은 [Harbor 문서](https://harborframework.com/docs/)를 참고하세요.

## 코딩 에이전트에 Harbor 컨텍스트 제공하기

코딩 에이전트가 통합을 설정하거나 해석할 때는 `phoenix-harbor` 스킬을 설치하세요.

```bash
npx skills add Arize-ai/phoenix --skill phoenix-harbor
```

예는 다음과 같습니다.

```text
Use the phoenix-harbor skill to add Phoenix recording to this Harbor benchmark. Keep ATIF tracing enabled and explain how I should compare behavioral reward with infra_ok.
```

지원되는 에이전트와 설치 옵션은 [스킬](../developer-tools/skills.md)을 참고하세요.

## 다음 단계

- [Harbor로 CI에서 에이전트 평가하기](../../evaluation/integrations/harbor-ci.md): 풀 리퀘스트마다 Harbor 작업을 실행하고 pass@1과 pass@k에 게이트를 둡니다.
- [프롬프트](../../prompt-engineering/overview-prompts.md): 애플리케이션의 프롬프트를 버전 관리하고, 테스트하고, 개선합니다.
- [ATIF 궤적 가져오기](../../tracing/how-to-tracing/importing-and-exporting-traces/importing-atif-trajectories.md): Phoenix가 ATIF 궤적을 트레이스로 변환하는 방식입니다.
