<!-- 원문: https://docs.pydantic.dev/2.14/examples/queues/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

Pydantic은 큐에 들어가고 큐에서 나오는 데이터를 검증하는 데 매우 유용합니다. 아래에서는
다양한 큐 시스템에서 데이터를 검증하고 직렬화하는 방법을 살펴봅니다.

## Redis 큐

Redis는 인기 있는 인메모리 데이터 구조 저장소입니다.

이 예제를 로컬에서 실행하려면 먼저 [Redis를 설치](https://redis.io/docs/latest/operate/oss_and_stack/install/install-redis/)하고
로컬에서 서버를 시작해야 합니다.

다음은 Pydantic을 사용하여 아래 작업을 수행하는 간단한 예제입니다:

1. 큐에 넣을 데이터 직렬화하기
2. 큐에서 꺼낸 데이터를 역직렬화하고 검증하기

```python {test="skip"}
import redis

from pydantic import BaseModel, EmailStr


class User(BaseModel):
    id: int
    name: str
    email: EmailStr


r = redis.Redis(host='localhost', port=6379, db=0)
QUEUE_NAME = 'user_queue'


def push_to_queue(user_data: User) -> None:
    serialized_data = user_data.model_dump_json()
    r.rpush(QUEUE_NAME, serialized_data)
    print(f'Added to queue: {serialized_data}')


user1 = User(id=1, name='John Doe', email='john@example.com')
user2 = User(id=2, name='Jane Doe', email='jane@example.com')

push_to_queue(user1)
#> Added to queue: {"id":1,"name":"John Doe","email":"john@example.com"}

push_to_queue(user2)
#> Added to queue: {"id":2,"name":"Jane Doe","email":"jane@example.com"}


def pop_from_queue() -> None:
    data = r.lpop(QUEUE_NAME)

    if data:
        user = User.model_validate_json(data)
        print(f'Validated user: {repr(user)}')
    else:
        print('Queue is empty')


pop_from_queue()
#> Validated user: User(id=1, name='John Doe', email='john@example.com')

pop_from_queue()
#> Validated user: User(id=2, name='Jane Doe', email='jane@example.com')

pop_from_queue()
#> Queue is empty
```

## RabbitMQ

RabbitMQ는 AMQP 프로토콜을 구현하는 인기 있는 메시지 브로커입니다.

이 예제를 로컬에서 실행하려면 먼저 [RabbitMQ를 설치](https://www.rabbitmq.com/download.html)하고 서버를 시작해야 합니다.

다음은 Pydantic을 사용하여 아래 작업을 수행하는 간단한 예제입니다:

1. 큐에 넣을 데이터 직렬화하기
2. 큐에서 꺼낸 데이터를 역직렬화하고 검증하기

먼저 송신자 스크립트를 만들어 봅시다.

```python {test="skip"}
import pika

from pydantic import BaseModel, EmailStr


class User(BaseModel):
    id: int
    name: str
    email: EmailStr


connection = pika.BlockingConnection(pika.ConnectionParameters('localhost'))
channel = connection.channel()
QUEUE_NAME = 'user_queue'
channel.queue_declare(queue=QUEUE_NAME)


def push_to_queue(user_data: User) -> None:
    serialized_data = user_data.model_dump_json()
    channel.basic_publish(
        exchange='',
        routing_key=QUEUE_NAME,
        body=serialized_data,
    )
    print(f'Added to queue: {serialized_data}')


user1 = User(id=1, name='John Doe', email='john@example.com')
user2 = User(id=2, name='Jane Doe', email='jane@example.com')

push_to_queue(user1)
#> Added to queue: {"id":1,"name":"John Doe","email":"john@example.com"}

push_to_queue(user2)
#> Added to queue: {"id":2,"name":"Jane Doe","email":"jane@example.com"}

connection.close()
```

그리고 다음은 수신자 스크립트입니다.

```python {test="skip"}
import pika

from pydantic import BaseModel, EmailStr


class User(BaseModel):
    id: int
    name: str
    email: EmailStr


def main():
    connection = pika.BlockingConnection(pika.ConnectionParameters('localhost'))
    channel = connection.channel()
    QUEUE_NAME = 'user_queue'
    channel.queue_declare(queue=QUEUE_NAME)

    def process_message(
        ch: pika.channel.Channel,
        method: pika.spec.Basic.Deliver,
        properties: pika.spec.BasicProperties,
        body: bytes,
    ):
        user = User.model_validate_json(body)
        print(f'Validated user: {repr(user)}')
        ch.basic_ack(delivery_tag=method.delivery_tag)

    channel.basic_consume(queue=QUEUE_NAME, on_message_callback=process_message)
    channel.start_consuming()


if __name__ == '__main__':
    try:
        main()
    except KeyboardInterrupt:
        pass
```

이 예제를 테스트하려면:

1. 한 터미널에서 수신자 스크립트를 실행하여 컨슈머를 시작합니다.
2. 다른 터미널에서 송신자 스크립트를 실행하여 메시지를 보냅니다.

이와 같은 컨슈머에서 유념해야 할 점이 있습니다. `model_validate_json`이
[`ValidationError`](https://docs.pydantic.dev/2.14/api/pydantic_core/#pydantic_core.ValidationError)를 발생시키면, 조사할 때쯤에는 그 원인이 된 메시지가 더 이상 큐에
없을 수 있어 실패를 재현하기 어렵습니다. 실패한 검증을 발생하는 즉시 기록해 두는 것이 좋습니다. 예를 들어
[Logfire](../errors/troubleshooting.md)는 필드 위치와 거부된 값을 구조화된 에러로
포착합니다:

```python {test="skip"}
import logfire

logfire.configure()
logfire.instrument_pydantic(record='failure')
```

## ARQ

ARQ는 Python을 위한 빠른 Redis 기반 작업 큐입니다.
Redis 위에 구축되었으며 백그라운드 태스크를 처리하는 간단한 방법을 제공합니다.

이 예제를 로컬에서 실행하려면 [Redis를 설치](https://redis.io/docs/latest/operate/oss_and_stack/install/install-redis/)하고 서버를 시작해야 합니다.

다음은 Pydantic을 ARQ와 함께 사용하여 아래 작업을 수행하는 간단한 예제입니다:

1. 작업 데이터를 위한 모델 정의하기
2. 작업을 큐에 넣을 때 데이터 직렬화하기
3. 작업을 처리할 때 데이터를 검증하고 역직렬화하기

```python {test="skip"}
import asyncio
from typing import Any

from arq import create_pool
from arq.connections import RedisSettings

from pydantic import BaseModel, EmailStr


class User(BaseModel):
    id: int
    name: str
    email: EmailStr


REDIS_SETTINGS = RedisSettings()


async def process_user(ctx: dict[str, Any], user_data: dict[str, Any]) -> None:
    user = User.model_validate(user_data)
    print(f'Processing user: {repr(user)}')


async def enqueue_jobs(redis):
    user1 = User(id=1, name='John Doe', email='john@example.com')
    user2 = User(id=2, name='Jane Doe', email='jane@example.com')

    await redis.enqueue_job('process_user', user1.model_dump())
    print(f'Enqueued user: {repr(user1)}')

    await redis.enqueue_job('process_user', user2.model_dump())
    print(f'Enqueued user: {repr(user2)}')


class WorkerSettings:
    functions = [process_user]
    redis_settings = REDIS_SETTINGS


async def main():
    redis = await create_pool(REDIS_SETTINGS)
    await enqueue_jobs(redis)


if __name__ == '__main__':
    asyncio.run(main())
```

이 스크립트는 완전합니다.
작업을 큐에 넣을 때와 처리할 때 모두 "그대로" 실행됩니다.
<!-- TODO: kafka, celery, etc - better for SEO, great for new contributors! -->
