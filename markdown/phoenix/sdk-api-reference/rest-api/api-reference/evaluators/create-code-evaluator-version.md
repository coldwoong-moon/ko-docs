<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/evaluators/create-code-evaluator-version | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 코드 평가자 버전 만들기

`POST /v1/evaluators/{evaluator_id}/versions`

변경할 수 없는 코드를 추가하며, 현재 버전과 일치하면 200을 반환합니다.

함께 보낸 설정(샌드박스, 입력 매핑, 출력, 설명)은 같은 트랜잭션에서 적용되므로, 바인딩이 이전 설정이 적용된 새 코드를 보게 되는 일은 없습니다. 다른 배포가 먼저 반영되었을 때 409로 거부되게 하려면 `expected_current_version_id`를 전달하세요. 중복 제거는 현재 버전과만 비교하므로, 더 오래된 소스를 복원하면 버전이 하나 더 만들어집니다.

## 경로 매개변수

- **`evaluator_id`** (`string`, 필수)

## 요청 본문

`application/json`: `CodeEvaluatorVersionRequest`

- **`source_code`** (`string`, 필수)

- **`expected_current_version_id`** (`string | null`)

    호출자가 현재 버전이라고 여기는 버전의 GlobalID입니다. 그 뒤로 다른 버전이 추가되었다면, 그 위에 배포하는 대신 요청이 409로 거부됩니다.

- **`description`** (`string | null`)

    새 코드와 함께 적용되는 설정입니다. 유지하려면 생략하세요.

- **`sandbox_config_id`** (`string | null`)

    새 코드를 실행할 샌드박스입니다. 유지하려면 생략하세요. null은 이를 지웁니다.

- **`input_mapping`** (`InputMapping`)

    새 코드의 인수에 대한 기본 입력 매핑입니다. 유지하려면 생략하세요.

    - **`literal_mapping`** (`object`, 필수)

    - **`path_mapping`** (`map<string, string>`, 필수)

- **`output_configs`** (`(CategoricalAnnotationConfigData | ContinuousAnnotationConfigData | FreeformAnnotationConfigData)[]`)

    새 코드가 만드는 출력입니다. 유지하려면 생략하세요.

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

    평가자의 입력을 input_schema가 반환되는 형태로 설명합니다. 각 프로퍼티의 설명만 저장됩니다. 입력 자체는 프롬프트의 변수나 코드의 매개변수에서 오며, 이들이 선언하지 않은 입력을 설명하면 422로 거부됩니다. 새 코드가 여전히 선언하는 매개변수의 저장된 설명을 유지하려면 생략하세요. null은 설명을 지웁니다.

## 응답

### `201`

성공 응답

`application/json`: `CreatedCodeEvaluatorVersionResponseBody`

- **`data`** (`CreatedCodeEvaluatorVersion`, 필수)

    - **`id`** (`string`, 필수)

    - **`evaluator_id`** (`string`, 필수)

    - **`source_code`** (`string`, 필수)

    - **`created_at`** (`string<date-time>`, 필수)

    - **`was_created`** (`boolean`, 필수)

        소스가 현재 버전과 일치하여 현재 버전이 대신 반환되면 false입니다.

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

### `200`

소스가 현재 버전과 일치함

`application/json`: `CreatedCodeEvaluatorVersionResponseBody`

- **`data`** (`CreatedCodeEvaluatorVersion`, 필수)

    - **`id`** (`string`, 필수)

    - **`evaluator_id`** (`string`, 필수)

    - **`source_code`** (`string`, 필수)

    - **`created_at`** (`string<date-time>`, 필수)

    - **`was_created`** (`boolean`, 필수)

        소스가 현재 버전과 일치하여 현재 버전이 대신 반환되면 false입니다.
