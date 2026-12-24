<!-- 원문: https://docs.langchain.com/langsmith/online-evaluations-llm-as-judge | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# LLM-as-a-judge 온라인 평가자 설정하기

[온라인 평가](evaluation-concepts.md#online-evaluations)는 프로덕션 트레이스에 대한 실시간 피드백을 제공합니다. 애플리케이션의 성능을 지속적으로 모니터링해 문제를 찾고, 개선을 측정하고, 시간이 지나도 일관된 품질을 유지하는 데 유용합니다.

**[LLM-as-a-judge](evaluation-concepts.md#llm-as-judge)** 평가자는 사람의 판단을 확장 가능하게 대체하는 수단으로 LLM을 사용해 트레이스를 평가합니다. 이 안내는 단일 실행을 평가하는 **실행 수준** 평가자를 다룹니다. 전체 대화 스레드를 평가하려면 [멀티턴 온라인 평가자](online-evaluations-multi-turn.md)를 참고하세요.

!!! note

    온라인 평가자는 기본적으로 트레이스 보존을 연장합니다. 에이전트 환경이 기본 보존을 사용한다면 [개별 평가자에 대해 제외](evaluators.md#manage-evaluator-trace-retention)할 수 있습니다. 다른 작업이 여전히 해당 트레이스를 연장할 수 있습니다. [조직이나 워크스페이스에 대해 확장 보존이 비활성화](https://docs.langchain.com/langsmith/data-purging-compliance#disable-extended-trace-retention)되어 있으면, 저장된 환경 기본값과 관계없이 새로운 보존 업그레이드 없이 평가가 계속됩니다.

!!! tip

    [`langchain-agent-monitoring`](https://github.com/langchain-ai/langchain-skills/tree/main/skills/langchain-agent-monitoring) 스킬은 코딩 에이전트가 품질 신호를 선택하고 온라인 평가자로 프로덕션 트래픽에 점수를 매기도록 돕습니다. 설치하려면 [LangSmith 스킬](skills.md)을 참고하세요.

## 온라인 평가자 보기

[LangSmith UI](https://smith.langchain.com)에서 에이전트를 선택하고 **Tracing**으로 이동한 다음 환경을 선택합니다. 그 환경의 기존 온라인 평가자를 보려면 **Online Evaluators** 탭을 클릭합니다.

## 온라인 평가자 추가하기

1. [LangSmith UI](https://smith.langchain.com)에서 에이전트를 선택하고 **Tracing**으로 이동한 다음 환경을 선택합니다.
1. **Online Evaluators** 탭을 클릭합니다.
1. **+ Evaluator**를 클릭해 **Add Evaluator** 패널을 엽니다.
1. 다음 중 하나를 선택합니다.

    - **Create from scratch**: **LLM-as-a-Judge Evaluator**를 선택합니다.
    - **Attach an existing evaluator**: 워크스페이스에 이미 있는 평가자를 선택해 재사용합니다.
    - **Create from a template**: 준비된 평가자로 시작합니다.

1. 평가자의 이름을 정합니다.

## 평가자를 트리거하는 실행에 필터 적용하기

평가자를 트리거하는 실행에 필터를 적용할 수 있습니다. 다음과 같은 기준으로 평가자를 적용할 수 있습니다.

- 응답이 만족스럽지 않다는 [사용자 피드백](attach-user-feedback.md)이 남겨진 실행.
- 특정 도구 호출을 수행하는 실행. 자세한 내용은 [도구 호출 필터링하기](filter-traces-in-application.md#example-filtering-for-tool-calls)를 참고하세요.
- 특정 메타데이터와 일치하는 실행(예: 트레이스를 `plan_type`과 함께 기록하고 엔터프라이즈 고객의 트레이스에만 평가를 실행하려는 경우). 자세한 내용은 [트레이스에 메타데이터 추가하기](add-metadata-tags.md)를 참고하세요.
- `0.5` 미만의 `correctness` 점수처럼 다른 평가자의 점수가 조건을 충족하는 실행. 자세한 내용은 [평가자 연결하기](evaluators.md#chain-evaluators)를 참고하세요.

!!! note

    LangSmith에는 두 가지 필터링 환경이 있으며, 페이지마다 다르게 보일 수 있습니다. 사용 중인 페이지의 필터 컨트롤을 확인해 어느 쪽이 적용되는지 알아보세요.

    - **쿼리를 입력하는 검색 표시줄(보통 왼쪽에 범위 선택기가 있음)**: [트레이스 필터링하기](filter-traces.md)를 참고하세요.
    - **필터 칩을 만드는 Add filter 버튼**: [트레이스 필터링하기(ClickHouse)](filter-traces-in-application.md)를 참고하세요.

평가자 패널에서 검색 표시줄은 **Trigger On** 아래에 있습니다. 단계는 [검색 표시줄로 필터링하기](#filter-with-the-search-bar)를 참고하세요. 필터 작성기는 **Filters** 아래에 있습니다.

!!! tip

    평가자의 필터를 만들 때 실행을 함께 살펴보면 도움이 되는 경우가 많습니다. 평가자 설정 패널을 열어 둔 상태로 실행을 살펴보고 필터를 적용할 수 있습니다. 실행 테이블에 적용한 필터는 평가자의 필터에 자동으로 반영됩니다.

!!! tip

    이 평가자의 점수를 웹훅 페이로드에 포함하려면 이 에이전트 환경의 웹훅 규칙에 피드백 필터를 추가하세요. 규칙 순서에 의존하지 마세요. 필터를 사용하면 점수가 존재한 뒤에만 웹훅이 실행됩니다. 예를 들어 검색 표시줄에서는 `feedback.answer_usefulness:*`, 필터 작성기에서는 `eq(feedback_key, "answer_usefulness")`를 사용합니다. 자세한 내용은 [웹훅이 실행되기 전에 평가가 완료되도록 보장하기](webhooks.md#ensuring-evaluations-complete-before-the-webhook-fires)를 참고하세요.

### 검색 표시줄로 필터링하기

**Trigger On**은 평가자가 무엇에 대해 실행될지 설정하며, 검색 표시줄이 제공하는 [범위](filter-traces.md#choose-what-a-filter-matches)를 결정합니다.

- **Threads**: 완료된 스레드와 일치합니다. 평가자는 [멀티턴 평가자](online-evaluations-multi-turn.md)가 됩니다.
- **Traces**: 루트 실행하고만 일치합니다.
- **Runs**: 하위 실행을 포함한 모든 실행과 일치합니다.

평가자를 트리거하는 실행을 필터링하려면 다음과 같이 합니다.

1. **Trigger On** 아래에서 **Traces** 또는 **Runs**를 선택합니다.
1. **+ Filter**를 클릭해 검색 표시줄을 엽니다.
1. 검색 표시줄 왼쪽의 범위 선택기에서 범위를 선택합니다.
1. 쿼리를 작성합니다. 예를 들어 `metadata.plan_type:enterprise`는 `plan_type` 메타데이터가 `enterprise`인 실행과 일치합니다. 구문과 필드는 [쿼리 구문](filter-traces.md#query-syntax)과 [필드](filter-traces.md#fields)를 참고하세요.
1. (선택 사항) 다른 범위의 조건을 추가하려면 검색 표시줄 오른쪽의 **Add filter scope** 아이콘을 클릭합니다. 행은 `AND`로 결합됩니다.

에이전트 환경에 뷰로 저장된 필터를 재사용하려면 **Saved filters**를 클릭하고 뷰를 선택하세요. 필터를 뷰로 저장하려면 [필터 저장하기](filter-traces.md#save-a-filter)를 참고하세요. 모든 조건을 제거하려면 **Clear**를 클릭하세요.

`eq(feedback_key, "answer_usefulness")`처럼 [필터 작성기 구문](trace-query-syntax.md#filter-query-language)을 사용하는 필터가 있는 평가자를 열면 LangSmith가 필터를 검색 표시줄 구문으로 변환합니다. 필터의 일부를 변환할 수 없으면 **Update legacy filters** 경고가 나타납니다. 저장하기 전에 검색 표시줄에서 해당 조건을 다시 작성하세요.

**Sample data**는 필터와 일치하는 최근의 성공한 실행을 보여 줍니다. 이 실행을 기준으로 프롬프트 변수를 매핑하세요.

## 샘플링 비율 설정하기

샘플링 비율을 설정해 필터링된 실행 중 몇 퍼센트가 자동화 작업을 트리거할지 제어합니다. 예를 들어 비용을 관리하기 위해 트레이스의 10%에만 평가자를 적용하는 필터를 설정하고 싶을 수 있습니다. 그러려면 샘플링 비율을 0.1로 설정하세요.

## 과거 실행이나 스레드에 규칙 적용하기

과거 실행이나 스레드에 규칙을 적용하려면 **Configure Evaluator** 패널에서 다음과 같이 합니다.

1. **Trigger On** 아래에서 **Traces**, **Runs**, **Threads** 중 하나를 선택합니다. 패널에 필터 작성기가 표시되면 대신 **Source**에서 **Runs** 또는 **Threads**를 선택합니다.
1. **Advanced**를 펼칩니다.
1. **Backfill** 아래에서 **Apply to past runs from date...** 또는 **Apply to past threads from date...**를 선택한 다음 날짜를 입력합니다.

백필은 규칙을 만들 때만 할 수 있습니다. `trajectory` 변수를 사용하는 평가자나 [**Thread** 범위](online-evaluations-multi-turn.md#filter-threads-with-the-search-bar)의 필터가 있는 스레드 수준 규칙에서는 백필을 사용할 수 없습니다. 자세한 내용은 [설정과 제약](online-evaluations-multi-turn.md#settings-and-constraints)을 참고하세요.

[스레드 수준 평가 규칙](online-evaluations-multi-turn.md)을 백필하면 LangSmith는 선택한 시작 날짜와 규칙을 만든 시점 사이에 일치하는 트레이스 활동이 있는 스레드를 찾은 다음 규칙의 필터를 적용합니다. 선택된 각 스레드가 유휴 상태가 되면 LangSmith는 스레드의 루트 실행 이력을 평가하고 스레드의 대표 트레이스에 피드백을 붙입니다. 백필이 끝난 뒤에도 규칙은 활성 상태로 유지되며 일반적인 실시간 흐름으로 새로 일치하는 스레드를 계속 평가합니다.

!!! note

    백필은 백그라운드 작업으로 처리되므로 결과가 바로 나타나지 않습니다.

백필의 진행 상황을 추적하려면 **Tracing** 페이지에서 에이전트 환경의 **Online Evaluators** 탭을 열고 평가자 행의 **Logs**를 클릭하세요. 온라인 평가자 로그는 [자동화 규칙 로그](rules.md#view-logs-for-your-automations)와 비슷합니다.

1. 평가자 이름을 추가합니다.
1. 선택적으로 평가자를 적용할 실행을 필터링하거나 샘플링 비율을 설정합니다.
1. **Apply Evaluator**를 선택합니다.

## 지출 한도 설정하기

이 평가자가 연결된 프로젝트와 데이터셋의 주당 LLM 비용에 상한을 둘 수 있습니다. 기본적으로 조직 전체의 평가자 한도가 적용됩니다. 조직 관리자는 **Advanced** 아래의 **Spend limit** 필드에 사용자 지정 값을 설정해 특정 평가자의 한도를 재정의할 수 있습니다. 재정의를 제거하고 조직 기본값을 다시 상속하려면 **Reset to organization default**를 클릭하세요. 주간 지출이 유효 한도에 도달하면 LangSmith는 월요일 오전 12시(UTC)에 한도가 초기화되거나 한도를 직접 올릴 때까지 해당 프로젝트나 데이터셋에서 평가자를 일시 중지합니다.

자세한 내용은 [평가자 지출 추적 및 제한하기](evaluator-spend.md)를 참고하세요.

## LLM-as-a-judge 평가자 설정하기

자세한 내용은 [LLM-as-a-judge 평가자](llm-as-judge.md#evaluator-templates)를 참고하세요.

OpenAI 모델을 사용하는 온라인 평가자의 비용을 낮추려면 OpenAI의 더 느린 [flex 서비스 등급](llm-as-judge.md#use-the-openai-flex-service-tier)에서 실행할 수 있습니다.

UI에서 사용자 지정 LLM-as-a-judge 평가자를 저장하면 LangSmith가 그 프롬프트를 프롬프트 허브에 자동으로 저장합니다. 프롬프트를 따로 저장할 필요가 없습니다. 찾으려면 **Prompts**를 열고 필터 드롭다운에서 **Used in Evaluators**를 선택하세요. **All Prompts** 필터는 평가자에 연결된 프롬프트를 제외합니다.

새 평가자 프롬프트는 `eval_<evaluator_name>_<8-character suffix>` 형식의 이름을 사용합니다. LangSmith는 평가자 이름을 소문자로 바꾸고 문자, 숫자, 밑줄이 아닌 문자를 밑줄로 바꿉니다. 접미사는 임의의 소문자 또는 숫자 여덟 자입니다.

## 결정 모델을 심사자로 사용하기

LLM 대신 결정 모델을 심사자로 사용할 수 있습니다. 정의한 각 질문은 확률, 선택한 옵션, 점수처럼 타입이 지정된 답을 반환하며, LangSmith는 각각을 자체 피드백 키로 기록합니다. [결정 모델 온라인 평가자 설정하기](online-evaluations-decision-models.md)를 참고하세요.

## 멀티모달 콘텐츠를 평가자에 매핑하기

트레이스에 이미지, 오디오, 문서 같은 멀티모달 콘텐츠가 있다면 이를 평가자 프롬프트에 포함할 수 있습니다. 두 가지 방법이 있습니다.

- **트레이스의 base64 인코딩 콘텐츠 사용하기**: 애플리케이션이 멀티모달 콘텐츠를 트레이스에(예: 실행의 입력이나 출력에) base64로 인코딩된 데이터로 기록한다면, 템플릿 변수를 사용해 평가자 프롬프트에서 이 콘텐츠를 직접 참조할 수 있습니다. 평가자가 트레이스에서 base64 데이터를 추출해 LLM에 전달합니다.
- **트레이스의 첨부 파일 사용하기**: [첨부 파일이 있는 오프라인 평가](evaluate-with-attachments.md)와 비슷하게, 온라인 평가에서 트레이스의 첨부 파일을 사용할 수 있습니다. 트레이스에는 SDK로 기록한 첨부 파일이 이미 들어 있으므로 평가자에서 직접 참조할 수 있습니다.

    1. 데이터셋 페이지에서 **+ Evaluator**를 선택합니다.
    1. **Template variables** 편집기에서 포함할 첨부 파일에 대한 변수를 추가합니다.

        - 특정 첨부 파일을 포함하려면 `{{attachment.file_name}}` 같은 제안된 변수 이름을 사용할 수 있습니다. 이 변수는 첨부 파일 목록에서 `file_name`인 파일을 매핑해 평가자에 전달합니다.
        - 모든 첨부 파일을 포함하려면 `{{attachments}}` 변수를 사용하세요.

    ![입력에 이미지 첨부 파일이 선택된 평가자 편집 모달.](../../langsmith/img/variable-multimodal-content-light.png.webp)

그러면 평가자가 트레이스를 평가할 때 이 첨부 파일에 접근할 수 있습니다. 다음과 같은 작업이 필요한 평가자에 유용합니다.

- 이미지 설명이 트레이스의 실제 이미지와 일치하는지 검증하기.
- 전사 결과가 오디오 입력을 정확하게 반영하는지 확인하기.
- 문서에서 추출한 텍스트가 올바른지 검증하기.
