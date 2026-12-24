<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/evaluators/create-evaluator | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 평가자 만들기

`POST /v1/evaluators`

아직 아무것도 바인딩하지 않은 평가자 정의를 만듭니다.

LLM 평가자는 기존 프롬프트 버전을 실행하고, 코드 평가자는 첫 버전과 함께 만들어집니다. 이름은 평가자 사이에서 고유해야 합니다. 충돌하면 409 `already_exists`로 거부되며, `existing_id`가 그 이름을 가진 평가자를 나타냅니다.

## 요청 본문

`application/json`: `CreateLLMEvaluatorRequest | CreateCodeEvaluatorRequest | CreateDecisionEvaluatorRequest`

`CreateLLMEvaluatorRequest`

- **`type`** (`"llm"`, 필수)

- **`name`** (`string`, 필수)

    평가자 사이에서 고유합니다.

    제약: `pattern: ^[a-z0-9]([_a-z0-9-]*[a-z0-9])?$`

- **`description`** (`string | null`)

- **`prompt`** (`LLMEvaluatorPromptInput`, 필수)

    실행할 프롬프트 버전입니다. 먼저 프롬프트 API로 프롬프트와 그 버전을 만드세요.

    - **`selector`** (`PromptVersionSelector`, 필수)

        실행할 프롬프트 버전을 나타냅니다.

        - **`type`** (`"version"`, 필수)

        - **`prompt_version_id`** (`string`, 필수)

            평가자가 실행하는 프롬프트 버전의 GlobalID입니다. 프롬프트 콘텐츠는 프롬프트 API로 만듭니다. 다른 프롬프트의 버전을 지정하면 평가자가 그 프롬프트로 옮겨집니다.

- **`output_configs`** (`CategoricalAnnotationConfigData[]`, 필수)

    제약: `minItems: 1`

    - **`name`** (`string`, 필수)

    - **`type`** (`"CATEGORICAL"`, 필수)

    - **`description`** (`string | null`)

    - **`optimization_direction`** (`OptimizationDirection`, 필수)

        허용 값: `"MINIMIZE"`, `"MAXIMIZE"`, `"NONE"`

    - **`values`** (`CategoricalAnnotationValue[]`, 필수)

        - **`label`** (`string`, 필수)

        - **`score`** (`number | null`)

- **`input_schema`** (`object | null`)

    평가자의 입력을 input_schema가 반환되는 형태로 설명합니다. 각 프로퍼티의 설명만 저장됩니다. 입력 자체는 프롬프트의 변수나 코드의 매개변수에서 오며, 이들이 선언하지 않은 입력을 설명하면 422로 거부됩니다.

`CreateCodeEvaluatorRequest`

- **`type`** (`"code"`, 필수)

- **`name`** (`string`, 필수)

    평가자 사이에서 고유합니다.

    제약: `pattern: ^[a-z0-9]([_a-z0-9-]*[a-z0-9])?$`

- **`description`** (`string | null`)

- **`source_code`** (`string`, 필수)

- **`language`** (`LanguageName`, 필수)

    허용 값: `"PYTHON"`, `"TYPESCRIPT"`

- **`sandbox_config_id`** (`string`, 필수)

- **`input_mapping`** (`InputMapping`, 필수)

    레코드 필드에서 함수의 인수로 연결하는 기본 매핑입니다.

    - **`literal_mapping`** (`object`, 필수)

    - **`path_mapping`** (`map<string, string>`, 필수)

- **`output_configs`** (`(CategoricalAnnotationConfigData | ContinuousAnnotationConfigData | FreeformAnnotationConfigData)[]`, 필수)

    코드가 만드는 출력입니다.

    제약: `minItems: 1`

    `CategoricalAnnotationConfigData`

    - **`name`** (`string`, 필수)

    - **`type`** (`"CATEGORICAL"`, 필수)

    - **`description`** (`string | null`)

    - **`optimization_direction`** (`OptimizationDirection`, 필수)

        허용 값: `"MINIMIZE"`, `"MAXIMIZE"`, `"NONE"`

    - **`values`** (`CategoricalAnnotationValue[]`, 필수)

        - **`label`** (`string`, 필수)

        - **`score`** (`number | null`)

    `ContinuousAnnotationConfigData`

    - **`name`** (`string`, 필수)

    - **`type`** (`"CONTINUOUS"`, 필수)

    - **`description`** (`string | null`)

    - **`optimization_direction`** (`OptimizationDirection`, 필수)

        허용 값: `"MINIMIZE"`, `"MAXIMIZE"`, `"NONE"`

    - **`lower_bound`** (`number | null`)

    - **`upper_bound`** (`number | null`)

    `FreeformAnnotationConfigData`

    - **`name`** (`string`, 필수)

    - **`type`** (`"FREEFORM"`, 필수)

    - **`description`** (`string | null`)

    - **`optimization_direction`** (`OptimizationDirection | null`)

        허용 값: `"MINIMIZE"`, `"MAXIMIZE"`, `"NONE"`

    - **`threshold`** (`number | null`)

    - **`lower_bound`** (`number | null`)

    - **`upper_bound`** (`number | null`)

- **`input_schema`** (`object | null`)

    평가자의 입력을 input_schema가 반환되는 형태로 설명합니다. 각 프로퍼티의 설명만 저장됩니다. 입력 자체는 프롬프트의 변수나 코드의 매개변수에서 오며, 이들이 선언하지 않은 입력을 설명하면 422로 거부됩니다.

`CreateDecisionEvaluatorRequest`

- **`type`** (`"decision"`, 필수)

- **`name`** (`string`, 필수)

    제약: `pattern: ^[a-z0-9]([_a-z0-9-]*[a-z0-9])?$`

- **`decision`** (`DecisionEvaluatorDecisionInput`, 필수)

    실행할 결정 버전입니다.

    - **`selector`** (`DecisionVersionSelector`, 필수)

        실행할 결정 버전을 나타냅니다.

        - **`type`** (`"version"`, 필수)

        - **`decision_version_id`** (`string`, 필수)

            평가자가 실행하는 결정 버전의 GlobalID입니다. 업데이트할 때는 평가자 자신의 결정에 속한 버전을 지정해야 합니다.

- **`description`** (`string | null`)

- **`scoring_config`** (`DecisionScoringConfig`)

    질문 임계값, 선택지 점수, 척도 레이블, 비교 방향입니다.

    - **`questions`** (`map<string, PredicateScoring | ChoiceScoring | ScaleScoring>`)

        `PredicateScoring`

        - **`type`** (`"predicate"`, 필수)

        - **`threshold`** (`number`)

            제약: `minimum: 0.0`, `maximum: 1.0`. 기본값: `0.5`

        - **`optimization_direction`** (`OptimizationDirection`)

            허용 값: `"MINIMIZE"`, `"MAXIMIZE"`, `"NONE"`. 기본값: `"NONE"`

        `ChoiceScoring`

        - **`type`** (`"choice"`, 필수)

        - **`scores`** (`map<string, number>`)

        - **`optimization_direction`** (`OptimizationDirection`)

            허용 값: `"MINIMIZE"`, `"MAXIMIZE"`, `"NONE"`. 기본값: `"NONE"`

        `ScaleScoring`

        - **`type`** (`"scale"`, 필수)

        - **`include_label`** (`boolean`)

            기본값: `false`

        - **`optimization_direction`** (`OptimizationDirection`)

            허용 값: `"MINIMIZE"`, `"MAXIMIZE"`, `"NONE"`. 기본값: `"NONE"`

## 응답

### `201`

성공 응답

`application/json`: `EvaluatorDefinitionResponseBody`

- **`data`** (`CodeEvaluatorDefinition | LLMEvaluatorDefinition | BuiltInEvaluatorDefinition | DecisionEvaluatorDefinition`, 필수)

    `CodeEvaluatorDefinition`

    - **`type`** (`"code"`, 필수)

    - **`id`** (`string`, 필수)

    - **`name`** (`string`, 필수)

        제약: `pattern: ^[a-z0-9]([_a-z0-9-]*[a-z0-9])?$`

    - **`description`** (`string | null`, 필수)

    - **`language`** (`LanguageName`, 필수)

        허용 값: `"PYTHON"`, `"TYPESCRIPT"`

    - **`sandbox_config_id`** (`string | null`, 필수)

    - **`input_mapping`** (`InputMapping | null`, 필수)

        - **`literal_mapping`** (`object`, 필수)

        - **`path_mapping`** (`map<string, string>`, 필수)

    - **`output_configs`** (`(CategoricalAnnotationConfigData | ContinuousAnnotationConfigData | FreeformAnnotationConfigData)[]`, 필수)

        `CategoricalAnnotationConfigData`

        - **`name`** (`string`, 필수)

        - **`type`** (`"CATEGORICAL"`, 필수)

        - **`description`** (`string | null`)

        - **`optimization_direction`** (`OptimizationDirection`, 필수)

            허용 값: `"MINIMIZE"`, `"MAXIMIZE"`, `"NONE"`

        - **`values`** (`CategoricalAnnotationValue[]`, 필수)

            - **`label`** (`string`, 필수)

            - **`score`** (`number | null`)

        `ContinuousAnnotationConfigData`

        - **`name`** (`string`, 필수)

        - **`type`** (`"CONTINUOUS"`, 필수)

        - **`description`** (`string | null`)

        - **`optimization_direction`** (`OptimizationDirection`, 필수)

            허용 값: `"MINIMIZE"`, `"MAXIMIZE"`, `"NONE"`

        - **`lower_bound`** (`number | null`)

        - **`upper_bound`** (`number | null`)

        `FreeformAnnotationConfigData`

        - **`name`** (`string`, 필수)

        - **`type`** (`"FREEFORM"`, 필수)

        - **`description`** (`string | null`)

        - **`optimization_direction`** (`OptimizationDirection | null`)

            허용 값: `"MINIMIZE"`, `"MAXIMIZE"`, `"NONE"`

        - **`threshold`** (`number | null`)

        - **`lower_bound`** (`number | null`)

        - **`upper_bound`** (`number | null`)

    - **`current_version_id`** (`string | null`, 필수)

    - **`source_code`** (`string | null`, 필수)

    - **`input_schema`** (`object | null`, 필수)

        현재 버전의 evaluate 함수의 매개변수이며, 작성자가 설명한 매개변수에는 설명이 포함됩니다. 버전이 없으면 null입니다.

    `LLMEvaluatorDefinition`

    - **`type`** (`"llm"`, 필수)

    - **`id`** (`string`, 필수)

    - **`name`** (`string`, 필수)

        제약: `pattern: ^[a-z0-9]([_a-z0-9-]*[a-z0-9])?$`

    - **`description`** (`string | null`, 필수)

    - **`prompt`** (`LLMEvaluatorPrompt`, 필수)

        - **`prompt_id`** (`string`, 필수)

            평가자가 실행하는 버전이 속한 프롬프트의 GlobalID입니다.

        - **`selector`** (`PromptVersionSelector | LatestPromptVersionSelector`, 필수)

            버전을 선택하는 방식입니다. version: 하나의 버전에 고정됩니다. latest: 고정이 제거된 평가자에 사용되는 프롬프트의 최신 버전입니다. 쓰기는 version만 받습니다. 인식하지 못하는 타입은 고정되지 않은 것으로 취급하세요.

            `PromptVersionSelector`

            - **`type`** (`"version"`, 필수)

            - **`prompt_version_id`** (`string`, 필수)

                평가자가 실행하는 프롬프트 버전의 GlobalID입니다. 프롬프트 콘텐츠는 프롬프트 API로 만듭니다. 다른 프롬프트의 버전을 지정하면 평가자가 그 프롬프트로 옮겨집니다.

            `LatestPromptVersionSelector`

            - **`type`** (`"latest"`, 필수)

        - **`resolved_prompt_version_id`** (`string | null`, 필수)

            평가자가 지금 실행하는 버전의 GlobalID입니다. 프롬프트에 버전이 없으면 null입니다.

    - **`output_configs`** (`CategoricalAnnotationConfigData[]`, 필수)

        - **`name`** (`string`, 필수)

        - **`type`** (`"CATEGORICAL"`, 필수)

        - **`description`** (`string | null`)

        - **`optimization_direction`** (`OptimizationDirection`, 필수)

            허용 값: `"MINIMIZE"`, `"MAXIMIZE"`, `"NONE"`

        - **`values`** (`CategoricalAnnotationValue[]`, 필수)

            - **`label`** (`string`, 필수)

            - **`score`** (`number | null`)

    - **`input_schema`** (`object | null`, 필수)

        평가자가 실행하는 프롬프트 버전의 변수이며, 작성자가 설명한 변수에는 설명이 포함됩니다. 해당 버전을 확인할 수 없거나 그 템플릿을 파싱할 수 없으면 null입니다.

    `BuiltInEvaluatorDefinition`

    - **`type`** (`"builtin"`, 필수)

    - **`id`** (`string`, 필수)

    - **`name`** (`string`, 필수)

        제약: `pattern: ^[a-z0-9]([_a-z0-9-]*[a-z0-9])?$`

    - **`description`** (`string | null`, 필수)

    - **`key`** (`string`, 필수)

    - **`input_schema`** (`object`, 필수)

    - **`output_configs`** (`(CategoricalAnnotationConfigData | ContinuousAnnotationConfigData | FreeformAnnotationConfigData)[]`, 필수)

        `CategoricalAnnotationConfigData`

        - **`name`** (`string`, 필수)

        - **`type`** (`"CATEGORICAL"`, 필수)

        - **`description`** (`string | null`)

        - **`optimization_direction`** (`OptimizationDirection`, 필수)

            허용 값: `"MINIMIZE"`, `"MAXIMIZE"`, `"NONE"`

        - **`values`** (`CategoricalAnnotationValue[]`, 필수)

            - **`label`** (`string`, 필수)

            - **`score`** (`number | null`)

        `ContinuousAnnotationConfigData`

        - **`name`** (`string`, 필수)

        - **`type`** (`"CONTINUOUS"`, 필수)

        - **`description`** (`string | null`)

        - **`optimization_direction`** (`OptimizationDirection`, 필수)

            허용 값: `"MINIMIZE"`, `"MAXIMIZE"`, `"NONE"`

        - **`lower_bound`** (`number | null`)

        - **`upper_bound`** (`number | null`)

        `FreeformAnnotationConfigData`

        - **`name`** (`string`, 필수)

        - **`type`** (`"FREEFORM"`, 필수)

        - **`description`** (`string | null`)

        - **`optimization_direction`** (`OptimizationDirection | null`)

            허용 값: `"MINIMIZE"`, `"MAXIMIZE"`, `"NONE"`

        - **`threshold`** (`number | null`)

        - **`lower_bound`** (`number | null`)

        - **`upper_bound`** (`number | null`)

    `DecisionEvaluatorDefinition`

    - **`type`** (`"decision"`, 필수)

    - **`id`** (`string`, 필수)

    - **`name`** (`string`, 필수)

        제약: `pattern: ^[a-z0-9]([_a-z0-9-]*[a-z0-9])?$`

    - **`description`** (`string | null`, 필수)

    - **`decision`** (`DecisionEvaluatorDecision`, 필수)

        - **`decision_id`** (`string`, 필수)

            평가자가 실행하는 버전이 속한 결정의 GlobalID입니다.

        - **`selector`** (`DecisionVersionSelector | LatestDecisionVersionSelector`, 필수)

            버전을 선택하는 방식입니다. version: 하나의 버전에 고정됩니다. latest: 고정이 제거된 평가자에 사용되는 결정의 최신 버전입니다. 쓰기는 version만 받습니다. 인식하지 못하는 타입은 고정되지 않은 것으로 취급하세요.

            `DecisionVersionSelector`

            - **`type`** (`"version"`, 필수)

            - **`decision_version_id`** (`string`, 필수)

                평가자가 실행하는 결정 버전의 GlobalID입니다. 업데이트할 때는 평가자 자신의 결정에 속한 버전을 지정해야 합니다.

            `LatestDecisionVersionSelector`

            - **`type`** (`"latest"`, 필수)

        - **`resolved_decision_version_id`** (`string`, 필수)

            평가자가 지금 실행하는 버전의 GlobalID입니다.

    - **`scoring_config`** (`DecisionScoringConfig`, 필수)

        질문 임계값, 선택지 점수, 척도 레이블, 비교 방향입니다.

        - **`questions`** (`map<string, PredicateScoring | ChoiceScoring | ScaleScoring>`)

            `PredicateScoring`

            - **`type`** (`"predicate"`, 필수)

            - **`threshold`** (`number`)

                제약: `minimum: 0.0`, `maximum: 1.0`. 기본값: `0.5`

            - **`optimization_direction`** (`OptimizationDirection`)

                허용 값: `"MINIMIZE"`, `"MAXIMIZE"`, `"NONE"`. 기본값: `"NONE"`

            `ChoiceScoring`

            - **`type`** (`"choice"`, 필수)

            - **`scores`** (`map<string, number>`)

            - **`optimization_direction`** (`OptimizationDirection`)

                허용 값: `"MINIMIZE"`, `"MAXIMIZE"`, `"NONE"`. 기본값: `"NONE"`

            `ScaleScoring`

            - **`type`** (`"scale"`, 필수)

            - **`include_label`** (`boolean`)

                기본값: `false`

            - **`optimization_direction`** (`OptimizationDirection`)

                허용 값: `"MINIMIZE"`, `"MAXIMIZE"`, `"NONE"`. 기본값: `"NONE"`

    - **`output_configs`** (`(CategoricalAnnotationConfigData | ContinuousAnnotationConfigData | FreeformAnnotationConfigData)[]`, 필수)

        `CategoricalAnnotationConfigData`

        - **`name`** (`string`, 필수)

        - **`type`** (`"CATEGORICAL"`, 필수)

        - **`description`** (`string | null`)

        - **`optimization_direction`** (`OptimizationDirection`, 필수)

            허용 값: `"MINIMIZE"`, `"MAXIMIZE"`, `"NONE"`

        - **`values`** (`CategoricalAnnotationValue[]`, 필수)

            - **`label`** (`string`, 필수)

            - **`score`** (`number | null`)

        `ContinuousAnnotationConfigData`

        - **`name`** (`string`, 필수)

        - **`type`** (`"CONTINUOUS"`, 필수)

        - **`description`** (`string | null`)

        - **`optimization_direction`** (`OptimizationDirection`, 필수)

            허용 값: `"MINIMIZE"`, `"MAXIMIZE"`, `"NONE"`

        - **`lower_bound`** (`number | null`)

        - **`upper_bound`** (`number | null`)

        `FreeformAnnotationConfigData`

        - **`name`** (`string`, 필수)

        - **`type`** (`"FREEFORM"`, 필수)

        - **`description`** (`string | null`)

        - **`optimization_direction`** (`OptimizationDirection | null`)

            허용 값: `"MINIMIZE"`, `"MAXIMIZE"`, `"NONE"`

        - **`threshold`** (`number | null`)

        - **`lower_bound`** (`number | null`)

        - **`upper_bound`** (`number | null`)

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

### `409`

충돌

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

### `507`

저장 공간 부족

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
