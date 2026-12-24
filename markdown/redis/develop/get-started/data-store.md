<!-- 원문: https://redis.io/docs/latest/develop/get-started/data-store/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 인메모리 데이터 구조 저장소로서의 Redis 빠른 시작 안내

기본 Redis 데이터 타입의 사용법을 이해합니다

이 빠른 시작 안내에서는 다음 방법을 보여 줍니다.

1. Redis 시작하기
2. Redis에서 키 아래에 데이터 저장하기
3. Redis에서 키로 데이터 가져오기
4. 키스페이스를 스캔해 특정 패턴과 일치하는 키 찾기

이 문서의 예제는 간단한 자전거 재고를 다룹니다.

## 설정

Redis를 시작하는 가장 쉬운 방법은 Redis Cloud를 사용하는 것입니다.

1. [무료 계정](https://redis.com/try-free?utm_source=redisio&utm_medium=referral&utm_campaign=2023-09-try_free&utm_content=cu-redis_cloud_users)을 만듭니다.

    ![이메일, Google, GitHub 옵션과 AWS, Google Cloud 마켓플레이스 버튼이 있는 Redis Cloud 가입 양식](../../../../redis/img/dev_free-cloud-db.png.webp)

2. 안내에 따라 무료 데이터베이스를 만듭니다.

또는 [설치 안내](../../operate/oss_and_stack/install/install-stack/index.md)에 따라 로컬 컴퓨터에 Redis를 설치할 수도 있습니다.

## 연결하기

첫 단계는 Redis에 연결하는 것입니다. 연결 옵션에 관한 자세한 내용은 이 문서 사이트의 [도구 절](https://redis.io/docs/latest/develop/tools/)에 있습니다. 다음 예제는 localhost에서 실행되고(`-h 127.0.0.1`) 기본 포트에서 수신 대기하는(`-p 6379`) Redis 서버에 연결하는 방법을 보여 줍니다.

=== "redis-cli"

    ```text
    > redis-cli -h 127.0.0.1 -p 6379
    ```

=== "Python"

    ```python
    r = redis.Redis(host="localhost", port=6379, db=0, decode_responses=True)
    ```

기초: Redis 서버에 연결하기

!!! tip "팁"

    Redis Cloud 데이터베이스 설정 페이지에서 연결 정보를 복사해 붙여 넣을 수 있습니다. 다음은 AWS 리전 `us-east-1`에서 호스팅되고 포트 16379에서 수신 대기하는 Cloud 데이터베이스의 연결 문자열 예입니다: `redis-16379.c283.us-east-1-4.ec2.cloud.redislabs.com:16379`. 연결 문자열의 형식은 `host:port`입니다. Cloud 데이터베이스의 사용자 이름과 비밀번호도 복사해 붙여 넣은 다음, 자격 증명을 클라이언트에 전달하거나 연결이 맺어진 뒤 [AUTH 명령](https://redis.io/docs/latest/commands/auth/)을 사용해야 합니다.

## 데이터 저장하고 가져오기

Redis는 Remote Dictionary Server를 뜻합니다. 로컬 프로그래밍 환경에서 쓰는 것과 같은 데이터 타입을 서버 쪽 Redis 안에서 사용할 수 있습니다.

바이트 배열과 비슷하게 Redis 문자열은 텍스트, 직렬화된 객체, 카운터 값, 바이너리 배열 등 바이트 시퀀스를 저장합니다. 다음 예제는 문자열 값을 설정하고 가져오는 방법을 보여 줍니다.

=== "redis-cli"

    ```text
    > SET bike:1 "Process 134"
    > GET bike:1
    ```

=== "Python"

    ```python
    res = r.set("bike:1", "Process 134")
    print(res)
    # >>> True

    res = r.get("bike:1")
    print(res)
    # >>> "Process 134"
    ```

기초: SET과 GET 명령으로 문자열 값을 설정하고 가져오기

해시는 딕셔너리(dict 또는 해시 맵)에 해당합니다. 무엇보다도 해시를 사용해 일반 객체를 표현하고 카운터 묶음을 저장할 수 있습니다. 다음 예제는 객체의 필드 값을 설정하고 접근하는 방법을 설명합니다.

=== "redis-cli"

    ```text
    > HSET bike:2 model Deimos brand Ergonom type 'Enduro bikes' price 4972
    (integer) 4
    > HGET bike:2 model
    "Deimos"
    > HGET bike:2 price
    "4972"
    > HGETALL bike:2
    1) "model"
    2) "Deimos"
    3) "brand"
    4) "Ergonom"
    5) "type"
    6) "Enduro bikes"
    7) "price"
    8) "4972"
    ```

=== "Python"

    ```python
    res1 = r.hset(
        "bike:1",
        mapping={
            "model": "Deimos",
            "brand": "Ergonom",
            "type": "Enduro bikes",
            "price": 4972,
        },
    )
    print(res1)
    # >>> 4

    res2 = r.hget("bike:1", "model")
    print(res2)
    # >>> 'Deimos'

    res3 = r.hget("bike:1", "price")
    print(res3)
    # >>> '4972'

    res4 = r.hgetall("bike:1")
    print(res4)
    # >>> {'model': 'Deimos', 'brand': 'Ergonom', 'type': 'Enduro bikes', 'price': '4972'}
    ```

기초: HSET으로 여러 필드를 설정하고, HGET으로 개별 필드를, HGETALL로 모든 필드를 한 번에 가져와 해시 데이터 구조를 저장하고 가져오기

사용할 수 있는 데이터 타입의 전체 개요는 이 문서 사이트의 [데이터 타입 절](../data-types/index.md)에 있습니다. 데이터 타입마다 데이터를 다루거나 가져오는 명령이 있습니다. 자세한 설명은 [명령 레퍼런스](https://redis.io/docs/latest/commands/)에 있습니다.

## 키스페이스 스캔하기

Redis 안의 각 항목에는 고유한 키가 있습니다. 모든 항목은 Redis [키스페이스](../using-commands/keyspace.md) 안에 있습니다. [SCAN 명령](https://redis.io/docs/latest/commands/scan/)으로 Redis 키스페이스를 스캔할 수 있습니다. 다음은 접두사가 `bike:`인 처음 100개의 키를 스캔하는 예입니다.

```
SCAN 0 MATCH "bike:*" COUNT 100
```

[SCAN](https://redis.io/docs/latest/commands/scan/)은 커서 위치를 반환하므로, 커서 값 0에 이를 때까지 다음 키 묶음을 반복해서 스캔할 수 있습니다.

## 다음 단계

다음 추가 빠른 시작 안내를 읽으면 Redis로 더 많은 사용 사례를 다룰 수 있습니다.

- [문서 데이터베이스로서의 Redis](search-tutorial/index.md)
- [벡터 데이터베이스로서의 Redis](search-tutorial/vector-search.md)

## Redis University에서 계속 배우기

강좌는 [Get Started with Redis 학습 경로](https://university.redis.io/learningpath/14q8m6gilfwltm)를 참고하세요.
