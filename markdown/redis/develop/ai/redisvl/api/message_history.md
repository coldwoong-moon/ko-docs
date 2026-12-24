<!-- 원문: https://redis.io/docs/latest/develop/ai/redisvl/api/message_history/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# LLM 메시지 기록

## SemanticMessageHistory

<a id="semantic-message-history-api"></a>

### `class SemanticMessageHistory(name, session_tag=None, prefix=None, vectorizer=None, distance_threshold=0.3, redis_client=None, redis_url='redis://localhost:6379', connection_kwargs=None, overwrite=False, create_index=True, **kwargs)`

기반 클래스: `BaseMessageHistory`

인덱스를 사용하여 메시지 기록을 초기화합니다.

Semantic Message History는 현재 및 이전의 사용자 텍스트 프롬프트와 LLM 응답을 저장하여 이후 프롬프트를 세션 컨텍스트로 보강할 수 있게 합니다. 메시지 기록은 개별 사용자 프롬프트 또는 LLM 프롬프트와 응답으로 저장됩니다.

- **매개변수:**

    - **name** (*str*): 메시지 기록 인덱스의 이름입니다.
    - **session_tag** (*Optional* *[* *str* *]*): 항목을 특정 대화 세션에 연결하기 위해 추가할 태그입니다. 기본값은 인스턴스 ULID입니다.
    - **prefix** (*Optional* *[* *str* *]*): 이 메시지 데이터의 키에 사용할 접두사입니다. 기본값은 None이며 인덱스 이름으로 대체됩니다.
    - **vectorizer** (*Optional* *[* *BaseVectorizer* *]*): 임베딩을 만드는 데 사용하는 벡터라이저입니다. 명시적으로 전달하세요. 생략하는 방식은 사용 중단되었습니다. 생략하면 `DeprecationWarning`과 함께 `HFTextVectorizer(model="sentence-transformers/all-mpnet-base-v2")`로 대체되며, 향후 메이저 릴리스에서는 필수가 됩니다. 대체 벡터라이저로 이미 저장된 데이터는 같은 모델로 임베딩된 쿼리와만 일치합니다.
    - **distance_threshold** (*float*): 컨텍스트에 포함할 최대 의미 거리로, Redis COSINE 단위 [0-2]입니다. 임계값은 Redis가 보고하는 거리와 비교되며, FLOAT16과 BFLOAT16 벡터에서는 이 거리가 [0-2]를 약간 벗어날 수 있으므로 0과 2는 경계에서 정확하지 않습니다. 기본값은 0.3입니다.
    - **redis_client** (*Optional* *[* *Redis* *]*): Redis 클라이언트 인스턴스입니다. 기본값은 None입니다.
    - **redis_url** (*str* *,* *optional*): redis url입니다. 기본값은 redis://localhost:6379 입니다.
    - **connection_kwargs** (*Dict* *[* *str* *,* *Any* *]*): redis 클라이언트의 연결 인수입니다. 기본값은 빈 {}입니다.
    - **overwrite** (*bool*): 의미 기반 메시지 인덱스의 스키마를 강제로 덮어쓸지 여부입니다. 기본값은 false입니다.
    - **create_index** (*bool*): RedisVL이 인덱스를 만들고 검증할지 여부입니다. False이면 생성자는 인덱스 명령을 전혀 실행하지 않습니다. 임계값이 COSINE 거리이므로 COSINE 벡터 필드를 포함한 호환되는 스키마로 인덱스가 이미 존재해야 하며, 접두사나 저장소 타입이 다른 라이브 인덱스는 감지되지 않아 오류가 아니라 빈 결과가 나옵니다. 실제 예제는 [`SemanticCache`](cache.md#semanticcache)를, ACL 세부 정보는 [RedisVL 설치](../user_guide/installation.md)를 참고하세요. 기본값은 True입니다.

- **예외:**

    - **TypeError**: 거리 임계값이 실수가 아니거나 bool인 경우
    - **ValueError**: 거리 임계값이 0과 2 사이(Redis COSINE 거리)가 아니거나 NaN인 경우
    - **ValueError**: create_index가 False이면서 overwrite가 True인 경우

제안된 스키마는 프롬프트 또는 응답을 하나의 문자열로 하여 만든 단일 벡터 임베딩을 지원합니다.

#### `add_message(message, session_tag=None)`

메시지 기록에 단일 프롬프트 또는 응답을 삽입합니다. 검색한 후 순차적으로 정렬할 수 있도록 타임스탬프가 연결됩니다.

- **매개변수:**

    - **message** (*Dict* *[* *str* *,**str* *]*): 사용자 프롬프트 또는 LLM 응답입니다.
    - **session_tag** (*Optional* *[* *str* *]*): 항목을 특정 대화 세션에 연결하기 위해 추가할 태그입니다. 기본값은 인스턴스 ULID입니다.

- **반환 타입:**
    None

#### `add_messages(messages, session_tag=None)`

세션 메모리에 프롬프트와 응답의 목록을 삽입합니다. 검색한 후 순차적으로 정렬할 수 있도록 각각에 타임스탬프가 연결됩니다.

- **매개변수:**

    - **messages** (*List* *[* *Dict* *[* *str* *,* *str* *]* *]*): 사용자 프롬프트와 LLM 응답의 목록입니다.
    - **session_tag** (*Optional* *[* *str* *]*): 항목을 특정 대화 세션에 연결하기 위해 추가할 태그입니다. 기본값은 인스턴스 ULID입니다.

- **반환 타입:**
    None

#### `clear()`

인덱스는 그대로 두고 모든 메시지를 삭제합니다.

인덱스 소속을 기준으로 지우므로 라이브 인덱스가 포함하는 문서를 제거합니다. `create_index=False`에서도 사용할 수 있습니다. 인덱스를 삭제하는 것은 [delete](#delete)입니다.

!!! warning "경고"

    `create_index=False`에서는 라이브 인덱스가 검증되지 않으므로, 그 접두사가 이 인스턴스의 접두사와 다르면 이 인스턴스가 쓴 적이 없는 문서가 제거됩니다. [RedisVL 설치](../user_guide/installation.md)를 참고하세요.

- **반환 타입:**
    None

#### `count(session_tag=None)`

대화 기록의 메시지 수를 셉니다.

- **매개변수:**
    **session_tag** (*Optional* *[* *str* *]*): 메시지를 필터링할 세션 태그입니다. None이면 기록의 모든 메시지를 셉니다.

#### `delete()`

모든 메시지를 제거하고 검색 인덱스를 삭제합니다.

- **예외:**
    **ValueError**: `create_index=False`인 경우. 메시지를 제거하고 인덱스를 그대로 두려면 [clear](#clear)를 사용하세요.
- **반환 타입:**
    None

#### `drop(id=None)`

메시지 기록에서 특정 대화 교환을 제거합니다.

- **매개변수:**
    **id** (*Optional* *[* *str* *]*): 삭제할 메시지 항목의 id입니다. None이면 마지막 항목이 삭제됩니다.
- **반환 타입:**
    None

#### `get_recent(top_k=5, as_text=False, raw=False, session_tag=None, role=None)`

최근 메시지 기록을 순차적으로 가져옵니다.

- **매개변수:**

    - **top_k** (*int*): 반환할 이전 대화 교환의 수입니다. 기본값은 5입니다.
    - **as_text** (*bool*): 대화를 하나의 문자열로 반환할지, 프롬프트와 응답이 번갈아 나오는 목록으로 반환할지 여부입니다.
    - **raw** (*bool*): 전체 Redis 해시 항목을 반환할지, 프롬프트와 응답만 반환할지 여부입니다.
    - **session_tag** (*Optional* *[* *str* *]*): 특정 대화 세션에 연결된 항목의 태그입니다. 기본값은 인스턴스 ULID입니다.
    - **role** (*Optional* *[* *Union* *[* *str* *,* *List* *[* *str* *]* *]* *]*): 역할로 메시지를 필터링합니다. 단일 역할 문자열("system", "user", "llm", "tool") 또는 역할 목록일 수 있습니다. None이면 모든 역할이 반환됩니다.

- **반환값:**
    세션을 옮겨 적은 단일 문자열, 또는 as_text가 false이면 문자열 목록
- **반환 타입:**
    Union[str, List[str]]
- **예외:**
    **ValueError**: top_k가 0 이상의 정수가 아니거나 role에 유효하지 않은 값이 있는 경우

#### `get_relevant(prompt, as_text=False, top_k=5, fall_back=False, session_tag=None, raw=False, distance_threshold=None, role=None)`

지정된 프롬프트와 의미적으로 관련된 정보를 메시지 기록에서 검색합니다.

이 메서드는 텍스트 프롬프트를 입력으로 하는 벡터 유사도 검색을 사용합니다. 의미적으로 유사한 프롬프트와 응답을 확인하고, 다음 LLM 호출에 컨텍스트로 포함할 가장 관련성 높은 이전 프롬프트나 응답을 상위 k개 가져옵니다.

- **매개변수:**

    - **prompt** (*str*): 메시지 기록에서 검색할 메시지 텍스트입니다.
    - **as_text** (*bool*): 프롬프트와 응답을 텍스트로 반환할지 여부입니다.
    - **JSON.** (*or as*)
    - **top_k** (*int*): 반환할 이전 메시지의 수입니다. 기본값은 5입니다.
    - **session_tag** (*Optional* *[* *str* *]*): 특정 대화 세션에 연결된 항목의 태그입니다. 기본값은 인스턴스 ULID입니다.
    - **distance_threshold** (*Optional* *[* *float* *]*): 의미 벡터 거리의 임계값으로, Redis COSINE 단위 [0-2]입니다. 기본값은 None이며 이 경우 기록의 임계값을 사용합니다.
    - **fall_back** (*bool*): 관련 컨텍스트를 찾지 못한 경우 최근 대화 기록으로 대체할지 여부입니다.
    - **raw** (*bool*): 전체 Redis 해시 항목을 반환할지, 메시지만 반환할지 여부입니다.
    - **role** (*Optional* *[* *Union* *[* *str* *,* *List* *[* *str* *]* *]* *]*): 역할로 메시지를 필터링합니다. 단일 역할 문자열("system", "user", "llm", "tool") 또는 역할 목록일 수 있습니다. None이면 모든 역할이 반환됩니다.

- **반환값:**
    문자열 목록, 또는 가장 관련성 높은 프롬프트와 응답이 JSON으로 들어 있는 목록
- **반환 타입:**
    Union[List[str], List[Dict[str,str]]
- **예외:**

    - **ValueError**: top_k가 0 이상의 정수가 아니거나 role에 유효하지 않은 값이 있는 경우
    - **TypeError**: distance_threshold가 실수가 아니거나 bool인 경우
    - **ValueError**: distance_threshold가 0과 2 사이가 아니거나 NaN인 경우

#### `set_distance_threshold(threshold)`

기록의 의미 거리 임계값을 설정합니다.

- **매개변수:**
    **threshold** (*float*): 컨텍스트에 포함할 최대 의미 거리로, Redis COSINE 단위 [0-2]입니다.
- **예외:**

    - **TypeError**: 임계값이 실수가 아니거나 bool인 경우
    - **ValueError**: 임계값이 0과 2 사이(Redis COSINE 거리)가 아니거나 NaN인 경우

- **반환 타입:**
    None

#### `store(prompt, response, session_tag=None)`

메시지 기록에 프롬프트:응답 쌍을 삽입합니다. 검색한 후 순차적으로 정렬할 수 있도록 각 메시지에 타임스탬프가 연결됩니다.

- **매개변수:**

    - **prompt** (*str*): LLM에 보낸 사용자 프롬프트입니다.
    - **response** (*str*): 해당하는 LLM 응답입니다.
    - **session_tag** (*Optional* *[* *str* *]*): 항목을 특정 대화 세션에 연결하기 위해 추가할 태그입니다. 기본값은 인스턴스 ULID입니다.

- **반환 타입:**
    None

#### `property messages: list[str] | list[dict[str, str]]`

현재 세션의 모든 메시지를 오래된 순서로 반환합니다.

결과의 크기에는 제한이 없습니다. 최신 메시지를 제한된 개수만 읽으려면 `get_recent(top_k=...)`을 사용하세요.

## MessageHistory

<a id="message-history-api"></a>

### `class MessageHistory(name, session_tag=None, prefix=None, redis_client=None, redis_url='redis://localhost:6379', connection_kwargs=None, create_index=True, **kwargs)`

기반 클래스: `BaseMessageHistory`

메시지 기록을 초기화합니다.

Message History는 현재 및 이전의 사용자 텍스트 프롬프트와 LLM 응답을 저장하여 이후 프롬프트를 세션 컨텍스트로 보강할 수 있게 합니다. 메시지 기록은 개별 사용자 프롬프트 또는 LLM 프롬프트와 응답으로 저장됩니다.

- **매개변수:**

    - **name** (*str*): 메시지 기록 인덱스의 이름입니다.
    - **session_tag** (*Optional* *[* *str* *]*): 항목을 특정 대화 세션에 연결하기 위해 추가할 태그입니다. 기본값은 인스턴스 ULID입니다.
    - **prefix** (*Optional* *[* *str* *]*): 이 대화 데이터의 키에 사용할 접두사입니다. 기본값은 None이며 인덱스 이름으로 대체됩니다.
    - **redis_client** (*Optional* *[* *Redis* *]*): Redis 클라이언트 인스턴스입니다. 기본값은 None입니다.
    - **redis_url** (*str* *,* *optional*): redis url입니다. 기본값은 redis://localhost:6379 입니다.
    - **connection_kwargs** (*Dict* *[* *str* *,* *Any* *]*): redis 클라이언트의 연결 인수입니다. 기본값은 빈 {}입니다.
    - **create_index** (*bool*): RedisVL이 인덱스를 만들지 여부입니다. False이면 생성자는 인덱스 명령을 전혀 실행하지 않습니다. 이 이름과 접두사에 대한 인덱스가 이미 존재해야 합니다. 이 클래스는 기존 인덱스의 스키마를 검증하지 않으므로 어느 쪽이든 그 이상은 확인되지 않습니다. 또한 다른 곳에서와 마찬가지로, 접두사나 저장소 타입이 이 인덱스와 다른 라이브 인덱스는 감지되지 않으며 오류가 아니라 빈 결과가 나옵니다. 실제 예제는 [`SemanticCache`](cache.md#semanticcache)를, ACL 세부 정보는 [RedisVL 설치](../user_guide/installation.md)를 참고하세요. 기본값은 True입니다.

#### `async aadd_message(message, session_tag=None)`

[add_message](#llm-message-history)의 비동기 버전입니다.

연결 관련 주의 사항은 [aget_recent](#llm-message-history)를 참고하세요.

- **매개변수:**

    - **message** (*dict* *[* *str* *,* *str* *]*)
    - **session_tag** (*str* *|* *None*)

- **반환 타입:**
    None

#### `async aadd_messages(messages, session_tag=None)`

[add_messages](#llm-message-history)의 비동기 버전입니다.

연결 관련 주의 사항은 [aget_recent](#llm-message-history)를 참고하세요.

- **매개변수:**

    - **messages** (*list* *[* *dict* *[* *str* *,* *str* *]* *]*)
    - **session_tag** (*str* *|* *None*)

- **반환 타입:**
    None

#### `async aclear()`

[clear](#clear)의 비동기 버전입니다.

연결 관련 주의 사항은 [aget_recent](#llm-message-history)를 참고하세요.

- **반환 타입:**
    None

#### `async acount(session_tag=None)`

[count](#llm-message-history)의 비동기 버전입니다.

연결 관련 주의 사항은 [aget_recent](#llm-message-history)를 참고하세요.

#### `add_message(message, session_tag=None)`

메시지 기록에 단일 프롬프트 또는 응답을 삽입합니다. 검색한 후 순차적으로 정렬할 수 있도록 타임스탬프가 연결됩니다.

- **매개변수:**

    - **message** (*Dict* *[* *str* *,**str* *]*): 사용자 프롬프트 또는 LLM 응답입니다.
    - **session_tag** (*Optional* *[* *str* *]*): 항목을 특정 대화 세션에 연결하기 위해 추가할 태그입니다. 기본값은 인스턴스 ULID입니다.

- **반환 타입:**
    None

#### `add_messages(messages, session_tag=None)`

메시지 기록에 프롬프트와 응답의 목록을 삽입합니다. 검색한 후 순차적으로 정렬할 수 있도록 각각에 타임스탬프가 연결됩니다.

- **매개변수:**

    - **messages** (*List* *[* *Dict* *[* *str* *,* *str* *]* *]*): 사용자 프롬프트와 LLM 응답의 목록입니다.
    - **session_tag** (*Optional* *[* *str* *]*): 항목을 특정 대화 세션에 연결하기 위해 추가할 태그입니다. 기본값은 인스턴스 ULID입니다.

- **반환 타입:**
    None

#### `async adisconnect()`

비동기 메서드가 연 비동기 Redis 연결을 닫습니다.

- **반환 타입:**
    None

#### `async adrop(id=None)`

[drop](#llm-message-history)의 비동기 버전입니다.

연결 관련 주의 사항은 [aget_recent](#llm-message-history)를 참고하세요.

- **매개변수:**
    **id** (*str* *|* *None*)
- **반환 타입:**
    None

#### `async aget_recent(top_k=5, as_text=False, raw=False, session_tag=None, role=None)`

[get_recent](#llm-message-history)의 비동기 버전으로, 루프를 차단하지 않고 [`AsyncSearchIndex`](searchindex.md#asyncsearchindex)에서 같은 쿼리를 실행합니다.

Sentinel이나 Redis Cluster에서 비동기 메서드가 필요하면 기록에 클라이언트 대신 `redis_url`을 전달하세요. 이러한 클라이언트는 비동기 형태로 변환할 수 없습니다. 비동기 클라이언트는 첫 번째 호출을 한 이벤트 루프에 묶이므로, 루프를 전환하기 전에 [adisconnect](#llm-message-history)를 호출하세요.

- **매개변수:**

    - **top_k** (*int*)
    - **as_text** (*bool*)
    - **raw** (*bool*)
    - **session_tag** (*str* *|* *None*)
    - **role** (*str* *|* *list* *[* *str* *]* *|* *None*)

- **반환 타입:**
    list[str] | list[dict[str, str]]

#### `async astore(prompt, response, session_tag=None)`

[store](#llm-message-history)의 비동기 버전입니다.

연결 관련 주의 사항은 [aget_recent](#llm-message-history)를 참고하세요.

- **매개변수:**

    - **prompt** (*str*)
    - **response** (*str*)
    - **session_tag** (*str* *|* *None*)

- **반환 타입:**
    None

#### `clear()`

인덱스는 그대로 두고 모든 메시지를 삭제합니다.

인덱스 소속을 기준으로 지우므로 라이브 인덱스가 포함하는 문서를 제거합니다. `create_index=False`에서도 사용할 수 있습니다. 인덱스를 삭제하는 것은 [delete](#delete)입니다.

!!! warning "경고"

    `create_index=False`에서는 라이브 인덱스가 검증되지 않으므로, 그 접두사가 이 인스턴스의 접두사와 다르면 이 인스턴스가 쓴 적이 없는 문서가 제거됩니다. [RedisVL 설치](../user_guide/installation.md)를 참고하세요.

- **반환 타입:**
    None

#### `count(session_tag=None)`

대화 기록의 메시지 수를 셉니다.

- **매개변수:**
    **session_tag** (*Optional* *[* *str* *]*): 메시지를 필터링할 세션 태그입니다. None이면 기록의 모든 메시지를 셉니다.

#### `delete()`

모든 메시지를 제거하고 검색 인덱스를 삭제합니다.

- **예외:**
    **ValueError**: `create_index=False`인 경우. 메시지를 제거하고 인덱스를 그대로 두려면 [clear](#clear)를 사용하세요.
- **반환 타입:**
    None

#### `drop(id=None)`

대화 기록에서 특정 대화 교환을 제거합니다.

- **매개변수:**
    **id** (*Optional* *[* *str* *]*): 삭제할 메시지 항목의 id입니다. None이면 마지막 항목이 삭제됩니다.
- **반환 타입:**
    None

#### `get_recent(top_k=5, as_text=False, raw=False, session_tag=None, role=None)`

최근 메시지 기록을 순차적으로 가져옵니다.

- **매개변수:**

    - **top_k** (*int*): 반환할 이전 메시지의 수입니다. 기본값은 5입니다.
    - **as_text** (*bool*): 대화를 하나의 문자열로 반환할지, 프롬프트와 응답이 번갈아 나오는 목록으로 반환할지 여부입니다.
    - **raw** (*bool*): 전체 Redis 해시 항목을 반환할지, 프롬프트와 응답만 반환할지 여부입니다.
    - **session_tag** (*Optional* *[* *str* *]*): 특정 대화 세션에 연결된 항목의 태그입니다. 기본값은 인스턴스 ULID입니다.
    - **role** (*Optional* *[* *Union* *[* *str* *,* *List* *[* *str* *]* *]* *]*): 역할로 메시지를 필터링합니다. 단일 역할 문자열("system", "user", "llm", "tool") 또는 역할 목록일 수 있습니다. None이면 모든 역할이 반환됩니다.

- **반환값:**
    메시지를 옮겨 적은 단일 문자열, 또는 as_text가 false이면 문자열 목록
- **반환 타입:**
    Union[str, List[str]]
- **예외:**
    **ValueError**: top_k가 0 이상의 정수가 아니거나 role에 유효하지 않은 값이 있는 경우

#### `store(prompt, response, session_tag=None)`

메시지 기록에 프롬프트:응답 쌍을 삽입합니다. 검색한 후 순차적으로 정렬할 수 있도록 각 대화 교환에 타임스탬프가 연결됩니다.

- **매개변수:**

    - **prompt** (*str*): LLM에 보낸 사용자 프롬프트입니다.
    - **response** (*str*): 해당하는 LLM 응답입니다.
    - **session_tag** (*Optional* *[* *str* *]*): 항목을 특정 대화 세션에 연결하기 위해 추가할 태그입니다. 기본값은 인스턴스 ULID입니다.

- **반환 타입:**
    None

#### `property aindex: `[`AsyncSearchIndex`](searchindex.md#asyncsearchindex)`  | None`

비동기 메서드가 사용하는 AsyncSearchIndex로, 생성된 이후에 사용할 수 있습니다.

- **반환값:**
    비동기 검색 인덱스, 또는 첫 번째 비동기 호출 전에는 None입니다.
- **반환 타입:**
    [AsyncSearchIndex](searchindex.md#asyncsearchindex)

#### `property messages: list[str] | list[dict[str, str]]`

현재 세션의 모든 메시지를 오래된 순서로 반환합니다.

결과의 크기에는 제한이 없습니다. 최신 메시지를 제한된 개수만 읽으려면 `get_recent(top_k=...)`을 사용하세요.
