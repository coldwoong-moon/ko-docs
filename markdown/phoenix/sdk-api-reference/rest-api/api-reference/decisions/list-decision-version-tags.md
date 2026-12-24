<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/decisions/list-decision-version-tags | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 결정 버전 태그 목록 조회

`GET /v1/decision_versions/{decision_version_id}/tags`

결정 버전을 가리키는 태그의 목록을 페이지 단위로 가져옵니다.

## 경로 매개변수

- **`decision_version_id`** (`string`, 필수)

    결정 버전의 GlobalID입니다.

## 쿼리 매개변수

- **`cursor`** (`string | null`)

    페이지네이션 커서(DecisionVersionTag GlobalID)

- **`limit`** (`integer`)

    한 번에 반환할 최대 태그 수입니다.

    제약: `exclusiveMinimum: 0`. 기본값: `100`

## 응답

### `200`

페이지네이션 정보를 포함한 버전의 태그 목록

`application/json`: `GetDecisionVersionTagsResponseBody`

- **`data`** (`DecisionVersionTag[]`, 필수)

    - **`id`** (`string`, 필수)

        태그의 GlobalID입니다.

    - **`name`** (`string`, 필수)

        제약: `pattern: ^[a-z0-9]([_a-z0-9-]*[a-z0-9])?$`

    - **`description`** (`string | null`)

    - **`decision_version_id`** (`string`, 필수)

        태그가 가리키는 버전의 GlobalID입니다.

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
