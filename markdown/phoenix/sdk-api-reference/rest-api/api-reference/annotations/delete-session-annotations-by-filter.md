<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/annotations/delete-session-annotations-by-filter | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 지정한 필터와 일치하는 프로젝트의 세션 주석 삭제하기

`DELETE /v1/projects/{project_identifier}/session_annotations`

지정한 프로젝트에서 제공한 필터와 일치하는 세션 주석을 영구 삭제합니다.

- 요청은 `start_time`과 `end_time`을 모두 제공하여 삭제 범위를 `[start_time, end_time)` 시간 구간으로 한정하거나, `delete_all=true`를 설정하여 범위 제한 없는 일괄 삭제임을 확인해야 합니다. 둘 다 충족하지 않는 요청은 422로 거부됩니다.
- `name`, `identifier`, `annotator_kind`는 범위를 좁히는 선택적 필터입니다. 이 필터만으로는 요청이 허가되지 않으며, 이미 허가된 요청(한정된 시간 범위 또는 `delete_all=true`) 안에서 범위를 좁히기만 합니다.
- 제공한 모든 필터는 AND로 결합됩니다. `name`과 `identifier`를 제공할 때는 비어 있지 않아야 합니다.
- `start_time`은 포함(`>=`)이고 `end_time`은 제외(`<`)입니다. 둘 다 제공하면 `start_time`이 `end_time`보다 반드시 앞서야 합니다(그렇지 않으면 422). 한쪽만 한정된 범위(둘 중 하나만 있는 경우)는 조건을 충족하지 않으며, `delete_all=true`도 함께 설정하지 않으면 거부됩니다. 시간대 정보가 없는 datetime은 UTC로 해석됩니다.
- 이 엔드포인트는 멱등입니다. 일치하는 행이 없는 요청도 204를 반환합니다.
- 인증이 활성화되어 있으면 관리자가 아닌 호출자는 자신이 소유한 행(`user_id == current_user.id`)만 삭제할 수 있고, 관리자는 일치하는 모든 행을 삭제합니다.

## 경로 매개변수

- **`project_identifier`** (`string`, 필수)

    프로젝트 식별자로, 프로젝트 ID 또는 프로젝트 이름입니다. 프로젝트 이름을 식별자로 사용하는 경우 슬래시(/), 물음표(?), 파운드 기호(#) 문자를 포함할 수 없습니다.

## 쿼리 매개변수

- **`name`** (`string | null`)

    선택적 주석 이름입니다. 제공할 때는 비어 있지 않아야 하며, 삭제 대상을 해당 이름의 주석으로 좁힙니다.

    제약: `minLength: 1`

- **`identifier`** (`string | null`)

    선택적 주석 식별자입니다. 제공할 때는 비어 있지 않아야 하며, 삭제 대상을 해당 식별자의 주석으로 좁힙니다.

    제약: `minLength: 1`

- **`annotator_kind`** (`string | null`)

    선택적 주석자 종류입니다. 제공하면 삭제 대상을 이 주석자 종류가 만든 주석으로 좁힙니다.

    허용 값: `"LLM"`, `"CODE"`, `"HUMAN"`, `"DECISION"`, `"AGENT"`

- **`start_time`** (`string<date-time> | null`)

    `created_at`의 선택적 하한이며 경곗값을 포함합니다(>=). 시간대 정보가 없는 datetime은 UTC로 해석됩니다.

- **`end_time`** (`string<date-time> | null`)

    `created_at`의 선택적 상한이며 경곗값을 제외합니다(<). 시간대 정보가 없는 datetime은 UTC로 해석됩니다.

- **`delete_all`** (`boolean`)

    한정된 `[start_time, end_time)` 시간 구간이 없는 요청을 허가하는 명시적 동의 플래그입니다. `false`(기본값)이거나 없으면 요청은 `start_time`과 `end_time`을 모두 제공하여 삭제 범위를 한정해야 합니다. `true`이면 시간 범위 제한이 면제되고, 다른 필터(`name`, `identifier`, `annotator_kind`)는 여전히 프로젝트 안에서 삭제 대상을 좁힙니다. 예를 들어 `delete_all=true&name=X`는 시간과 관계없이 이름이 X인 모든 주석을 삭제합니다.

    기본값: `false`

## 응답

### `204`

성공 응답

### `403`

접근 금지

`text/plain`: `string`

### `404`

프로젝트를 찾을 수 없음

`text/plain`: `string`

### `422`

잘못된 매개변수

`text/plain`: `string`
