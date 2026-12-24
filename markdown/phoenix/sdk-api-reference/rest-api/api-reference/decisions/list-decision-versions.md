<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/decisions/list-decision-versions | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 결정 버전 목록 조회

`GET /v1/decisions/{decision_identifier}/versions`

결정 버전의 목록을 최신순으로 페이지 단위로 가져옵니다.

## 경로 매개변수

- **`decision_identifier`** (`string`, 필수)

    결정의 식별자로, GlobalID 또는 이름입니다.

## 쿼리 매개변수

- **`cursor`** (`string | null`)

    페이지네이션 커서(DecisionVersion GlobalID)

- **`limit`** (`integer`)

    한 번에 반환할 최대 결정 버전 수입니다.

    제약: `exclusiveMinimum: 0`. 기본값: `100`

## 응답

### `200`

페이지네이션 정보를 포함한 결정 버전 목록

`application/json`: `GetDecisionVersionsResponseBody`

- **`data`** (`DecisionVersion[]`, 필수)

    - **`id`** (`string`, 필수)

        결정 버전의 GlobalID입니다.

    - **`decision_id`** (`string`, 필수)

        이 버전이 속한 결정의 GlobalID입니다.

    - **`decision_name`** (`string`, 필수)

        결정의 이름입니다.

        제약: `pattern: ^[a-z0-9]([_a-z0-9-]*[a-z0-9])?$`

    - **`version_number`** (`integer`, 필수)

        결정의 기록에서 1부터 시작하는 버전의 위치입니다. 번호가 1인 버전은 결정의 첫 버전이므로, 만들기 또는 추가 요청이 1을 반환하면 결정을 새로 만든 것입니다.

    - **`tag_names`** (`string[]`, 필수)

        이 버전을 가리키는 태그의 이름입니다.

    - **`description`** (`string | null`)

    - **`metadata`** (`object`)

    - **`template_format`** (`PromptTemplateFormat`, 필수)

        허용 값: `"MUSTACHE"`, `"F_STRING"`, `"NONE"`

    - **`state`** (`DecisionTextState | DecisionJsonState`, 필수)

        `DecisionTextState`

        상태가 텍스트입니다. 버전의 템플릿 형식으로 렌더링되는 템플릿입니다.

        - **`type`** (`"text"`, 필수)

        - **`template`** (`string`, 필수)

        `DecisionJsonState`

        상태가 JSON입니다. 문자열 리프가 템플릿인 임의의 JSON 값입니다.

        정확히 변수 태그 하나로만 된 문자열 리프는 JSON 타입을 유지한 채 변수의 값으로 대체되고, 그 밖의 문자열 리프는 텍스트로 렌더링됩니다. 객체 키는 리터럴입니다.

        - **`type`** (`"json"`, 필수)

        - **`template`** (`any`, 필수)

            문자열 리프가 템플릿인 객체, 목록 또는 문자열입니다.

    - **`questions`** (`(DecisionPredicateQuestion | DecisionChoiceQuestion | DecisionScaleQuestion)[]`, 필수)

        `DecisionPredicateQuestion`

        진술 또는 예/아니요 질문으로, 참일 확률로 답합니다.

        - **`type`** (`"predicate"`, 필수)

        - **`name`** (`string`, 필수)

            답변이 반환되는 이름입니다.

        - **`instructions`** (`string`, 필수)

        - **`criteria`** (`DecisionPredicateCriteria | null`)

            - **`true`** (`string | null`)

            - **`false`** (`string | null`)

        `DecisionChoiceQuestion`

        2~255개로 이루어진 고정된 집합에서 고른 옵션 하나입니다.

        - **`type`** (`"choice"`, 필수)

        - **`name`** (`string`, 필수)

            답변이 반환되는 이름입니다.

        - **`instructions`** (`string`, 필수)

        - **`choices`** (`DecisionChoiceOption[]`, 필수)

            - **`value`** (`string`, 필수)

            - **`description`** (`string | null`)

        `DecisionScaleQuestion`

        순서가 있는 2~10개의 수준입니다. 0부터 시작하는 수준의 위치가 그 값입니다.

        - **`type`** (`"scale"`, 필수)

        - **`name`** (`string`, 필수)

            답변이 반환되는 이름입니다.

        - **`instructions`** (`string`, 필수)

        - **`levels`** (`DecisionScaleLevel[]`, 필수)

            - **`label`** (`string`, 필수)

            - **`description`** (`string | null`)

    - **`variables`** (`string[]`, 필수)

        상태와 질문이 사용하는 변수로, 루트 이름으로 표시하고 처음 나타난 순서로 나열합니다. 호출 시 각각을 모두 제공해야 합니다.

    - **`model_provider`** (`ModelProvider`, 필수)

        허용 값: `"OPENAI"`, `"AZURE_OPENAI"`, `"ANTHROPIC"`, `"GOOGLE"`, `"DEEPSEEK"`, `"XAI"`, `"OLLAMA"`, `"AWS"`, `"CEREBRAS"`, `"FIREWORKS"`, `"GROQ"`, `"MOONSHOT"`, `"MINIMAX"`, `"PERPLEXITY"`, `"TOGETHER"`, `"ZAI"`, `"META"`, `"TYPESAFE"`

    - **`model_name`** (`string`, 필수)

    - **`custom_provider_id`** (`string | null`)

    - **`created_at`** (`string<date-time>`, 필수)

- **`next_cursor`** (`string | null`, 필수)

### `403`

접근 금지

`application/problem+json`: `ProblemDetail`

- **`type`** (`string`, 필수)

    urn:phoenix:problem:&lt;code&gt; 형식입니다. 예: urn:phoenix:problem:conflict.

- **`title`** (`string`, 필수)

    `code`에 대해 고정된 제목입니다. 예: 'Already exists'.

- **`status`** (`integer`, 필수)

- **`detail`** (`string`, 필수)

    무엇이 잘못되었는지와, 가능한 경우 고치는 방법입니다.

- **`code`** (`string`, 필수)

    기계가 읽을 수 있는 안정적인 코드로, validation_error, invalid_argument, not_found, already_exists, conflict, forbidden, insufficient_storage, error 중 하나입니다. 앞으로 코드가 추가될 수 있으므로, 인식하지 못하는 코드는 `status`에 따라 처리하세요.

- **`reason`** (`string | null`)

    `code` 아래의 더 세부적인 조건입니다. 예: still_bound 또는 version_mismatch. 새로운 이유가 나타날 수 있으므로, 인식하지 못하는 이유는 `code`에 따라 처리하세요.

- **`errors`** (`ProblemFieldError[] | null`)

    validation_error인 경우 잘못된 모든 입력입니다.

    - **`field`** (`string`, 필수)

        문제가 된 입력의 정규화된 점 표기 경로입니다. body, query, path 중 하나 뒤에 필드 자체의 경로가 이어집니다(배열 인덱스는 숫자 세그먼트). 구별된 유니언 태그와 검증기 래퍼 이름은 제거됩니다. 예를 들어 body.code.name이 아니라 body.name입니다.

    - **`code`** (`string`, 필수)

        missing, unknown_field, wrong_type, pattern, too_short, too_long, out_of_range, invalid_choice, invalid 중 하나입니다.

    - **`message`** (`string`, 필수)

- **`existing_id`** (`string | null`)

    already_exists인 경우 해당 이름을 가진 리소스의 GlobalID입니다.

- **`current_version_id`** (`string | null`)

    version_mismatch인 경우 실제로 현재인 버전의 GlobalID이며, 평가자에 아직 버전이 없으면 null입니다. 다시 시도하기 전에 평가자를 다시 읽고 차이를 조정하세요. 예상 버전을 무작정 바꾸지 마세요.

- **`binding_counts`** (`BindingCounts | null`)

    still_bound인 경우 여전히 삭제를 막고 있는 프로젝트 및 데이터셋 바인딩의 수입니다.

    - **`project`** (`integer`, 필수)

    - **`dataset`** (`integer`, 필수)

### `404`

찾을 수 없음

`application/problem+json`: `ProblemDetail`

- **`type`** (`string`, 필수)

    urn:phoenix:problem:&lt;code&gt; 형식입니다. 예: urn:phoenix:problem:conflict.

- **`title`** (`string`, 필수)

    `code`에 대해 고정된 제목입니다. 예: 'Already exists'.

- **`status`** (`integer`, 필수)

- **`detail`** (`string`, 필수)

    무엇이 잘못되었는지와, 가능한 경우 고치는 방법입니다.

- **`code`** (`string`, 필수)

    기계가 읽을 수 있는 안정적인 코드로, validation_error, invalid_argument, not_found, already_exists, conflict, forbidden, insufficient_storage, error 중 하나입니다. 앞으로 코드가 추가될 수 있으므로, 인식하지 못하는 코드는 `status`에 따라 처리하세요.

- **`reason`** (`string | null`)

    `code` 아래의 더 세부적인 조건입니다. 예: still_bound 또는 version_mismatch. 새로운 이유가 나타날 수 있으므로, 인식하지 못하는 이유는 `code`에 따라 처리하세요.

- **`errors`** (`ProblemFieldError[] | null`)

    validation_error인 경우 잘못된 모든 입력입니다.

    - **`field`** (`string`, 필수)

        문제가 된 입력의 정규화된 점 표기 경로입니다. body, query, path 중 하나 뒤에 필드 자체의 경로가 이어집니다(배열 인덱스는 숫자 세그먼트). 구별된 유니언 태그와 검증기 래퍼 이름은 제거됩니다. 예를 들어 body.code.name이 아니라 body.name입니다.

    - **`code`** (`string`, 필수)

        missing, unknown_field, wrong_type, pattern, too_short, too_long, out_of_range, invalid_choice, invalid 중 하나입니다.

    - **`message`** (`string`, 필수)

- **`existing_id`** (`string | null`)

    already_exists인 경우 해당 이름을 가진 리소스의 GlobalID입니다.

- **`current_version_id`** (`string | null`)

    version_mismatch인 경우 실제로 현재인 버전의 GlobalID이며, 평가자에 아직 버전이 없으면 null입니다. 다시 시도하기 전에 평가자를 다시 읽고 차이를 조정하세요. 예상 버전을 무작정 바꾸지 마세요.

- **`binding_counts`** (`BindingCounts | null`)

    still_bound인 경우 여전히 삭제를 막고 있는 프로젝트 및 데이터셋 바인딩의 수입니다.

    - **`project`** (`integer`, 필수)

    - **`dataset`** (`integer`, 필수)

### `422`

처리할 수 없는 엔터티

`application/problem+json`: `ProblemDetail`

- **`type`** (`string`, 필수)

    urn:phoenix:problem:&lt;code&gt; 형식입니다. 예: urn:phoenix:problem:conflict.

- **`title`** (`string`, 필수)

    `code`에 대해 고정된 제목입니다. 예: 'Already exists'.

- **`status`** (`integer`, 필수)

- **`detail`** (`string`, 필수)

    무엇이 잘못되었는지와, 가능한 경우 고치는 방법입니다.

- **`code`** (`string`, 필수)

    기계가 읽을 수 있는 안정적인 코드로, validation_error, invalid_argument, not_found, already_exists, conflict, forbidden, insufficient_storage, error 중 하나입니다. 앞으로 코드가 추가될 수 있으므로, 인식하지 못하는 코드는 `status`에 따라 처리하세요.

- **`reason`** (`string | null`)

    `code` 아래의 더 세부적인 조건입니다. 예: still_bound 또는 version_mismatch. 새로운 이유가 나타날 수 있으므로, 인식하지 못하는 이유는 `code`에 따라 처리하세요.

- **`errors`** (`ProblemFieldError[] | null`)

    validation_error인 경우 잘못된 모든 입력입니다.

    - **`field`** (`string`, 필수)

        문제가 된 입력의 정규화된 점 표기 경로입니다. body, query, path 중 하나 뒤에 필드 자체의 경로가 이어집니다(배열 인덱스는 숫자 세그먼트). 구별된 유니언 태그와 검증기 래퍼 이름은 제거됩니다. 예를 들어 body.code.name이 아니라 body.name입니다.

    - **`code`** (`string`, 필수)

        missing, unknown_field, wrong_type, pattern, too_short, too_long, out_of_range, invalid_choice, invalid 중 하나입니다.

    - **`message`** (`string`, 필수)

- **`existing_id`** (`string | null`)

    already_exists인 경우 해당 이름을 가진 리소스의 GlobalID입니다.

- **`current_version_id`** (`string | null`)

    version_mismatch인 경우 실제로 현재인 버전의 GlobalID이며, 평가자에 아직 버전이 없으면 null입니다. 다시 시도하기 전에 평가자를 다시 읽고 차이를 조정하세요. 예상 버전을 무작정 바꾸지 마세요.

- **`binding_counts`** (`BindingCounts | null`)

    still_bound인 경우 여전히 삭제를 막고 있는 프로젝트 및 데이터셋 바인딩의 수입니다.

    - **`project`** (`integer`, 필수)

    - **`dataset`** (`integer`, 필수)
