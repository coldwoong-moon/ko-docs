<!-- 원문: https://redis.io/docs/latest/develop/ai/langcache/api-examples/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# LangCache API와 SDK 사용하기

시맨틱 캐싱에 Redis LangCache API를 사용하는 방법을 알아봅니다.

클라이언트 앱에서 [LangCache API](https://redis.io/docs/latest/develop/ai/langcache/api-reference/)를 사용하여 LLM, RAG 또는 에이전트 응답을 저장하고 검색하세요.

모든 표준 REST 클라이언트나 라이브러리를 사용하여 API에 접근할 수 있습니다. 앱이 Python 또는 Javascript로 작성되었다면 LangCache 소프트웨어 개발 키트(SDK)를 사용하여 API에 접근할 수도 있습니다.

- [Python용 LangCache SDK](https://pypi.org/project/langcache/)
- [Javascript용 LangCache SDK](https://www.npmjs.com/package/@redis-ai/langcache)

## 인증

LangCache API에 접근하려면 다음이 필요합니다.

- LangCache API 기본 URL
- LangCache 서비스 API 키
- 캐시 ID

API를 호출할 때 LangCache API 키를 `Authorization` 헤더에 Bearer 토큰으로 전달하고, 캐시 ID를 `cacheId` 경로 매개변수로 전달해야 합니다.

예를 들면 다음과 같습니다.

```text
curl -s -X POST "https://$HOST/v1/caches/$CACHE_ID/entries/search" \
    -H "accept: application/json" \
    -H "Authorization: Bearer $API_KEY" \
    -d '{ "prompt": "What is semantic caching" }'
```

기초: 요청 헤더의 Bearer 토큰 인가를 사용하여 LangCache API에 인증하기

이 예제는 셸에 다음 변수가 설정되어 있다고 가정합니다.

- **$HOST** - LangCache API 기본 URL
- **$CACHE_ID** - 캐시의 캐시 ID
- **$API_KEY** - LangCache API 토큰

## 예제

### LangCache에서 비슷한 응답 검색하기

[`POST /v1/caches/{cacheId}/entries/search`](https://redis.io/docs/latest/develop/ai/langcache/api-reference/#tag/Cache-Entries/operation/search)를 사용하여 사용자 프롬프트와 일치하는 응답을 캐시에서 검색하세요.

```text
POST https://[host]/v1/caches/{cacheId}/entries/search
{
    "prompt": "User prompt text"
}
```

기초: 사용자 프롬프트와 의미상 비슷한 응답을 캐시에서 검색하기

클라이언트 앱에서 LLM의 REST API를 호출하기 바로 전에 이 호출을 배치하세요. LangCache가 응답을 반환하면 LLM을 호출하는 대신 그 응답을 사용자에게 보낼 수 있습니다.

LangCache가 응답을 반환하지 않으면 LLM의 REST API를 호출하여 새 응답을 생성해야 합니다. LLM에서 응답을 받은 후에는 나중에 사용할 수 있도록 [LangCache에 저장](#store-a-new-response-in-langcache)할 수 있습니다.

#### 속성

요청에 `attributes` 객체를 추가하여 LangCache에서 반환되는 응답의 범위를 지정할 수도 있습니다. LangCache는 지정한 속성과 일치하는 응답만 반환합니다.

```text
POST https://[host]/v1/caches/{cacheId}/entries/search
{
    "prompt": "User prompt text",
    "attributes": {
        "customAttributeName": "customAttributeValue"
    }
}
```

응답 필터링: 사용자 지정 속성으로 캐시된 응답을 필터링하여 검색 결과의 범위를 특정 컨텍스트나 메타데이터로 지정하기

#### 검색 전략

LangCache는 캐시된 응답을 찾을 때 두 가지 검색 전략을 지원합니다.

- **`exact`**: 저장된 프롬프트가 쿼리와 정확히 일치할 때만 결과를 반환합니다(대소문자 구분 안 함).
- `**semantic**`: 벡터 유사도를 사용하여 의미상 비슷한 프롬프트와 응답을 찾습니다.

기본적으로 LangCache는 `semantic` 검색만 사용합니다. 요청 본문에 하나 이상의 검색 전략을 지정할 수 있습니다.

```text
POST https://[host]/v1/caches/{cacheId}/entries/search
{
    "prompt": "User prompt text",
    "searchStrategies": ["exact", "semantic"]
}
```

하이브리드 검색: 정확한 검색 전략과 시맨틱 검색 전략을 결합하여 동일한 캐시 응답과 의미상 비슷한 캐시 응답을 모두 찾기

### LangCache에 새 응답 저장하기 

[`POST /v1/caches/{cacheId}/entries`](https://redis.io/docs/latest/develop/ai/langcache/api-reference/#tag/Cache-Entries/operation/set)를 사용하여 캐시에 새 응답을 저장하세요.

```text
POST https://[host]/v1/caches/{cacheId}/entries
{
    "prompt": "User prompt text",
    "response": "LLM response text"
}
```

기초: 나중에 검색할 수 있도록 새 LLM 응답을 해당 프롬프트와 함께 캐시에 저장하기

클라이언트 앱에서 LLM의 응답을 받은 후에 이 호출을 배치하세요. 그러면 나중에 사용할 수 있도록 응답이 캐시에 저장됩니다.

요청에 `attributes` 객체를 추가하여 사용자 지정 속성과 함께 응답을 저장할 수도 있습니다.

```text
POST https://[host]/v1/caches/{cacheId}/entries
{
    "prompt": "User prompt text",
    "response": "LLM response text",
    "attributes": {
        "customAttributeName": "customAttributeValue"
    }
}
```

사용자 지정 속성: 이후 검색의 필터링과 범위 지정이 가능하도록 사용자 지정 속성과 함께 캐시된 응답 저장하기

### 캐시된 응답 삭제하기

[`DELETE /v1/caches/{cacheId}/entries/{entryId}`](https://redis.io/docs/latest/develop/ai/langcache/api-reference/#tag/Cache-Entries/operation/delete)를 사용하여 캐시에서 캐시된 응답을 삭제하세요.

```text
DELETE https://[host]/v1/caches/{cacheId}/entries/{entryId}
```

기초: 오래되거나 잘못된 캐시 항목을 제거해야 할 때 항목 ID로 특정 캐시 응답 삭제하기

[`DELETE /v1/caches/{cacheId}/entries`](https://redis.io/docs/latest/develop/ai/langcache/api-reference/#tag/Cache-Entries/operation/deleteQuery)를 사용하여 지정한 `attributes`를 기준으로 여러 캐시된 응답을 삭제할 수도 있습니다. 여러 `attributes`를 지정하면 LangCache는 주어진 모든 속성을 포함하는 항목을 삭제합니다.

!!! warning "경고"

    `attributes`를 지정하지 않으면 캐시의 모든 응답이 삭제됩니다. 이 작업은 되돌릴 수 없습니다.

```text
DELETE https://[host]/v1/caches/{cacheId}/entries
{
    "attributes": {
        "customAttributeName": "customAttributeValue"
    }
}
```

속성으로 삭제: 특정 기준과 일치하는 항목을 제거해야 할 때 속성 필터를 기준으로 여러 캐시된 응답 삭제하기

### 캐시 비우기

[POST /v1/caches/{cacheId}/flush](https://redis.io/docs/latest/develop/ai/langcache/api-reference/#tag/Cache-Entries/operation/flush)를 사용하여 캐시의 모든 항목을 비우세요.

```text
POST https://[host]/v1/caches/{cacheId}/flush
```

캐시 비우기: 한 번의 작업으로 캐시에서 모든 캐시된 응답 지우기(되돌릴 수 없으므로 주의해서 사용)
