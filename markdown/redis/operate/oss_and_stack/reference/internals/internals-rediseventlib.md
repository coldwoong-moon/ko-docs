<!-- 원문: https://redis.io/docs/latest/operate/oss_and_stack/reference/internals/internals-rediseventlib/ | Redis  | 라이선스: CC BY-NC-SA 4.0 | 번역 상태: 완료 -->

# 이벤트 라이브러리

이벤트 라이브러리란 무엇이며, 원래의 Redis 이벤트 라이브러리는 어떻게 구현되었나요?

**참고: 이 문서는 Redis를 만든 Salvatore Sanfilippo가 Redis 개발 초기(2010년경)에 작성했으며, 최신 Redis 구현을 반영하지 않을 수 있습니다.**

## 이벤트 라이브러리는 왜 필요한가요?

일련의 질문과 답변을 통해 알아보겠습니다.

Q: 네트워크 서버가 항상 무엇을 하고 있을 것으로 예상하나요? <br/>
A: 수신 대기 중인 포트에서 들어오는 연결을 감시하고 이를 수락합니다.

Q: [accept](http://man.cx/accept%282%29)를 호출하면 디스크립터가 나옵니다. 이것으로 무엇을 하나요?<br/>
A: 디스크립터를 저장하고 이에 대해 논블로킹 읽기/쓰기 작업을 수행합니다.

Q: 왜 읽기/쓰기가 논블로킹이어야 하나요?<br/>
A: 파일 작업(Unix에서는 소켓도 파일입니다)이 블로킹이라면, 예를 들어 서버가 파일 I/O 작업에서 차단되어 있을 때 다른 연결 요청을 어떻게 수락할 수 있을까요?

Q: 소켓이 언제 준비되는지 알기 위해 소켓에 대해 이러한 논블로킹 작업을 많이 해야 할 것 같습니다. 맞나요?<br/>
A: 네. 이벤트 라이브러리가 바로 그 일을 대신 해 줍니다. 이제 이해하셨군요.

Q: 이벤트 라이브러리는 그 일을 어떻게 하나요?<br/>
A: 타이머와 함께 운영 체제의 폴링 기능을 사용합니다.

Q: 방금 설명한 일을 하는 오픈 소스 이벤트 라이브러리가 있나요? <br/>
A: 네. 당장 떠오르는 이벤트 라이브러리로는 `libevent`와 `libev` 두 가지가 있습니다.

Q: Redis는 소켓 I/O를 처리하는 데 이러한 오픈 소스 이벤트 라이브러리를 사용하나요?<br/>
A: 아니요. 여러 [이유](http://groups.google.com/group/redis-db/browse_thread/thread/b52814e9ef15b8d0/)로 Redis는 자체 이벤트 라이브러리를 사용합니다.

## Redis 이벤트 라이브러리

Redis는 자체 이벤트 라이브러리를 구현합니다. 이벤트 라이브러리는 `ae.c`에 구현되어 있습니다.

Redis 이벤트 라이브러리의 동작 방식을 이해하는 가장 좋은 방법은 Redis가 이를 어떻게 사용하는지 이해하는 것입니다.

이벤트 루프 초기화
---

`redis.c`에 정의된 `initServer` 함수는 `redisServer` 구조체 변수의 수많은 필드를 초기화합니다. 그러한 필드 중 하나가 Redis 이벤트 루프 `el`입니다.

```
aeEventLoop *el
```

`initServer`는 `ae.c`에 정의된 `aeCreateEventLoop`를 호출하여 `server.el` 필드를 초기화합니다. `aeEventLoop`의 정의는 다음과 같습니다.

```
typedef struct aeEventLoop
{
    int maxfd;
    long long timeEventNextId;
    aeFileEvent events[AE_SETSIZE]; /* Registered events */
    aeFiredEvent fired[AE_SETSIZE]; /* Fired events */
    aeTimeEvent *timeEventHead;
    int stop;
    void *apidata; /* This is used for polling API specific data */
    aeBeforeSleepProc *beforesleep;
} aeEventLoop;
```

`aeCreateEventLoop`
---

`aeCreateEventLoop`는 먼저 `aeEventLoop` 구조체를 `malloc`한 다음 `ae_epoll.c:aeApiCreate`를 호출합니다.

`aeApiCreate`는 두 개의 필드를 가진 `aeApiState`를 `malloc`합니다. `epfd`는 [`epoll_create`](http://man.cx/epoll_create%282%29) 호출이 반환한 `epoll` 파일 디스크립터를 담고, `events`는 Linux `epoll` 라이브러리가 정의한 `struct epoll_event` 타입입니다. `events` 필드의 사용은 나중에 설명합니다.

다음은 `ae.c:aeCreateTimeEvent`입니다. 하지만 그 전에 `initServer`는 *수신 대기 디스크립터(listening descriptor)*를 만들어 반환하는 `anet.c:anetTcpServer`를 호출합니다. 이 디스크립터는 기본적으로 *포트 6379*에서 수신 대기합니다. 반환된 *수신 대기 디스크립터*는 `server.fd` 필드에 저장됩니다.

`aeCreateTimeEvent`
---

`aeCreateTimeEvent`는 다음을 매개변수로 받습니다.

- `eventLoop`: `redis.c`의 `server.el`입니다.
- milliseconds: 현재 시간으로부터 타이머가 만료될 때까지의 밀리초 수입니다.
- `proc`: 함수 포인터입니다. 타이머가 만료된 후 호출해야 하는 함수의 주소를 저장합니다.
- `clientData`: 대부분 `NULL`입니다.
- `finalizerProc`: 시간 이벤트를 시간 이벤트 목록에서 제거하기 전에 호출해야 하는 함수에 대한 포인터입니다.

`initServer`는 `aeCreateTimeEvent`를 호출하여 `server.el`의 `timeEventHead` 필드에 시간 이벤트를 추가합니다. `timeEventHead`는 이러한 시간 이벤트 목록에 대한 포인터입니다. `redis.c:initServer` 함수에서 `aeCreateTimeEvent`를 호출하는 부분은 다음과 같습니다.

```
aeCreateTimeEvent(server.el /*eventLoop*/, 1 /*milliseconds*/, serverCron /*proc*/, NULL /*clientData*/, NULL /*finalizerProc*/);
```

`redis.c:serverCron`은 Redis가 제대로 실행되도록 돕는 많은 작업을 수행합니다.

`aeCreateFileEvent`
---

`aeCreateFileEvent` 함수의 핵심은 [`epoll_ctl`](http://man.cx/epoll_ctl) 시스템 호출을 실행하는 것입니다. 이 호출은 `anetTcpServer`가 만든 *수신 대기 디스크립터*에 `EPOLLIN` 이벤트에 대한 감시를 추가하고, 이를 `aeCreateEventLoop` 호출이 만든 `epoll` 디스크립터와 연결합니다.

다음은 `redis.c:initServer`에서 호출될 때 `aeCreateFileEvent`가 정확히 무엇을 하는지에 대한 설명입니다.

`initServer`는 `aeCreateFileEvent`에 다음 인수를 전달합니다.

- `server.el`: `aeCreateEventLoop`가 만든 이벤트 루프입니다. `epoll` 디스크립터는 `server.el`에서 얻습니다.
- `server.fd`: *수신 대기 디스크립터*입니다. `eventLoop->events` 테이블에서 관련 파일 이벤트 구조체에 접근하고 콜백 함수와 같은 추가 정보를 저장하기 위한 인덱스 역할도 합니다.
- `AE_READABLE`: `server.fd`에서 `EPOLLIN` 이벤트를 감시해야 함을 나타냅니다.
- `acceptHandler`: 감시 중인 이벤트가 준비되었을 때 실행해야 하는 함수입니다. 이 함수 포인터는 `eventLoop->events[server.fd]->rfileProc`에 저장됩니다.

이것으로 Redis 이벤트 루프의 초기화가 완료됩니다.

이벤트 루프 처리
---

`redis.c:main`에서 호출되는 `ae.c:aeMain`은 이전 단계에서 초기화된 이벤트 루프를 처리하는 일을 합니다.

`ae.c:aeMain`은 대기 중인 시간 이벤트와 파일 이벤트를 처리하는 while 루프에서 `ae.c:aeProcessEvents`를 호출합니다.

`aeProcessEvents`
---

`ae.c:aeProcessEvents`는 이벤트 루프에서 `ae.c:aeSearchNearestTimer`를 호출하여 가장 짧은 시간 안에 발생할 시간 이벤트를 찾습니다. 여기서는 이벤트 루프에 `ae.c:aeCreateTimeEvent`가 만든 타이머 이벤트 하나만 있습니다.

`aeCreateTimeEvent`가 만든 타이머 이벤트는 만료 시간이 1밀리초였으므로 지금쯤 아마 경과했을 것임을 기억하세요. 타이머가 이미 만료되었으므로 `tvp` `timeval` 구조체 변수의 초와 마이크로초 필드는 0으로 초기화됩니다.

`tvp` 구조체 변수는 이벤트 루프 변수와 함께 `ae_epoll.c:aeApiPoll`에 전달됩니다.

`aeApiPoll` 함수는 `epoll` 디스크립터에 대해 [`epoll_wait`](http://man.cx/epoll_wait)를 수행하고 `eventLoop->fired` 테이블을 다음 세부 정보로 채웁니다.

- `fd`: 마스크 값에 따라 이제 읽기/쓰기 작업을 수행할 준비가 된 디스크립터입니다.
- `mask`: 해당 디스크립터에서 이제 수행할 수 있는 읽기/쓰기 이벤트입니다.

`aeApiPoll`은 작업할 준비가 된 파일 이벤트의 수를 반환합니다. 전체 맥락에서 보면, 어떤 클라이언트가 연결을 요청했다면 `aeApiPoll`이 이를 알아차리고 디스크립터가 *수신 대기 디스크립터*이고 마스크가 `AE_READABLE`인 항목으로 `eventLoop->fired` 테이블을 채웠을 것입니다.

이제 `aeProcessEvents`는 콜백으로 등록된 `redis.c:acceptHandler`를 호출합니다. `acceptHandler`는 *수신 대기 디스크립터*에 대해 [accept](http://man.cx/accept)를 실행하여 클라이언트와 *연결된 디스크립터(connected descriptor)*를 반환합니다. `redis.c:createClient`는 다음과 같이 `ae.c:aeCreateFileEvent`를 호출하여 *연결된 디스크립터*에 파일 이벤트를 추가합니다.

```
if (aeCreateFileEvent(server.el, c->fd, AE_READABLE,
    readQueryFromClient, c) == AE_ERR) {
    freeClient(c);
    return NULL;
}
```

`c`는 `redisClient` 구조체 변수이고 `c->fd`는 연결된 디스크립터입니다.

다음으로 `ae.c:aeProcessEvent`는 `ae.c:processTimeEvents`를 호출합니다.

`processTimeEvents`
---

`ae.processTimeEvents`는 `eventLoop->timeEventHead`에서 시작하여 시간 이벤트 목록을 반복합니다.

경과한 모든 시간 이벤트에 대해 `processTimeEvents`는 등록된 콜백을 호출합니다. 이 경우 등록된 유일한 시간 이벤트 콜백인 `redis.c:serverCron`을 호출합니다. 콜백은 다시 호출되어야 할 때까지의 시간을 밀리초 단위로 반환합니다. 이 변경은 `ae.c:aeAddMilliSeconds` 호출을 통해 기록되며 `ae.c:aeMain` while 루프의 다음 반복에서 처리됩니다.

이것이 전부입니다.
