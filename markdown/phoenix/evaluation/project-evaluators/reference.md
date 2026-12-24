<!-- 원문: https://arize.com/docs/phoenix/evaluation/project-evaluators/reference | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 프로젝트 평가자 레퍼런스

## 설정

| 설정 | API 필드 | 값 | 기본값 | 편집 가능 |
| --- | --- | --- | --- | --- |
| 이름 | `name` | 소문자, 숫자, `-`, `_`. 문자나 숫자로 시작하고 끝납니다. 프로젝트에서 고유합니다. | | 예 |
| 평가자 | `evaluator_id` | LLM, 코드 또는 결정 평가자. | | 아니요 |
| 대상 | `evaluation_target` | `SPAN`, `TRACE` 또는 `SESSION`. | | 아니요 |
| 필터 | `filter_condition` | 대상에 대한 [필터 표현식](../../tracing/how-to-tracing/filter-expressions.md). | 비어 있음(모든 데이터 포함). | 예 |
| 샘플링 비율 | `sampling_rate` | 0~1. UI에는 백분율로 표시됩니다. | UI에서는 100%. API에서는 필수입니다. | 예 |
| 평가 지연 | `evaluation_delay_seconds` | 트레이스와 세션 전용. 10초 이상. | 300초 | 예 |
| 입력 매핑 | `input_mapping` | 각 입력에 대한 평가자 입력의 경로 또는 고정 값. | | 예 |
| 활성화 | `enabled` | 켜짐 또는 꺼짐. | 켜짐 | 예 |
| 추적 | `tracing_enabled` | 켜짐 또는 꺼짐. | 켜짐 | 예 |

UI에서 새 스팬 평가자는 `parent_id is None` 필터로 시작합니다. API에서는 설정하지 않으면 필터가 비어 있습니다.

샘플링은 모든 평가자에 대해 같은 데이터를 선택합니다. 필터가 같으면 20% 평가자가 선택하는 데이터는 60% 평가자가 선택하는 데이터의 부분 집합입니다. 따라서 같은 데이터에서 평가자를 비교할 수 있습니다.

[다이어그램: 샘플링이 모든 평가자에 대해 같은 데이터를 선택하는 방식](https://storage.googleapis.com/arize-phoenix-assets/assets/images/docs-diagrams/sampling.html?theme=light&layout=wide&v=1eb02f28298dd3a6)

## 평가자 입력

입력 매핑은 다음 필드에서 읽습니다.

| 대상 | `input`과 `output` | `metadata` |
| --- | --- | --- |
| 스팬 | 스팬의 입력과 출력. LLM 스팬의 경우 메시지, 템플릿 변수, 도구. 검색기 스팬의 경우 문서. | 스팬의 메타데이터와 `span_id`, `trace_id`, `parent_id`, `name`, `span_kind`, `status_code`, `status_message`, `latency_ms`, `start_time`, `end_time`, `attributes`, `events`, `annotations`. |
| 트레이스 | 루트 스팬의 입력과 출력. | `trace_id`, `latency_ms`, `start_time`, `end_time`, `num_spans`, `error_count`, 토큰 수, 비용, `llm_span_count`, `tool_span_count`, 루트 스팬의 `attributes`와 `events`, `trace_annotations`. |
| 세션 | 세션의 첫 번째 입력과 마지막 출력. | `session_id`, `user_id`, `duration_ms`, `start_time`, `end_time`, `num_traces`, `num_traces_with_error`, 토큰 수, 비용. |

세션에는 트레이스마다 하나씩, 오래된 순서로 된 `metadata.turns`도 있습니다. 각 턴에는 트레이스 루트 스팬의 `input`, `output`, `metadata`가 있습니다. Phoenix는 최신 1,000개 턴을 포함합니다.

트레이스 평가자는 트레이스의 자식 스팬을 읽을 수 없습니다. 루트 스팬이 없는 트레이스나 세션은 평가되지 않습니다.

## 결과

Phoenix는 각 결과를 스팬, 트레이스, 세션의 주석으로 저장합니다.

| 필드 | 값 |
| --- | --- |
| 이름 | 평가자의 이름. 출력이 둘 이상인 평가자는 `<evaluator name>.<output name>`. |
| 주석자 종류 | LLM 평가자와 결정 평가자는 `LLM`. 코드 평가자는 `CODE`. |

## 평가자 변경

| 변경 | 효과 |
| --- | --- |
| 끄기 | Phoenix가 대기열에 있는 평가자의 평가를 제거합니다. |
| 켜기 | 평가자가 이후에 도착하는 데이터를 평가합니다. 꺼져 있는 동안 도착한 데이터는 평가되지 않습니다. 이전에 평가되지 않았고 새 스팬을 받는 트레이스나 세션은 예외입니다. |
| 필터 또는 샘플링 편집 | Phoenix가 아직 평가하거나 건너뛰지 않은 데이터에 적용됩니다. |
| 프롬프트, 코드 또는 입력 매핑 편집 | 대기열에 있는 평가에도 적용됩니다. |
| 삭제 | 주석은 유지됩니다. 평가자의 트레이스는 삭제됩니다. |

## 재시도

| 실패 | 동작 |
| --- | --- |
| 모델 제공자의 속도 제한, 타임아웃 또는 서버 오류 | Phoenix가 최대 24시간 동안 60초마다 다시 시도합니다. |
| 기타 오류 | Phoenix가 3번 시도한 다음 평가를 실패로 표시합니다. |
| 10분 넘게 실행되는 평가 | Phoenix가 중지합니다. |

실패한 스팬 평가는 다시 실행되지 않습니다. 실패한 트레이스 평가나 세션 평가는 트레이스나 세션이 새 스팬을 받으면 다시 실행됩니다.

## 권한

관리자와 구성원은 프로젝트 평가자를 추가, 편집, 켜기, 끄기, 삭제하고 대기열을 비울 수 있습니다. 뷰어는 할 수 없습니다. [접근 제어](../../settings/access-control-rbac.md)를 참고하세요.

## 서버 설정

| 환경 변수 | 기본값 | 설명 |
| --- | --- | --- |
| `PHOENIX_ONLINE_EVAL_MAX_EVALUATOR_CONCURRENCY` | `50` | Phoenix 서버 하나가 동시에 실행하는 평가의 수. |
| `PHOENIX_ONLINE_EVAL_RETENTION_SECONDS` | `604800`(7일) | 완료된 스팬 평가의 기록을 Phoenix가 보관하는 기간. 주석은 삭제되지 않습니다. |

Phoenix가 읽기 전용 모드이면 프로젝트 평가자는 실행되지 않습니다. [설정](https://arize.com/docs/phoenix/self-hosting/configuration)을 참고하세요.

## API와 CLI

Phoenix 서버 23.0.0 이상이 필요합니다.

| 인터페이스 | 진입점 |
| --- | --- |
| [REST API](https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/evaluators) | `/v1/projects/{project}/evaluators`와 `/v1/project_evaluators/{id}` |
| [Python 클라이언트](https://arize.com/docs/phoenix/sdk-api-reference/python/arize-phoenix-client) | `client.evaluators.project_evaluators` |
| [TypeScript 클라이언트](https://arize.com/docs/phoenix/sdk-api-reference/typescript/packages/phoenix-client/evaluators) | `@arizeai/phoenix-client/evaluators` |
| [CLI](https://arize.com/docs/phoenix/sdk-api-reference/typescript/arizeai-phoenix-cli) | `px project evaluator list`, `get`, `create`, `update`, `delete` |

### REST API로 프로젝트 평가자 추가하기

1. LLM 평가자의 경우 프롬프트를 만듭니다: `POST /v1/prompts`. 프롬프트에는 평가자의 출력마다 도구가 하나씩 있어야 합니다. 도구는 출력의 이름을 가지며, 레이블을 나열하는 `label` 매개변수가 있습니다. 예는 [CLI 레퍼런스](https://arize.com/docs/phoenix/sdk-api-reference/typescript/arizeai-phoenix-cli#px-project-evaluator)를 참고하세요.
2. 평가자를 만듭니다: `POST /v1/evaluators`.
3. 프로젝트에 평가자를 추가합니다: `POST /v1/projects/{project}/evaluators`.

평가자를 끄거나 켜려면 `enabled`와 함께 `PATCH /v1/project_evaluators/{id}`를 보냅니다.

### REST API로 삭제하기

`DELETE /v1/project_evaluators/{id}`는 프로젝트에서 평가자를 제거합니다. 평가자와 프롬프트는 유지됩니다. 이들을 삭제하려면 평가자를 삭제한 다음 프롬프트를 삭제하세요.

### 결과와 상태

- 결과를 읽으려면 평가자의 이름으로 주석을 가져옵니다: `GET /v1/projects/{project}/span_annotations`, `trace_annotations` 또는 `session_annotations`.
- REST API는 평가자의 상태나 대기열을 반환하지 않습니다. **Evaluators** 탭을 사용하세요.

## 다음 단계

- [데이터셋 평가자](../../datasets-and-experiments/how-to-experiments/how-to-dataset-evaluators.md): 같은 종류의 평가자를 데이터셋에 연결합니다.
- [프로젝트 평가자 모니터링하기](monitor.md): 대기열, 상태, 각 평가자의 결과를 다룹니다.
