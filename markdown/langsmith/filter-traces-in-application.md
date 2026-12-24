<!-- 원문: https://docs.langchain.com/langsmith/filter-traces-in-application | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 트레이스 필터링하기(ClickHouse)

필터 표시줄, 필터 바로가기, 저장된 필터를 사용해 ClickHouse 기반 LangSmith 에이전트 환경에서 스레드, 트레이스, 실행을 필터링합니다.

에이전트 환경에는 [스레드](observability-concepts.md#threads), [트레이스](observability-concepts.md#traces), [실행](observability-concepts.md#runs) 전반에 걸쳐 대량의 데이터가 쌓일 수 있습니다. LangSmith의 필터링 도구를 사용하면 그 데이터를 정밀하게 탐색하고 분석할 수 있습니다.

필터는 에이전트 전체가 아니라 열려 있는 [환경](agent-environments.md)에 적용됩니다. 에이전트의 여러 환경을 필터링하려면 각 환경을 차례로 필터링하세요.

!!! note

    LangSmith에는 두 가지 필터링 환경이 있으며, 페이지마다 다르게 보일 수 있습니다. 사용 중인 페이지의 필터 컨트롤을 확인해 어느 쪽이 적용되는지 알아보세요.

    - **쿼리를 입력하는 검색 표시줄(보통 왼쪽에 범위 선택기가 있음)**: [트레이스 필터링하기](filter-traces.md)를 참고하세요.
    - **필터 칩을 만드는 Add filter 버튼**: [트레이스 필터링하기(ClickHouse)](#)를 참고하세요.

이 페이지에서는 다음 내용을 설명합니다.

- [필터 표시줄](#create-and-apply-filters)과 **Filter Shortcuts** 패널에서 필터 적용하기
- [어트리뷰트, 전문 콘텐츠, 키-값 쌍으로 필터링하기](#specific-filtering-techniques)
- [필터 설정 저장 및 복사하기](#save-a-filter)
- [Details 보기 안에서 필터링하기](#filter-runs-in-the-details-view)
- 루트 실행이나 자식 실행의 속성으로 필터링하는 [고급 필터](#advanced-filters)

분석을 위해 [API](https://docs.langchain.com/langsmith/smith-api/run/query-runs)나 [SDK](https://reference.langchain.com/python/langsmith/client/Client/list_runs)로 데이터를 프로그래밍 방식으로 내보내려면 대신 [트레이스 내보내기 안내](export-traces.md)를 참고하세요.

## 필터 만들고 적용하기

### 실행 어트리뷰트로 필터링하기

에이전트 환경의 데이터를 필터링하는 방법은 두 가지입니다.

1. **필터**: 환경의 **Tracing** 페이지 왼쪽 위에 있습니다. 여기에서 필터 기준을 만들고 관리합니다.

    - 첫 번째 드롭다운은 기본 보기와 [저장된 보기](#save-a-filter)로 필터링합니다.
    - **Threads**, **Traces**, **Runs**로 빠르게 필터링합니다.
    - **Add filter**를 사용해 어트리뷰트나 전문 검색을 기준으로 [필터를 설정](#specific-filtering-techniques)합니다.

1. **Filter Shortcuts**: 환경의 **Tracing** 페이지 오른쪽 사이드바에 있습니다. 필터 바로가기 표시줄에서는 환경의 실행에 가장 자주 나타나는 어트리뷰트를 기준으로 한 필터에 빠르게 접근할 수 있습니다.

### 필터 연산자

사용할 수 있는 필터 연산자는 필터링하는 어트리뷰트의 데이터 타입에 따라 다릅니다. 일반적인 연산자는 다음과 같습니다.

- **is**: 필터 값과 정확히 일치
- **is not**: 필터 값과 불일치
- **contains**: 필터 값과 부분 일치
- **does not contain**: 필터 값과 부분 불일치
- **is one of**: 목록의 값 중 하나와 일치
- `>` / `<`: 숫자 필드에서 사용 가능

## 구체적인 필터링 기법

### 실행(스팬) 필터링하기

실행(스팬)을 필터링하려면 기본값을 **Traces**에서 **Runs**로 바꿉니다. 예를 들어 실행의 **실행 이름**이나 **실행 유형**으로 필터링하려는 경우에 이렇게 합니다.

실행 메타데이터와 태그도 필터링하기에 유용합니다. 이를 활용하려면 파이프라인의 모든 부분에 태그를 잘 붙여 두어야 합니다. 자세히 알아보려면 [트레이스에 메타데이터와 태그 추가하기](add-metadata-tags.md)를 참고하세요.

필터를 더 지정하면서 각 필터를 개별적으로 클릭해 검색할 어트리뷰트를 업데이트할 수 있습니다.

### 입력과 출력을 기준으로 필터링하기

스레드, 트레이스, 실행의 입력과 출력에 담긴 내용을 기준으로 추적 데이터를 필터링할 수 있습니다.

입력이나 출력을 필터링하려면 두 필드 모두에서 키워드를 찾는 **Full-Text Search** 필터를 사용할 수 있습니다. 더 구체적으로 검색하려면 해당 필드의 내용만 찾는 **{} Input**이나 **Output** 필터를 사용하세요.

!!! note

    성능을 위해 LangSmith는 전문 검색용으로 데이터의 최대 250자까지 인덱싱합니다. 검색 쿼리가 이 한도를 넘으면 대신 [입력/출력 키-값 검색](#filter-based-on-input-output-key-value-pairs)을 사용하는 것이 좋습니다.

다음 방법으로 여러 검색어를 지정해 모든 검색어와 일치하게 할 수도 있습니다.

- **Full-Text Search**에 공백으로 구분한 여러 검색어를 넣습니다.
- 첫 번째 필터를 추가한 뒤 버튼으로 필터를 여러 개 추가합니다.

LangSmith는 텍스트를 나누고 순서에 관계없이 부분적으로 일치하는 키워드를 모두 찾습니다. LangSmith는 일반적인 불용어(nltk 불용어 목록과 몇 가지 흔한 JSON 키워드)를 검색에서 제외합니다.

!!! note

    토큰은 2자 이상이어야 인덱싱됩니다. 한 글자 토큰(예: `a`, `x`)은 검색에서 제외됩니다.

![전문 검색과 입력/출력 필터가 표시된 LangSmith 필터 표시줄. python, tensorflow, embedding, fine, tune이 예시 검색어로 들어 있음](../../langsmith/img/filter-bar-search-light.png.webp)

이미지의 필터를 기준으로 시스템은 입력이나 출력에서 `python`과 `tensorflow`를, 입력에서 `embedding`을, 출력에서 `fine`과 `tune`을 검색합니다.

필요에 따라 필터 경로에서 필터를 제거하면 남은 필터로 검색 범위가 넓어집니다.

### 입력/출력 키-값 쌍을 기준으로 필터링하기

전문 검색 외에도 입력과 출력의 특정 키-값 쌍을 기준으로 필터링할 수 있습니다. 특히 구조화된 데이터를 다룰 때 더 정밀하게 필터링할 수 있습니다.

!!! note

    데이터를 체계적으로 유지하고 검색할 수 있도록 LangSmith는 실행당 최대 100개의 고유 키를 인덱싱합니다. 각 키에는 값당 250자의 글자 수 제한도 있습니다. 데이터가 이 중 하나라도 초과하면 텍스트가 인덱싱되지 않습니다. 이를 통해 빠르고 안정적인 성능을 보장합니다.

키-값 쌍을 기준으로 필터링하는 예로, 다음 입력과 일치시키려면 다음과 같이 합니다.

```json
{
  "input": "What is the capital of France?"
}
```

1. **Add filter**를 선택합니다.
1. 첫 번째 드롭다운에서 **Input**을 선택하고, 두 번째 드롭다운은 **Key**로 둔 채 키로 **input**을 선택합니다.
1. **+ Value**를 클릭하고 값으로 `What is the capital of France?`를 입력합니다.

점 표기법으로 중첩된 키 이름을 선택해 중첩된 키와 일치시킬 수도 있습니다. 예를 들어 출력의 중첩된 키와 일치시키려면 다음과 같이 합니다.

```json
{
  "documents": [
    {
      "page_content": "The capital of France is Paris",
      "metadata": {},
      "type": "Document"
    }
  ]
}
```

**Output Key**를 선택하고 키로 `documents.page_content`를, 값으로 `The capital of France is Paris`를 입력합니다. 그러면 지정한 값을 가진 중첩된 키 `documents.page_content`와 일치합니다.

키-값 필터를 여러 개 추가해 더 복잡한 쿼리를 만들 수 있습니다. 오른쪽의 **Filter Shortcuts**를 사용해 흔한 키-값 쌍으로 빠르게 필터링할 수도 있습니다.

![흔한 키-값 쌍 필터에 빠르게 접근할 수 있는 LangSmith 필터 바로가기 패널](../../langsmith/img/filter-shortcut-pane-light.png.webp)

### 예제: 도구 호출 필터링하기

특정 도구 호출이 포함된 트레이스를 검색하려는 경우가 흔합니다. 도구 호출은 일반적으로 LLM 실행의 출력에 표시됩니다. 도구 호출을 필터링하려면 **Output Key** 필터를 사용합니다.

이 예제는 도구 호출을 필터링하는 방법을 보여 주지만, 같은 논리를 출력의 어떤 키-값 쌍에도 적용할 수 있습니다.

여기서는 필터링하려는 출력이 다음과 같다고 가정합니다.

```json
{
  "generations": [
    [
      {
        "text": "",
        "type": "ChatGeneration",
        "message": {
          "lc": 1,
          "type": "constructor",
          "id": [],
          "kwargs": {
            "type": "ai",
            "id": "run-ca7f7531-f4de-4790-9c3e-960be7f8b109",
            "tool_calls": [
              {
                "name": "Plan",
                "args": {
                  "steps": [
                    "Research LangGraph's node configuration capabilities",
                    "Investigate how to add a Python code execution node",
                    "Find an example or create a sample implementation of a code execution node"
                  ]
                },
                "id": "toolu_01XexPzAVknT3gRmUB5PK5BP",
                "type": "tool_call"
              }
            ]
          }
        }
      }
    ]
  ],
  "llm_output": null,
  "run": null,
  "type": "LLMResult"
}
```

이 예에서 KV 검색은 중첩된 각 JSON 경로를 검색과 필터링에 사용할 수 있는 키-값 쌍으로 매핑합니다.

LangSmith는 이를 다음과 같은 검색 가능한 키-값 쌍 집합으로 나눕니다.

| 키| 값|
| -------------------------------------------------- | ---------------------------------------------------------------------------- |
| `generations.type`                                 | `ChatGeneration`                                                             |
| `generations.message.type`                         | `constructor`                                                                |
| `generations.message.kwargs.type`                  | `ai`                                                                         |
| `generations.message.kwargs.id`                    | `run-ca7f7531-f4de-4790-9c3e-960be7f8b109`                                   |
| `generations.message.kwargs.tool_calls.name`       | `Plan`                                                                       |
| `generations.message.kwargs.tool_calls.args.steps` | `Research LangGraph's node configuration capabilities`                       |
| `generations.message.kwargs.tool_calls.args.steps` | `Investigate how to add a Python code execution node`                        |
| `generations.message.kwargs.tool_calls.args.steps` | `Find an example or create a sample implementation of a code execution node` |
| `generations.message.kwargs.tool_calls.id`         | `toolu_01XexPzAVknT3gRmUB5PK5BP`                                             |
| `generations.message.kwargs.tool_calls.type`       | `tool_call`                                                                  |
| `type`                                             | `LLMResult`                                                                  |

특정 도구 호출을 검색하려면 루트 실행 필터를 제거하고 다음 **Output Key** 검색을 사용합니다.

`generations.message.kwargs.tool_calls.name` = `Plan`

그러면 `tool_calls` 이름이 `Plan`인 루트 실행과 루트가 아닌 실행이 일치합니다.

### 키-값 쌍에 대한 부정 필터링

**{x} Metadata**, **Input**, **Output** 필드에 여러 종류의 부정 필터링을 적용해 특정 실행을 결과에서 제외할 수 있습니다.

예를 들어 메타데이터 키 `phone`이 `1234567890`과 같지 않은 모든 실행을 찾으려면 다음과 같이 합니다.

1. **Metadata Key** 연산자를 `is`로, **Key** 필드를 `phone`으로 설정합니다.
1. **Value** 연산자를 `is not`으로, **Value** 필드를 `1234567890`으로 설정합니다.

그러면 메타데이터 키 `phone`이 있고 값이 `1234567890`이 아닌 모든 실행이 일치합니다.

특정 메타데이터 키가 없는 실행을 찾으려면 **Key** 연산자를 `is not`으로 설정합니다. 예를 들어 `Key` 연산자를 `is not`으로 설정하고 키를 `phone`으로 하면 메타데이터에 `phone` 필드가 없는 모든 실행이 일치합니다.

특정 키도 없고 특정 값도 없는 실행을 필터링할 수도 있습니다. 메타데이터에 `phone` 키도 없고 값이 `1234567890`인 필드도 없는 실행을 찾으려면 키 `phone`에 대해 **Key** 연산자를 `is not`으로, 값 `1234567890`에 대해 **Value** 연산자를 `is not`으로 설정합니다.

마지막으로, 특정 키는 없지만 특정 값은 있는 실행을 필터링할 수도 있습니다. `phone` 키는 없지만 다른 어떤 키의 값이 `1234567890`인 실행을 찾으려면 키 `phone`에 대해 **Key** 연산자를 `is not`으로, 값 `1234567890`에 대해 **Value** 연산자를 `is`로 설정합니다.

!!! tip

    부분 문자열로 일치시키려면 `is not` 대신 `does not contain` 연산자를 사용할 수 있습니다.

## 필터 저장하기

필터를 저장하면 자주 사용하는 필터 설정을 보관하고 재사용할 수 있습니다. 저장된 필터는 한 에이전트의 한 [환경](agent-environments.md)에만 해당합니다. **Production**에 저장한 필터는 **Staging**에서 제공되지 않습니다.

필터를 만든 뒤 **Save as** 버튼을 클릭해 저장합니다. 필터의 이름과 설명을 지정하는 대화 상자가 나타납니다.

필터를 저장하면 보기 드롭다운에서 빠른 필터로 사용할 수 있습니다.

### 저장된 필터 업데이트하기

드롭다운에서 필터를 선택한 상태에서 필터 매개변수를 변경할 수 있습니다. 그런 다음 **Save**를 클릭해 필터를 업데이트합니다.

### 저장된 필터 삭제하기

드롭다운에서 저장된 필터 옆의 아이콘을 클릭하고 휴지통 아이콘을 사용해 필터를 삭제합니다.

## 필터 복사하기

만든 필터를 복사해 동료와 공유하거나, 나중에 재사용하거나, [API](https://docs.langchain.com/langsmith/smith-api/run/query-runs)나 [SDK](https://reference.langchain.com/python/langsmith/client/Client/list_runs)에서 프로그래밍 방식으로 실행을 쿼리할 수 있습니다.

필터를 복사하려면 다음과 같이 합니다.

1. UI에서 필터를 만듭니다.
1. 필터 표시줄의 아이콘을 클릭합니다. 트리 필터나 트레이스 필터를 만들었다면 그것도 복사할 수 있습니다.
1. 그러면 LangSmith 쿼리 언어로 필터를 나타내는 문자열을 얻습니다. 예: `and(eq(is_root, true), and(eq(feedback_key, "user_score"), eq(feedback_score, 1)))`.

쿼리 언어 구문에 대한 자세한 내용은 [트레이스 쿼리 구문](trace-query-syntax.md#filter-query-language)을 참고하세요.

## Details 보기에서 실행 필터링하기

[Details 보기](view-traces.md#details-view)에서 필터를 직접 적용할 수도 있습니다. 실행이 많은 트레이스를 살펴볼 때 유용합니다. 주 실행 테이블 보기에서 사용할 수 있는 것과 같은 필터를 여기에서도 적용할 수 있습니다.

기본적으로 필터와 일치하는 실행만 표시됩니다. 일치하는 실행을 트레이스 트리의 더 넓은 맥락에서 보려면 보기 옵션을 "Filtered Only"에서 "Show All"이나 "Most relevant"로 전환하세요.

!['Filtered Only', 'Show All', 'Most relevant' 보기 모드가 있는 필터 옵션이 표시된 LangSmith 트레이스 보기](../../langsmith/img/trace-view-filter-light.png.webp)

## LangSmith 쿼리 언어로 원시 쿼리 직접 지정하기

[이전에 만든 필터를 복사](#copy-a-filter)했다면 이후 세션에서 이 원시 쿼리를 직접 적용하고 싶을 수 있습니다.

그러려면 Details 보기의 필터 팝오버 아래쪽에 있는 **Switch to raw query**를 클릭합니다. 거기에서 텍스트 상자에 원시 쿼리를 붙여 넣을 수 있습니다.

!!! note

    이렇게 하면 해당 쿼리가 기존 쿼리에 추가되며, 기존 쿼리를 덮어쓰지 않습니다.

## 고급 필터

### 루트의 속성으로 실행(스팬) 필터링하기

루트 실행이 어떤 어트리뷰트를 가진 트레이스에 속하는 실행을 필터링하는 것은 흔한 일입니다. 예를 들어 루트 실행에 긍정적(또는 부정적) 피드백이 연결된 특정 타입의 실행을 필터링하는 경우입니다. 방법은 다음과 같습니다.

1. Threads/Traces/Runs 토글에서 **Runs**를 클릭합니다.
1. 다른 필터 규칙을 추가합니다. 그런 다음 필터 드롭다운 아래쪽의 **Advanced** 필터 링크를 클릭할 수 있습니다.
1. **Trace** 필터를 추가할 수 있는 모달이 열립니다. 이 필터는 이미 필터링한 개별 실행의 모든 부모 실행의 트레이스에 적용됩니다.

### 자식 실행이 특정 어트리뷰트를 가진 실행(스팬) 필터링하기

특정 유형의 하위 실행이 있는 실행을 검색하고 싶을 수 있습니다. 예를 들어 이름이 `Foo`인 하위 실행이 있는 모든 트레이스를 검색하는 경우입니다. `Foo`가 항상 호출되지는 않지만 호출된 경우를 분석하고 싶을 때 유용합니다.

1. Threads/Traces/Runs 토글에서 **Runs**를 클릭합니다.
1. 다른 필터 규칙을 추가합니다. 그런 다음 필터 드롭다운 아래쪽의 **Advanced** 필터 링크를 클릭할 수 있습니다.
1. **Tree** 필터를 추가할 수 있는 모달이 열립니다. 이렇게 하면 지정한 규칙이 이미 필터링한 개별 실행의 모든 자식 실행에 적용됩니다.

### 예제: 트리에 도구 호출 필터가 포함된 모든 실행 필터링하기

[도구 호출 필터링 예제](#example-filtering-for-tool-calls)를 확장해, _트리에_ 도구 필터 호출이 *포함된* 모든 실행을 필터링하려면 **Advanced** 필터 설정의 트리 필터를 사용할 수 있습니다.
