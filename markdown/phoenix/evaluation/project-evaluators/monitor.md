<!-- 원문: https://arize.com/docs/phoenix/evaluation/project-evaluators/monitor | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 프로젝트 평가자 모니터링하기

프로젝트의 **Evaluators** 탭에는 대기열, 각 평가자의 상태, 결과가 표시됩니다.

![지난 한 시간 동안의 support-agent 프로젝트 Evaluators 탭. 대기열 통계, Added vs completed, Queue size, Lag p95 차트와 함께 정상 상태인 평가자 다섯 개의 대기열, 평가 시간 비중, 지연 p95, 실패율, 평균 결과가 표시됩니다](../../../../phoenix/img/ssets_images_phoenix-docs-images_evaluation_project-evaluators_evaluators-tab-2026-12.webp)

## 대기열

평가는 Phoenix가 실행할 때까지 대기열에서 기다립니다. 모든 프로젝트가 같은 대기열을 사용합니다. **Status**는 모든 프로젝트에 대한 것입니다. 나머지 통계는 이 프로젝트에 대한 것입니다.

| 통계 | 설명 |
| --- | --- |
| **Status** | **Healthy**: 평가가 10분 안에 시작됩니다. **Degraded**: 일부 평가가 10분 넘게 기다렸습니다. |
| **In queue** | 시작을 기다리거나, 진행 중이거나, 재시도를 기다리는 평가. |
| **Added per hour** | 최근 1시간 동안 추가된 평가. |
| **Completed per hour** | 실패한 평가를 포함해 최근 1시간 동안 완료된 평가. |
| **Net per hour** | 추가된 수에서 완료된 수와 대기열에서 제거된 수를 뺀 값. 숫자가 양수이면 대기열이 늘어나고 있습니다. |
| **Oldest wait** | 평가가 시작을 기다린 가장 긴 시간. |
| **Evaluation cost** | 평가의 모델 비용. 추적이 꺼진 평가자는 포함되지 않습니다. |

대기열이 늘어나면 평가자의 샘플링을 낮추거나, 필터를 더 좁히거나, 평가자를 끄세요. 서버를 운영한다면 동시에 실행되는 평가의 수를 늘릴 수도 있습니다. [서버 설정](reference.md#server-settings)을 참고하세요.

## 평가자 상태

| 상태 | 설명 | 조치 |
| --- | --- | --- |
| **Healthy** | 평가자가 평가를 실행합니다. | |
| **Queued** | 평가가 대기열에 있고 완료된 것이 없습니다. | |
| **Waiting for spans**, **traces** 또는 **sessions** | 평가자를 켠 뒤로 새 데이터가 도착하지 않았습니다. | |
| **No matching spans**, **traces** 또는 **sessions** | 새 데이터가 도착했지만 필터와 일치하는 것이 없습니다. | 필터를 확인하세요. 새 스팬 평가자는 루트 스팬만 선택합니다. |
| **Degraded** | 평가자의 다음 평가가 10분 넘게 기다렸습니다. | 부하를 줄이세요. [대기열](#queue)을 참고하세요. |
| **Error** | 최근 평가가 실패했습니다. 평가가 성공하면 상태가 바뀝니다. | 평가자를 열고 **Traces**를 선택해 오류를 확인하세요. |
| **Blocked** | 코드 평가자의 샌드박스가 꺼져 있거나 삭제되었습니다. | 샌드박스를 켜거나 다른 샌드박스를 선택하세요. [샌드박스](../../settings/sandboxes.md)를 참고하세요. |
| **Disabled** | 평가자가 꺼져 있습니다. | |

## 평가자 열

| 열 | 설명 |
| --- | --- |
| **in queue** | 대기열에 있는 평가의 수와 가장 오래된 평가의 대기 시간. |
| **eval time share** | 프로젝트의 평가 시간 중 이 평가자가 사용하는 비율. |
| **lag p95** | 평가가 대기열에 들어간 때부터 결과가 나올 때까지의 시간(95번째 백분위수). |
| **failure rate** | 실패한 평가의 비율. |
| **results** | 평균 점수와 이전 시간 범위 대비 변화. |

## 평가자 세부 정보

![correctness 평가자의 세부 정보 페이지. 최근 1시간의 점수, 평가 133건과 실패 0건이 표시된 활동 통계, 프롬프트, 범위가 있습니다](../../../../phoenix/img/ts_images_phoenix-docs-images_evaluation_project-evaluators_evaluator-details-2026-12.webp)

| 탭 | 내용 |
| --- | --- |
| **Overview** | 시간에 따른 점수와 레이블, 평가자의 활동, 설정. |
| **Traces** | 입력, 출력, 지연 시간, 비용이 있는 평가별 트레이스 하나. 실패한 평가에는 오류가 표시됩니다. |
| **Metrics** | 시간에 따른 결과, 상태별 평가, 지연 시간, 비용. |

## 결과

Phoenix는 각 결과를 평가자의 이름을 가진 주석으로 저장합니다.

| 대상 | 주석 |
| --- | --- |
| 스팬 | 스팬에 저장됩니다. |
| 트레이스 | 트레이스에 저장됩니다. 트레이스의 헤더와 **Traces** 표에 표시됩니다. |
| 세션 | 세션에 저장됩니다. **Sessions** 표에 표시됩니다. |

![헤더에 concise-answer와 task-completed 트레이스 주석이 있고 루트 스팬에 correctness와 correctness-mini 주석이 있는 support-agent 트레이스](../../../../phoenix/img/phoenix-docs-images_evaluation_project-evaluators_trace-evaluator-annotations-2026-12.webp)

결과로 데이터를 찾으려면 프로젝트의 **Spans**, **Traces**, **Sessions** 탭을 필터링하세요.

| 결과 위치 | 필터 |
| --- | --- |
| 스팬 | `annotations['correctness'].label == 'incorrect'` |
| 트레이스 | `trace_annotations['task-completed'].label == 'false'` |
| 세션 | `session_annotations['user-friction'].label == 'friction'` |

[필터 표현식](../../tracing/how-to-tracing/filter-expressions.md)을 참고하세요.

## 평가자 비교하기

**Evaluators** 탭에서 두 평가자를 선택해 비교합니다. 예를 들어 더 작은 심사 모델을 시험하려면 `correctness`를 그 모델을 사용하는 `correctness-mini`로 복사하고 둘을 비교하세요.

![correctness와 correctness-mini의 비교 페이지. 시간에 따른 점수, 레이블 분포, Cohen의 카파 0.66과 90% 일치율, 스팬 133개의 커버리지, 레이블 중첩 행렬의 시작 부분이 있습니다](../../../../phoenix/img/s_images_phoenix-docs-images_evaluation_project-evaluators_compare-evaluators-2026-12.webp)

| 섹션 | 내용 |
| --- | --- |
| **Scores over time** | 두 평가자의 점수 또는 레이블. |
| **Distributions** | 각 평가자의 점수 또는 레이블 분포. |
| **Agreement** | 둘 다 평가한 데이터에서 두 평가자가 일치하는 빈도와 Cohen의 카파, 점수 상관관계. |
| **Coverage** | 두 평가자가 모두 평가한 데이터와 하나만 평가한 데이터. |
| **Label overlap** | 한 평가자의 레이블을 다른 평가자의 레이블과 대조한 것. 일치하는 데이터를 보려면 셀을 선택하세요. |

## 대기열 비우기

대기열을 비우면 시작을 기다리는 이 프로젝트의 평가가 제거됩니다. 진행 중인 평가는 완료됩니다. Phoenix는 제거된 평가를 실행하지 않습니다. 관리자와 구성원이 대기열을 비울 수 있습니다.

평가자를 끄면 Phoenix는 대기열에 있는 해당 평가자의 평가도 비웁니다.

## 모든 프로젝트

사이드바의 **Evaluators** 아래에 있는 **Project evaluators** 페이지에는 모든 프로젝트의 프로젝트 평가자가 표시됩니다. 이 페이지에서 모든 프로젝트의 대기열을 비울 수도 있습니다.

## 다음 단계

- [프로젝트](../../tracing/llm-traces/projects.md): 평가자의 결과로 필터링하고 그 바탕이 된 트레이스를 읽습니다.
- [프로젝트 평가자 레퍼런스](reference.md): 설정, API 필드, 기본값을 다룹니다.
