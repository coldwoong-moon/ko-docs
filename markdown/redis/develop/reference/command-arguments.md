<!-- 원문: https://redis.io/docs/latest/develop/reference/command-arguments/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis 명령 인수

Redis 명령이 프로그래밍 방식으로 문서를 노출하는 방법

[`COMMAND DOCS`](https://redis.io/docs/latest/commands/command-docs/) 명령은 사용할 수 있는 Redis 명령에 대한 문서 중심 정보를 반환합니다.
명령이 반환하는 맵 응답에는 *arguments* 키가 포함됩니다.
이 키는 명령의 인수를 설명하는 배열을 저장합니다.

*arguments* 배열의 모든 요소는 다음 필드를 가진 맵입니다.

- **name:** 인수의 이름으로, 항상 있습니다.
    인수의 이름은 식별 목적으로만 제공됩니다.
    명령의 구문을 렌더링할 때는 표시되지 않습니다.
    전체 인수 트리에서 같은 이름이 두 번 이상 나타날 수 있지만, 다른 형제 인수의 이름과 비교하면 고유합니다.
    이를 통해 각 인수의 고유 식별자(루트에서 인수까지의 경로에 있는 모든 이름을 연결한 것)를 얻을 수 있습니다.
- **display_text:** 인수의 표시 문자열로, 표시할 수 있는 표현이 있는 인수(oneof/block이 아닌 모든 인수)에 있습니다.
    명령의 구문 렌더링에 사용되는 문자열입니다.
- **type:** 인수의 타입으로, 항상 있습니다.
    인수는 다음 타입 중 하나여야 합니다.

    - **string:** 문자열 인수입니다.
    - **integer:** 정수 인수입니다.
    - **double:** 배정밀도 인수입니다.
    - **key:** 키의 이름을 나타내는 문자열입니다.
    - **pattern:** glob 유사 패턴을 나타내는 문자열입니다.
    - **unix-time:** Unix 타임스탬프를 나타내는 정수입니다.
    - **pure-token:** 인수가 토큰, 즉 제공될 수도 있고 제공되지 않을 수도 있는 예약된 키워드입니다.
        자유 텍스트 사용자 입력과 혼동하지 마세요.
    - **oneof**: 인수가 중첩된 인수의 컨테이너입니다.
        이 타입을 사용하면 여러 중첩된 인수 중에서 선택할 수 있습니다(아래의 [`XADD`](https://redis.io/docs/latest/commands/xadd/) 예제 참고).
    - **block:** 인수가 중첩된 인수의 컨테이너입니다.
        이 타입을 사용하면 인수를 그룹화하고 (*optional*과 같은) 속성을 모두에 적용할 수 있습니다(아래의 [`XADD`](https://redis.io/docs/latest/commands/xadd/) 예제 참고).

- **key_spec_index:** 이 값은 *key* 타입의 모든 인수에서 사용할 수 있습니다.
    명령의 [키 명세](key-specs.md)에서 인수에 해당하는 명세의 0부터 시작하는 인덱스입니다.
- **token**: 인수(사용자 입력) 자체 앞에 오는 상수 리터럴입니다.
- **summary:** 인수에 대한 짧은 설명입니다.
- **since:** 인수가 처음 등장한 Redis 버전(모듈 명령의 경우 모듈 버전)입니다.
- **deprecated_since:** 명령이 사용 중단된 Redis 버전(모듈 명령의 경우 모듈 버전)입니다.
- **flags:** 인수 플래그의 배열입니다.
    가능한 플래그는 다음과 같습니다.

    - **optional**: 인수가 선택 사항임을 나타냅니다(예를 들어 [`SET`](https://redis.io/docs/latest/commands/set/) 명령의 *GET* 절).
    - **multiple**: 인수를 반복할 수 있음을 나타냅니다(예를 들어 [`DEL`](https://redis.io/docs/latest/commands/del/)의 *key* 인수).
    - **multiple-token:** 앞에 오는 토큰과 함께 인수를 반복할 수 있음을 나타냅니다([`SORT`](https://redis.io/docs/latest/commands/sort/)의 `GET pattern` 절 참고).

- **value:** 인수의 값입니다.
    *oneof*와 *block*이 아닌 인수 타입의 경우, 명령의 구문에서 값을 설명하는 문자열입니다.
    *oneof*와 *block* 타입의 경우 중첩된 인수의 배열이며, 각각은 이 섹션에서 설명한 맵입니다.

## 예제

[`XADD`](https://redis.io/docs/latest/commands/xadd/)의 트리밍 절, 즉 `[MAXLEN|MINID [=|~] threshold [LIMIT count]]`는 최상위 수준에서 *block* 타입 인수로 표현됩니다.

이는 네 개의 중첩된 인수로 구성됩니다.

1. **트리밍 전략:** 이 중첩된 인수는 두 개의 중첩된 인수를 가진 *oneof* 타입입니다.
    중첩된 각 인수인 *MAXLEN*과 *MINID*는 *pure-token* 타입입니다.
2. **트리밍 연산자:** 이 중첩된 인수는 두 개의 중첩된 인수를 가진 선택적 *oneof* 타입입니다.
    중첩된 각 인수인 *=*와 *~*는 *pure-token*입니다.
3. **임계값(threshold):** 이 중첩된 인수는 *string*입니다.
4. **count:** 이 중첩된 인수는 *token*(*LIMIT*)이 있는 선택적 *integer*입니다.

다음은 [`XADD`](https://redis.io/docs/latest/commands/xadd/)의 인수 배열입니다.

```
1) 1) "name"
   2) "key"
   3) "type"
   4) "key"
   5) "value"
   6) "key"
2)  1) "name"
    2) "nomkstream"
    3) "type"
    4) "pure-token"
    5) "token"
    6) "NOMKSTREAM"
    7) "since"
    8) "6.2"
    9) "flags"
   10) 1) optional
3) 1) "name"
   2) "trim"
   3) "type"
   4) "block"
   5) "flags"
   6) 1) optional
   7) "value"
   8) 1) 1) "name"
         2) "strategy"
         3) "type"
         4) "oneof"
         5) "value"
         6) 1) 1) "name"
               2) "maxlen"
               3) "type"
               4) "pure-token"
               5) "token"
               6) "MAXLEN"
            2) 1) "name"
               2) "minid"
               3) "type"
               4) "pure-token"
               5) "token"
               6) "MINID"
               7) "since"
               8) "6.2"
      2) 1) "name"
         2) "operator"
         3) "type"
         4) "oneof"
         5) "flags"
         6) 1) optional
         7) "value"
         8) 1) 1) "name"
               2) "equal"
               3) "type"
               4) "pure-token"
               5) "token"
               6) "="
            2) 1) "name"
               2) "approximately"
               3) "type"
               4) "pure-token"
               5) "token"
               6) "~"
      3) 1) "name"
         2) "threshold"
         3) "type"
         4) "string"
         5) "value"
         6) "threshold"
      4)  1) "name"
          2) "count"
          3) "type"
          4) "integer"
          5) "token"
          6) "LIMIT"
          7) "since"
          8) "6.2"
          9) "flags"
         10) 1) optional
         11) "value"
         12) "count"
4) 1) "name"
   2) "id_or_auto"
   3) "type"
   4) "oneof"
   5) "value"
   6) 1) 1) "name"
         2) "auto_id"
         3) "type"
         4) "pure-token"
         5) "token"
         6) "*"
      2) 1) "name"
         2) "id"
         3) "type"
         4) "string"
         5) "value"
         6) "id"
5) 1) "name"
   2) "field_value"
   3) "type"
   4) "block"
   5) "flags"
   6) 1) multiple
   7) "value"
   8) 1) 1) "name"
         2) "field"
         3) "type"
         4) "string"
         5) "value"
         6) "field"
      2) 1) "name"
         2) "value"
         3) "type"
         4) "string"
         5) "value"
         6) "value"
```
