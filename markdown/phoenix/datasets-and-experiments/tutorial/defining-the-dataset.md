<!-- 원문: https://arize.com/docs/phoenix/datasets-and-experiments/tutorial/defining-the-dataset | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 실험의 기반이 되는 데이터셋 정의하기

데이터셋은 AI 워크플로에서 체계적인 평가와 반복적인 개선의 토대입니다.

- **[전체 TypeScript 튜토리얼을 보며 따라 하기](https://github.com/Arize-ai/phoenix/tree/main/js/examples/apps/experiments-quickstart)**

    처음부터 끝까지 다루는 TypeScript 튜토리얼

## 데이터셋을 만드는 이유

AI 애플리케이션 개발에서는 빠른 반복이 회귀나 품질의 사각지대를 가릴 수 있습니다. 프롬프트 조정, 모델 교체, 아키텍처 변경은 따로 보면 더 좋아 보일 수 있지만 체계적인 평가가 없으면 추측일 뿐입니다.

여기에서 데이터셋이 필요합니다. 데이터셋은 중요하게 여기며 애플리케이션을 체계적으로 테스트하는 데 쓰고 싶은 대표 예제의 구조화된 모음입니다. 데이터셋은 시스템이 발전하는 동안 중요한 테스트 사례에 대한 정의입니다. 각 예제는 애플리케이션이 받을 입력, 예상 출력, 그리고 태그, 오류 유형, 모델 매개변수 같은 메타데이터를 담을 수 있습니다.

데이터셋은 AI 워크플로를 평가하고, 추적하고, 개선하기 위한 신뢰할 수 있는 토대를 제공합니다.

## 데이터셋에 포함해야 할 내용

이상적인 데이터셋은 애플리케이션이 제대로 해내기를 바라는 핵심 동작을 반영합니다. 다음을 포함하는 것을 고려하세요.

- 일반적인 사용자 상호작용을 나타내는 정상 사례 예제.
- 애플리케이션이 과거에 어려움을 겪은 경계 사례.
- 로그, 사용자 피드백, 추적에서 가져온 플래그가 지정되거나 실패한 실행. 개선하려는 구체적인 실패 유형을 보여 줍니다.

만들 만한 유용한 데이터셋 유형은 다음과 같습니다.

- 골든 데이터셋: 신뢰할 수 있는 벤치마크 역할을 하는, 사람이 검증한 출력이나 "이상적인" 출력이 있는 선별된 예제.
- 회귀 데이터셋: 이전에 실패했거나 재발을 막고 싶은 약점을 드러낸 사례.
- 실제 사용자 로그: Phoenix 트레이스로 캡처한 프로덕션 또는 스테이징 로그

일반적인 사례와 어려운 사례를 의도적으로 모으면 코드나 프롬프트가 발전할 때 실험이 의미 있는 변화를 드러내게 됩니다.

# 에이전트 정의하기

실험을 실행하려면 평가할 애플리케이션이나 에이전트가 필요합니다. 이 튜토리얼은 [Agno 프레임워크](../../integrations/agent-frameworks/agno.md)로 만든 고객 지원 에이전트를 사용합니다.

Phoenix는 쉽게 추적하고 평가할 수 있도록 많은 프레임워크 및 LLM 제공자와 통합됩니다. 전체 목록은 다음을 참고하세요.

- **[모든 통합 보기](../../integrations.md)**

    사용할 수 있는 통합 살펴보기

# 골든 데이터셋 만들기

각 예제에 참조 출력(정답이라고도 함)이 포함된 데이터셋인 **골든 데이터셋**을 만듭니다. 골든 데이터셋은 실험에서 성능의 벤치마크 역할을 하며, 반복할 때마다 에이전트의 출력을 측정하고 비교할 수 있는 신뢰할 만한 기준을 제공합니다.

Phoenix에서 실험을 실행하려면 데이터셋이 필요합니다. 데이터셋은 실험이 에이전트를 실행하고 평가하는 데 사용하는 구조화된 예제를 제공합니다. 데이터셋이 없으면 성능을 체계적으로 측정하거나, 에이전트의 여러 버전을 비교하거나, 시간에 따른 개선을 추적할 수 없습니다.

이 예제에서 각 데이터셋 항목에는 다음이 포함됩니다.

- **쿼리**: 에이전트로 보낼 사용자 입력
- **예상 범주(참조 출력)**: 에이전트가 쿼리를 분류해야 하는 범주

데이터셋을 Phoenix에 업로드할 때 데이터셋의 열을 Phoenix가 기대하는 필드에 매핑합니다. 이 매핑은 Phoenix가 데이터를 해석하는 방법을 알려 주며, 매핑이 하나 이상 필요합니다.

열을 다음 필드에 매핑할 수 있습니다.

- **입력 키**: 모델 입력이 있는 열을 식별합니다(예: `["query"]`)
- **출력 키**: 참조 출력이나 정답 출력이 있는 열을 식별합니다(예: `["expected_category"]`)
- **메타데이터 키**: 각 레코드와 연결된 메타데이터가 있는 열을 식별합니다

골든 데이터셋을 만들어 Phoenix에 업로드해 봅시다. 예제 30개를 구성했으며 각 예제는 `expected_category` 필드에 참조 출력이 있습니다. 업로드할 때 `query`를 입력에, `expected_category`를 출력에 매핑합니다.

=== "Python"

    ```python
    import pandas as pd

    data = [
        {"query": "I was charged twice for my subscription this month.", "expected_category": "billing"},
        {"query": "My app crashes every time I try to log in.", "expected_category": "technical"},
        {"query": "How do I change the email on my account?", "expected_category": "account"},
        {"query": "I want a refund because I was billed incorrectly.", "expected_category": "billing"},
        {"query": "The website shows a 500 error.", "expected_category": "technical"},
        {"query": "I forgot my password and cannot sign in.", "expected_category": "account"},
        {"query": "I was billed after canceling my subscription.", "expected_category": "billing"},
        {"query": "The app freezes on startup.", "expected_category": "technical"},
        {"query": "How can I update my billing address?", "expected_category": "account"},
        {"query": "Why was my credit card charged twice?", "expected_category": "billing"},
        {"query": "Push notifications are not working.", "expected_category": "technical"},
        {"query": "Can I change my username?", "expected_category": "account"},
        {"query": "I was charged even though my trial should be free.", "expected_category": "billing"},
        {"query": "The page won't load on mobile.", "expected_category": "technical"},
        {"query": "How do I delete my account?", "expected_category": "account"},
        {"query": "I canceled last week but still see a pending charge and now the app won't open.", "expected_category": "billing"},
        {"query": "Nothing works anymore and I don't even know where to start.", "expected_category": "other"},
        {"query": "I updated my email and now I can't log in — also was billed today.", "expected_category": "account"},
        {"query": "This service is unusable and I want my money back.", "expected_category": "billing"},
        {"query": "I think something is wrong with my account but support never responds.", "expected_category": "account"},
        {"query": "My subscription status looks wrong and the app crashes randomly.", "expected_category": "billing"},
        {"query": "Why am I being charged if I can't access my account?", "expected_category": "billing"},
        {"query": "The app broke after the last update and now billing looks incorrect.", "expected_category": "technical"},
        {"query": "I'm locked out and still getting charged — please help.", "expected_category": "billing"},
        {"query": "This feels like both a billing and technical issue.", "expected_category": "billing"},
        {"query": "Everything worked yesterday, today nothing does.", "expected_category": "technical"},
        {"query": "I don't recognize this charge and the app won't load.", "expected_category": "billing"},
        {"query": "Account settings changed on their own and I was billed.", "expected_category": "account"},
        {"query": "I want to cancel but can't log in.", "expected_category": "account"},
        {"query": "The system is broken and I'm losing money.", "expected_category": "billing"},
    ]

    # Create DataFrame
    dataset_df = pd.DataFrame(data)
    ```

### 데이터셋 업로드하기

=== "Python"

    ```python
    import phoenix as px
    from phoenix.client import Client

    px_client = Client()

    dataset = px_client.datasets.create_dataset(
        dataframe=dataset_df,
        name="support-ticket-queries",
        input_keys=["query"],
        output_keys=["expected_category"],
    )
    ```

업로드하면 Phoenix UI에 데이터셋이 다음과 같이 나타납니다.

![예제 30개가 있는 support-ticket-queries 데이터셋의 Examples 탭. 각 행은 티켓 쿼리를 입력으로, billing, technical, account 같은 예상 범주를 출력으로 가집니다](../../../../phoenix/img/docs-images_datasets-and-experiments_tutorial_support-ticket-queries-examples-2026-12.webp)

# 다음 단계

이제 Phoenix에 데이터셋을 업로드했으므로 실험을 실행해 에이전트의 성능을 평가할 준비가 되었습니다.

- **[골든 데이터셋과 코드 평가로 실험 실행하기](run-experiments-with-code-evals.md)**

    골든 데이터셋 실험
