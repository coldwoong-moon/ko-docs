<!-- 원문: https://redis.io/docs/latest/develop/clients/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# Redis 클라이언트 API 라이브러리로 연결하기

애플리케이션을 Redis 데이터베이스에 연결하고 예제 사용해 보기

Redis 클라이언트 라이브러리를 사용하여 자체 코드에서 Redis 서버에
연결합니다. 아홉 가지 주요 언어에 대한 다음 클라이언트
라이브러리를 문서화하고 있습니다.

| 언어 | 클라이언트 이름 | 문서 | 지원 여부 |
| :-- | :-- | :-- | :-- |
| [Python](https://www.python.org/) | [`redis-py`](https://github.com/redis/redis-py) |[`redis-py` 안내서](redis-py/index.md) | 예 |
| [Python](https://www.python.org/) | [`RedisVL`](https://github.com/redis/redis-vl-python) |[RedisVL 안내서](../ai/redisvl/index.md) | 예
| [C#/.NET](https://learn.microsoft.com/en-us/dotnet/csharp/) | [`StackExchange.Redis`](https://github.com/StackExchange/StackExchange.Redis) |[`StackExchange.Redis` 안내서](https://redis.io/docs/latest/develop/clients/dotnet/) | 예 |
| [C#/.NET](https://learn.microsoft.com/en-us/dotnet/csharp/) | [`NRedisStack`](https://github.com/redis/NRedisStack) |[`NRedisStack` 안내서](https://redis.io/docs/latest/develop/clients/dotnet/nredisstack/) | 예 |
| [JavaScript](https://nodejs.org/en) | [`node-redis`](https://github.com/redis/node-redis) | [`node-redis` 안내서](https://redis.io/docs/latest/develop/clients/nodejs/) | 예 |
| [JavaScript](https://nodejs.org/en) | [`ioredis`](https://github.com/redis/ioredis) | [`ioredis` 안내서](https://redis.io/docs/latest/develop/clients/ioredis/) | 예 |
| [Java](https://www.java.com/en/) | [`Jedis`](https://github.com/redis/jedis) | [`Jedis` 안내서](https://redis.io/docs/latest/develop/clients/jedis/) |  예 |
| [Java](https://www.java.com/en/) | [`Lettuce`](https://github.com/redis/lettuce) | [`Lettuce` 안내서](https://redis.io/docs/latest/develop/clients/lettuce/) | 예 |
| [Go](https://go.dev/) | [`go-redis`](https://github.com/redis/go-redis) | [`go-redis` 안내서](https://redis.io/docs/latest/develop/clients/go/) | 예 |
| [PHP](https://www.php.net/)| [`Predis`](https://github.com/predis/predis) | [`Predis` 안내서](https://redis.io/docs/latest/develop/clients/php/) | 최선의 노력 [*](#best-effort) |
| [C](https://en.wikipedia.org/wiki/C_(programming_language)) | [`hiredis`](https://github.com/redis/hiredis) | [`hiredis` 안내서](https://redis.io/docs/latest/develop/clients/hiredis/) | 예 |
| [Rust](https://www.rust-lang.org/) | [`redis-rs`](https://github.com/redis-rs/redis-rs) | [`redis-rs` 안내서](https://redis.io/docs/latest/develop/clients/rust/) | 최선의 노력 [*](#best-effort) |
| [Ruby](https://www.ruby-lang.org/en/) | [`redis-rb`](https://github.com/redis/redis-rb) | [`redis-rb` 안내서](https://redis.io/docs/latest/develop/clients/ruby/) | 예 |

!!! note "참고"

    *<a name="best-effort"></a>
    Redis는 서드 파티 클라이언트 라이브러리에 대한 공식 지원을 제공하지 않습니다.
    그러나 이러한 라이브러리가 안정적이고 최신 상태로 유지되도록 최선의 노력 차원에서 새 기능에
    기여하고, 지침을 제공하고, 커뮤니티와 협력합니다.

Redis가 공식 클라이언트 라이브러리를 유지 관리하고, 버전을 관리하고, 테스트하는 방법에 대한 자세한 내용은
[클라이언트 라이브러리 지원 및 버전 관리 정책](https://redis.io/docs/latest/develop/clients/version-support/)을 참고하세요.

또한 [Python](https://redis.io/docs/latest/integrate/redisom-for-python/),
[C#/.NET](https://redis.io/docs/latest/integrate/redisom-for-net/),
[Node.js](https://redis.io/docs/latest/integrate/redisom-for-node-js/),
[Java/Spring](https://redis.io/docs/latest/integrate/redisom-for-java/)용으로 여러 고수준
[객체 매핑(OM)](https://redis.io/docs/latest/develop/clients/om-clients/)
라이브러리를 제공합니다.

## 커뮤니티 지원 클라이언트

아래 표는 널리 사용되는 몇 가지 서드 파티 클라이언트 라이브러리를 보여 줍니다. Redis는
이러한 라이브러리를 직접 개발하거나 기여하지 않는다는 점에 유의하세요.

| 언어 | 클라이언트 이름 | Github | 문서 |
| :-- | :-- | :-- | :-- |
| [C++](https://en.wikipedia.org/wiki/C%2B%2B) | Boost.Redis | https://github.com/boostorg/redis | https://www.boost.org/doc/libs/develop/libs/redis/doc/html/index.html |
| [Dart](https://dart.dev/) | redis_dart_link | https://github.com/toolsetlink/redis_dart_link | https://github.com/toolsetlink/redis_dart_link |
| [Elixir](https://elixir-lang.org/) | Redix | https://github.com/whatyouhide/redix | https://hexdocs.pm/redix |
| [PHP](https://www.php.net/) | PhpRedis 확장 | https://github.com/phpredis/phpredis | https://github.com/phpredis/phpredis/blob/develop/README.md |
| [Python](https://www.python.org/) | coredis | https://github.com/alisaifee/coredis | https://coredis.readthedocs.io |
| [Scala](https://www.scala-lang.org/) | Sage | https://github.com/ghostdogpr/sage | https://ghostdogpr.github.io/sage/ |

## 요구 사항

이러한 라이브러리를 사용하려면 Redis 서버에 접근할 수 있어야 합니다.
Redis Open Source의 로컬 설치([Redis Open Source 설치](../../operate/oss_and_stack/install/install-stack/index.md) 참고)나
[Redis Cloud](https://redis.io/docs/latest/operate/rc/) 무료 평가판으로 실험해 볼 수 있습니다.
코드를 작성하지 않고 Redis 서버와 상호 작용하려면
[Redis CLI](https://redis.io/docs/latest/develop/tools/cli/)와
[Redis Insight](https://redis.io/docs/latest/develop/tools/insight/) 도구를 사용하세요.

## 언어에 맞는 클라이언트 라이브러리 선택하기

일부 언어에서는 하나의 클라이언트 라이브러리만 권장하지만, Python, JavaScript,
Java, C#, PHP에는 여러 선택지가 있습니다. 아래 절에서는 각 언어의 선택지 사이의
차이점을 요약합니다.

### Python

- [`redis-py`](https://github.com/redis/redis-py)는 대부분의 사용 사례에 권장되는
    Python 클라이언트 라이브러리입니다.
- [`RedisVL`](https://github.com/redis/redis-vl-python)은 고차원 벡터 데이터를
    처리하는 데 특화되어 있으며 AI/ML 워크플로에 적합한 선택입니다.
- [RedisOM for Python](https://github.com/redis/redis-om-python)은 Redis 데이터 구조로
    작업하기 위한 고수준 API를 제공하는 객체 매핑 라이브러리입니다.

### JavaScript

- [`node-redis`](https://github.com/redis/node-redis)는 대부분의 사용 사례에 권장되는
    JavaScript 클라이언트 라이브러리입니다.
- [`ioredis`](https://github.com/redis/ioredis)는 여전히 지원되는 더 오래된 라이브러리이지만,
    `node-redis`의 일부 최신 기능과 성능 최적화가 없습니다.
    `ioredis` 프로젝트를 `node-redis`로 변환하는 데 관심이 있다면
    마이그레이션 안내서를 사용할 수 있습니다
    ([ioredis에서 마이그레이션하기](https://redis.io/docs/latest/develop/clients/nodejs/migration/) 참고).
- [RedisOM for Node.js](https://github.com/redis/redis-om-node)는 Redis 데이터 구조로
    작업하기 위한 고수준 API를 제공하는 객체 매핑 라이브러리입니다.

### Java

- [`Jedis`](https://github.com/redis/jedis)는 Redis의 전체 기능 집합을 지원하고 API가
    간단하지만 동기 작업으로 제한됩니다.
- [`Lettuce`](https://github.com/redis/lettuce)는 동기, 비동기, 리액티브 작업을
    지원합니다. 그러나 Jedis보다 API가 더 복잡하고 현재 모든 Redis 기능(특히 시계열과
    확률적 데이터 구조)을 지원하지는 않습니다.
- [RedisOM for Java](https://github.com/redis/redis-om-spring)는 Redis 데이터 구조로
    작업하기 위한 고수준 API를 제공하는 객체 매핑 라이브러리입니다.

### C#

- [`StackExchange.Redis`](https://github.com/StackExchange/StackExchange.Redis)는
    핵심 Redis 데이터 타입과 명령을 사용하는 데 권장되는 C# 클라이언트 라이브러리입니다.
- [`NRedisStack`](https://github.com/redis/NRedisStack)은
    `StackExchange.Redis`를 기반으로
    [JSON](../data-types/json/index.md),
    [Redis 검색](../ai/search-and-query/index.md),
    [시계열](../data-types/timeseries/index.md) 같은
    확장된 데이터 타입과 기능을 지원합니다.
- [RedisOM for .NET](https://github.com/redis/redis-om-dotnet)은 Redis 데이터 구조로
    작업하기 위한 고수준 API를 제공하는 객체 매핑 라이브러리입니다.

### PHP

- [`Predis`](https://github.com/predis/predis)는 대부분의 사용 사례에 권장되는 PHP
    클라이언트 라이브러리입니다. Redis 팀의 "최선의 노력" 지원을 받으며(서드 파티 라이브러리이지만
    Redis 팀이 기여하고 문제 해결을 돕습니다) [Redis 문서](https://redis.io/docs/latest/develop/clients/php/)에서
    잘 다루고 있습니다. 그러나 PHP로 구현되어 있어 C로 구현된
    [phpredis](https://github.com/phpredis/phpredis)에 비해
    성능이 제한됩니다.
- [phpredis](https://github.com/phpredis/phpredis)는 더 나은 성능을 위해 PHP의 C 확장을
    사용하여 구현된, 널리 사용되고 잘 유지 관리되는 PHP 클라이언트 라이브러리입니다. 그러나
    Redis 팀이 적극적으로 지원하거나 문서화하지는 않습니다.

### 클라이언트 라이브러리 결정 트리

이전 절의 권장 사항을 바탕으로 필요에 맞는 클라이언트 라이브러리를 선택하는 데 도움이 되도록
아래 결정 트리를 사용하세요. 결론은 확정적인 답이 아니라 조사를 위한 지침으로
여겨야 한다는 점에 유의하세요.

```yaml
id: client-recommendation
scope: clients
indentWidth: 28
rootQuestion: singleClientLanguageQuestion
questions:
    singleClientLanguageQuestion:
        text: |
            Are you using Go, Rust, C, C++, Dart, or Ruby?
        whyAsk: |
            These languages have only one recommended client library,
            so the choice is straightforward
        answers:
            yes:
                value: "Yes"
                outcome:
                    label: |
                        These languages only have one recommended client library. Use
                        the client library for your language listed in the table above.
                    id: singleClientLanguageOutcome
            no:
                value: "No"
                nextQuestion: multiClientLanguageQuestion

    multiClientLanguageQuestion:
        text: |
            Are you using Python, JavaScript, Java, or C#/.NET
            and require object mapping (ORM-like) functionality?
        whyAsk: |
            RedisOM provides a high-level API for these languages.
            If you don't need OM, we'll help you choose the best low-level client
        answers:
            yes:
                value: "Yes"
                outcome:
                    label: |
                        Use RedisOM for your language
                        (available for Python, JavaScript, Java, and C#/.NET)
                    id: redisOMOutcome
            no:
                value: "No"
                nextQuestion: lowLevelClientQuestion

    lowLevelClientQuestion:
        text: Which language are you using?
        whyAsk: |
            Different languages have different low-level client libraries
            optimized for their ecosystems
        answers:
            python:
                value: Py
                nextQuestion: pythonLowLevelQuestion
            javascript:
                value: JS
                nextQuestion: javascriptLowLevelQuestion
            java:
                value: Java
                nextQuestion: javaLowLevelQuestion
            php:
                value: PHP
                nextQuestion: phpLowLevelQuestion
            dotnet:
                value: "C#"
                nextQuestion: dotnetLowLevelQuestion

    dotnetLowLevelQuestion:
        text: |
            Do you need Redis Stack features such as JSON,
            Search, vector search, or Time series?
        whyAsk: |
            StackExchange.Redis is the recommended client for core Redis commands,
            while NRedisStack extends it with support for Redis Stack data types and features
        answers:
            yes:
                value: "Yes"
                outcome:
                    label: Use NRedisStack
                    id: nRedisStackOutcome
            no:
                value: "No"
                outcome:
                    label: Use StackExchange.Redis
                    id: stackExchangeRedisOutcome

    pythonLowLevelQuestion:
        text: |
            Are you building an AI/ML application
            mainly based around high-dimensional vector operations?
        whyAsk: |
            RedisVL is specialized for AI/ML workflows with vector data,
            while redis-py is better for general-purpose use
        answers:
            yes:
                value: "Yes"
                outcome:
                    label: Use RedisVL
                    id: redisVLOutcome
            No:
                value: "No"
                outcome:
                    label: Use redis-py
                    id: redisPyOutcome

    javaLowLevelQuestion:
        text: Do you need async or reactive operations?
        whyAsk: |
            Jedis supports only synchronous operations with a simpler API,
            while Lettuce supports async and reactive patterns
        answers:
            yes:
                value: "Yes"
                outcome:
                    label: Use Lettuce
                    id: lettuceOutcome
            no:
                value: "No"
                outcome:
                    label: Use Jedis
                    id: jedisOutcome

    javascriptLowLevelQuestion:
        text: Do you have an existing codebase using ioredis?
        whyAsk: |
            If you're already using ioredis, you can continue with it.
            For new projects, node-redis is the recommended choice
        answers:
            yes:
                value: "Yes"
                nextQuestion: ioredisAdvancedFeaturesQuestion
            no:
                value: "No"
                outcome:
                    label: Use node-redis
                    id: nodeRedisOutcome

    ioredisAdvancedFeaturesQuestion:
        text: Do you want to use advanced Redis features such as search, vector database, and JSON?
        answers:
            yes:
                value: "Yes"
                outcome:
                    label: Migrate to node-redis using our migration guide
                    id: migrateToNodeRedisOutcome
            no:
                value: "No"
                outcome:
                    label: Continue using ioredis
                    id: continueIoredisOutcome

    phpLowLevelQuestion:
        text: |
            Is maximum performance a higher priority than full support and documentation?
        whyAsk: |
            PhpRedis is a C extension with better performance,
            while Predis is a pure PHP implementation that is better supported and documented
        answers:
            yes:
                value: "Yes"
                outcome:
                    label: Use PhpRedis
                    id: phpredisOutcome
            no:
                value: "No"
                outcome:
                    label: Use Predis
                    id: predisOutcome
```
