<!-- 원문: https://docs.langchain.com/langsmith/prompt-template-format | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 프롬프트 템플릿 형식 안내

이 페이지에서는 [플레이그라운드](prompt-engineering-concepts.md#playground), [프롬프트 허브](manage-prompts.md#public-prompt-hub), [평가자](evaluation-concepts.md#evaluators)에서 지원하는 [프롬프트 템플릿](prompt-engineering-concepts.md#prompts-vs-prompt-templates) 형식을 설명합니다. 프롬프트 템플릿을 사용하면 런타임에 채워지는 동적 자리표시자가 있는 재사용 가능한 프롬프트를 만들 수 있습니다.

!!! tip

    프롬프트 엔지니어링과 프롬프트 템플릿에 대한 전반적인 개요는 [개념](prompt-engineering-concepts.md#prompts-vs-prompt-templates) 페이지를 참고하세요.

LangSmith는 복잡도에 따라 알맞게 쓸 수 있는 두 가지 프롬프트 템플릿 형식을 지원합니다.

| 형식 | 구문 | 적합한 용도 |
|--------|--------|----------|
| **f-string** | `{variable}` | 기본적인 변수 치환만 있는 간단한 프롬프트 |
| **mustache** | `{{variable}}` | 반복문, 조건문, 중첩 데이터, 평가자가 있는 복잡한 프롬프트 |

[F-string 구문](#f-string-syntax)은 단순한 프롬프트에 이상적입니다. [Mustache](#mustache-syntax)는 복잡한 데이터 구조와 로직을 처리하는 기능을 제공하므로 평가자와 고급 사용 사례에 유용합니다.

[UI](https://smith.langchain.com)에서 형식을 전환할 수 있습니다. 가능한 경우 LangSmith가 [템플릿을 자동으로 변환](#conversion-between-formats)하지만, 일부 mustache 기능(반복문과 조건문 등)은 f-string 형식으로 변환할 수 없습니다.

!!! info

    이 페이지의 예제는 [플레이그라운드](https://smith.langchain.com/playground)에서 테스트해 보세요. 플레이그라운드의 프롬프트 설정 메뉴에서 **Prompt format**을 전환합니다.

## F-string 구문

F-string 템플릿은 중괄호 한 쌍을 쓰는 Python 스타일 형식인 `{variable}`을 사용합니다. LangSmith는 Python [f-string 구문](https://realpython.com/python-f-strings/)의 [단순화된 일부](#limitations)를 사용합니다. 기본적인 변수 치환만 지원하고 Python 표현식과 서식 옵션 전체를 지원하지는 않습니다. 데이터 구조가 평탄하고 프롬프트에 값만 넣으면 되는 경우 f-string이 이상적입니다.

### 기본 변수

변수는 입력 데이터의 값으로 대체됩니다. 변수 이름은 정확히 일치해야 합니다(대소문자 구분).

```python
# Template
Hello, {name}! Welcome to {company}.

# Input
{
  "name": "Ashley",
  "company": "LangChain"
}

# Output
Hello, Ashley! Welcome to LangChain.
```

템플릿이 실행되면 LangSmith는 입력 객체에서 각 변수 이름을 찾아 `{name}`을 `name` 키의 값으로 바꿉니다.

### 변수 이름

F-string 변수 이름은 단순한 문자열 식별자로 취급됩니다. 점, 대괄호, 특수 문자는 포함할 수 없으며 영숫자와 밑줄만 사용할 수 있습니다.

```python
# Template
Hello, {name}!
Your topic is: {topic}

# Input
{
  "name": "Ashley",
  "topic": "LangSmith"
}

# Output
Hello, Ashley!
Your topic is: LangSmith
```

입력에 `{"user": {"name": "Ashley"}}`처럼 중첩된 객체가 있으면 f-string 형식에서 `{user.name}`으로 중첩된 값에 접근할 수 **없습니다**. 점은 경로 구분자가 아니라 변수 이름의 일부로 취급됩니다(문자 그대로 `"user.name"`이라는 키를 찾습니다). 중첩된 값에 접근하려면 대신 [mustache 형식](#mustache-syntax)을 사용하세요.

### 리터럴 중괄호

출력에 실제 중괄호를 넣어야 할 때가 있습니다(예: JSON 예제나 코드 조각). 이렇게 하려면 **중괄호를 두 번** 씁니다.

```python
# Template
Use double braces for literals: {{not_a_variable}}
But single braces for variables: {variable}

# Input
{
  "variable": "value"
}

# Output
Use double braces for literals: {not_a_variable}
But single braces for variables: value
```

템플릿 파서는 `{{`를 변수 자리표시자가 아니라 이스케이프된 중괄호로 인식합니다. 한 쌍의 중괄호 `{...}`만 변수로 취급됩니다.

### 제한 사항

LangSmith의 f-string 구현은 템플릿을 단순하고 예측 가능하게 유지하기 위해 제한되어 있습니다. 다음 기능은 **지원하지 않습니다**.

- **중첩 접근을 위한 점 표기법:** `{user.name}`으로 중첩된 객체에 접근할 수 없습니다. `"user.name"` 문자열 전체가 하나의 변수 이름으로 취급됩니다.
- **서식 지정자:** 숫자 서식에 `{price:.2f}`를, 백분율에 `{rate:.1%}`를 사용할 수 없습니다.
- **표현식:** `{x + y}`, `{len(items)}`, `{value if condition else default}`를 사용할 수 없습니다.
- **함수 호출:** `{str.upper()}`나 다른 메서드 호출을 사용할 수 없습니다.
- **반복문이나 조건문:** 제어 흐름 구조가 없습니다.
- **배열 인덱싱:** `{items[0]}`으로 배열 요소에 접근할 수 없습니다.

이러한 고급 기능이 필요하면 **대신 mustache 형식을 사용하세요**.

## Mustache 구문

[Mustache](https://mustache.github.io/mustache.5.html)는 "로직 없는(logic-less)" 템플릿 언어입니다. 임의의 코드 실행은 허용하지 않지만 섹션을 통해 구조화된 제어 흐름을 제공합니다. 복잡한 표현식을 작성할 수 없고 대신 데이터의 구조로 렌더링할 내용을 제어하기 때문에 "로직 없는" 언어라고 부릅니다.

Mustache는 복잡한 데이터 구조와 동적 렌더링을 위해 설계되었습니다. 다음과 같은 경우에 꼭 필요합니다.

- **평가자:** 스레드 기록과 대화 컨텍스트 처리.
- **퓨샷 프롬프팅:** 예제 리스트 순회.
- **중첩 데이터:** 깊이 중첩된 객체와 배열에 접근.
- **조건부 콘텐츠:** 데이터의 유무에 따라 다른 텍스트 표시.

이중 중괄호 구문 `{{variable}}`이 f-string과 다른 점입니다.

### 기본 변수

f-string과 마찬가지로 mustache는 변수를 값으로 대체합니다.

```mustache
{{!-- Template --}}
Hello, {{name}}! Welcome to {{company}}.

{{!-- Input --}}
{
  "name": "Ashley",
  "company": "LangChain"
}

{{!-- Output --}}
Hello, Ashley! Welcome to LangChain.
```

!!! note

    `{{!-- ... --}}`는 mustache 주석이며 출력에 나타나지 않습니다. [주석](#comments) 절을 참고하세요.

### 중첩 객체 접근

점 표기법으로 중첩된 객체를 탐색할 수 있습니다.

```mustache
{{!-- Template --}}
User: {{user.name}}
Email: {{user.profile.email}}

{{!-- Input --}}
{
  "user": {
    "name": "Billy",
    "profile": {
      "email": "billy@example.com"
    }
  }
}

{{!-- Output --}}
User: Billy
Email: billy@example.com
```

템플릿 엔진은 데이터 구조에서 `user` → `profile` → `email` 경로를 따라갑니다. 점 하나가 중첩 수준 하나를 나타냅니다.

실제 데이터는 중첩된 경우가 많습니다(예: API 응답, 데이터베이스 레코드 등). Mustache를 사용하면 데이터를 먼저 평탄화하지 않고도 자연스럽게 다룰 수 있습니다.

### 섹션

섹션은 mustache의 핵심 기능입니다. 섹션은 `{{#name}}`으로 시작해 `{{/name}}`으로 끝납니다. 그 안에서 일어나는 일은 값에 따라 다릅니다.

- **배열:** 요소마다 콘텐츠를 반복합니다.
- **객체:** 그 객체를 컨텍스트로 사용해 한 번 렌더링합니다.
- **참으로 평가되는 값:** 한 번 렌더링합니다.
- **거짓으로 평가되는 값(false, null, undefined, 빈 배열):** 렌더링하지 않습니다.

다음 예제에서 `{{#items}}` 섹션은 `items` 배열을 순회합니다. 반복할 때마다 섹션 안의 변수(`{{name}}`, `{{price}}` 등)는 현재 배열 요소를 기준으로 해석됩니다.

```mustache
{{!-- Template --}}
Shopping List:
{{#items}}
  - {{name}}: ${{price}}
{{/items}}

{{!-- Input --}}
{
  "items": [
    {"name": "Apple", "price": "1.50"},
    {"name": "Banana", "price": "0.75"},
    {"name": "Orange", "price": "2.00"}
  ]
}

{{!-- Output --}}
Shopping List:
  - Apple: $1.50
  - Banana: $0.75
  - Orange: $2.00
```

섹션을 사용하면 반복되는 텍스트를 수동으로 구성할 필요가 없습니다. 평가자에서는 섹션을 사용해 대화 메시지나 [퓨샷 예제](#few-shot-examples)를 순회합니다.

깊이 중첩된 계층적 데이터의 경우 여러 섹션을 중첩해 배열과 객체가 여러 수준으로 된 복잡한 구조를 처리할 수 있습니다.

```mustache
{{!-- Template --}}
{{#company}}
Company: {{name}}
{{#departments}}
  Department: {{dept_name}}
  {{#employees}}
    - {{employee_name}} ({{role}})
  {{/employees}}
{{/departments}}
{{/company}}

{{!-- Input --}}
{
  "company": {
    "name": "TechCorp",
    "departments": [
      {
        "dept_name": "Engineering",
        "employees": [
          {"employee_name": "Ashley", "role": "Senior Engineer"},
          {"employee_name": "Billy", "role": "Engineer"}
        ]
      },
      {
        "dept_name": "Sales",
        "employees": [
          {"employee_name": "Carol", "role": "Sales Manager"}
        ]
      }
    ]
  }
}

{{!-- Output --}}
Company: TechCorp
  Department: Engineering
    - Ashley (Senior Engineer)
    - Billy (Engineer)
  Department: Sales
    - Carol (Sales Manager)
```

!!! tip

    필요한 만큼 깊은 구조를 만들 수 있지만, 가독성을 위해 매우 깊은 구조는 템플릿을 적용하기 전에 평탄화하는 것을 고려하세요. 이 방식은 중첩된 카테고리, 메타데이터가 있는 대화 스레드, 모든 계층적 데이터 표현에 유용합니다.

### 중첩 반복문

섹션을 중첩해 여러 수준의 데이터 구조를 처리할 수 있습니다.

```mustache
{{!-- Template --}}
{{#categories}}
Category: {{name}}
{{#products}}
  - {{title}} ({{price}})
{{/products}}
{{/categories}}

{{!-- Input --}}
{
  "categories": [
    {
      "name": "Fruits",
      "products": [
        {"title": "Apple", "price": "$1.50"},
        {"title": "Banana", "price": "$0.75"}
      ]
    },
    {
      "name": "Vegetables",
      "products": [
        {"title": "Carrot", "price": "$0.50"},
        {"title": "Lettuce", "price": "$1.25"}
      ]
    }
  ]
}

{{!-- Output --}}
Category: Fruits
  - Apple ($1.50)
  - Banana ($0.75)
Category: Vegetables
  - Carrot ($0.50)
  - Lettuce ($1.25)
```

바깥쪽 섹션 `{{#categories}}`는 각 카테고리 객체를 컨텍스트로 설정합니다. 그 컨텍스트 안에서 `{{name}}`은 카테고리 이름을 가리키고, 안쪽 섹션 `{{#products}}`는 해당 카테고리의 제품을 순회합니다.

제품이 있는 카테고리, 직원이 있는 부서, 여러 차례의 주고받기가 있는 대화 스레드처럼 데이터에 계층 관계가 있을 때 중첩 반복문을 사용하세요.

### 인덱스로 배열 요소 접근하기

반복하는 대신 특정 요소가 필요할 때도 있습니다. 숫자 인덱스와 함께 점 표기법을 사용하세요.

```mustache
{{!-- Template --}}
First item: {{items.0}}
Second item: {{items.1}}
Last item: {{items.2}}

{{!-- Input --}}
{
  "items": ["Apple", "Banana", "Orange"]
}

{{!-- Output --}}
First item: Apple
Second item: Banana
Last item: Orange
```

템플릿을 작성할 때 인덱스를 알고 있어야 합니다.

평가자에는 대화 스레드의 첫 번째 사용자 메시지나 마지막 AI 응답이 필요한 경우가 많습니다. 첫 번째 메시지에는 `{{all_messages.0}}`을 사용하고, 마지막 메시지는 데이터에서 미리 계산해 두세요.

### 조건문

섹션을 조건문으로 사용할 수 있습니다. 값이 존재하고 비어 있지 않으며 `false`가 아닐 때만 렌더링됩니다.

```mustache
{{!-- Template --}}
{{#user}}
Welcome back, {{name}}!
{{/user}}

{{!-- Input (user exists) --}}
{
  "user": {
    "name": "Ashley"
  }
}

{{!-- Output --}}
Welcome back, Ashley!

{{!-- Input (no user) --}}
{}

{{!-- Output --}}
(empty - section doesn't render)
```

`{{#user}}` 섹션은 `user`가 존재하고 참으로 평가되는지 확인합니다. 그렇다면 `user`를 컨텍스트로 사용해 안의 콘텐츠를 렌더링합니다(따라서 `{{name}}`은 `user` 안에서 `name`을 찾습니다).

사용자 데이터가 있을 때만 "Welcome back" 메시지 같은 선택적 콘텐츠를 표시하거나, 오류가 있을 때만 오류 메시지를 표시합니다.

### 반전 섹션

반전 섹션은 값이 존재하지 않거나 false, null, undefined, 빈 배열일 때만 렌더링됩니다. 누락된 데이터나 빈 리스트 같은 빈 상태를 처리하는 데 흔히 사용합니다.

다음 예제는 이렇게 동작합니다.

- `{{#results}}`는 각 결과를 순회하며 항목마다 한 줄을 렌더링합니다.
- `{{^results}}`는 results 배열이 비어 있거나 없을 때만 렌더링됩니다.
- 반전 섹션은 표시할 결과가 없을 때 명확한 대체 내용을 제공합니다.

```mustache
{{!-- Template --}}
Search results for "{{query}}":

{{#results}}
  - {{title}} ({{year}})
{{/results}}

{{^results}}
No results found. Try a different search term.
{{/results}}

{{!-- Input (with results)--}}
{
  "query": "matrix",
  "results": [
    {"title": "The Matrix", "year": 1999},
    {"title": "The Matrix Reloaded", "year": 2003}
  ]
}

{{!-- Output --}}
Search results for "matrix":

  - The Matrix (1999)
  - The Matrix Reloaded (2003)

{{!-- Input (no results) --}}
{
    "query": "asdlkjasd",
    "results": []
}

{{!-- Output --}}
Search results for "asdlkjasd":

No results found. Try a different search term.
```

일반 섹션과 반전 섹션을 결합해 if/else 로직을 만들 수도 있습니다. 변수가 없을 때 기본값을 제공합니다.

일반 섹션 `{{#username}}`은 `username`이 존재할 때만 렌더링됩니다. 반전 섹션 `{{^username}}`은 존재하지 않을 때만 렌더링됩니다. 둘이 함께 if/else 분기를 만듭니다. 사용자 데이터가 선택 사항일 때 프롬프트를 개인화하거나, 사용자 지정 지침이 제공되지 않았을 때 기본 지침을 표시하는 데 유용합니다.

```mustache
{{!-- Template --}}
{{#username}}
Hello, {{username}}!
{{/username}}
{{^username}}
Hello, Guest!
{{/username}}

{{!-- Input (with username) --}}
{"username": "Ashley"}
{{!-- Output: Hello, Ashley! --}}

{{!-- Input (no username) --}}
{}
{{!-- Output: Hello, Guest! --}}
```

이 패턴은 불리언 플래그에도 적용할 수 있어 데이터 조건에 따라 출력 형식을 바꿀 수 있습니다.

```mustache
{{!-- Template --}}
Status: {{status}}
{{#is_urgent}}
⚠️ URGENT - Immediate attention required!
{{/is_urgent}}
{{^is_urgent}}
Standard priority
{{/is_urgent}}

{{!-- Input --}}
{
  "status": "Open",
  "is_urgent": true
}

{{!-- Output --}}
Status: Open
⚠️ URGENT - Immediate attention required!
```

데이터에 불리언 플래그를 사용해 렌더링할 콘텐츠 블록을 제어합니다. 이렇게 하면 서식 로직이 애플리케이션 코드가 아니라 템플릿에 있게 됩니다. 이 방식은 중요한 정보를 강조하거나, 컨텍스트에 따라 어조를 조정하거나(격식체와 일상체), 사용자 유형에 따라 다른 지침을 표시할 때 유용합니다.

### 주석

주석은 출력에 영향을 주지 않고 템플릿을 문서화합니다. `{{! comment }}` 또는 `{{!-- comment --}}`를 사용합니다.

```mustache
{{!-- Template --}}
Hello, {{name}}!
{{! This is a comment and won't appear in output }}
Welcome to our service.

{{!-- Input --}}
{
  "name": "Ashley"
}

{{!-- Output --}}
Hello, Ashley!
Welcome to our service.
```

주석을 사용해 복잡한 섹션을 설명하거나, 예상되는 데이터 구조를 문서화하거나, 특정 로직이 있는 이유를 적어 두세요. 협업하는 사람들이 템플릿을 이해하는 데 도움이 됩니다.

## 평가자와 스레드를 위한 특수 변수

[평가자](evaluation-concepts.md#evaluators)를 만들거나 대화형 AI를 다룰 때 LangSmith는 대화 데이터를 유용한 방식으로 구조화하는 특수 변수를 자동으로 제공합니다. 이 변수는 **평가자 컨텍스트에서만 사용할 수 있으며** 일반 플레이그라운드 프롬프트에서는 사용할 수 없습니다.

평가자는 대화를 전체적으로 분석해야 합니다. 여러 메시지에 걸친 패턴을 살펴보거나, 첫 질문과 최종 답변을 비교하거나, AI가 후속 질문에 얼마나 잘 응답하는지 검토합니다. 이 변수를 사용하면 데이터를 수동으로 조작하지 않고도 대화 구조에 쉽게 접근할 수 있습니다.

### 스레드 메시지 변수

LangSmith는 미리 구조화된 네 가지 대화 보기를 제공합니다. 세 가지는 [스레드](evaluation-concepts.md#threads)에 대한 것이고 하나는 [궤적](observability-concepts.md#trajectories)에 대한 것입니다.

```mustache
{{!-- Access all messages in the thread --}}
{{#all_messages}}
{{role}}: {{content}}
{{/all_messages}}

{{!-- Access human-AI message pairs --}}
{{#human_ai_pairs}}
Human: {{human}}
AI: {{ai}}
{{/human_ai_pairs}}

{{!-- Access first human and last AI message --}}
{{#first_human_last_ai}}
Original question: {{first_human}}
Final answer: {{last_ai}}
{{/first_human_last_ai}}

{{!-- Access specific message by index --}}
First message: {{all_messages.0}}
Second message: {{all_messages.1}}

{{!-- Access the trajectory of the session --}}
{{trajectory}}
```

- **`all_messages`**: `role`(user/assistant/system)과 `content` 필드가 있는, 시간순으로 정렬된 모든 메시지. 전체 대화 흐름을 표시할 때 사용합니다.
- **`human_ai_pairs`**: 질문과 답변 쌍으로 묶은 메시지. 각 쌍에는 `human`(사용자 메시지)과 `ai`(어시스턴트 응답)가 있습니다. 응답 품질을 평가할 때 사용합니다.
- **`first_human_last_ai`**: 처음 질문(`first_human`)과 최종 답변(`last_ai`)만 있습니다. 중간 대화를 무시하고 AI가 결국 원래 질문에 답했는지 확인할 때 사용합니다.
- **`trajectory`**: 도구 호출과 도구 결과를 포함해 세션의 모든 메시지를 중복 제거한 평탄한 리스트. 각 메시지에는 `human`, `ai`, `system`, `tool` 중 하나인 `role`과, 문자열 또는 `text`, `reasoning`, `tool_call` 같은 콘텐츠 블록 리스트가 들어 있는 `content` 필드가 있습니다. 에이전트가 택한 경로를 평가할 때 사용합니다.

!!! note

    `trajectory`는 스레드 변수와 함께 사용할 수 없습니다. 프롬프트는 `trajectory`를 사용하거나 `all_messages`, `human_ai_pairs`, `first_human_last_ai`를 사용합니다. 이 규칙이 적용되는 방식과 스레드 평가자에서 `trajectory`를 사용하는 방법은 [궤적 평가하기](online-evaluations-multi-turn.md#evaluate-trajectories)를 참고하세요.

### 스레드 컨텍스트를 사용한 예제

다음 예제는 스레드 컨텍스트를 사용하는 실용적인 평가자 프롬프트입니다.

```mustache
{{!-- Template --}}
Evaluate this conversation:

{{#all_messages}}
{{role}}: {{content}}
{{/all_messages}}

Was the AI helpful? Rate from 1-5.

{{!-- Input (provided by LangSmith) --}}
{
  "all_messages": [
    {"role": "user", "content": "What's the weather?"},
    {"role": "assistant", "content": "I don't have access to weather data."},
    {"role": "user", "content": "Can you tell me a joke instead?"},
    {"role": "assistant", "content": "Why did the chicken cross the road?"}
  ]
}

{{!-- Output --}}
Evaluate this conversation:

user: What's the weather?
assistant: I don't have access to weather data.
user: Can you tell me a joke instead?
assistant: Why did the chicken cross the road?

Was the AI helpful? Rate from 1-5.
```

이 템플릿은 mustache 섹션 `{{#all_messages}}`를 사용해 대화 배열을 반복합니다. 반복할 때마다 섹션이 해당 메시지 객체를 컨텍스트로 설정하므로 `{{role}}`과 `{{content}}`는 현재 메시지의 프로퍼티에 접근합니다. 반복문은 네 개의 메시지를 순서대로 자동 순회하며 각각을 `"role: content"`로 표시합니다. 이렇게 하면 평가자 LLM이 유용성을 평가할 수 있는 전체 대화 기록을 받습니다.

LangSmith에서 평가자를 만들 때 포함할 스레드 변수를 선택합니다. LangSmith는 평가 중인 대화에서 변수를 자동으로 채웁니다.

### 궤적 컨텍스트를 사용한 예제

다음 예제는 궤적 컨텍스트를 사용하는 실용적인 평가자 프롬프트입니다.

```mustache
{{!-- Template --}}
Evaluate the path this agent took:

<trajectory>
{{trajectory}}
</trajectory>

Did the agent call the right tools to answer the question? Rate from 1-5.

{{!-- Input (provided by LangSmith) --}}
{
  "trajectory": [
    {
      "content": [{"type": "text", "text": "Is my GitHub CLI authenticated?"}],
      "role": "human",
      "id": "01a04b29-ab54-763b-89ba-1f3dd2266c54"
    },
    {
      "content": [
        {
          "type": "tool_call",
          "id": "call_wQO8IHBPu6HyXoZ1Q3UqvxIs",
          "name": "execute",
          "args": {"command": "gh auth status", "timeout": 30}
        }
      ],
      "role": "ai"
    },
    {
      "content": "Logged in to github.com account octocat",
      "role": "tool",
      "tool_call_id": "call_wQO8IHBPu6HyXoZ1Q3UqvxIs"
    },
    {
      "content": [{"type": "text", "text": "Yes, you are logged in as octocat."}],
      "role": "ai"
    }
  ]
}
```

스레드 변수와 달리 `trajectory`는 각 트레이스 안의 모델 및 도구 호출로 만든 궤적으로 해석되므로, 평가자가 에이전트가 택한 경로에 더 자세하게 점수를 매길 수 있습니다. 변수를 `{{trajectory}}`로 직접 참조하거나, mustache 섹션 `{{#trajectory}}{{role}}{{/trajectory}}`로 메시지를 반복해 판정자가 받는 내용을 제어하세요.

## 퓨샷 예제

퓨샷 프롬프팅은 예제를 통해 LLM을 가르칩니다. 작업을 보여 주는 입력-출력 쌍을 여러 개 제공한 다음 새 입력에 대해 같은 작업을 수행하도록 요청합니다.

[퓨샷 예제](create-few-shot-evaluators.md#how-few-shot-examples-work)는 LLM이 다음을 이해하는 데 도움이 됩니다.

- **기대하는 형식**(예: "respond with JSON" 또는 "use this tone")
- **엣지 케이스**(예: 모호한 입력을 처리하는 방법)
- **작업의 미묘한 차이**(예: "positive"와 "very positive" 감성의 차이)

설명하는 것보다 보여 주는 것이 더 명확한 분류, 서식 지정, 문체 관련 작업에 특히 유용합니다.

### 퓨샷 자리표시자

LangSmith에서는 예제를 표시할 위치에 `{{few_shot_examples}}` 자리표시자를 사용합니다.

```mustache
{{!-- Template --}}
You are a sentiment classifier.

{{few_shot_examples}}

Now classify this text:
Text: {{text}}
Sentiment:
```

[LangSmith UI](https://smith.langchain.com)(평가자 또는 Prompt Hub)에서 퓨샷 예제를 활성화하면 예제 형식을 별도로 설정합니다. LangSmith는 `{{few_shot_examples}}` 자리표시자를 둔 곳에 형식을 적용한 예제를 자동으로 삽입합니다. 이렇게 하면 프롬프트 템플릿을 깔끔하게 유지하고 예제를 독립적으로 관리할 수 있습니다.

**예제를 설정했을 때의 출력 예:**

```
You are a sentiment classifier.

Text: I love this!
Sentiment: positive
Text: This is terrible.
Sentiment: negative
Text: It's okay.
Sentiment: neutral

Now classify this text:
Text: This is amazing!
Sentiment:
```

실제 작업에 사용하는 형식과 일치하도록 LangSmith UI에서 퓨샷 예제를 설정하세요. 이러한 일관성은 LLM이 올바르게 일반화하는 데 도움이 됩니다. 자리표시자 방식은 프롬프트 구조와 예제 데이터를 분리하므로 둘 다 유지 관리하기가 쉬워집니다.

## 형식 간 변환

**F-string에서 mustache로**의 변환은 기본 변수에서 항상 동작합니다. 서식 지정자는 변환되지만 서식은 제거됩니다.

**Mustache에서 f-string으로**의 변환은 기본 변수에서만 동작합니다. 점 표기법, 섹션, 조건문, 주석 같은 mustache 기능은 f-string에 해당하는 기능이 없어 변환할 수 없습니다.

- **점 표기법:** `{{user.name}}` F-string은 이를 중첩 접근이 아니라 `"user.name"`이라는 하나의 변수 이름으로 취급합니다.
- **섹션/반복문:** `{{#items}}...{{/items}}` f-string에 해당하는 기능이 없습니다.
- **조건문:** `{{#value}}...{{/value}}` f-string에 해당하는 기능이 없습니다.
- **반전 섹션:** `{{^value}}...{{/value}}` f-string에 해당하는 기능이 없습니다.
- **주석:** `{{! comment }}` f-string에 해당하는 기능이 없습니다.

이러한 기능이 있는 mustache 템플릿을 변환하려고 하면 LangSmith는 변환을 거부하거나 단순한 부분만 변환하므로 템플릿의 기능이 손상됩니다. 변환 후에는 항상 미리 보기로 확인하세요.

## 추가 자료

- **[LangSmith 프롬프트 엔지니어링 개념](prompt-engineering-concepts.md)**: 효과적인 프롬프팅 전략에 대한 상위 수준의 안내.
- **[Mustache 매뉴얼](https://mustache.github.io/mustache.5.html)**: 모든 기능이 담긴 mustache 전체 명세.
- **[Python f-string 문서](https://docs.python.org/3/reference/lexical_analysis.html#f-strings)**: 공식 Python f-string 구문(참고: LangSmith는 단순화된 일부를 사용합니다).
