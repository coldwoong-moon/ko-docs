<!-- 원문: https://arize.com/docs/phoenix/evaluation/project-evaluators/overview | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 프로젝트 평가자

프로젝트 평가자는 프로젝트에 도착하는 새 스팬, 트레이스, 세션을 평가합니다. 프로젝트의 **Evaluators** 탭에서 추가하세요. Phoenix는 각 결과를 주석으로 저장합니다.

![지난 한 시간 동안의 support-agent 프로젝트 Evaluators 탭. 대기열 통계, Added vs completed, Queue size, Lag p95 차트와 함께 정상 상태인 평가자 다섯 개의 대기열, 평가 시간 비중, 지연 p95, 실패율, 평균 결과가 표시됩니다](../../../../phoenix/img/ssets_images_phoenix-docs-images_evaluation_project-evaluators_evaluators-tab-2026-12.webp)

평가자는 켠 뒤에 도착하는 데이터에 대해서만 실행됩니다. 이미 프로젝트에 있는 데이터를 평가하려면 [SDK 평가자](../../tracing/how-to-tracing/feedback-and-annotations/evaluating-phoenix-traces.md)를 사용하세요. 실험을 평가하려면 [데이터셋 평가자](../../datasets-and-experiments/how-to-experiments/how-to-dataset-evaluators.md)를 사용하세요.

## 평가 대상

각 평가자는 스팬, 트레이스, 세션 중 한 종류의 데이터를 확인합니다. 필터와 샘플링 비율로 그중 어떤 것을 평가할지 고릅니다.

```mermaid
flowchart LR
  A["New span, trace, or session"] --> B{"Filter and sampling"}
  B -- selected --> C["Evaluator"]
  C --> D["Annotation"]
```

| 대상 | 확인 용도 | 지원 에이전트의 예 |
| --- | --- | --- |
| 스팬 | 모델 호출이나 도구 호출 같은 한 단계. | `correctness`는 각 답변을 확인합니다. |
| 트레이스 | 첫 단계부터 최종 답변까지의 요청 하나. | `task-completed`는 에이전트가 고객이 요청한 일을 했는지 확인합니다. |
| 세션 | 전체 대화. | `user-friction`은 고객의 마지막 메시지가 에이전트를 정정하거나 불만을 제기하는지 확인합니다. |

[다이어그램: 스팬, 트레이스, 세션](https://storage.googleapis.com/arize-phoenix-assets/assets/images/docs-diagrams/evaluation-targets.html?theme=light&layout=wide&v=1329d2587a2ab3ee)

트레이스 평가자는 중간 단계가 아니라 요청과 최종 답변을 읽습니다. 한 단계를 확인하려면 스팬 평가자를 사용하세요. 각 대상이 읽을 수 있는 필드는 [평가자 입력](reference.md#evaluator-input)을 참고하세요.

## 평가 지연

Phoenix는 스팬이 도착하고 얼마 지나지 않아 스팬을 평가합니다. 트레이스나 대화가 언제 끝나는지는 알 수 없습니다. 대신 정해진 시간인 평가 지연 동안 새 활동이 도착하지 않을 때까지 기다린 다음 한 번 평가합니다. 기본값은 5분입니다.

[다이어그램: 프로젝트 평가자가 스팬, 트레이스, 세션에 대해 실행되는 시점](https://storage.googleapis.com/arize-phoenix-assets/assets/images/docs-diagrams/evaluation-delay.html?theme=light&layout=wide&v=e2375abc3218ba9d)

지연은 예상되는 가장 긴 멈춤보다 길게 설정하세요. 예를 들어 기본값을 사용하면 10분 동안 멈춘 지원 대화는 멈춘 동안 평가됩니다. 그 뒤의 메시지는 평가되지 않습니다.

## 비용

LLM 평가자와 결정 평가자는 평가마다 모델 제공자의 API 키로 모델을 호출합니다. 비용을 줄이려면 필터를 좁히거나 샘플링 비율을 낮추세요. **Evaluators** 탭에 각 평가자의 비용이 표시됩니다.

## 평가자 트레이스

Phoenix는 각 평가의 트레이스를 기록하므로 평가자가 무엇을 읽었고 왜 그런 결과를 냈는지 확인할 수 있습니다. 이 트레이스는 프로젝트의 트레이스와 분리되어 보관됩니다. 보려면 평가자를 여세요.

## 다음 단계

- [프로젝트 평가자 추가하기](add-a-project-evaluator.md): 대상, 필터, 샘플링, 입력 매핑을 다룹니다.
- [프로젝트 평가자 모니터링하기](monitor.md): 각 평가자의 대기열, 상태, 결과를 다룹니다.
- [프로젝트 평가자 레퍼런스](reference.md): 설정, 해당 API 필드, 기본값을 다룹니다.
