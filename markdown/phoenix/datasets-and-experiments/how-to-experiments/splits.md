<!-- 원문: https://arize.com/docs/phoenix/datasets-and-experiments/how-to-experiments/splits | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 분할

대상을 좁혀 실험하기 위해 데이터셋의 선택한 분할에 실험을 실행하는 방법

전체 데이터셋의 일부에 대해서만 실험을 실행하고 싶은 경우가 많습니다. 데이터셋 예제의 이러한 부분 집합을 "분할(split)"이라고 합니다. 일반적인 분할은 다음과 같습니다.

* 나쁜 출력을 자주 만드는 어려운 예제,
* 퓨샷 프롬프트에 사용하는 예제의 분할과, 이와 겹치지 않는 평가용 예제의 분할,
* LLM 파인튜닝을 위한 학습, 검증, 테스트 분할.

전체 데이터셋이 아니라 분할에 실험을 실행하면 관심 있는 특정 유형의 데이터에 대한 에이전트, 워크플로, 프롬프트의 성능을 더 잘 포착하는 평가 지표를 얻습니다.

## 분할 만들고 지정하기

### 분할 만들기

분할은 UI의 데이터셋 페이지에서 만들거나, 데이터셋을 업로드할 때 지정하거나, TypeScript 클라이언트로 프로그램에서 관리할 수 있습니다([코드에서 분할 관리하기](#manage-splits-in-code) 참고).

UI에서 데이터셋을 살펴보면 분할 열과 분할 필터가 있습니다.

![분할 열이 있고 test 분할로 필터링된 support-questions 데이터셋의 예제 표와, test 및 train 분할이 나열된 열린 분할 필터](../../../../phoenix/img/s-images_datasets-and-experiments_how-to-experiments_splits-column-and-filter-2026-12.webp)

분할을 만들려면 표에서 예제를 선택한 다음 도구 모음에서 **Assign to splits**를 선택합니다. 선택한 예제의 분할을 만들려면 **+**를 선택합니다. 분할에는 이름, 설명, 색이 있습니다.

![선택한 예제 3개에 대한 Create Split 대화 상자. 이름 edge-cases, 설명, 색 견본이 있습니다](../../../../phoenix/img/phoenix-docs-images_datasets-and-experiments_how-to-experiments_splits-create-2026-12.webp)

### 분할에 예제 지정하기

분할에 예제를 지정하려면 예제를 선택한 다음 **Assign to splits**를 선택합니다. 분할을 선택하면 선택한 예제가 추가됩니다. 체크된 분할을 선택하면 그 분할에서 예제가 제거됩니다.

![support-questions 데이터셋에서 선택한 예제 3개와 train 분할이 체크된 Assign to splits 메뉴](../../../../phoenix/img/phoenix-docs-images_datasets-and-experiments_how-to-experiments_splits-assign-2026-12.webp)

### 코드에서 분할 관리하기

=== "Python"

    데이터셋을 업로드할 때 각 예제의 분할 이름(일반 문자열 또는 이름의 JSON 목록)이 있는 열의 이름인 `split_key`를 전달해 예제를 분할에 지정합니다. 아직 없는 분할은 만들어집니다.

    ```python
    from phoenix.client import Client

    client = Client()

    dataset = client.datasets.create_dataset(
        name="my-dataset",
        dataframe=df,  # has a "split" column with values like "train" or "test"
        input_keys=["question"],
        output_keys=["answer"],
        split_key="split",
    )
    ```

## 분할에 실험 실행하기

플레이그라운드에서, 또는 Python이나 TypeScript 클라이언트로 분할에 실험을 실행할 수 있습니다.

이 예제의 나머지 부분에서는 `support-questions` 데이터셋을 사용합니다. test 분할에 예제 6개, train 분할에 예제 14개가 있습니다.

=== "UI"

    플레이그라운드의 데이터셋 메뉴에는 All examples와 데이터셋의 각 분할이 나열됩니다.

    ![support-questions 데이터셋의 분할인 All examples, test, train이 열려 있는 플레이그라운드 데이터셋 메뉴](../../../../phoenix/img/s_datasets-and-experiments_how-to-experiments_playground-dataset-split-select-2026-12.webp)

    train 분할의 예제 14개에 실험을 실행하려면 데이터셋 메뉴에서 train 분할을 선택한 다음 **Run**을 선택합니다.

    ![support-questions / train이 선택된 플레이그라운드와 train 분할 예제에 실행한 실험의 출력](../../../../phoenix/img/cs-images_datasets-and-experiments_how-to-experiments_playground-run-on-split-2026-12.webp)

=== "Python"

    분할은 `get_dataset` 클라이언트 메서드로 Phoenix 서버에서 데이터셋을 가져올 때 암시적으로 설정됩니다. 이후의 `run_experiment` 호출은 해당 분할에 속하는 예제에만 실행됩니다.

    ```python
    # pip install arize-phoenix-client
    from phoenix.client import Client
    client = Client()

    # only pulls examples from the selected splits
    dataset = client.datasets.get_dataset(
        dataset="my-dataset",
        splits=["test", "hard_examples"],  # names of previously created splits
    )

    def my_task(input):
        return f"Hello {input['name']}"

    experiment = client.experiments.run_experiment(
        dataset=dataset,  # runs only on the selected splits
        task=my_task,
        experiment_name="greeting-experiment"
    )
    ```

## 분할에 대한 실험 비교하기

속성으로서의 분할은 변경할 수 있으므로 언제든지 분할에 예제를 추가하거나 제거할 수 있습니다. 그러나 일관된 실험 비교를 위해 실험 실행은 실행 시점에 스냅샷으로 저장됩니다. 실험 실행과 실행 대상 분할 사이의 연결은 변경할 수 없으므로, 나중에 분할 지정이 바뀌어도 비교는 정확하게 유지됩니다.

실험 간의 비교는 항상 기준 실험의 스냅샷을 참조합니다. 즉 실험을 비교할 때 시스템은 이후의 분할 지정 변경과 관계없이, 기준 실험이 실행된 시점에 포함되어 있던 정확한 예제 집합을 사용합니다.

예를 들어 "train" 분할에 (특정 예제 ID를 가진) 예제 14개가 있을 때 실험을 실행하면, 이후의 모든 실험 비교에서 바로 그 14개의 예제 ID를 가져와 비교합니다. 나중에 "train" 분할에 예제를 더 추가하거나 일부를 제거하더라도 비교에는 기준 실험의 스냅샷에 있던 원래 예제 14개만 포함됩니다.

비교 대상 실험이 기준 실험의 예제에서 실행되지 않았으면 해당 열에 각 예제마다 No Run이 표시됩니다.

![기준 실험은 train 분할에서, 비교 대상 실험은 test 분할에서 실행되어 비교 대상 열에 각 예제마다 No Run이 표시된 실험 비교](../../../../phoenix/img/-images_datasets-and-experiments_how-to-experiments_splits-compare-no-overlap-2026-12.webp)

실험이 예제를 공유하면 두 열 모두에 실행이 표시됩니다.

![기준 실험은 test 분할에서, 비교 대상 실험은 모든 예제에서 실행되어 두 열 모두에 각 예제의 실행이 표시된 실험 비교](../../../../phoenix/img/ocs-images_datasets-and-experiments_how-to-experiments_splits-compare-overlap-2026-12.webp)

## 다음 단계

- [SDK로 실험 실행하기](running-experiments.md): 데이터셋에 작업과 평가자를 실행합니다.
- [데이터셋 만들기](../how-to-datasets/creating-datasets.md): 파일, 데이터프레임, 추적된 스팬에서 예제를 추가합니다.
- [프롬프트](../../prompt-engineering/overview-prompts.md): 애플리케이션의 프롬프트를 버전으로 관리하고, 테스트하고, 개선합니다.
