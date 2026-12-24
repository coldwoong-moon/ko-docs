<!-- 원문: https://docs.langchain.com/langsmith/insights-batch-reports | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 셀프 호스팅 LangSmith에서 배치 Insights 보고서 생성하기

연속 Insights를 실행하지 않는 셀프 호스팅 LangSmith 설치에서 트레이스 샘플에 대한 일회성 및 예약 Insights 보고서를 생성합니다.

배치 Insights 보고서는 시간 범위에서 트레이스 샘플을 분석하고 사용 패턴, 흔한 에이전트 동작, 실패 모드를 드러내는 카테고리와 하위 카테고리로 그룹화합니다. 보고서는 한 번 실행하거나 일정에 따라 실행할 수 있습니다.

배치 보고서는 [SmithDB](https://docs.langchain.com/langsmith/self-host-smithdb) 대신 ClickHouse에 쿼리하는 셀프 호스팅 LangSmith 설치에서 Insights가 동작하는 방식입니다. LangSmith Cloud와 SmithDB를 사용하는 셀프 호스팅 설치에서는 대신 새 트레이스가 도착할 때마다 분류하는 [연속 Insights](insights.md)를 실행합니다.

단일 [에이전트 환경](agent-environments.md)에 대해 보고서를 실행하면 로컬 실행은 분석하지 않고 프로덕션 트래픽만 분석할 수 있습니다.

!!! note

    Insights는 LangSmith Plus 및 Enterprise [플랜](https://docs.langchain.com/langsmith/pricing-plans)에서 사용할 수 있습니다.

## 사전 준비

- 워크스페이스에서 Insights용으로 설정된 [모델 설정](https://docs.langchain.com/langsmith/model-configurations).
- 보고서를 생성하는 데 필요한 규칙 생성 [권한](https://docs.langchain.com/langsmith/organization-workspace-operations#projects)과 기존 보고서를 보는 데 필요한 에이전트 환경 보기 권한.

## 첫 Insights 보고서 생성하기

=== "UI"

    1. [에이전트 전환기](https://docs.langchain.com/langsmith/navigate-agents)에서 에이전트를 선택하고 **Tracing**으로 이동해 환경을 선택합니다. 보고서는 에이전트 전체가 아니라 한 환경에 대해 실행됩니다.
    1. 오른쪽 위의 **+ New**를 클릭한 다음 **New Insights Report**를 클릭합니다.
    1. 작업의 이름을 입력합니다.
    1. 아직 하지 않았다면 워크스페이스 설정에서 Insights용 [모델을 설정](https://docs.langchain.com/langsmith/model-configurations)합니다.
    1. 에이전트에 대해 알고 싶은 내용에 Insights 보고서를 집중시키기 위한 안내 질문에 답한 다음 **Run job**을 클릭합니다.

    !!! tip

        [작업을 직접 설정](#configure-a-job)하려면 Manual 모드로 전환하세요.

    그러면 백그라운드에서 Insights 보고서가 시작됩니다. 보고서가 완료되기까지 최대 30분이 걸릴 수 있습니다.

=== "SDK"

    [Python SDK](https://docs.langchain.com/langsmith/smith-python-sdk)를 사용해 LangSmith 외부에 저장된 데이터에 대한 Insights 보고서를 생성할 수 있습니다. 프로덕션 시스템, 로그, 기타 소스의 채팅 기록을 분석할 수 있습니다.

    `generate_insights()`를 호출하면 SDK는 다음을 수행합니다.

    1. 채팅 기록을 LangSmith에 트레이스로 업로드합니다.
    1. 업로드한 트레이스에 대한 Insights 보고서를 생성합니다.
    1. [LangSmith UI](https://smith.langchain.com)의 결과 링크를 반환합니다.

    === "Python"

        ```python
        import os
        from langsmith import Client

        client = Client()

        chat_histories = [
            [
                {"role": "user", "content": "how are you"},
                {"role": "assistant", "content": "good!"},
            ],
            [
                {"role": "user", "content": "do you like art"},
                {"role": "assistant", "content": "only Tarkovsky"},
            ],
        ]

        report = client.generate_insights(
            chat_histories=chat_histories,
            name="Customer Support Topics - March 2024",
            instructions="What are the main topics and questions users are asking about?",
            openai_api_key=os.environ["OPENAI_API_KEY"],  # optional if already set as workspace secret
        )

        # client.poll_insights(report=report)
        ```

=== "CLI"

    [LangSmith CLI](langsmith-cli.md)는 [수동 설정](#manual-configuration)의 필드를 사용하는 JSON 파일로 보고서를 만듭니다.

    ```bash
    langsmith insights create --project "<environment-tracer-session-name>" --config insights.json --wait
    ```

    `<environment-tracer-session-name>`을 보고서가 분석할 에이전트 환경의 [`tracer_session_name`](create-an-agent.md#use-an-environment-project)으로 바꾸세요.

    파일 형식과 저장된 설정을 실행하고, 나열하고, 업데이트하는 명령은 [인사이트 관리하기](langsmith-cli.md#manage-insights)를 참고하세요.

!!! note

    스레드 1,000개에 대한 인사이트를 생성하는 비용은 일반적으로 OpenAI 모델에서 \$1.00-\$2.00, 최신 Anthropic 모델에서 \$3.00-\$4.00입니다. 비용은 샘플링하는 스레드 수와 각 스레드의 크기에 비례합니다.

## 결과 이해하기

작업이 완료되면 Insights 보고서 테이블이 있는 **Insights** 탭으로 이동할 수 있습니다. 각 보고서에는 환경의 특정 트레이스 샘플에서 생성된 인사이트가 들어 있습니다.

작업을 클릭하면 자동 생성된 카테고리 집합으로 정리된 트레이스를 볼 수 있습니다.

카테고리와 하위 카테고리를 자세히 살펴보며 해당 트레이스, 피드백, 실행 통계를 볼 수 있습니다.

### 핵심 요약

각 보고서는 트레이스에서 발견된 가장 중요한 패턴에 대한 핵심 요약으로 시작합니다. 다음이 포함됩니다.

- 각 패턴이 얼마나 자주 나타나는지 백분율로 보여 주는 주요 발견.
- 에이전트가 질문과 특히 관련이 깊다고 식별한 트레이스에 대한 클릭 가능한 참조(예: #1, #2, #3).

### 최상위 카테고리

트레이스는 데이터에서 가장 넓은 패턴을 나타내는 최상위 카테고리로 자동 그룹화됩니다.

분포 막대는 각 패턴이 얼마나 자주 발생하는지 보여 주므로, 예상보다 많거나 적게 발생하는 동작을 쉽게 찾을 수 있습니다.

각 카테고리에는 간단한 설명이 있으며, 포함된 트레이스에 대한 다음 집계 지표가 표시됩니다.

- 일반적인 트레이스 통계(오류율, 지연 시간, 비용 등)
- 평가자의 피드백 점수
- 작업의 일부로 추출된 [어트리뷰트](#attributes)

### 하위 카테고리

카테고리를 클릭하면 하위 카테고리로 나뉜 분석이 표시되어, 그 카테고리의 트레이스에 나타난 상호작용 패턴을 더 세밀하게 이해할 수 있습니다.

### 개별 트레이스

카테고리나 하위 카테고리를 클릭해 트레이스 테이블로 들어가면 할당된 트레이스를 볼 수 있습니다. 거기에서 아무 트레이스나 클릭하면 전체 대화 내용을 볼 수 있습니다.

## 작업 설정하기

Insights 보고서는 자동 생성 흐름을 사용하거나 직접 설정해서 만들 수 있습니다.

### 설정 자동 생성하기

1. **New Insights**를 열고 **Auto** 토글이 활성화되어 있는지 확인합니다.
2. 에이전트의 목적, 알고 싶은 내용, 트레이스의 구조에 대한 자연어 질문에 답합니다. Insights가 답변을 초안 설정(작업 이름, 요약 프롬프트, 어트리뷰트, 샘플링 기본값)으로 바꿉니다.
3. 제공자를 선택한 다음 **Generate config**를 클릭해 미리 보거나 **Run job**을 클릭해 바로 시작합니다.

#### 유용한 컨텍스트 제공하기

최상의 결과를 얻으려면 각 질문에 Insights가 필요로 하는 컨텍스트를 한두 문장으로 작성하세요. 무엇을 알고 싶은지, 어떤 신호나 필드가 가장 중요한지, 유용하지 않다고 이미 알고 있는 것은 무엇인지 적습니다. 에이전트가 하는 일과 트레이스의 구조를 명확하게 설명할수록 Insights가 데이터에 대한 여러분의 생각과 맞는 방식으로 예제를 그룹화할 수 있습니다.

#### 트레이스 설명하기

데이터가 어떻게 구성되어 있는지 설명하세요. 단일 실행인지 멀티턴 대화인지, 어떤 입력과 출력에 핵심 정보가 있는지 적습니다. 이는 Insights가 중요한 내용에 집중하는 요약 프롬프트와 어트리뷰트를 생성하는 데 도움이 됩니다. 필요하면 [요약 프롬프트](#summary-prompt) 절의 변수를 직접 지정할 수도 있습니다.

### 모델 선택하기

Insights는 두 가지 모델을 사용합니다.

- **사고 모델**: 클러스터링 단계를 수행합니다(성능이 더 좋고 비용이 더 높음).
- **요약 모델**: 트레이스별 요약을 생성합니다(더 빠르고 비용이 더 낮음).

두 모델 모두 워크스페이스에 설정한 제공자에서 선택합니다. [모델 설정](https://docs.langchain.com/langsmith/model-configurations)에서 특정 모델을 Insights용으로 활성화했다면 개별적으로 선택할 수 있습니다. 개별 모델이 설정되어 있지 않으면 제공자(OpenAI 또는 Anthropic)를 선택하고 Insights가 그 제공자의 기본 모델을 사용합니다.

최상의 결과를 얻으려면 두 역할에 같은 제공자의 모델을 사용하세요.

### 수동 설정

수동 설정을 사용하면 데이터를 그룹화할 카테고리를 미리 정의하거나 특정 피드백 점수 및 필터와 일치하는 트레이스를 대상으로 하는 등 더 세밀하게 제어할 수 있습니다.

#### 트레이스 선택하기

- **샘플 크기**: 분석할 최대 트레이스 수(한도 1,000개).
- **시간 범위**: 이 시간 범위에서 트레이스를 샘플링합니다.
- **필터**: 추가 트레이스 필터입니다. 필터를 조정하면 창에 기준과 일치하는 트레이스 수가 표시됩니다.

#### 카테고리

기본적으로 최상위 카테고리는 해당 트레이스에서 상향식으로 자동 생성됩니다.

관심 있는 특정 카테고리를 미리 알고 있어서 작업이 트레이스를 그 사전 정의된 카테고리로 분류하기를 원하는 경우도 있습니다.

설정의 **Categories** 절에서 사용할 최상위 카테고리의 이름과 설명을 나열하면 됩니다.

하위 카테고리는 사전 정의된 최상위 카테고리 안에서 여전히 알고리즘이 자동 생성합니다.

작업이 완료되면 발견된 최상위 카테고리가 설정에 자동으로 다시 저장되지만, 그 전에 설정에 정의된 카테고리가 없었던 경우에만 그렇습니다. 즉, 이후 예약 실행은 일관성을 위해 그 카테고리를 재사용합니다.

#### 요약 프롬프트

작업의 첫 단계는 모든 트레이스의 간단한 요약을 만드는 것입니다. 그런 다음 이 요약을 분류합니다.

유용한 카테고리를 얻으려면 요약에서 올바른 정보를 추출하는 것이 필수적입니다.

이 요약을 생성하는 데 사용하는 프롬프트를 편집할 수 있습니다. 프롬프트를 편집할 때 고려할 두 가지는 다음과 같습니다.

- 요약 지침: 트레이스 요약에 없는 정보는 생성되는 카테고리에 영향을 주지 않으므로, 각 트레이스에서 어떤 정보를 추출하는 것이 중요한지 명확하게 지시하세요.
- 트레이스 내용: mustache 형식을 사용해 각 트레이스의 어떤 부분을 요약기에 전달할지 지정합니다. 입력과 출력이 많은 큰 트레이스는 비용이 많이 들고 노이즈가 많을 수 있습니다. 트레이스에서 가장 관련 있는 부분만 포함하도록 프롬프트를 줄이면 결과가 개선될 수 있습니다.

다음 템플릿 변수 중 하나 이상을 사용해 각 트레이스의 어떤 부분을 요약기로 보낼지 지정해야 합니다.

| 변수 | 설명 | 예 |
| --- | --- | --- |
| `run.inputs` | 가장 최근 루트 실행의 입력 | `{{run.inputs}}` |
| `run.outputs` | 가장 최근 루트 실행의 출력 | `{{run.outputs}}` |
| `run.error` | 실행이 실패한 경우의 오류 문자열 | `{{run.error}}` |
| `run.feedback` | JSON 블롭 형태의 모든 피드백 점수 | `{{run.feedback}}` |
| `run.feedback.<key>` | 키로 지정한 특정 피드백 점수 | `{{run.feedback.correctness}}` |
| `all_thread_messages` | 스레드의 전체 메시지 기록([스레드](threads.md)가 있는 환경에서만 사용 가능) | `{{all_thread_messages}}` |

점 표기법으로 중첩된 필드에 접근할 수 있습니다. 예를 들어 `{{run.inputs.foo.bar}}`는 마지막 실행의 입력에서 `foo` 안의 `bar` 필드만 포함합니다.

!!! note

    [스레드](threads.md)가 있는 환경에서 Insights는 전체 대화를 분석합니다. `run.*` 변수에는 각 스레드의 가장 최근 루트 실행만 사용됩니다. 전체 대화 기록에 접근하려면 `all_thread_messages`를 사용하세요.

#### 어트리뷰트

요약과 함께, 각 트레이스에서 추출할 추가 문자열, 숫자, 불리언 어트리뷰트를 정의할 수 있습니다.
이 어트리뷰트는 분류 단계에 영향을 줍니다. 어트리뷰트 값이 비슷한 트레이스는 함께 분류되는 경향이 있습니다.
카테고리별로 이 어트리뷰트의 집계도 볼 수 있습니다.

예를 들어 각 트레이스에서 `user_satisfied: boolean` 어트리뷰트를 추출하면, 긍정적인 사용자 경험과 부정적인 사용자 경험을 나누는 카테고리로 알고리즘을 유도하고 카테고리별 평균 사용자 만족도를 볼 수 있습니다.

#### 필터 어트리뷰트

불리언 어트리뷰트에 `filter_by` 매개변수를 사용하면 인사이트를 생성하기 전에 트레이스를 미리 필터링할 수 있습니다. 활성화하면 어트리뷰트가 `true`로 평가되는 트레이스만 분석에 포함됩니다.

Insights 보고서를 특정 트레이스 부분집합에 집중시키고 싶을 때 유용합니다. 예를 들어 오류만 분석하거나, 영어 대화만 살펴보거나, 특정 품질 기준을 충족하는 트레이스만 포함할 수 있습니다.

**동작 방식:**

- Insights용 설정을 만들 때 불리언 어트리뷰트에 `"filter_by": true`를 추가합니다.
- LLM이 요약하는 동안 어트리뷰트 설명에 비추어 각 트레이스를 평가합니다.
- 어트리뷰트가 `false`이거나 없는 트레이스는 인사이트가 생성되기 전에 제외됩니다.

## Insights 보고서 예약하기

Insights 보고서를 반복적으로 자동 실행되도록 예약합니다. 설정을 만들거나 편집할 때 **Schedule** 절에서 다음을 선택하세요.

- **Daily**: 매일 8:00 UTC에 실행됩니다.
- **Weekly on Monday**: 매주 월요일 8:00 UTC에 실행됩니다.
- **Custom**: cron 표현식을 직접 입력합니다(UTC 기준).

각 예약 실행은 저장된 설정을 사용해 새 보고서를 생성합니다. 시간 범위는 동적으로 계산됩니다. 예를 들어 "last 24 hours"는 항상 실행 시점 기준 가장 최근 24시간 구간을 분석합니다.

## 설정 저장하기

**Save as** 버튼을 사용해 나중에 재사용할 수 있도록 설정을 저장할 수 있습니다.
저장된 설정을 사용하면 시간에 따라 Insights 보고서를 비교해 사용자와 에이전트의 동작 변화를 파악할 수 있습니다.

새 Insights 보고서를 만들 때 창 왼쪽 위의 드롭다운에서 이전에 저장한 설정을 선택하세요.
