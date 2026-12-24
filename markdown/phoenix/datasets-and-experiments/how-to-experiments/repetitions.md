<!-- 원문: https://arize.com/docs/phoenix/datasets-and-experiments/how-to-experiments/repetitions | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 반복

반복을 활용해 비결정적인 LLM 출력을 파악하는 방법

!!! info

    반복은 Phoenix [11.37.0](https://github.com/Arize-ai/phoenix/releases/tag/arize-phoenix-v11.37.0)과 이를 지원하는 클라이언트에서 사용할 수 있습니다

LLM은 확률적이므로 제공된 프롬프트가 정확히 같아도 생성 결과가 다를 수 있습니다. 한 번의 실행으로는 주어진 변경이 태스크를 개선하는지 악화시키는지 확실히 알 수 없으므로 특정 변경이 타당한지 판단하기 어려울 수 있습니다.

그렇다면 실행할 때마다 결과가 달라질 수 있을 때는 어떻게 해야 할까요? 바로 이때 반복이 필요합니다. 반복은 변동이 생기기 쉬운 시스템, 특히 더 "에이전트적인" 시스템에서 불확실성을 줄이는 데 도움이 됩니다.

## 반복 설정하기

phoenix 클라이언트로 실험을 실행할 때마다 반복을 설정할 수 있습니다. **repetitions** 매개변수는 태스크에서 각 **예제**를 몇 번 사용할지 결정합니다. 따라서 예제가 3개이고 반복이 2회이면 태스크는 6번 실행되고 6번 평가됩니다.

=== "Python"

    ```python
    from phoenix.client import Client
    client = Client()
    dataset = client.datasets.get_dataset(dataset="my-dataset")

    def my_task(input):
        return f"Hello {input['name']}"

    experiment = client.experiments.run_experiment(
        dataset=dataset,
        task=my_task,
        experiment_name="greeting-experiment",
        repetitions=3
    )
    ```

## 반복 보기

반복을 사용해 실험을 실행했다면 각 출력의 위쪽에 화살표 아이콘이 표시됩니다. 아래쪽에는 평가의 평균과 현재 보고 있는 평가의 점수가 표시됩니다. 화살표를 클릭해 반복을 넘겨 보거나 확장 아이콘을 클릭해 전체 세부 정보를 볼 수 있습니다.

![3회 중 1번째 반복을 표시한 실험 출력 셀. 반복을 바꾸는 화살표가 있고, 출력 아래에는 이 반복의 점수가 전체 반복의 평균 점수 옆에 표시됩니다](../../../../phoenix/img/enix-docs-images_datasets-and-experiments_how-to-experiments_repetitions-grid-2026-12.webp)

[동영상](https://storage.googleapis.com/arize-phoenix-assets/assets/videos/docs/datasets-and-experiments/how-to-experiments/repetitions-cycle.mp4)

*그리드와 실행 세부 정보에서 반복을 넘겨 봅니다*

## 다음 단계

- [프롬프트](../../prompt-engineering/overview-prompts.md): 애플리케이션의 프롬프트를 버전 관리하고, 테스트하고, 개선합니다.
