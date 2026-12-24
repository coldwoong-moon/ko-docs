<!-- 원문: https://docs.langchain.com/langsmith/online-evaluations-code | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 온라인 코드 평가자 설정하기

[온라인 평가](evaluation-concepts.md#online-evaluations)는 프로덕션 [트레이스](observability-concepts.md#traces)에 대한 실시간 피드백을 제공합니다. 문제를 파악하고, 개선을 측정하고, 시간이 지나도 일관된 품질을 보장하는 등 애플리케이션의 성능을 지속적으로 모니터링하는 데 유용합니다.

코드 평가자를 사용하면 LangSmith에서 직접 Python이나 JavaScript로 평가자를 작성할 수 있습니다. 데이터의 구조나 통계적 속성을 검증하는 데 자주 사용됩니다.

!!! note

    온라인 평가자는 기본적으로 트레이스 보존을 연장합니다. 에이전트 환경이 기본 보존을 사용한다면 [개별 평가자에 대해 제외](evaluators.md#manage-evaluator-trace-retention)할 수 있습니다. 다른 작업이 여전히 해당 트레이스를 연장할 수 있습니다. [조직이나 워크스페이스에 대해 확장 보존이 비활성화](https://docs.langchain.com/langsmith/data-purging-compliance#disable-extended-trace-retention)되어 있으면, 저장된 환경 기본값과 관계없이 새로운 보존 업그레이드 없이 평가가 계속됩니다.

!!! tip

    [`langchain-agent-monitoring`](https://github.com/langchain-ai/langchain-skills/tree/main/skills/langchain-agent-monitoring) 스킬은 코딩 에이전트가 품질 신호를 선택하고 온라인 평가자로 프로덕션 트래픽에 점수를 매기도록 돕습니다. 설치하려면 [LangSmith 스킬](skills.md)을 참고하세요.

## 온라인 평가자 보기

에이전트를 선택하고 **Tracing**으로 이동해 환경을 선택합니다. 그 환경의 기존 온라인 평가자를 보려면 **Online Evaluators** 탭을 클릭합니다.

## 온라인 평가자 설정하기

### 1. 온라인 평가자로 이동하기

에이전트를 선택하고 **Tracing**으로 이동해 환경을 선택합니다. **Online Evaluators** 탭을 클릭한 다음 **+ Evaluator**를 클릭해 **Add Evaluator** 패널을 엽니다. 그런 다음 하나를 선택합니다.

- **Create from scratch**: **Code Evaluator**를 선택합니다.
- **Attach an existing evaluator**: 워크스페이스에 이미 있는 코드 평가자를 선택해 재사용합니다.

### 2. 평가자 이름 지정하기

평가자의 이름을 입력합니다. 이 이름은 코드에서 평가자를 참조할 때 사용되며, 이 평가자가 생성하는 피드백의 이름이기도 합니다.

### 3. 필터 만들기

예를 들어 다음을 기준으로 특정 평가자를 적용할 수 있습니다.

- 응답이 만족스럽지 않았음을 나타내는 [사용자 피드백이 남겨진](attach-user-feedback.md) 실행.
- 특정 도구 호출을 수행하는 실행. 자세한 내용은 [도구 호출 필터링](filter-traces-in-application.md#example-filtering-for-tool-calls)을 참고하세요.
- 특정 메타데이터와 일치하는 실행(예: 트레이스를 `plan_type`과 함께 기록하고 엔터프라이즈 고객의 트레이스에서만 평가를 실행하려는 경우). 자세한 내용은 [트레이스에 메타데이터 추가하기](add-metadata-tags.md)를 참고하세요.

!!! note

    LangSmith에는 두 가지 필터링 환경이 있으며, 페이지마다 다르게 보일 수 있습니다. 사용 중인 페이지의 필터 컨트롤을 확인해 어느 쪽이 적용되는지 알아보세요.

    - **쿼리를 입력하는 검색 표시줄(보통 왼쪽에 범위 선택기가 있음)**: [트레이스 필터링하기](filter-traces.md)를 참고하세요.
    - **필터 칩을 만드는 Add filter 버튼**: [트레이스 필터링하기(ClickHouse)](filter-traces-in-application.md)를 참고하세요.

평가자 패널에서 검색 표시줄은 **Trigger On** 아래에 있습니다. **Traces** 또는 **Runs**를 선택하고 **+ Filter**를 클릭한 다음 쿼리를 작성합니다. **Threads**는 [고급 코드 평가자](advanced-code-evaluators.md#evaluate-threads)에만 나타납니다. 단계는 [검색 표시줄로 필터링하기](online-evaluations-llm-as-judge.md#filter-with-the-search-bar)를 참고하세요. 필터 작성기는 **Filters** 아래에 있습니다.

앞선 평가자의 피드백을 처리하려면 이 평가자를 피드백 키로 필터링한 다음 `run["feedback"]`에서 점수를 읽거나, [확장 통계를 포함](evaluators.md#include-extended-stats)해 `run["feedback_stats"]`에서 읽습니다. 예를 들어 `answer_usefulness` 피드백이 있을 때 실행하려면 검색 표시줄에서 `feedback.answer_usefulness:*`를, 필터 작성기에서 `eq(feedback_key, "answer_usefulness")`를 사용합니다. 필터는 피드백을 생성한 평가자가 아니라 피드백 키를 기준으로 하므로, 그 키가 있는 모든 출처의 피드백이 코드 평가자를 트리거합니다. 자세한 내용은 [평가자 연쇄하기](evaluators.md#chain-evaluators)를 참고하세요.

!!! tip

    평가자의 필터를 만들 때 실행을 함께 살펴보면 도움이 되는 경우가 많습니다. 평가자 설정 패널을 열어 둔 상태로 실행을 살펴보고 필터를 적용할 수 있습니다. 실행 테이블에 적용한 필터는 평가자의 필터에 자동으로 반영됩니다.

### 4. (선택 사항) 샘플링 비율 설정하기

샘플링 비율을 설정해 필터링된 실행 중 몇 퍼센트가 자동화 작업을 트리거할지 제어합니다. 예를 들어 비용을 관리하기 위해 트레이스의 10%에만 평가자를 적용하는 필터를 설정하고 싶을 수 있습니다. 그러려면 샘플링 비율을 0.1로 설정하세요.

### 5. (선택 사항) 과거 실행에 규칙 적용하기

과거 실행에 규칙을 적용하려면 **Advanced**를 펼치고 **Backfill** 아래에서 **Apply to past runs from date...**를 선택한 다음 날짜를 입력합니다. 규칙을 만들 때만 가능합니다. 참고: 백필은 백그라운드 작업으로 처리되므로 결과가 바로 표시되지 않습니다.

백필의 진행 상황을 추적하려면 **Tracing** 페이지에서 에이전트 환경의 **Online Evaluators** 탭을 열고 평가자 행의 **Logs**를 클릭하세요. 온라인 평가자 로그는 [자동화 규칙 로그](rules.md#view-logs-for-your-automations)와 비슷합니다.

- 평가자 이름을 추가합니다
- 선택적으로 평가자를 적용할 실행을 필터링하거나 샘플링 비율을 설정합니다.
- **Apply Evaluator**를 선택합니다

## 평가 함수 작성하기

!!! note

    Sandboxes를 사용할 수 있는 경우 LangSmith UI에서 만드는 새 Python 및 JavaScript 코드 평가자는 [고급 코드 평가자](advanced-code-evaluators.md)입니다. 공개 패키지를 설치하고, 네트워크 요청을 보내고, 워크스페이스 비밀로 인증할 수 있습니다.

    고급 기능이 없는 코드 평가자에는 다음과 같은 제한이 있습니다. 고급 기능이 기본값이 되기 전에 만들어진 평가자와 Sandboxes가 없는 배포의 평가자가 여기에 포함됩니다.

    **허용되는 라이브러리**: 모든 표준 라이브러리 함수와 다음 공개 패키지를 임포트할 수 있습니다(버전은 번들된 Pyodide 릴리스가 제공합니다).

    ```
    numpy
    pandas
    jsonschema
    scipy
    scikit-learn
    pyyaml (import as yaml)
    ```

    **네트워크 접근**: 고급 기능이 없는 코드 평가자에서는 인터넷에 접근할 수 없습니다.

코드 평가자는 인라인으로 작성해야 합니다. LangSmith에서 코드 평가자를 설정하기 전에 로컬에서 테스트하는 것이 좋습니다.

UI에는 시작 코드와 함께 코드를 인라인으로 작성할 수 있는 패널이 있습니다.

코드 평가자는 인수 하나를 받습니다.

- `Run`([레퍼런스](run-data-format.md)). 평가할 샘플링된 실행을 나타냅니다.

!!! note

    LangSmith는 데이터셋 샘플로 평가자를 테스트할 때와 평가자가 실험 실행을 채점할 때 데이터셋 예제를 두 번째 인수로 전달합니다. 그 밖의 경우에는 실행만 전달합니다. Python에서 두 경우를 모두 처리하려면 함수를 `perform_eval(run, example=None)`으로 정의하세요. 고급 기능이 없는 코드 평가자에서 `run`만 받는 함수는 `TypeError: perform_eval() takes 1 positional argument but 2 were given`으로 실패합니다.

코드 평가자는 단일 값을 반환합니다.

- 피드백 딕셔너리: 키는 반환할 피드백의 유형이고 값은 그 피드백 키에 부여할 점수인 딕셔너리입니다. 예를 들어 `{"correctness": 1, "silliness": 0}`은 실행에 두 가지 유형의 피드백을 만듭니다. 하나는 실행이 정확하다는 것이고 다른 하나는 우스꽝스럽지 않다는 것입니다.

다음 예제는 실험의 각 실행에 알려진 JSON 필드가 있는지 검증하는 함수입니다.

=== "Python"

    ```python
    import json

    def perform_eval(run):
      output_to_validate = run['outputs']
      is_valid_json = 0

      # assert you can serialize/deserialize as json
      try:
        json.loads(json.dumps(output_to_validate))
      except Exception as e:
        return { "formatted": False }

      # assert output facts exist
      if "facts" not in output_to_validate:
        return { "formatted": False }

      # assert required fields exist
      if "years_mentioned" not in output_to_validate["facts"]:
        return { "formatted": False }

      return {"formatted": True}
    ```

## 평가 함수 저장과 테스트하기

평가자를 저장합니다. 고급 코드 평가자의 경우 [빌드](advanced-code-evaluators.md#build-and-test-the-evaluator)가 끝날 때까지 기다린 다음 **Test**를 클릭해 최근 실행으로 시험해 보세요.

저장한 뒤 평가자는 새로 샘플링된 실행과 백필하도록 선택한 과거 실행을 채점합니다.

동영상 튜토리얼을 선호한다면 Introduction to LangSmith 과정의 [Online Evaluations 동영상](https://academy.langchain.com/pages/intro-to-langsmith-preview)을 확인하세요.
