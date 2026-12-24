<!-- 원문: https://redis.io/docs/latest/develop/ai/search-and-query/advanced-concepts/highlight/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 강조 표시

전문 검색 결과 강조 표시하기

Redis Open Source는 강조 표시와 요약을 위한 고급 알고리즘을 사용하여 문서에서 관련 있는 부분만 검색 쿼리의 응답에 나타나게 합니다. 이 기능을 사용하면 사용자가 문서와 검색 기준의 관련성을 즉시 이해할 수 있으며, 일반적으로 일치하는 용어를 굵은 글씨로 강조 표시합니다.

## 명령 구문

```
FT.SEARCH ...
    SUMMARIZE [FIELDS {num} {field}] [FRAGS {numFrags}] [LEN {fragLen}] [SEPARATOR {sepstr}]
    HIGHLIGHT [FIELDS {num} {field}] [TAGS {openTag} {closeTag}]
```

강조 표시에는 두 가지 하위 명령을 사용합니다. 첫 번째는 일치하는 텍스트를 여는 태그와 닫는 태그로 둘러싸는 `HIGHLIGHT`입니다. 두 번째는 찾은 용어 주변의 문맥 조각으로 필드를 나누는 `SUMMARIZE`입니다. 같은 쿼리에서 필드를 요약하거나, 강조 표시하거나, 두 작업을 모두 수행할 수 있습니다.

### 요약

```
FT.SEARCH ...
    SUMMARIZE [FIELDS {num} {field}] [FRAGS {numFrags}] [LEN {fragLen}] [SEPARATOR {sepStr}]
```

요약은 텍스트를 더 작은 크기의 조각(snippet)으로 나누며, 각 조각에는 찾은 용어와 주변의 추가 문맥이 들어 있습니다.

Redis는 `SUMMARIZE` 키워드를 사용하여 요약을 수행할 수 있습니다. 추가 인수를 전달하지 않으면 반환되는 모든 필드를 내장 기본값을 사용하여 요약합니다.

`SUMMARIZE` 키워드는 다음 인수를 받습니다.

- **`FIELDS`**: 있다면 첫 번째 인수여야 합니다. 그 뒤에 요약할 필드의 개수가 오고, 이어서 필드 목록이 와야 합니다. 각 필드가 요약됩니다. `FIELDS` 지시문을 전달하지 않으면 반환되는 모든 필드가 요약됩니다.

- **`FRAGS`**: 반환할 조각의 개수입니다. 지정하지 않으면 기본값은 3입니다.

- **`LEN`**: 각 조각에 포함할 문맥 단어의 개수입니다. 문맥 단어는 찾은 용어를 둘러쌉니다. 값이 클수록 더 큰 텍스트 블록이 반환됩니다. 지정하지 않으면 기본값은 20입니다.

- **`SEPARATOR`**: 개별 요약 조각을 나누는 데 사용하는 문자열입니다.
    기본값은 검색 엔진에서 흔히 쓰는 `... `이지만, 나중에 프로그램으로 조각을 나누려면 다른 문자열로 재정의할 수 있습니다. 처리 중에 결과 본문에서 줄바꿈이 제거되므로 줄바꿈 시퀀스를 사용할 수도 있습니다.

### 강조 표시

```
FT.SEARCH ... HIGHLIGHT [FIELDS {num} {field}] [TAGS {openTag} {closeTag}]
```

강조 표시는 찾은 용어(및 그 변형)를 사용자가 정의한 태그 쌍으로 둘러쌉니다. 마크업 언어를 사용하여 일치하는 텍스트를 다른 서체로 표시하거나 텍스트가 다르게 보이도록 하는 데 사용할 수 있습니다.

Redis는 `HIGHLIGHT` 키워드를 사용하여 강조 표시를 수행합니다. 추가 인수를 전달하지 않으면 반환되는 모든 필드를 내장 기본값을 사용하여 강조 표시합니다.

`HIGHLIGHT` 키워드는 다음 인수를 받습니다.

- **`FIELDS`**: 있다면 첫 번째 인수여야 합니다. 그 뒤에 강조 표시할 필드의 개수가 오고, 이어서 필드 목록이 와야 합니다. 존재하는 각 필드가 강조 표시됩니다. `FIELDS` 지시문을 전달하지 않으면 반환되는 모든 필드가 강조 표시됩니다.

- **`TAGS`**: 있다면 그 뒤에 두 개의 문자열이 와야 합니다. 첫 번째 문자열은 일치하는 각 용어의 앞에 붙습니다. 두 번째 문자열은 일치하는 각 용어의 뒤에 붙습니다. `TAGS`를 지정하지 않으면 일치하는 각 용어의 앞뒤에 내장 태그 쌍이 붙습니다.

#### 필드 선택

`RETURN`, `SUMMARIZE`, `HIGHLIGHT` 키워드에 특정 필드를 전달하지 않으면 문서의 모든 필드가 반환됩니다. 그러나 이 키워드 중 하나라도 `FIELD` 지시문을 포함하면 `SEARCH` 명령은 해당 지시문에 열거된 모든 필드의 합만 반환합니다.

`RETURN` 키워드는 `SUMMARIZE`나 `HIGHLIGHT`에 지정된 모든 필드를 재정의하므로 특별하게 취급됩니다.

`RETURN 1 foo SUMMARIZE FIELDS 1 bar HIGHLIGHT FIELDS 1 baz` 명령에서 `foo` 필드는 있는 그대로 반환되지만, `RETURN`이 지정되었고 `bar`와 `baz`를 포함하지 않으므로 이 필드들은 반환되지 않습니다.

`SUMMARIZE FIELDS 1 bar HIGHLIGHT FIELDS 1 baz` 명령에서 `bar`는 요약되어 반환되고 `baz`는 강조 표시되어 반환됩니다.

## JSON 인덱스

`HIGHLIGHT`와 `SUMMARIZE`는 필드가 `$.name` 같은 단일 값 [JSONPath](../../../data-types/json/path.md)에 매핑될 때 JSON 인덱스에서 동작합니다.

Redis Open Source 8.10.2 이상이 필요합니다. 이전 릴리스는 모든 JSON 인덱스에서 `HIGHLIGHT/SUMMARIZE is not supported with JSON indexes` 오류로 `HIGHLIGHT`와 `SUMMARIZE`를 거부합니다.

해시 인덱스에는 적용되지 않고 JSON 인덱스에만 적용되는 세 가지 규칙이 있습니다.

- **`RETURN`이 필수입니다.** 명시적인 필드 이름과 함께 `RETURN`을 전달하세요. 이것이 없으면 Redis는 문서를 하나의 직렬화된 값으로 로드하므로 강조 표시기가 개별 필드를 사용할 수 없습니다. `RETURN`이 없거나 `RETURN 0`인 `HIGHLIGHT` 또는 `SUMMARIZE`는 `HIGHLIGHT/SUMMARIZE on JSON indexes requires RETURN with explicit field names` 오류로 실패합니다.

- **다중 값 JSONPath는 거부됩니다.** `$.tags[*]`나 `$..name` 같은 경로는 `HIGHLIGHT/SUMMARIZE is not supported for JSON fields with multi-value JSONPath` 오류로 실패합니다. 다중 값 경로의 각 값은 자체 바이트 오프셋으로 별도로 인덱싱되므로 강조 표시할 단일 값이 없습니다. 이 오류는 스키마 타입과 관계없이 강조 표시하거나 요약하는 모든 필드에 적용됩니다. `FIELDS` 목록이 없으면 `RETURN`의 모든 필드가 해당합니다. 목록이 있으면 `FIELDS`가 지정한 필드만 해당합니다.

- **원시 JSONPath로 만든 프로젝션 별칭은 강조 표시할 수 없습니다.** `RETURN 3 $.name AS alias` 같은 `RETURN` 절에서 별칭 `alias`는 스키마 필드가 아니므로 `HIGHLIGHT FIELDS`나 `SUMMARIZE FIELDS`에 이를 지정하면 ``Property `alias` is not in schema`` 오류로 실패합니다. 별칭 대신 스키마 필드 이름을 명시적으로 지정하세요.

JSON 배열이나 객체로 해석되는 단일 값 JSONPath(예: `colors`가 배열일 때의 `$.colors`)는 허용되지만 강조 표시되지 않습니다. Redis는 로드한 값을 오류 없이 변경하지 않고 반환합니다.

해시 인덱스는 기존 동작을 유지합니다. `RETURN`은 선택 사항이며, `RETURN` 없는 `HIGHLIGHT`는 반환되는 모든 `TEXT` 필드를 강조 표시합니다.

### JSON 예제

단일 값 JSONPath를 사용하는 필드 두 개와 다중 값 JSONPath를 사용하는 필드 하나를 인덱싱합니다.

```sql
127.0.0.1:6379> JSON.SET item:1 $ '{"name":"Noise-cancelling Bluetooth headphones","description":"Wireless Bluetooth headphones with noise-cancelling technology","tags":["audio","wireless"]}'
OK
127.0.0.1:6379> FT.CREATE itemIdx ON JSON PREFIX 1 item: SCHEMA $.name AS name TEXT $.description AS description TEXT $.tags[*] AS tags TEXT
OK
```

`RETURN`은 두 필드를 모두 지정하고, `HIGHLIGHT FIELDS`는 `name`만 강조 표시합니다.

```sql
127.0.0.1:6379> FT.SEARCH itemIdx '@name:(bluetooth)' RETURN 2 name description HIGHLIGHT FIELDS 1 name TAGS '<b>' '</b>'
1) "1"
2) "item:1"
3) 1) "name"
   2) "Noise-cancelling <b>Bluetooth</b> headphones"
   3) "description"
   4) "Wireless Bluetooth headphones with noise-cancelling technology"
```

`RETURN`이 없으면 같은 쿼리가 실패합니다.

```sql
127.0.0.1:6379> FT.SEARCH itemIdx '@name:(bluetooth)' HIGHLIGHT
(error) SEARCH_QUERY_BAD HIGHLIGHT/SUMMARIZE on JSON indexes requires RETURN with explicit field names
```

다중 값 JSONPath `$.tags[*]`를 사용하는 `tags`를 강조 표시하는 것도 실패합니다.

```sql
127.0.0.1:6379> FT.SEARCH itemIdx 'bluetooth' RETURN 1 tags HIGHLIGHT FIELDS 1 tags
(error) SEARCH_QUERY_BAD HIGHLIGHT/SUMMARIZE is not supported for JSON fields with multi-value JSONPath
```

동등한 해시 인덱스에는 `RETURN`이 필요하지 않습니다.

```sql
127.0.0.1:6379> HSET item:hash name "Noise-cancelling Bluetooth headphones"
(integer) 1
127.0.0.1:6379> FT.CREATE hashIdx ON HASH PREFIX 1 item:hash SCHEMA name TEXT
OK
127.0.0.1:6379> FT.SEARCH hashIdx '@name:(bluetooth)' HIGHLIGHT FIELDS 1 name TAGS '<b>' '</b>'
1) "1"
2) "item:hash"
3) 1) "name"
   2) "Noise-cancelling <b>Bluetooth</b> headphones"
```

JSON 문서를 인덱싱하고 쿼리하는 방법에 대한 자세한 내용은 [JSON 문서 인덱싱하고 쿼리하기](../indexing/index.md)를 참고하세요.
