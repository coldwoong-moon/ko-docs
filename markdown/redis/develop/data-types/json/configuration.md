<!-- 원문: https://redis.io/docs/latest/develop/data-types/json/configuration/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 구성 매개변수

Redis JSON 쓰기 명령이 없는 경로를 처리하는 방식 구성하기

Redis JSON에는 Redis 8.12에서 추가된 구성 매개변수 `json-auto-create-deep-paths`가 하나 있습니다. 로드 시점 매개변수이므로 Redis를 시작할 때 설정하며 [`CONFIG SET`](https://redis.io/docs/latest/commands/config-set/)으로 바꿀 수 없습니다.

## 구성 매개변수 설정하기

다음 방법 중 하나로 매개변수를 설정합니다.

- `redis.conf` 파일에 추가합니다.

    ```
    json-auto-create-deep-paths yes
    ```

- `redis-server`를 시작할 때 명령줄로 전달합니다.

    ```
    redis-server --json-auto-create-deep-paths yes
    ```

현재 값을 읽으려면 [`CONFIG GET`](https://redis.io/docs/latest/commands/config-get/)을 사용합니다.

```
redis> CONFIG GET json-auto-create-deep-paths
1) "json-auto-create-deep-paths"
2) "yes"
```

[Redis 구성](../../../operate/oss_and_stack/management/config.md)도 참고하세요.

## Redis JSON 구성 매개변수

| 매개변수 이름 | 실행 중 설정 | Redis<br />Software | Redis<br />Cloud |
| :------- | :------- | :------- | :------- |
| [json-auto-create-deep-paths](#json-auto-create-deep-paths) | ⬜ |||

### json-auto-create-deep-paths

v8.12.0에서 추가되었습니다.

JSON 쓰기 명령이 nil이나 오류를 반환하는 대신 경로에 없는 객체를 만들게 합니다. [없는 경로 자동 생성](#auto-create-missing-paths)을 참고하세요.

타입: boolean(`yes` 또는 `no`)

기본값: `no`

!!! warning "경고"

    프라이머리와 모든 복제본에 같은 값을 설정하세요. Redis는 JSON 쓰기 명령을 보낸 그대로 복제하므로 값이 다른 복제본은 알림 없이 프라이머리와 다른 데이터를 갖게 됩니다.
    추가 전용 파일(AOF)을 재생하거나 복원할 때도 같은 값을 사용하세요. 자동 생성을 활성화한 상태에서 기록된 명령은 비활성화된 상태에서 데이터를 다시 만들지 못할 수 있습니다.

## 없는 경로 자동 생성 {#auto-create-missing-paths}

`json-auto-create-deep-paths`를 `yes`로 설정하면 쓰기 명령은 경로에 없는 모든 객체를 만든 다음 경로의 끝에 씁니다. `no`로 설정하면 명령은 경로에서 마지막 키를 제외한 모든 것이 이미 있을 때만 씁니다.

예를 들어 다음 문서에는 `b` 키가 없습니다. 자동 생성을 비활성화하면 `JSON.SET doc $.a.b.c 5`는 `(nil)`을 반환합니다. 활성화하면 명령이 `b`를 만듭니다.

```
redis> JSON.SET doc $ '{"a":{"keep":1}}'
OK
redis> JSON.SET doc $.a.b.c 5
OK
redis> JSON.GET doc $
"[{\"a\":{\"keep\":1,\"b\":{\"c\":5}}}]"
```

자동 생성은 [`JSON.SET`](https://redis.io/docs/latest/commands/json.set), [`JSON.MSET`](https://redis.io/docs/latest/commands/json.mset), [`JSON.MERGE`](https://redis.io/docs/latest/commands/json.merge/), [`JSON.ARRAPPEND`](https://redis.io/docs/latest/commands/json.arrappend/), [`JSON.ARRINSERT`](https://redis.io/docs/latest/commands/json.arrinsert/), [`JSON.NUMINCRBY`](https://redis.io/docs/latest/commands/json.numincrby/), [`JSON.STRAPPEND`](https://redis.io/docs/latest/commands/json.strappend/)에 적용됩니다. JSONPath와 레거시 경로 모두에서 동작합니다.

### 설정과 병합

`JSON.SET`, `JSON.MSET`, `JSON.MERGE`는 만들어진 경로의 끝에 값을 씁니다. 이 명령들은 키가 없으면 경로에서 문서를 구성하여 키도 만듭니다.

```
redis> JSON.SET newdoc $.a.b.c 5
OK
redis> JSON.GET newdoc $
"[{\"a\":{\"b\":{\"c\":5}}}]"
redis> JSON.MSET newdoc2 $.a.b.c 5 newdoc2 $.d.e.f 6
OK
redis> JSON.GET newdoc2 $
"[{\"a\":{\"b\":{\"c\":5}},\"d\":{\"e\":{\"f\":6}}}]"
```

`NX`를 사용하면 `JSON.SET`은 없는 경로를 만들지만 기존 값을 덮어쓰지 않습니다. `XX`를 사용하면 아무것도 만들지 않습니다.

### 덧붙이기, 삽입, 증가

`JSON.ARRAPPEND`, `JSON.ARRINSERT`, `JSON.NUMINCRBY`, `JSON.STRAPPEND`는 없는 경로를 만들고, 새 위치에 시작 값을 지정한 다음, 평소처럼 실행됩니다.

| 명령 | 시작 값 |
| :------ | :------------- |
| `JSON.ARRAPPEND` | `[]` |
| `JSON.ARRINSERT` | `[]` |
| `JSON.NUMINCRBY` | `0` |
| `JSON.STRAPPEND` | `""` |

응답은 시작 값이 이미 있었던 것과 같습니다.

```
redis> JSON.SET doc $ '{}'
OK
redis> JSON.ARRAPPEND doc $.a.tags '"red"' '"blue"'
1) (integer) 2
redis> JSON.NUMINCRBY doc $.stats.views 1
"[1]"
redis> JSON.STRAPPEND doc $.d.name '"hi"'
1) (integer) 2
redis> JSON.GET doc $
"[{\"a\":{\"tags\":[\"red\",\"blue\"]},\"stats\":{\"views\":1},\"d\":{\"name\":\"hi\"}}]"
```

이 명령들에는 추가 규칙이 있습니다.

- 키를 만들지 않습니다. 없는 키에 대해서는 `ERR could not perform this operation on a key that doesn't exist`를 반환합니다.
- `JSON.ARRINSERT`는 `index`가 빈 배열에서 유일하게 유효한 인덱스인 `0`일 때만 경로를 만듭니다. 다른 인덱스이면 아무것도 만들지 않고 빈 배열을 반환합니다.
- 시작 값은 기존 값을 절대 대체하지 않습니다. 경로가 잘못된 타입의 값과 일치하면 명령은 자동 생성이 없을 때와 같이 응답합니다.
- 명령은 무언가를 만들기 전에 값을 검사합니다. `JSON.NUMINCRBY`가 숫자가 아닌 값을 받거나 `JSON.STRAPPEND`가 JSON 문자열이 아닌 값을 받으면 명령은 오류를 반환하고 문서를 그대로 둡니다.

[`JSON.NUMMULTBY`](https://redis.io/docs/latest/commands/json.nummultby/)와 [`JSON.NUMPOWBY`](https://redis.io/docs/latest/commands/json.numpowby/)는 경로를 만들지 않습니다.

### 여러 위치와 일치하는 경로

`$['a','b'].c`, `$.*.n`, `$..n`처럼 경로가 여러 위치와 일치하면 명령은 경로가 없는 곳에는 경로를 만들고 있는 곳에서는 업데이트합니다. 객체가 아닌 일치 항목은 건너뜁니다.

```
redis> JSON.SET doc $ '{"a":{},"b":{"c":1},"s":"str"}'
OK
redis> JSON.SET doc $.*.c 7
OK
redis> JSON.GET doc $
"[{\"a\":{\"c\":7},\"b\":{\"c\":7},\"s\":\"str\"}]"
```

### 만들어지지 않는 것

- **배열 요소.** 객체 키만 만들어집니다. `JSON.SET doc '$.a.b[0]' 7`은 `ERR array index out of range`를 반환합니다.
- **복잡한 경로의 새 키.** `$.a[0].b`나 `$..a`처럼 배열 인덱스나 재귀 하강이 포함된 경로에서 키를 만들려고 하면 여전히 `ERR new objects must be created at the root`를 반환합니다.
- **객체가 아닌 값을 지나는 경로.** 객체가 아닌 값이 중간에 있으면 그곳에는 아무것도 만들어지지 않습니다. 예를 들어 `{"a":3}`에서 `JSON.SET doc $.a.b.c 5`는 `(nil)`을 반환합니다.
- **깊이 제한을 넘는 경로.** 만들어질 경로가 [중첩 깊이 제한](index.md#limitation)을 넘으면 명령은 `ERR recursion limit exceeded`를 반환하고 아무것도 만들지 않습니다. 기존 키에 대해서는 `JSON.MSET`이 대신 nil을 반환합니다.
