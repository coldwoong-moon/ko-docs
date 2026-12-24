<!-- 원문: https://redis.io/docs/latest/develop/clients/redis-py/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# redis-py 가이드(Python)

Python 애플리케이션을 Redis 데이터베이스에 연결하기

[redis-py](https://github.com/redis/redis-py)는 Redis용 Python 클라이언트입니다.
아래 섹션에서는 `redis-py`를 설치하고 애플리케이션을 Redis 데이터베이스에 연결하는 방법을 설명합니다.

`redis-py`를 사용하려면 실행 중인 Redis 서버가 필요합니다. Redis Open Source 설치 지침은 [여기](../../../operate/oss_and_stack/install/index.md)를 참고하세요.

객체 매핑 클라이언트 인터페이스로 Redis에 접근할 수도 있습니다. 자세한 내용은 [RedisOM for Python](https://redis.io/docs/latest/integrate/redisom-for-python/)을 참고하세요.

## 설치

`redis-py`를 설치하려면 다음을 입력하세요.

```bash
pip install redis
```

더 빠른 성능을 원하면 [`hiredis`](https://github.com/redis/hiredis) 지원과 함께 Redis를 설치하세요. 이는 컴파일된 응답 파서를 제공하며, 대부분의 경우 코드를 전혀 변경할 필요가 없습니다. 기본적으로 `hiredis` >= 1.0을 사용할 수 있으면 `redis-py`는 응답 구문 분석에 이를 사용하려고 시도합니다.

!!! note "참고"

    Python `distutils` 패키징 방식은 Python 3.12 이상에 더 이상 포함되지 않습니다. Python 3.12 환경에 `redis-py`를 설치하는 데 어려움이 있으면 `redis-py`를 최신 릴리스로 업데이트하는 것을 고려하세요.

```bash
pip install redis[hiredis]
```

## 연결 및 테스트

포트 6379의 localhost에 연결하고, Redis에 값을 설정한 다음 가져옵니다. Python에서는 모든 응답이 bytes로 반환됩니다. 디코딩된 문자열을 받으려면 `decode_responses=True`를 설정하세요. 더 많은 연결 옵션은 [이 예제](https://redis.readthedocs.io/en/stable/examples.html)를 참고하세요.

```python
import redis
r = redis.Redis(host='localhost', port=6379, decode_responses=True)
```

Redis 서버에 연결하고 클라이언트 연결 설정하기

간단한 문자열을 저장하고 가져옵니다.

```python
r.set('foo', 'bar')
# True
r.get('foo')
# bar
```

SET 명령과 GET 명령을 사용하여 문자열 값을 설정하고 가져오기

dict를 저장하고 가져옵니다.

```python
r.hset('user-session:123', mapping={
    'name': 'John',
    "surname": 'Smith',
    "company": 'Redis',
    "age": 29
})
# True

r.hgetall('user-session:123')
# {'surname': 'Smith', 'name': 'John', 'company': 'Redis', 'age': '29'}
```

HSET과 HGETALL을 사용하여 해시 데이터 구조를 저장하고 가져오기

작업이 끝나면 연결을 닫습니다.

```python
r.close()
```

Redis 연결 닫기

## 추가 정보

[`redis-py`](https://redis.readthedocs.io/en/stable/index.html) 웹사이트에는 [명령 레퍼런스](https://redis.readthedocs.io/en/stable/commands.html)와 다양한 작업에 대한 [튜토리얼](https://redis.readthedocs.io/en/stable/examples.html)이 있습니다. `redis-py`의 [GitHub 저장소](https://github.com/redis/redis-py)에도 예제가 있습니다.

더 많은 정보와 예제는 이 섹션의 다른 페이지도 참고하세요.
