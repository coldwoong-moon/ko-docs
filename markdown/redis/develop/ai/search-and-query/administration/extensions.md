<!-- 원문: https://redis.io/docs/latest/develop/ai/search-and-query/administration/extensions/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 기존 검색 및 쿼리 기능 확장하기

쿼리 확장기와 점수 함수를 위한 확장에 대한 세부 정보

RediSearch는 Redis가 모듈을 지원하는 것과 매우 비슷한 확장 메커니즘을 지원합니다. API는 현재 매우 최소한이며, 아직 실행 중인 서버에서 확장을 동적으로 로드하는 것을 지원하지 않습니다. 대신 확장은 C(또는 C와의 인터페이스가 있는 언어)로 작성하고, 시작할 때 로드할 수 있는 동적 라이브러리로 컴파일해야 합니다.

현재 두 종류의 확장 API가 있습니다.

1. **쿼리 확장기**. 쿼리 토큰을 확장하는 역할을 합니다(예: 어간 추출기).
2. **점수 함수**. 쿼리 시점에 검색 결과의 순위를 매기는 역할을 합니다.

## 확장 등록하고 로드하기

확장은 동적 라이브러리 파일(예: `.so` 파일)로 컴파일하고 초기화 중에 RediSearch 모듈에 로드해야 합니다.

### 컴파일하기

```
Extensions should be compiled and linked as dynamic libraries. An example Makefile for an extension [can be found here](https://github.com/RediSearch/RediSearch/blob/master/tests/ctests/ext-example/Makefile). 

That folder also contains an example extension that is used for testing and can be taken as a skeleton for implementing your own extension.
```

### 로드하기

````
Loading an extension is done by appending `EXTLOAD {path/to/ext.so}` after the `loadmodule` configuration directive when loading the RediSearch module. For example:

```sh
$ redis-server --loadmodule ./redisearch.so EXTLOAD ./ext/my_extension.so
```

This causes the RediSearch module to automatically load the extension and register its expanders and scorers. 
````

## 확장 초기화하기

확장의 진입점은 다음 시그니처를 가진 함수입니다.

```c
int RS_ExtensionInit(RSExtensionCtx *ctx);
```

확장을 로드할 때 RediSearch는 이 함수를 찾아 호출합니다. 이 함수는 확장기와 스코어러를 등록하고 초기화하는 역할을 합니다.

오류가 발생하면 REDISEARCH_ERR를, 성공하면 REDISEARCH_OK를 반환해야 합니다.

### 초기화 함수 예제

```c
#include <redisearch.h> //must be in the include path

int RS_ExtensionInit(RSExtensionCtx *ctx) {

  /* Register  a scoring function with an alias my_scorer and no special private data and free function */
  if (ctx->RegisterScoringFunction("my_scorer", MyCustomScorer, NULL, NULL) == REDISEARCH_ERR) {
    return REDISEARCH_ERR;
  }

  /* Register a query expander  */
  if (ctx->RegisterQueryExpander("my_expander", MyExpander, NULL, NULL) ==
      REDISEARCH_ERR) {
    return REDISEARCH_ERR;
  }

  return REDISEARCH_OK;
}
```

## 사용자 정의 함수 호출하기

쿼리를 수행할 때 SCORER 또는 EXPANDER 인수에 지정한 별칭을 사용하여 스코어러나 확장기를 사용할 수 있습니다. 예를 들면 다음과 같습니다.

```
FT.SEARCH my_index "foo bar" EXPANDER my_expander SCORER my_scorer
```

**참고**: 확장기와 스코어러의 별칭은 **대소문자를 구분합니다**.

## 쿼리 확장기 API

한 번에 토큰 하나씩 처리하는 기본적인 쿼리 확장만 지원합니다. 확장기는 주어진 토큰을 원하는 만큼 많은 토큰으로 확장하기로 결정할 수 있으며, 이 토큰은 쿼리 시점에 합집합으로 병합됩니다.

확장기의 API는 다음과 같습니다.

```c
#include <redisearch.h> //must be in the include path

void MyQueryExpander(RSQueryExpanderCtx *ctx, RSToken *token) {
    ...
}
```

### RSQueryExpanderCtx

`RSQueryExpanderCtx`는 확장의 비공개 데이터와 쿼리를 확장하는 콜백 메서드를 담은 컨텍스트입니다. 다음과 같이 정의됩니다.

```c
typedef struct RSQueryExpanderCtx {

  /* Opaque query object used internally by the engine, and should not be accessed */
  struct RSQuery *query;

  /* Opaque query node object used internally by the engine, and should not be accessed */
  struct RSQueryNode **currentNode;

  /* Private data of the extension, set on extension initialization */
  void *privdata;

  /* The language of the query, defaults to "english" */
  const char *language;

  /* ExpandToken allows the user to add an expansion of the token in the query, that will be
   * union-merged with the given token in query time. str is the expanded string, len is its length,
   * and flags is a 32 bit flag mask that can be used by the extension to set private information on
   * the token */
  void (*ExpandToken)(struct RSQueryExpanderCtx *ctx, const char *str, size_t len,
                      RSTokenFlags flags);

  /* SetPayload allows the query expander to set GLOBAL payload on the query (not unique per token)
   */
  void (*SetPayload)(struct RSQueryExpanderCtx *ctx, RSPayload payload);

} RSQueryExpanderCtx;
```

### RSToken

`RSToken`은 확장할 단일 쿼리 토큰을 나타내며 다음과 같이 정의됩니다.

```c
/* A token in the query. The expanders receive query tokens and can expand the query with more query
 * tokens */
typedef struct {
  /* The token string - which may or may not be NULL terminated */
  const char *str;
  /* The token length */
  size_t len;
  
  /* 1 if the token is the result of query expansion */
  uint8_t expanded:1;

  /* Extension specific token flags that can be examined later by the scoring function */
  RSTokenFlags flags;
} RSToken;
```

## 점수 함수 API

최종 순위를 위해 점수 함수는 쿼리가 가져온 각 문서를 분석하며, 문서 조회를 일으킨 용어뿐 아니라 사전 점수, 길이 등의 메타데이터도 고려합니다.

점수 함수는 문서마다, 잠재적으로 수백만 번 평가되고 Redis는 단일 스레드이므로, 가능한 한 빠르게 동작하고 고도로 최적화되어 있는 것이 중요합니다.

점수 함수는 각 문서의 잠재적 결과마다 적용되며 다음 시그니처로 구현합니다.

```c
double MyScoringFunction(RSScoringFunctionCtx *ctx, RSIndexResult *res,
                                    RSDocumentMetadata *dmd, double minScore);
```

`RSScoringFunctionCtx`는 몇 가지 도우미 메서드를 구현하는 컨텍스트입니다.

`RSIndexResult`는 문서 ID, 빈도, 용어, 오프셋을 담은 결과 정보입니다.

`RSDocumentMetadata`는 추정 점수 같은 문서의 전역 정보를 담은 객체입니다.

`minScore`는 검색과 관련된 결과를 산출하는 최소 점수입니다. 처리를 도중에 또는 시작하기도 전에 중단하는 데 사용할 수 있습니다.

함수의 반환 값은 결과의 최종 점수를 나타내는 `double`입니다.
0을 반환하면 결과가 집계되지만, 점수가 0보다 큰 결과가 있으면 그 결과가 위에 나타납니다.
결과를 완전히 걸러내고 총계에 포함하지 않으려면 스코어러가 특수 값 `RS_SCORE_FILTEROUT`을 반환해야 합니다. 이 값은 내부적으로 음의 무한대, 즉 -1/0으로 설정됩니다.

### RSScoringFunctionCtx

다음 멤버를 포함하는 객체입니다.

- `void *privdata`: 초기화 시점에 확장이 설정한 객체를 가리키는 포인터입니다.
- `RSPayload payload*`: 쿼리 확장기나 클라이언트가 설정한 Payload 객체입니다.
- `int GetSlop(RSIndexResult *res)*`: 쿼리 용어 사이의 총 최소 거리를 산출하는 콜백 메서드입니다. slop이 더 작고 용어가 서로 더 가까운 결과를 선호하는 데 사용할 수 있습니다.

### RSIndexResult

인덱스의 현재 결과에 대한 정보를 담은 객체로, 현재 문서를 유효한 결과로 간주하게 한 모든 용어의 집계입니다. 자세한 내용은 `redisearch.h`를 참고하세요.

### RSDocumentMetadata

점수 함수가 평가하는 문서에 대해 현재 쿼리와 관련 없는 전역 정보를 설명하는 객체입니다.

## 쿼리 확장기 예제

이 예제 쿼리 확장기는 각 토큰을 foo라는 용어로 확장합니다.

```c
#include <redisearch.h> //must be in the include path

void DummyExpander(RSQueryExpanderCtx *ctx, RSToken *token) {
    ctx->ExpandToken(ctx, strdup("foo"), strlen("foo"), 0x1337);  
}
```

## 점수 함수 예제

이는 문서의 TF-IDF를 계산하고, 문서 점수를 곱하고, slop으로 나누는 실제 점수 함수입니다.

```c
#include <redisearch.h> //must be in the include path

double TFIDFScorer(RSScoringFunctionCtx *ctx, RSIndexResult *h, RSDocumentMetadata *dmd,
                   double minScore) {
  // no need to evaluate documents with score 0 
  if (dmd->score == 0) return 0;

  // calculate sum(tf-idf) for each term in the result
  double tfidf = 0;
  for (int i = 0; i < h->numRecords; i++) {
    // take the term frequency and multiply by the term IDF, add that to the total
    tfidf += (float)h->records[i].freq * (h->records[i].term ? h->records[i].term->idf : 0);
  }
  // normalize by the maximal frequency of any term in the document   
  tfidf /=  (double)dmd->maxFreq;

  // multiply by the document score (between 0 and 1)
  tfidf *= dmd->score;

  // no need to factor the slop if tfidf is already below minimal score
  if (tfidf < minScore) {
    return 0;
  }

  // get the slop and divide the result by it, making sure we prefer results with closer terms
  tfidf /= (double)ctx->GetSlop(h);
  
  return tfidf;
}
```
