<!-- 원문: https://arize.com/docs/phoenix/datasets-and-experiments/how-to-experiments/evaluate-a-prompt-change | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 코드에서 프롬프트 변경 평가하기

SDK로 데이터셋, 작업, 평가자, 실험을 만든 다음 기준 프롬프트를 편집한 프롬프트와 비교합니다.

[실험 실행하기](../../get-started/get-started-experiments.md)에서는 짧은 스크립트 하나에서 LLM 심사자로 두 프롬프트를 채점합니다. 더 충실하게 테스트하려면 심사자 대신 결정적 코드 평가자, ID와 메타데이터가 있는 예제, UI에서 트레이스로 만든 데이터셋을 사용하세요. 여기의 예제는 청구 지원 답변입니다. 실행 중인 Phoenix가 필요하며 모델 키는 필요하지 않습니다.

기준 프롬프트와 편집한 프롬프트라는 두 작업을 정의하고, 하나의 결정적 평가자로 둘을 채점하고, 차이를 읽습니다. 바로 실행할 수 있는 코드는 [examples/docs](https://github.com/Arize-ai/phoenix/tree/main/examples/docs)에 있습니다.

## 실험 만들고 실행하기

스크립트가 자체 데이터셋을 만들므로 Phoenix에 트레이스가 없어도 실행할 수 있습니다. 각 단계에서 Python 또는 TypeScript를 선택하세요.

1. **<span className="step-title">실험 패키지 설치하기</span>**

    === "Python"

        ```bash
        pip install -U arize-phoenix-client
        ```

2. **<span className="step-title">실험 파일 만들기</span>**

    데이터셋은 두 개의 청구 지원 예제를 사용합니다. 준비가 되면 에이전트에서 선택한 트레이스나 예제로 교체하세요.

    === "Python"

        `experiment.py`라는 파일을 만듭니다.

        ```python
        from phoenix.client import Client

        client = Client()

        dataset = client.datasets.create_dataset(
            name="support-quickstart",
            dataset_description="Support reply examples from the Phoenix quickstart.",
            examples=[
                {
                    "id": "invoice-change",
                    "input": {"text": "Draft a short reply about why an invoice changed."},
                    "output": {
                        "text": "Explain that invoice totals can change when usage, taxes, or plan adjustments are applied."
                    },
                    "metadata": {"kind": "billing"},
                },
                {
                    "id": "renewal-plan-change",
                    "input": {
                        "text": "A customer says their renewal invoice is higher after changing plans."
                    },
                    "output": {
                        "text": "Explain that plan changes can cause prorated usage charges and updated taxes."
                    },
                    "metadata": {"kind": "billing"},
                },
            ],
        )

        def baseline_task(input):
            if "renewal" in input["text"]:
                return "Renewal amounts can change after account updates."
            return "Invoice totals can change when billing settings change."

        def edited_task(input):
            if "renewal" in input["text"]:
                return (
                    "Plan changes can create prorated usage charges and updated taxes on a renewal invoice."
                )
            return "Invoice totals can change when usage, taxes, or plan adjustments are applied."

        def covers_billing_context(output):
            text = output.lower()
            has_usage = "usage" in text or "prorat" in text
            has_taxes = "tax" in text
            has_plan = "plan" in text
            return has_usage and has_taxes and has_plan

        client.experiments.run_experiment(
            dataset=dataset,
            task=baseline_task,
            evaluators=[covers_billing_context],
            experiment_name="support-response-baseline",
        )

        client.experiments.run_experiment(
            dataset=dataset,
            task=edited_task,
            evaluators=[covers_billing_context],
            experiment_name="support-response-edited",
        )
        ```

    각 작업은 데이터셋 예제 하나를 받아 에이전트 출력을 반환합니다. 자체 에이전트의 진입점으로 바꾸세요. 평가자는 의도적으로 결정적입니다. 더 광범위한 LLM-as-a-judge 평가를 추가하기 전에 응답에 포함되어야 하는 청구 컨텍스트를 확인합니다.

3. **<span className="step-title">실험 실행하기</span>**

    === "Python"

        ```bash
        python experiment.py
        ```

        UI에서 이미 트레이스로 데이터셋을 만들었다면 `create_dataset` 호출을 다음으로 바꾸세요.

        ```python
        dataset = client.datasets.get_dataset(dataset="<YOUR DATASET NAME>")
        ```

4. **<span className="step-title">점수 검토하기</span>**

    Phoenix로 돌아가 데이터셋의 **Experiments** 탭을 엽니다. 각 예제의 출력, 평가자 레이블, 점수, 설명을 비교할 수 있습니다.

    ![support-questions 데이터셋의 실험 비교. baseline 응답은 점수 0의 incorrect 레이블을, with-policy 응답은 1.00 높아진 점수 1의 correct 레이블을 받았습니다](../../../../phoenix/img/x-docs-images_datasets-and-experiments_how-to-experiments_compare-score-delta-2026-12.webp)

    *나란히 놓고 보는 실험 비교*

## 지속적인 기준 표시하기

위의 비교는 일시적입니다. 이후 비교의 기준점으로 실험 하나를 고정하려면 [기준 실험 설정하기](running-experiments-in-the-ui.md#set-a-baseline-experiment)를 참고하세요.
