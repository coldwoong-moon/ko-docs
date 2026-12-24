<!-- 원문: https://arize.com/docs/phoenix/evaluation/how-to-evals/multiple-criteria | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 여러 기준 평가하기

Python이나 TypeScript에서 하나의 분류 평가자로 같은 입력을 여러 기준에 따라 채점합니다.

같은 입력의 여러 측면을 확인하려면 여러 기준이 있는 분류 평가자를 사용합니다. 예를 들어 고객 지원 답변이 유용한지, 그리고 개인 정보를 노출하는지 확인할 수 있습니다. 이러한 확인에서 대화 기록을 공유하면 특히 컨텍스트가 길 때 입력 토큰을 절약할 수 있습니다.

언어 모델 심사자를 사용할 때 한 번의 생성에 많은 기준을 결합하면, 각 기준을 따로 평가할 때보다 사람이 지정한 레이블과의 일치도가 낮아질 수 있습니다. 더 많은 기준을 묶기 전에 같은 레이블 지정 예제에서 두 구성을 비교하세요. [심사자 지시문 간의 간섭에 관한 연구](https://arxiv.org/abs/2605.26046)

Phoenix evals SDK로 평가자를 만듭니다. 심사자로 언어 모델이나 결정 모델을 사용할 수 있습니다.

## 평가자 정의하고 실행하기

이름이 있는 기준의 목록을 `choices`로 전달합니다. 공유 컨텍스트는 프롬프트 템플릿에 넣고, 각 기준의 질문은 해당 기준의 `instruction`에서 묻습니다.

=== "Python"

    ```python
    from phoenix.evals import ClassificationEvaluator, Criterion, LLM

    evaluator = ClassificationEvaluator(
        name="support_reply_quality",
        llm=LLM(provider="openai", model="gpt-6-luna"),
        prompt_template="Request: {request}\nReply: {reply}",
        choices=[
            Criterion(
                name="helpfulness",
                instruction="Does the reply address the customer's request?",
                labels={"helpful": None, "unhelpful": None},
                score_map={"helpful": 1, "unhelpful": 0},
            ),
            Criterion(
                name="actionability",
                instruction="Does the reply give a concrete next step?",
                labels={"actionable": None, "vague": None},
                score_map={"actionable": 1, "vague": 0},
            ),
        ],
    )

    scores = evaluator.evaluate(
        {
            "request": "How do I reset my password?",
            "reply": "Select Reset password on the sign-in page.",
        }
    )

    for score in scores:
        print(score.name, score.label, score.score)
    ```

각 기준에는 고유한 `name`, 비어 있지 않은 `instruction`, 설명에 대한 `labels`의 맵이 필요합니다. 설명이 없는 레이블에는 Python에서는 `None`, TypeScript에서는 `null`을 사용합니다. 레이블을 숫자에 매핑하려면 Python에서는 `score_map`, TypeScript에서는 `scoreMap`을 추가합니다. 선택된 레이블에 대한 매핑이 없으면 결과에는 레이블만 있고 숫자 점수는 없습니다.

## 심사자 선택하기

- **언어 모델.** Phoenix는 렌더링된 프롬프트를 한 번 보내고, 각 기준의 레이블과 (지원되는 경우) 설명이 담긴 구조화된 객체 하나를 생성하도록 모델에 요청합니다. 제공자는 도구 호출이나 네이티브 구조화된 출력으로 이 객체를 반환할 수 있습니다. 모델은 한 번의 생성에서 전체 기준을 보므로 다른 기준이 레이블에 영향을 줄 수 있습니다.
- **결정 모델.** Phoenix는 렌더링된 프롬프트를 공유 입력으로 한 번 보내고, 각 기준에 대한 별도의 선택 질문을 함께 보냅니다. 각 질문에는 자체 지시문과 레이블이 있습니다. OpenAI와 Gemini의 Decisions API는 공유 입력에 대한 독립적인 질문을 지원합니다. 어떤 질문에 앞선 답변이 필요하면 그 질문을 따로 실행하고 앞선 답변을 입력에 포함하세요. 성공한 결정 결과에는 제공자가 보고하는 경우 레이블 확률이 포함되며, 글로 된 설명은 없습니다. [OpenAI Decisions API](https://developers.openai.com/api/docs/guides/decisions#ask-multiple-questions) · [Gemini Decisions API](https://aistudio.google.com/docs/decisions-api#request)

같은 기준으로 결정 모델을 사용하려면 예제에서 심사자를 교체하세요.

=== "Python"

    ```python
    from phoenix.evals import DecisionModel

    judge = DecisionModel(provider="openai", model="gpt-6-luna")
    # Pass llm=judge when you create the evaluator.
    ```

설치, 자격 증명, 지원되는 제공자는 [결정 모델 설정하기](configuring-the-decision-model.md)를 참고하세요.

## 결과 읽고 저장하기

두 SDK 모두 정의한 순서대로 기준마다 하나의 결과를 반환합니다. Python은 `Score` 객체의 목록을 반환합니다. TypeScript는 기준 결과의 목록을 반환합니다. 결과의 이름은 기준의 이름입니다.

예를 들어 모델이 잘못된 레이블을 반환해 한 기준이 실패하더라도 평가자는 다른 기준의 성공한 결과를 유지할 수 있습니다. 실패한 결과에는 레이블이나 숫자 점수가 없습니다. 설명에 실패 이유가 있고 메타데이터에 `failure_kind`가 포함됩니다. 요청 수준의 오류는 여전히 평가자 호출을 실패하게 할 수 있습니다.

Python 평가자를 `evaluate_dataframe`에 전달하면 반환되는 데이터프레임에 `helpfulness_score`, `actionability_score`처럼 기준마다 점수 열이 하나씩 포함됩니다. 각 셀에는 점수 딕셔너리가 저장됩니다. Phoenix 실험에서는 두 SDK 모두 기준을 해당 기준의 이름을 딴 별도의 평가로 기록합니다.

## 다음 단계

- [실험](../../datasets-and-experiments/overview-datasets.md): 데이터셋을 만들고 그 데이터셋에서 애플리케이션의 버전을 비교합니다.
- [arize-phoenix-evals](https://arize.com/docs/phoenix/sdk-api-reference/python/arize-phoenix-evals): `arize-phoenix-evals`의 Python 레퍼런스입니다.
- [분류](https://arize.com/docs/phoenix/sdk-api-reference/typescript/packages/phoenix-evals/classification#classify-multiple-criteria): `@arizeai/phoenix-evals`의 기준 평가자입니다.
