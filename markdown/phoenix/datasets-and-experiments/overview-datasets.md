<!-- 원문: https://arize.com/docs/phoenix/datasets-and-experiments/overview-datasets | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 실험

AI 애플리케이션 개발 속도는 품질 평가에서 병목이 생깁니다. AI 엔지니어는 어떤 프롬프트나 LLM이 성능, 지연 시간, 비용의 균형을 가장 잘 맞추는지처럼 어려운 절충을 자주 마주하기 때문입니다. 고품질 평가는 개발자가 이런 질문에 더 자신 있게 답하도록 도우므로 매우 중요합니다.

## 데이터셋

데이터셋은 버전이 관리되는 예제의 모음입니다. 각 예제에는 `inputs`와, 선택적으로 참조 `output`이 있습니다. 데이터셋에 대해 실험을 실행하면 프롬프트, 모델, 애플리케이션의 변경이 품질에 미치는 영향을 추적할 수 있습니다. 데이터셋에 담을 수 있는 내용과 만드는 방법은 [데이터셋](concepts-datasets.md)을 참고하세요.

## 실험

실험은 데이터셋의 모든 예제에 대해 애플리케이션의 한 버전을 실행하고 그 출력과 평가 점수를 기록합니다.

[다이어그램: 실험이 모든 데이터셋 예제에 태스크를 실행한 다음 모든 실행에 평가자를 실행하는 방식](https://storage.googleapis.com/arize-phoenix-assets/assets/images/docs-diagrams/experiment-loop.html?theme=light&layout=wide&v=c7adea7b725c78f9)

Phoenix 클라이언트로 실험을 실행하면 먼저 모든 예제에 대해 태스크가 실행됩니다. 태스크는 입력을 읽고 출력을 반환합니다. 모든 태스크 실행이 끝나면 각 평가자가 각 태스크 실행에 대해 실행됩니다. 평가자는 출력, 참조 출력, 입력, 예제 메타데이터를 읽을 수 있으며 점수를 기록합니다. 점수는 결과이지 통과를 뜻하지 않습니다. 참조 출력과 일치하지 않는 출력도 점수를 받습니다. UI에서 실행하는 실험은 태스크 실행이 성공할 때마다 각 실행을 평가합니다.

프롬프트, 모델, 에이전트를 변경한 뒤 같은 데이터셋을 실행한 다음 실험을 비교해 변경이 도움이 되었는지 확인하세요.

- **[UI에서 실험 실행하기](how-to-experiments/running-experiments-in-the-ui.md)**

    플레이그라운드에서 데이터셋에 대해 프롬프트를 실행한 다음 결과를 비교하고 검토합니다.

- **[SDK로 실험 실행하기](how-to-experiments/running-experiments.md)**

    Phoenix 클라이언트를 사용해 코드로 태스크와 평가자를 실행합니다.

- **[Harbor로 실험 실행하기](../integrations/evaluation-integrations/harbor.md)**

    Harbor 에이전트 평가를 Phoenix 실험으로 기록합니다.

## 다음 단계

- [UI에서 실험 실행하기](how-to-experiments/running-experiments-in-the-ui.md): 플레이그라운드에서 데이터셋에 대해 프롬프트를 실행하고 결과를 비교합니다.
- [데이터셋](concepts-datasets.md): 데이터셋에 담기는 내용과 데이터셋의 종류입니다.
