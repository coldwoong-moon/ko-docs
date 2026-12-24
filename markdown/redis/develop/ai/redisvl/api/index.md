<!-- 원문: https://redis.io/docs/latest/develop/ai/redisvl/api/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# RedisVL API

RedisVL API의 레퍼런스 문서입니다.

- [스키마](https://redis.io/docs/latest/develop/ai/redisvl/api/schema/)

    - [IndexSchema](https://redis.io/docs/latest/develop/ai/redisvl/api/schema/#indexschema)
    - [인덱스 수준 불용어 구성](https://redis.io/docs/latest/develop/ai/redisvl/api/schema/#index-level-stopwords-configuration)
    - [필드 정의하기](https://redis.io/docs/latest/develop/ai/redisvl/api/schema/#defining-fields)
    - [기본 필드 타입](https://redis.io/docs/latest/develop/ai/redisvl/api/schema/#basic-field-types)
    - [벡터 필드 타입](https://redis.io/docs/latest/develop/ai/redisvl/api/schema/#vector-field-types)
    - [SVS-VAMANA 구성 유틸리티](https://redis.io/docs/latest/develop/ai/redisvl/api/schema/#svs-vamana-configuration-utilities)
    - [벡터 알고리즘 비교](https://redis.io/docs/latest/develop/ai/redisvl/api/schema/#vector-algorithm-comparison)

- [검색 인덱스 클래스](https://redis.io/docs/latest/develop/ai/redisvl/api/search/)

    - [SearchIndex](https://redis.io/docs/latest/develop/ai/redisvl/api/search/#searchindex)
    - [AsyncSearchIndex](https://redis.io/docs/latest/develop/ai/redisvl/api/search/#asyncsearchindex)
    - [SearchResults](https://redis.io/docs/latest/develop/ai/redisvl/api/search/#searchresults)
    - [BulkResult](https://redis.io/docs/latest/develop/ai/redisvl/api/search/#bulkresult)

- [벡터](https://redis.io/docs/latest/develop/ai/redisvl/api/vector/)

    - [Vector](https://redis.io/docs/latest/develop/ai/redisvl/api/vector/#id1)

- [쿼리](https://redis.io/docs/latest/develop/ai/redisvl/api/query/)

    - [VectorQuery](https://redis.io/docs/latest/develop/ai/redisvl/api/query/#vectorquery)
    - [VectorRangeQuery](https://redis.io/docs/latest/develop/ai/redisvl/api/query/#vectorrangequery)
    - [AggregateHybridQuery](https://redis.io/docs/latest/develop/ai/redisvl/api/query/#aggregatehybridquery)
    - [HybridQuery](https://redis.io/docs/latest/develop/ai/redisvl/api/query/#hybridquery)
    - [TextQuery](https://redis.io/docs/latest/develop/ai/redisvl/api/query/#textquery)
    - [FilterQuery](https://redis.io/docs/latest/develop/ai/redisvl/api/query/#filterquery)
    - [CountQuery](https://redis.io/docs/latest/develop/ai/redisvl/api/query/#countquery)
    - [MultiVectorQuery](https://redis.io/docs/latest/develop/ai/redisvl/api/query/#multivectorquery)
    - [SQLQuery](https://redis.io/docs/latest/develop/ai/redisvl/api/query/#sqlquery)

- [필터](https://redis.io/docs/latest/develop/ai/redisvl/api/filter/)

    - [FilterExpression](https://redis.io/docs/latest/develop/ai/redisvl/api/filter/#filterexpression)
    - [Tag](https://redis.io/docs/latest/develop/ai/redisvl/api/filter/#tag)
    - [Text](https://redis.io/docs/latest/develop/ai/redisvl/api/filter/#text)
    - [Num](https://redis.io/docs/latest/develop/ai/redisvl/api/filter/#num)
    - [Geo](https://redis.io/docs/latest/develop/ai/redisvl/api/filter/#geo)
    - [GeoRadius](https://redis.io/docs/latest/develop/ai/redisvl/api/filter/#georadius)
    - [Timestamp](https://redis.io/docs/latest/develop/ai/redisvl/api/filter/#timestamp)

- [벡터라이저](https://redis.io/docs/latest/develop/ai/redisvl/api/vectorizer/)

    - [HFTextVectorizer](https://redis.io/docs/latest/develop/ai/redisvl/api/vectorizer/#hftextvectorizer)
    - [OpenAITextVectorizer](https://redis.io/docs/latest/develop/ai/redisvl/api/vectorizer/#openaitextvectorizer)
    - [AzureOpenAITextVectorizer](https://redis.io/docs/latest/develop/ai/redisvl/api/vectorizer/#azureopenaitextvectorizer)
    - [VertexAIVectorizer](https://redis.io/docs/latest/develop/ai/redisvl/api/vectorizer/#vertexaivectorizer)
    - [GoogleGenAIVectorizer](https://redis.io/docs/latest/develop/ai/redisvl/api/vectorizer/#googlegenaivectorizer)
    - [CohereTextVectorizer](https://redis.io/docs/latest/develop/ai/redisvl/api/vectorizer/#coheretextvectorizer)
    - [BedrockVectorizer](https://redis.io/docs/latest/develop/ai/redisvl/api/vectorizer/#bedrockvectorizer)
    - [CustomVectorizer](https://redis.io/docs/latest/develop/ai/redisvl/api/vectorizer/#customvectorizer)
    - [VoyageAIVectorizer](https://redis.io/docs/latest/develop/ai/redisvl/api/vectorizer/#voyageaivectorizer)
    - [MistralAITextVectorizer](https://redis.io/docs/latest/develop/ai/redisvl/api/vectorizer/#mistralaitextvectorizer)

- [리랭커](https://redis.io/docs/latest/develop/ai/redisvl/api/reranker/)

    - [CohereReranker](https://redis.io/docs/latest/develop/ai/redisvl/api/reranker/#coherereranker)
    - [HFCrossEncoderReranker](https://redis.io/docs/latest/develop/ai/redisvl/api/reranker/#hfcrossencoderreranker)
    - [VoyageAIReranker](https://redis.io/docs/latest/develop/ai/redisvl/api/reranker/#voyageaireranker)

- [LLM 캐시](https://redis.io/docs/latest/develop/ai/redisvl/api/cache/)

    - [SemanticCache](https://redis.io/docs/latest/develop/ai/redisvl/api/cache/#semanticcache)
    - [LangCacheSemanticCache](https://redis.io/docs/latest/develop/ai/redisvl/api/cache/#langcachesemanticcache)
    - [캐시 스키마 클래스](https://redis.io/docs/latest/develop/ai/redisvl/api/cache/#cache-schema-classes)

- [임베딩 캐시](https://redis.io/docs/latest/develop/ai/redisvl/api/cache/#embeddings-cache)

    - [EmbeddingsCache](https://redis.io/docs/latest/develop/ai/redisvl/api/cache/#embeddingscache)

- [LLM 메시지 기록](https://redis.io/docs/latest/develop/ai/redisvl/api/message_history/)

    - [SemanticMessageHistory](https://redis.io/docs/latest/develop/ai/redisvl/api/message_history/#semanticmessagehistory)
    - [MessageHistory](https://redis.io/docs/latest/develop/ai/redisvl/api/message_history/#messagehistory)

- [시맨틱 라우터](https://redis.io/docs/latest/develop/ai/redisvl/api/router/)

    - [시맨틱 라우터](https://redis.io/docs/latest/develop/ai/redisvl/api/router/#semantic-router-api)
    - [라우팅 구성](https://redis.io/docs/latest/develop/ai/redisvl/api/router/#routing-config)
    - [라우트](https://redis.io/docs/latest/develop/ai/redisvl/api/router/#route)
    - [라우트 일치](https://redis.io/docs/latest/develop/ai/redisvl/api/router/#route-match)
    - [거리 집계 방법](https://redis.io/docs/latest/develop/ai/redisvl/api/router/#distance-aggregation-method)

- [명령줄 인터페이스](https://redis.io/docs/latest/develop/ai/redisvl/api/cli/)

    - [설치](https://redis.io/docs/latest/develop/ai/redisvl/api/cli/#installation)
    - [연결 구성](https://redis.io/docs/latest/develop/ai/redisvl/api/cli/#connection-configuration)
    - [도움말 보기](https://redis.io/docs/latest/develop/ai/redisvl/api/cli/#getting-help)
    - [명령](https://redis.io/docs/latest/develop/ai/redisvl/api/cli/#commands)
    - [종료 코드](https://redis.io/docs/latest/develop/ai/redisvl/api/cli/#exit-codes)
    - [관련 자료](https://redis.io/docs/latest/develop/ai/redisvl/api/cli/#related-resources)

- [예외](https://redis.io/docs/latest/develop/ai/redisvl/api/exceptions/)

    - [각 오류가 발생하는 경우](https://redis.io/docs/latest/develop/ai/redisvl/api/exceptions/#when-each-error-is-raised)
    - [오류 처리하기](https://redis.io/docs/latest/develop/ai/redisvl/api/exceptions/#handling-errors)
    - [예외 클래스](https://redis.io/docs/latest/develop/ai/redisvl/api/exceptions/#exception-classes)
