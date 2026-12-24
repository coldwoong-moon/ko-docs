<!-- 원문: https://docs.langchain.com/langsmith/evaluation-quickstart | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 평가 빠른 시작

[*평가*](evaluation-concepts.md)는 LLM 애플리케이션의 성능을 정량적으로 측정하는 방법입니다. LLM은 예측하기 어렵게 동작할 수 있으며, 프롬프트, 모델, 입력을 조금만 바꿔도 결과가 크게 달라질 수 있습니다. 평가는 실패를 찾아내고, 버전을 비교하고, 더 신뢰할 수 있는 AI 애플리케이션을 만드는 체계적인 방법을 제공합니다.

LangSmith에서 평가를 실행하려면 세 가지 핵심 구성 요소가 필요합니다.

- [*데이터셋*](evaluation-concepts.md#datasets): 테스트 입력의 모음(선택적으로 기대 출력 포함).
- [*대상 함수*](define-target-function.md): 애플리케이션에서 테스트하려는 부분입니다. 새 프롬프트를 사용한 LLM 호출 하나일 수도, 모듈 하나일 수도, 전체 워크플로일 수도 있습니다.
- [*평가자*](evaluation-concepts.md#evaluators): 대상 함수의 출력에 점수를 매기는 함수.

이 빠른 시작에서는 LangSmith SDK나 UI를 사용해 LLM 응답의 정확성을 확인하는 기초 평가를 실행합니다.

## 사전 준비

시작하기 전에 다음을 준비하세요.

- **LangSmith 계정**: [smith.langchain.com](https://smith.langchain.com)에서 가입하거나 로그인합니다.
- **LangSmith API 키**: [API 키 만들기](create-account-api-key.md) 안내를 따릅니다.
- **OpenAI API 키**: [OpenAI 대시보드](https://platform.openai.com/account/api-keys)에서 발급합니다.

!!! tip

    **AI 코딩 어시스턴트를 사용하나요?** [LangSmith 스킬](skills.md)을 설치하면 에이전트가 데이터셋을 만들고, 평가자를 작성하고, 실험을 실행할 수 있습니다.

    ??? note "LangChain 스킬 설치하기"

        내 코딩 에이전트에 LangChain Skills를 설치해서 LangChain, LangGraph, Deep Agents, LangSmith 추적 및 평가 작업을 더 잘 수행하도록 해 줘.

        내가 어떤 코딩 에이전트를 쓰는지 감지한 다음 https://github.com/langchain-ai/langchain-skills 에서 설치해 줘.

        플러그인을 우선해 줘. 플러그인에는 스킬과 함께 LangChain 문서 및 API 레퍼런스 MCP 서버가 들어 있어.

        - Claude Code: `claude plugin install langchain-skills --marketplace langchain-ai/langchain-skills`를 실행해. Claude Code v2.1.292 이전 버전에서는 세션 안에서 `/plugin marketplace add langchain-ai/langchain-skills`를 실행한 다음 `/plugin install langchain-skills@langchain-skills`를 실행해.
        - Codex: `codex plugin marketplace add langchain-ai/langchain-skills`를 실행한 다음 `codex plugin add langchain-skills@langchain-skills`를 실행해.
        - Deep Agents Code: `dcode plugin marketplace add langchain-ai/langchain-skills`를 실행한 다음 `dcode plugin install langchain-skills@langchain-skills`를 실행해.

        Agent Skills를 지원하는 다른 에이전트라면 스킬만 설치해 줘.

        ```bash
        npx skills add langchain-ai/langchain-skills --skill '*' --yes
        ```

        내가 전역 설치를 요청하면 `--global`을 추가해. 사용이 중단된 `langsmith-skills` 저장소의 스킬이 이미 있다면, 먼저 저장소 README의 마이그레이션 단계를 따라 제거해.

        다른 스킬 패키지 이름이나 설치 URL을 지어내지 마. 설치한 뒤에는 새 에이전트 세션을 시작하라고 알려 주고, 스킬을 사용할 수 있는지 확인해 줘.

**UI 또는 SDK 필터를 선택해 해당 안내를 보세요.**

=== "UI"

    ## 1. 워크스페이스 비밀 설정하기

    [LangSmith UI](https://smith.langchain.com)에서 모델 제공자의 API 키를 워크스페이스 비밀(secret)로 추가합니다.

    1. **Settings**를 엽니다. 조직에 워크스페이스가 있으면 사이드바 위쪽에서 **Workspace**를 선택하고 비밀이 필요한 워크스페이스를 고릅니다. **Configuration** 아래에서 **Secrets**를 선택합니다.
    1. **+ Secret**을 클릭합니다. **Provider**에서 모델 제공자를 선택하고 API 키를 입력한 다음 **Save**를 클릭합니다.

    셀프 호스팅 LangSmith를 사용하거나, 제공자가 목록에 없거나, 비밀을 추가할 수 없다면 [워크스페이스 비밀](https://docs.langchain.com/langsmith/workspace-secrets)을 참고하세요.

    ## 2. 프롬프트 만들기

    [플레이그라운드](prompt-engineering-concepts.md#playground)에서는 여러 프롬프트와 새 모델로 평가를 실행하거나 서로 다른 모델 설정을 테스트할 수 있습니다.

    1. [LangSmith UI](https://smith.langchain.com)의 사이드바에서 **Playground**를 클릭합니다.
    1. **Prompts** 패널에서 **system** 프롬프트를 다음과 같이 수정합니다.

        ```
        Answer the following question accurately:
        ```

        **Human** 메시지는 그대로 `{question}`으로 둡니다.

    ## 3. 데이터셋 만들기

    1. **Set up Evaluation**을 클릭하면 페이지 아래쪽에 **New Experiment** 테이블이 열립니다.
    1. **Select or create a new dataset** 드롭다운에서 **+ New** 버튼을 클릭해 새 데이터셋을 만듭니다.

        ![수정한 시스템 프롬프트와, 새 데이터셋을 만드는 드롭다운이 열린 새 실험이 있는 플레이그라운드.](../../langsmith/img/playground-system-prompt-light.png.webp)

    1. 데이터셋에 다음 예제를 추가합니다.

        | Inputs                                                   | Reference Outputs                                 |
        | -------------------------------------------------------- | ------------------------------------------------- |
        | question: Which country is Mount Kilimanjaro located in? | output: Mount Kilimanjaro is located in Tanzania. |
        | question: What is Earth's lowest point?                  | output: Earth's lowest point is The Dead Sea.     |

    1. **Save**를 클릭하고 이름을 입력해 새로 만든 데이터셋을 저장합니다.

    ## 4. 평가자 추가하기

    1. **+ Evaluator**를 클릭하고 **Prebuilt Evaluator** 옵션에서 **Correctness**를 선택합니다.
    1. **Correctness** 패널에서 **Save**를 클릭합니다.

    ## 5. 평가 실행하기

    1. 오른쪽 위의 **Start**를 선택해 평가를 실행합니다. 그러면 [*실험*](evaluation-concepts.md#experiment)이 만들어지고 **New Experiment** 테이블에 미리보기가 나타납니다. 실험 이름을 클릭하면 전체를 볼 수 있습니다.

        ![예제 데이터셋을 사용한 결과의 전체 실험 보기.](../../langsmith/img/full-experiment-view-light.png.webp)

    ## 다음 단계

    !!! tip

        LangSmith에서 실험을 실행하는 방법을 더 알아보려면 [평가 개념 안내](evaluation-concepts.md)를 읽어 보세요.

    - 평가에 대한 자세한 내용은 [평가 문서](evaluation.md)를 참고하세요.
    - [UI에서 데이터셋을 만들고 관리하는 방법](manage-datasets-in-application.md#create-a-dataset-and-add-examples)을 알아보세요.
    - [플레이그라운드에서 평가를 실행하는 방법](run-evaluation-from-playground.md)을 알아보세요.

=== "SDK"

    !!! tip

        이 안내는 오픈 소스 [`openevals`](https://github.com/langchain-ai/openevals) 패키지의 미리 만들어진 LLM-as-judge 평가자를 사용합니다. OpenEvals에는 자주 쓰이는 평가자들이 들어 있어 평가를 처음 접한다면 좋은 출발점입니다. 앱을 더 유연하게 평가하고 싶다면 [완전히 사용자 지정된 평가자를 정의](code-evaluator-ui.md)할 수도 있습니다.

    ## 1. 의존성 설치하기

    터미널에서 프로젝트용 디렉터리를 만들고 환경에 의존성을 설치합니다.

    === "Python"

        ```bash
        mkdir ls-evaluation-quickstart && cd ls-evaluation-quickstart
        python -m venv .venv && source .venv/bin/activate
        python -m pip install --upgrade pip
        pip install -U langsmith openevals openai
        ```

    !!! info

        패키지 관리자로 `yarn`을 사용한다면 `openevals`의 피어 의존성인 `@langchain/core`도 직접 설치해야 합니다. LangSmith 평가 전반에 필요한 것은 아니며, [임의의 사용자 지정 코드로](code-evaluator-ui.md) 평가자를 정의할 수 있습니다.

    ## 2. 환경 변수 설정하기

    다음 환경 변수를 설정합니다.

    - `LANGSMITH_TRACING`
    - `LANGSMITH_API_KEY`
    - `OPENAI_API_KEY`(또는 사용하는 LLM 제공자의 API 키)
    - (선택 사항) `LANGSMITH_WORKSPACE_ID`: LangSmith API 키가 여러 [워크스페이스](administration-overview.md#workspaces)에 연결되어 있다면 이 변수로 사용할 워크스페이스를 지정합니다.

    ```bash
    export LANGSMITH_TRACING=true
    export LANGSMITH_API_KEY="<your-langsmith-api-key>"
    export OPENAI_API_KEY="<your-openai-api-key>"
    export LANGSMITH_WORKSPACE_ID="<your-workspace-id>"
    ```

    !!! note

        Anthropic을 사용한다면 [Anthropic 래퍼](trace-anthropic.md)로 호출을 추적하세요. 다른 제공자는 [traceable 래퍼](annotate-code.md#use-traceable-traceable)를 사용하세요.

    ## 3. 데이터셋 만들기

    1. 파일을 만들고 다음 코드를 추가합니다. 이 코드는 다음을 수행합니다.

        - LangSmith에 연결하기 위해 `Client`를 임포트합니다.
        - 데이터셋을 만듭니다.
        - 예제 [*입력*과 *출력*](evaluation-concepts.md#examples)을 정의합니다.
        - 평가에 사용할 수 있도록 입력과 출력 쌍을 LangSmith의 해당 데이터셋과 연결합니다.

        === "Python"

            ```python
            # dataset.py
            from langsmith import Client

            def main():
                client = Client()

                # Programmatically create a dataset in LangSmith
                dataset = client.create_dataset(
                    dataset_name="Sample dataset",
                    description="A sample dataset in LangSmith."
                )

                # Create examples
                examples = [
                    {
                        "inputs": {"question": "Which country is Mount Kilimanjaro located in?"},
                        "outputs": {"answer": "Mount Kilimanjaro is located in Tanzania."},
                    },
                    {
                        "inputs": {"question": "What is Earth's lowest point?"},
                        "outputs": {"answer": "Earth's lowest point is The Dead Sea."},
                    },
                ]

                # Add examples to the dataset
                client.create_examples(dataset_id=dataset.id, examples=examples)
                print("Created dataset:", dataset.name)

            if __name__ == "__main__":
                main()
            ```

    1. 터미널에서 `dataset` 파일을 실행해 앱 평가에 사용할 데이터셋을 만듭니다.

        === "Python"

            ```bash
            python dataset.py
            ```

        다음과 같은 출력이 나타납니다.

        ```bash
        Created dataset: Sample dataset
        ```

    ## 4. 대상 함수 만들기

    평가할 내용을 담은 [대상 함수](define-target-function.md)를 정의합니다. 이 안내에서는 질문에 답하는 LLM 호출 하나가 담긴 대상 함수를 정의합니다.

    `eval` 파일에 다음을 추가합니다.

    === "Python"

        ```python
        # eval.py
        from langsmith import Client, wrappers
        from openai import OpenAI

        # Wrap the OpenAI client for LangSmith tracing
        openai_client = wrappers.wrap_openai(OpenAI())

        # Define the application logic you want to evaluate inside a target function
        # The SDK will automatically send the inputs from the dataset to your target function
        def target(inputs: dict) -> dict:
            response = openai_client.chat.completions.create(
                model="gpt-6-luna",
                messages=[
                    {"role": "system", "content": "Answer the following question accurately"},
                    {"role": "user", "content": inputs["question"]},
                ],
            )
            return {"answer": response.choices[0].message.content.strip()}
        ```

    ## 5. 평가자 정의하기

    이 단계에서는 앱이 만든 답을 어떻게 채점할지 LangSmith에 알려 줍니다.

    [`openevals`](https://github.com/langchain-ai/openevals)에서 미리 만들어진 평가 프롬프트(`CORRECTNESS_PROMPT`)와, 이를 감싸 애플리케이션의 출력에 점수를 매기는 [*LLM-as-judge 평가자*](evaluation-concepts.md#llm-as-judge)로 만들어 주는 도우미를 임포트합니다.

    !!! info

        `CORRECTNESS_PROMPT`는 `"inputs"`, `"outputs"`, `"reference_outputs"` 변수를 가진 f-문자열일 뿐입니다. 자세한 내용은 [OpenEvals 프롬프트 사용자 지정](https://github.com/langchain-ai/openevals#customizing-prompts)을 참고하세요.

    평가자는 다음을 비교합니다.

    - `inputs`: 대상 함수에 전달된 것(예: 질문 텍스트).
    - `outputs`: 대상 함수가 반환한 것(예: 모델의 답).
    - `reference_outputs`: [3단계](#3-create-a-dataset)에서 각 데이터셋 예제에 붙인 정답.

    강조된 다음 코드를 `eval` 파일에 추가합니다.

    === "Python"

        ```python hl_lines="3 4 21 22 23 24 25 26 27 28 29 30 31"
        from langsmith import Client, wrappers
        from openai import OpenAI
        from openevals.llm import create_llm_as_judge
        from openevals.prompts import CORRECTNESS_PROMPT

        # Wrap the OpenAI client for LangSmith tracing
        openai_client = wrappers.wrap_openai(OpenAI())

        # Define the application logic you want to evaluate inside a target function
        # The SDK will automatically send the inputs from the dataset to your target function
        def target(inputs: dict) -> dict:
            response = openai_client.chat.completions.create(
                model="gpt-6-luna",
                messages=[
                    {"role": "system", "content": "Answer the following question accurately"},
                    {"role": "user", "content": inputs["question"]},
                ],
            )
            return {"answer": response.choices[0].message.content.strip()}

        def correctness_evaluator(inputs: dict, outputs: dict, reference_outputs: dict):
            evaluator = create_llm_as_judge(
                prompt=CORRECTNESS_PROMPT,
                model="openai:gpt-6.1-sol",
                feedback_key="correctness",
            )
            return evaluator(
                inputs=inputs,
                outputs=outputs,
                reference_outputs=reference_outputs
            )
        ```

    ## 6. 실행하고 결과 보기

    평가 실험을 실행하려면 `evaluate(...)`를 호출합니다. 이 함수는 다음을 수행합니다.

    - [3단계](#3-create-a-dataset)에서 만든 데이터셋에서 예제를 가져옵니다.
    - 각 예제의 입력을 [4단계](#4-add-an-evaluator)의 대상 함수로 보냅니다.
    - 출력(모델의 답)을 모읍니다.
    - 출력과 `reference_outputs`를 [5단계](#5-define-an-evaluator)의 평가자에 전달합니다.
    - 모든 결과를 LangSmith에 실험으로 기록해 UI에서 볼 수 있게 합니다.

    1. 강조된 코드를 `eval` 파일에 추가합니다.

        === "Python"

            ```python hl_lines="33 34 35 36 37 38 39 40 41 42 43 44 45 46 47 48 49"
            from langsmith import Client, wrappers
            from openai import OpenAI
            from openevals.llm import create_llm_as_judge
            from openevals.prompts import CORRECTNESS_PROMPT

            # Wrap the OpenAI client for LangSmith tracing
            openai_client = wrappers.wrap_openai(OpenAI())

            # Define the application logic you want to evaluate inside a target function
            # The SDK will automatically send the inputs from the dataset to your target function
            def target(inputs: dict) -> dict:
                response = openai_client.chat.completions.create(
                    model="gpt-6-luna",
                    messages=[
                        {"role": "system", "content": "Answer the following question accurately"},
                        {"role": "user", "content": inputs["question"]},
                    ],
                )
                return {"answer": response.choices[0].message.content.strip()}

            def correctness_evaluator(inputs: dict, outputs: dict, reference_outputs: dict):
                evaluator = create_llm_as_judge(
                    prompt=CORRECTNESS_PROMPT,
                    model="openai:gpt-6.1-sol",
                    feedback_key="correctness",
                )
                return evaluator(
                    inputs=inputs,
                    outputs=outputs,
                    reference_outputs=reference_outputs
                )

            # After running the evaluation, a link will be provided to view the results in langsmith
            def main():
                client = Client()
                experiment_results = client.evaluate(
                    target,
                    data="Sample dataset",
                    evaluators=[
                        correctness_evaluator,
                        # can add multiple evaluators here
                    ],
                    experiment_prefix="first-eval-in-langsmith",
                    max_concurrency=2,
                )
                print(experiment_results)

            if __name__ == "__main__":
                main()
            ```

    1. 평가자를 실행합니다.

        === "Python"

            ```bash
            python eval.py
            ```

    1. 실험 결과의 평가 결과와 메타데이터를 볼 수 있는 링크가 출력됩니다.

        ```
        View the evaluation results for experiment: 'first-eval-in-langsmith-00000000' at: https://smith.langchain.com/o/6551f9c4-2685-4a08-86b9-1b29643deb3d/datasets/e5fde557-c274-4e49-b39d-000000000000/compare?selectedSessions=70b11778-6a28-4cdb-be81-000000000000

        <ExperimentResults first-eval-in-langsmith-00000000>
        ```

    1. 평가 실행 출력의 링크를 따라 [LangSmith UI](https://smith.langchain.com)의 **Datasets & Experiments** 페이지로 이동해 실험 결과를 살펴봅니다. 링크는 **Inputs**, **Reference Output**, **Outputs**를 보여 주는 테이블이 있는, 방금 만든 실험으로 연결됩니다. 데이터셋을 선택하면 결과를 확장해서 볼 수 있습니다.

        ![링크를 따라간 뒤 UI에 나타난 실험 결과.](../../langsmith/img/experiment-results-link-light.png.webp)

    ## 다음 단계

    다음으로 살펴볼 만한 주제는 다음과 같습니다.

    - [평가 개념](evaluation-concepts.md)은 LangSmith 평가의 핵심 용어를 설명합니다.
    - [OpenEvals README](https://github.com/langchain-ai/openevals)에서 사용할 수 있는 모든 미리 만들어진 평가자와 사용자 지정 방법을 볼 수 있습니다.
    - [사용자 지정 평가자 정의하기](code-evaluator-ui.md).
    - 모든 클래스와 함수에 대한 자세한 설명은 [Python](https://reference.langchain.com/python/langsmith) 또는 [TypeScript](https://reference.langchain.com/javascript/langsmith) SDK 레퍼런스를 참고하세요.
