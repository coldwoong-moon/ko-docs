<!-- 원문: https://redis.io/docs/latest/develop/clients/redis-py/transpipe/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 파이프라인과 트랜잭션

Redis 파이프라인과 트랜잭션을 사용하는 방법 알아보기

Redis를 사용하면 일련의 명령을 배치로 묶어 서버에 함께 보낼 수 있습니다.
사용할 수 있는 배치에는 두 가지 유형이 있습니다.

- **파이프라인**은 여러 명령을 한 번의 통신으로 서버에 함께 보내 네트워크 및 처리 오버헤드를 줄입니다. 그러면 서버는 모든 응답을 담아 한 번의 통신으로 돌려보냅니다. 자세한 내용은 [파이프라이닝](../../using-commands/pipelining.md) 페이지를 참고하세요.
- **트랜잭션**은 포함된 모든 명령이 다른 클라이언트의 명령에 의해 중단되지 않고 완료될 때까지 실행되도록 보장합니다. 자세한 내용은 [트랜잭션](../../using-commands/transactions.md) 페이지를 참고하세요.

## 파이프라인 실행하기

파이프라인에서 명령을 실행하려면 먼저 파이프라인 객체를 만든 다음, 표준 명령 메서드와 비슷한 메서드(예: `set()`과 `get()`)를 사용하여 명령을 추가합니다. 명령은 파이프라인에 버퍼링되며, 파이프라인 객체에서 `execute()` 메서드를 호출할 때만 실행됩니다. 이 메서드는 모든 명령의 결과를 순서대로 담은 리스트를 반환합니다.

파이프라인의 명령 메서드는 항상 원래 파이프라인 객체를 반환하므로, 아래 예제와 같이 여러 명령을 '연쇄'할 수 있습니다.

```python
r = redis.Redis(decode_responses=True)

pipe = r.pipeline()

for i in range(5):
    pipe.set(f"seat:{i}", f"#{i}")

set_5_result = pipe.execute()
print(set_5_result)  # >>> [True, True, True, True, True]

pipe = r.pipeline()

# "Chain" pipeline commands together.
get_3_result = pipe.get("seat:0").get("seat:3").get("seat:4").execute()
print(get_3_result)  # >>> ['#0', '#3', '#4']
```

기초: 파이프라인을 사용하여 여러 명령을 배치로 묶고 네트워크 왕복 횟수 줄이기

## 트랜잭션 실행하기

파이프라인은 실제로 기본적으로 트랜잭션으로 실행됩니다(즉, 모든 명령이 중단되지 않는 시퀀스로 실행됩니다). 그러나 이 동작을 꺼야 한다면 파이프라인을 만들 때 `transaction` 매개변수를 `False`로 설정할 수 있습니다.

```python
pipe = r.pipeline(transaction=False)
```

## 키의 변경 사항 감시하기

Redis는 서로 다른 키가 일관되지 않게 업데이트되는 것을 피하기 위해 *낙관적 잠금*을 지원합니다. 기본적인 아이디어는 업데이트를 처리하는 동안 트랜잭션에서 사용하는 키의 변경 사항을 감시하는 것입니다. 감시 중인 키가 변경되면 키의 최신 데이터로 업데이트를 다시 시작해야 합니다. 낙관적 잠금에 대한 자세한 내용은 [트랜잭션](../../using-commands/transactions.md)을 참고하세요.

아래 예제는 감시 중인 키가 있는 트랜잭션을 성공할 때까지 반복해서 시도하는 방법을 보여 줍니다. 코드는 명령 셸의 `PATH` 변수를 나타내는 문자열을 읽고, 새 명령 경로를 문자열에 덧붙인 다음 다시 쓰려고 시도합니다. 쓰기 전에 다른 클라이언트가 감시 중인 키를 수정하면 트랜잭션이 `WatchError` 예외와 함께 중단되고, 루프가 다시 실행되어 재시도합니다.
그렇지 않으면 루프가 성공적으로 종료됩니다.

```python
r.set("shellpath", "/usr/syscmds/")

with r.pipeline() as pipe:
    # Repeat until successful.
    while True:
        try:
            # Watch the key we are about to change.
            pipe.watch("shellpath")

            # The pipeline executes commands directly (instead of
            # buffering them) from immediately after the `watch()`
            # call until we begin the transaction.
            current_path = pipe.get("shellpath")
            new_path = current_path + ":/usr/mycmds/"

            # Start the transaction, which will enable buffering
            # again for the remaining commands.
            pipe.multi()

            pipe.set("shellpath", new_path)

            pipe.execute()

            # The transaction succeeded, so break out of the loop.
            break
        except redis.WatchError:
            # The transaction failed, so continue with the next attempt.
            continue

get_path_result = r.get("shellpath")
print(get_path_result)  # >>> '/usr/syscmds/:/usr/mycmds/'
```

낙관적 잠금: WATCH를 사용하여 키의 변경 사항을 모니터링하고 충돌이 발생하면 트랜잭션 재시도하기

이는 일반적인 패턴이므로, 라이브러리에는 키를 감시하고, 트랜잭션을 실행하고, 필요하면 재시도하는 코드를 처리하는 `transaction()`이라는 편의 메서드가 포함되어 있습니다. `transaction()`에 주요 트랜잭션 코드를 구현하는 함수와 감시하려는 키를 전달하세요. 아래 예제는 이전 예제와 같은 기본 트랜잭션을 구현하지만 이번에는 `transaction()`을 사용합니다. `transaction()`은 `multi()` 호출을 자동으로 추가할 수 없으므로 여전히 트랜잭션 함수의 올바른 위치에 이를 넣어야 한다는 점에 유의하세요.

```python
r.set("shellpath", "/usr/syscmds/")

def watched_sequence(pipe):
    current_path = pipe.get("shellpath")
    new_path = current_path + ":/usr/mycmds/"

    pipe.multi()

    pipe.set("shellpath", new_path)

trans_result = r.transaction(watched_sequence, "shellpath")
print(trans_result)  # True

get_path_result = r.get("shellpath")
print(get_path_result)  # >>> '/usr/syscmds/:/usr/mycmds/'
```

편의 메서드를 사용한 낙관적 잠금: transaction() 헬퍼를 사용하여 키를 감시하는 트랜잭션 패턴 단순화하기
