<!-- 원문: https://arize.com/docs/phoenix/sdk-api-reference/rest-api/api-reference/spans/search-spans-with-simple-filters-no-dsl | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 간단한 필터로 스팬 검색하기(DSL 없음)

`GET /v1/projects/{project_identifier}/spans/otlpv1`

시간 범위로 필터링한 프로젝트 내 스팬을 반환합니다. 커서 기반 페이지네이션을 지원합니다.

## 경로 매개변수

- **`project_identifier`** (`string`, 필수)

    프로젝트 식별자로, 프로젝트 ID 또는 프로젝트 이름입니다. 프로젝트 이름을 사용하는 경우 슬래시(/), 물음표(?), 파운드 기호(#) 문자를 포함할 수 없습니다.

## 쿼리 매개변수

- **`cursor`** (`string | null`)

    페이지네이션 커서: 같은 정렬을 사용한 이전 응답의 next_cursor

- **`limit`** (`integer`)

    반환할 최대 스팬 수

    제약: `maximum: 1000`, `exclusiveMinimum: 0`. 기본값: `100`

- **`sort`** (`string`)

    정렬 필드입니다. 'id'는 삽입 순서로 정렬하고, 그 밖의 모든 필드는 값이 같으면 id로 순서를 정합니다.

    허용 값: `"id"`, `"start_time"`, `"end_time"`, `"latency_ms"`, `"name"`, `"cumulative_llm_token_count_total"`, `"status_code"`. 기본값: `"id"`

- **`order`** (`string`)

    정렬 방향

    허용 값: `"asc"`, `"desc"`. 기본값: `"desc"`

- **`start_time`** (`string<date-time> | null`)

    경곗값을 포함하는 시간 하한

- **`end_time`** (`string<date-time> | null`)

    경곗값을 제외하는 시간 상한

- **`trace_id`** (`string[] | null`)

    하나 이상의 트레이스 ID로 필터링

- **`span_id`** (`string[] | null`)

    하나 이상의 스팬 ID로 필터링

- **`parent_id`** (`string | null`)

    부모 스팬 ID로 필터링합니다. 루트 스팬만 가져오려면 "null"을 사용하세요.

- **`name`** (`string[] | null`)

    스팬 이름으로 필터링

- **`status_code`** (`string[] | null`)

    상태 코드로 필터링합니다. 값: OK, ERROR, UNSET

- **`attribute`** (`string[] | null`)

    `key:value`로 스팬을 필터링합니다. 키는 점 표기 경로입니다(예: `user.id`, `metadata.tier`). 값은 JSON으로 파싱합니다. `k:12345`는 int, `k:true`는 bool이고, 그 밖에는 문자열입니다(`k:user-42`). 숫자나 불리언처럼 보이는 문자열과 일치시키려면 JSON 방식으로 따옴표를 붙이세요: `user.id:"12345"`(URL 인코딩하면 `%2212345%22`). 첫 번째 `:`에서만 분리하므로 값에 콜론이 포함될 수 있습니다(`session.id:sess:abc:123`, ISO 타임스탬프). 필터를 AND로 결합하려면 매개변수를 반복하세요. 값이 목록인 어트리뷰트(예: `tag.tags`)는 여기서 일치시킬 수 없습니다. 형식이 잘못된 입력(콜론 누락, 빈 키/값, 목록/딕셔너리/null 값)에는 422를 반환합니다.

## 응답

### `200`

성공 응답

`application/json`: `OtlpSpansResponseBody`

각 스팬이 OTLP JSON 구조를 따르는, 페이지로 나눈 응답입니다.

- **`data`** (`OtlpSpan[]`, 필수)

    - **`attributes`** (`OtlpKeyValue[] | null`)

        attributes는 키/값 쌍의 모음입니다. 참고로 서버 이름 같은 전역 어트리뷰트는 리소스 API로 설정할 수 있습니다. 어트리뷰트의 예는 다음과 같습니다.

            "/http/user_agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_14_2) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/71.0.3578.98 Safari/537.36"
            "/http/server_latency": 300
            "example.com/myattribute": true
            "example.com/score": 10.239

        OpenTelemetry API 명세는 허용되는 값 타입을 추가로 제한합니다.
        https://github.com/open-telemetry/opentelemetry-specification/blob/main/specification/common/README.md#attribute
        어트리뷰트 키는 반드시 고유해야 합니다(MUST). 같은 키를 가진 어트리뷰트가 둘 이상 있을 수 없습니다.

        - **`key`** (`string | null`)

        - **`value`** (`OtlpAnyValue | null`)

            - **`array_value`** (`OtlpArrayValue | null`)

                - **`values`** (`OtlpAnyValue[] | null`)

                    값의 배열입니다. 배열은 비어 있을 수 있습니다(요소 0개 포함).

            - **`bool_value`** (`boolean | null`)

            - **`bytes_value`** (`string | null`)

                제약: `pattern: ^[A-Za-z0-9+/]*={0,2}$`

            - **`double_value`** (`number | OtlpDoubleValue | string | null`)

                허용 값: `"Infinity"`, `"-Infinity"`, `"NaN"`

            - **`int_value`** (`integer | string | null`)

                제약: `minimum: -9.223372036854776e+18`, `exclusiveMaximum: 9.223372036854776e+18`. 제약: `pattern: ^-?[0-9]+$`

            - **`kvlist_value`** (`null`)

            - **`string_value`** (`string | null`)

    - **`dropped_attributes_count`** (`integer | null`)

        dropped_attributes_count는 버려진 어트리뷰트의 수입니다. 키가 너무 길거나 어트리뷰트가 너무 많으면 어트리뷰트가 버려질 수 있습니다. 이 값이 0이면 버려진 어트리뷰트가 없습니다.

        제약: `minimum: 0.0`, `maximum: 4294967295.0`

    - **`dropped_events_count`** (`integer | null`)

        dropped_events_count는 버려진 이벤트의 수입니다. 값이 0이면 버려진 이벤트가 없습니다.

        제약: `minimum: 0.0`, `maximum: 4294967295.0`

    - **`dropped_links_count`** (`integer | null`)

        dropped_links_count는 최대 크기를 적용한 뒤 버려진 링크의 수입니다. 이 값이 0이면 버려진 링크가 없습니다.

        제약: `minimum: 0.0`, `maximum: 4294967295.0`

    - **`end_time_unix_nano`** (`integer | string | null`)

        end_time_unix_nano는 스팬의 종료 시간입니다. 클라이언트 측에서는 스팬 실행이 끝나는 로컬 컴퓨터가 유지하는 시간입니다. 서버 측에서는 서버 애플리케이션 핸들러가 실행을 멈추는 시간입니다.
        값은 1970년 1월 1일 00:00:00 UTC 이후의 나노초로 나타낸 UNIX Epoch 시간입니다.

        이 필드는 의미상 필수이며 end_time >= start_time이어야 합니다.

        제약: `minimum: 0.0`, `exclusiveMaximum: 1.8446744073709552e+19`. 제약: `pattern: ^[0-9]+$`

    - **`events`** (`OtlpEvent[] | null`)

        events는 Event 항목의 모음입니다. 이벤트가 없는 스팬도 유효합니다.

        - **`attributes`** (`OtlpKeyValue[] | null`)

            attributes는 이벤트에 대한 어트리뷰트 키/값 쌍의 모음입니다. 어트리뷰트 키는 반드시 고유해야 합니다(MUST). 같은 키를 가진 어트리뷰트가 둘 이상 있을 수 없습니다.

            - **`key`** (`string | null`)

            - **`value`** (`OtlpAnyValue | null`)

                - **`array_value`** (`OtlpArrayValue | null`)

                - **`bool_value`** (`boolean | null`)

                - **`bytes_value`** (`string | null`)

                    제약: `pattern: ^[A-Za-z0-9+/]*={0,2}$`

                - **`double_value`** (`number | OtlpDoubleValue | string | null`)

                    허용 값: `"Infinity"`, `"-Infinity"`, `"NaN"`

                - **`int_value`** (`integer | string | null`)

                    제약: `minimum: -9.223372036854776e+18`, `exclusiveMaximum: 9.223372036854776e+18`. 제약: `pattern: ^-?[0-9]+$`

                - **`kvlist_value`** (`null`)

                - **`string_value`** (`string | null`)

        - **`dropped_attributes_count`** (`integer | null`)

            dropped_attributes_count는 버려진 어트리뷰트의 수입니다. 값이 0이면 버려진 어트리뷰트가 없습니다.

            제약: `minimum: 0.0`, `maximum: 4294967295.0`

        - **`name`** (`string | null`)

            이벤트의 이름입니다. 이 필드는 의미상 비어 있지 않은 문자열로 설정해야 합니다.

        - **`time_unix_nano`** (`integer | string | null`)

            time_unix_nano는 이벤트가 발생한 시간입니다. 값은 1970년 1월 1일 00:00:00 UTC 이후의 나노초로 나타낸 UNIX Epoch 시간입니다.

            제약: `minimum: 0.0`, `exclusiveMaximum: 1.8446744073709552e+19`. 제약: `pattern: ^[0-9]+$`

    - **`flags`** (`integer | null`)

        플래그이며 비트 필드입니다.

        비트 0-7(최하위 8비트)은 W3C Trace Context 명세에 정의된 트레이스 플래그입니다. 8비트 W3C 트레이스 플래그를 읽으려면 `flags & SPAN_FLAGS_TRACE_FLAGS_MASK`를 사용하세요.

        플래그 정의는 https://www.w3.org/TR/trace-context-2/#trace-flags 문서를 참고하세요.

        비트 8과 9는 스팬의 부모가 원격인지에 대한 3가지 상태를 나타냅니다. 상태는 (알 수 없음, 원격이 아님, 원격임)입니다.
        값이 알려져 있는지 읽으려면 `(flags & SPAN_FLAGS_CONTEXT_HAS_IS_REMOTE_MASK) != 0`을 사용하세요.
        스팬이 원격인지 읽으려면 `(flags & SPAN_FLAGS_CONTEXT_IS_REMOTE_MASK) != 0`을 사용하세요.

        스팬 메시지를 만들 때, 동등한 flags 필드가 있는 다른 소스(보통 다른 OTLP 스팬 메시지)에서 논리적으로 전달된 메시지라면 이 필드를 그대로 복사해야 합니다(SHOULD). 동등한 flags 필드가 없는 소스(예: OpenTelemetry 스팬의 런타임 표현)에서 만드는 경우 상위 22비트는 반드시 0으로 설정해야 합니다(MUST).
        읽는 쪽은 비트 10-31(최상위 22비트)이 0이라고 가정해서는 안 됩니다(MUST NOT).

        [선택 사항].

        제약: `minimum: 0.0`, `maximum: 4294967295.0`

    - **`kind`** (`OtlpKind | integer | null`)

        특정 컨텍스트에서 생성된 스팬을 구별합니다. 예를 들어 이름이 같은 두 스팬을 `CLIENT`(호출자)와 `SERVER`(피호출자)로 구별하여 스팬과 관련된 대기열 지연 시간을 식별할 수 있습니다.

        허용 값: `"SPAN_KIND_UNSPECIFIED"`, `"SPAN_KIND_INTERNAL"`, `"SPAN_KIND_SERVER"`, `"SPAN_KIND_CLIENT"`, `"SPAN_KIND_PRODUCER"`, `"SPAN_KIND_CONSUMER"`. 제약: `minimum: -2147483648.0`, `maximum: 2147483647.0`. 기본값: `"SPAN_KIND_INTERNAL"`

    - **`links`** (`null`)

    - **`name`** (`string | null`)

        스팬의 작업에 대한 설명입니다.

        예를 들어 이름은 정규화된 메서드 이름이거나, 작업이 호출되는 파일 이름과 줄 번호일 수 있습니다. 애플리케이션의 같은 호출 지점에서는 같은 표시 이름을 사용하는 것이 모범 사례입니다. 이렇게 하면 여러 트레이스의 스팬을 서로 연관 짓기가 더 쉬워집니다.

        이 필드는 의미상 비어 있지 않은 문자열로 설정해야 합니다. 빈 값은 알 수 없는 스팬 이름과 같습니다.

        이 필드는 필수입니다.

    - **`parent_span_id`** (`string | null`)

        이 스팬의 부모 스팬의 `span_id`입니다. 루트 스팬이면 이 필드는 비어 있어야 합니다. ID는 8바이트 배열입니다.

        제약: `pattern: ^[A-Za-z0-9+/]*={0,2}$`

    - **`span_id`** (`string | null`)

        트레이스 안에서 스팬의 고유 식별자로, 스팬을 만들 때 할당됩니다. ID는 8바이트 배열입니다. 모두 0이거나 길이가 8바이트가 아닌 ID는 유효하지 않은 것으로 간주합니다(OTLP/JSON의 빈 문자열은 길이가 0이므로 역시 유효하지 않습니다).

        이 필드는 필수입니다.

        제약: `pattern: ^[A-Za-z0-9+/]*={0,2}$`

    - **`start_time_unix_nano`** (`integer | string | null`)

        start_time_unix_nano는 스팬의 시작 시간입니다. 클라이언트 측에서는 스팬 실행이 시작되는 로컬 컴퓨터가 유지하는 시간입니다. 서버 측에서는 서버의 애플리케이션 핸들러가 실행을 시작하는 시간입니다.
        값은 1970년 1월 1일 00:00:00 UTC 이후의 나노초로 나타낸 UNIX Epoch 시간입니다.

        이 필드는 의미상 필수이며 end_time >= start_time이어야 합니다.

        제약: `minimum: 0.0`, `exclusiveMaximum: 1.8446744073709552e+19`. 제약: `pattern: ^[0-9]+$`

    - **`status`** (`OtlpStatus | null`)

        이 스팬의 선택적 최종 상태입니다. 의미상 Status가 설정되지 않으면 스팬의 상태 코드가 설정되지 않았다는 뜻이므로 STATUS_CODE_UNSET(code = 0)으로 가정합니다.

        - **`code`** (`integer | null`)

            상태 코드입니다.

            제약: `minimum: -2147483648.0`, `maximum: 2147483647.0`

        - **`message`** (`string | null`)

            개발자를 위한, 사람이 읽을 수 있는 오류 메시지입니다.

    - **`trace_id`** (`string | null`)

        트레이스의 고유 식별자입니다. 같은 트레이스의 모든 스팬은 같은 `trace_id`를 공유합니다. ID는 16바이트 배열입니다. 모두 0이거나 길이가 16바이트가 아닌 ID는 유효하지 않은 것으로 간주합니다(OTLP/JSON의 빈 문자열은 길이가 0이므로 역시 유효하지 않습니다).

        이 필드는 필수입니다.

        제약: `pattern: ^[A-Za-z0-9+/]*={0,2}$`

    - **`trace_state`** (`string | null`)

        trace_state는 여러 분산 추적 그래프에서 요청의 위치에 대한 정보를 전달합니다. w3c-trace-context 형식의 trace_state입니다: https://www.w3.org/TR/trace-context/#tracestate-header
        이 필드에 대한 자세한 내용은 https://github.com/w3c/distributed-tracing 저장소도 참고하세요.

- **`next_cursor`** (`string | null`, 필수)

### `403`

접근 금지

`text/plain`: `string`

### `404`

찾을 수 없음

`text/plain`: `string`

### `422`

처리할 수 없는 엔터티

`text/plain`: `string`
